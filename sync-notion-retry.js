const { Client } = require('@notionhq/client');
const { createHash } = require('node:crypto');
const fs = require('fs');
const path = require('path');

const notion = new Client({ 
  auth: process.env.NOTION_TOKEN,
  timeoutMs: 60_000,
  notionVersion: '2025-09-03'  // ✅ API version mới hỗ trợ data_sources
});

const DATABASE_ID = process.env.NOTION_DATABASE_ID?.trim();
const OUTPUT_DIR = './hdsd-data';
const INDEX_FILE = path.join(OUTPUT_DIR, 'index.json');
const PAGE_FILE_NAME = /^[0-9a-f]{32}\.json$/;

// Validate DATABASE_ID
if (!DATABASE_ID) throw new Error('Missing NOTION_DATABASE_ID');
if (!/^[0-9a-f]{32}$/i.test(DATABASE_ID)) {
  throw new Error(`NOTION_DATABASE_ID không hợp lệ: "${DATABASE_ID}" (length: ${DATABASE_ID.length}). Cần đúng 32 ký tự hex.`);
}
if (!process.env.NOTION_TOKEN) throw new Error('Missing NOTION_TOKEN');

if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Retry với đầy đủ các loại lỗi
async function withRetry(fn, retries = 4, baseDelay = 1000) {
  let lastErr;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = String(err?.message || err);
      const code = err?.code || err?.status || '';
      const shouldRetry =
        /rate_limited|429|502|503|504|timeout|ECONNRESET|Premature close/i.test(msg) ||
        code === 429 || code >= 500;
      if (!shouldRetry || i === retries) throw err;
      let wait = baseDelay * Math.pow(2, i);
      const resetHeader = err?.headers?.['x-ratelimit-reset'] || err?.headers?.['retry-after'];
      if (resetHeader) {
        const delta = parseFloat(resetHeader);
        if (delta > 0 && delta < 300) wait = delta * 1000;
      }
      console.log(`↪ retry ${i + 1}/${retries} sau ${wait}ms: ${msg}`);
      await sleep(wait);
    }
  }
  throw lastErr;
}

// ✅ Bước 1: Lấy data_source_id từ database
async function getDataSourceId(databaseId) {
  console.log('🔍 Đang lấy data_source_id từ database...');
  const db = await withRetry(() => notion.databases.retrieve({ database_id: databaseId }));
  
  const sources = db.data_sources;
  
  // Nếu không có data_sources (database cũ) → fallback dùng database_id như cũ
  if (!sources || sources.length === 0) {
    console.log('ℹ️  Database không có data_sources → dùng database_id trực tiếp (kiểu cũ)');
    return null;
  }
  
  if (sources.length > 1) {
    console.log(`⚠️  Database có ${sources.length} data sources, dùng source đầu tiên`);
  }
  
  const id = sources[0].id;
  console.log(`✅ data_source_id: ${id.slice(0, 8)}...`);
  return id;
}

// ✅ Bước 2: Query dùng data_source_id nếu có, fallback về database_id nếu không
async function queryAllPages(dataSourceId) {
  const pages = [];
  let cursor = null;
  do {
    let res;
    if (dataSourceId) {
      // Dùng endpoint mới /v1/data_sources/{id}/query
      res = await withRetry(() => notion.dataSources.query({
        data_source_id: dataSourceId,
        page_size: 100,
        ...(cursor && { start_cursor: cursor }),
      }), 4, 1200);
    } else {
      // Fallback endpoint cũ /v1/databases/{id}/query
      res = await withRetry(() => notion.databases.query({
        database_id: DATABASE_ID,
        page_size: 100,
        ...(cursor && { start_cursor: cursor }),
      }), 4, 1200);
    }
    pages.push(...res.results);
    cursor = res.has_more ? res.next_cursor : null;
    if (res.has_more && !cursor) throw new Error('Notion chưa trả đủ danh sách tờ HDSD.');
    if (cursor) await sleep(500);
  } while (cursor);
  return pages;
}

// Tải chi tiết nội dung (blocks) của một trang
async function fetchDeep(blockId) {
  const blocks = [];
  let cursor = null;
  do {
    const res = await withRetry(() => notion.blocks.children.list({
      block_id: blockId,
      page_size: 100,
      ...(cursor && { start_cursor: cursor }),
    }));
    blocks.push(...res.results);
    cursor = res.has_more ? res.next_cursor : null;
    if (cursor) await sleep(400);
  } while (cursor);

  const toFetch = blocks.filter(b => b.has_children);
  for (const b of toFetch) {
    b._children = await fetchDeep(b.id);
    await sleep(250);
  }

  for (const block of blocks) {
    if (block.type === 'image' && block.image?.type === 'file') {
      block.image._proxy = true;
      block.image._blockId = block.id;
      delete block.image.file.url;
    }
  }
  return blocks;
}

function getTitle(page) {
  const prop = Object.values(page.properties || {}).find(p => p.type === 'title');
  return prop?.title?.[0]?.plain_text || page.id.replace(/-/g, '');
}

function normalizeId(id) {
  return String(id || '').replace(/-/g, '').toLowerCase();
}

function readExistingIndex() {
  if (!fs.existsSync(INDEX_FILE)) return new Map();
  try {
    const rows = JSON.parse(fs.readFileSync(INDEX_FILE, 'utf-8'));
    return new Map(rows.map(row => [normalizeId(row.id), row]));
  } catch {
    console.warn('Không đọc được mục lục cũ. Mục lục sẽ được dựng lại từ dữ liệu.');
    return new Map();
  }
}

function readLocalSnapshot(filePath, pageId) {
  if (!fs.existsSync(filePath)) return null;
  try {
    const content = fs.readFileSync(filePath);
    const data = JSON.parse(content.toString('utf-8'));
    if (normalizeId(data?.page?.id) !== pageId || !Array.isArray(data.blocks)) return null;
    return { content, lastEditedTime: data.page.last_edited_time };
  } catch {
    return null;
  }
}

function writeJson(filePath, data) {
  const content = JSON.stringify(data, null, 2) + '\n';
  if (fs.existsSync(filePath) && fs.readFileSync(filePath, 'utf-8') === content) return;
  const temporary = `${filePath}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporary, content);
    fs.renameSync(temporary, filePath);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

async function main() {
  console.log('🔄 Đồng bộ HDSD theo lần chỉnh sửa trên Notion...');
  console.log(`   DATABASE_ID: ${DATABASE_ID.slice(0, 8)}... (${DATABASE_ID.length} ký tự)`);

  const oldIndex = readExistingIndex();
  const localFiles = fs.readdirSync(OUTPUT_DIR).filter(file => PAGE_FILE_NAME.test(file));
  const dataSourceId = await getDataSourceId(DATABASE_ID);
  const sourceId = normalizeId(dataSourceId || DATABASE_ID);

  const pages = (await queryAllPages(dataSourceId)).filter(page => page.object === 'page');
  console.log(`📄 Notion hiện có ${pages.length} tờ`);

  if (pages.some(page => !/^[0-9a-f]{32}$/.test(normalizeId(page.id)) ||
      !Number.isFinite(Date.parse(page.last_edited_time)))) {
    throw new Error('Danh sách Notion có Page ID hoặc mốc chỉnh sửa không hợp lệ.');
  }
  const notionIds = new Set(pages.map(page => normalizeId(page.id)));
  if (!pages.length && localFiles.length) {
    throw new Error('Notion trả về danh sách rỗng. Kiểm tra nguồn dữ liệu và quyền đọc.');
  }
  const transferredIds = localFiles.map(file => file.slice(0, -5)).filter(id => {
    const entry = oldIndex.get(id);
    return entry?.transfer || entry?.reused_local;
  });
  if (transferredIds.length && !transferredIds.some(id => notionIds.has(id))) {
    throw new Error('Nguồn Notion không có Page ID nào khớp bộ Hàm Yên. Kiểm tra NOTION_DATABASE_ID và quyền đọc.');
  }

  const indexMap = new Map();
  let success = 0, reused = 0, skipped = 0, failed = 0, deleted = 0;

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const pageId = normalizeId(page.id);
    const lastEditedTime = page.last_edited_time;
    const indexEntry = { id: pageId, title: getTitle(page), last_edited_time: lastEditedTime };
    const filePath = path.join(OUTPUT_DIR, `${pageId}.json`);
    const snapshot = readLocalSnapshot(filePath, pageId);
    const previous = oldIndex.get(pageId);
    const adopted = previous?.reused_local;
    const incoming = previous?.transfer;

    if (snapshot && lastEditedTime && snapshot.lastEditedTime === lastEditedTime) {
      indexMap.set(pageId, indexEntry);
      skipped++;
      continue;
    }

    if (snapshot && (adopted || incoming)) {
      const sha256 = createHash('sha256').update(snapshot.content).digest('hex');
      if (adopted?.data_source_id === sourceId && adopted.sha256 === sha256 &&
          previous.last_edited_time === lastEditedTime) {
        indexMap.set(pageId, { ...indexEntry, reused_local: adopted });
        skipped++;
        continue;
      }

      // Dùng đúng bản chuyển giao khi mốc sửa trên Notion nằm trước hoặc bằng mốc chuẩn bị tệp.
      // Lưu mốc Notion trong mục lục để giữ nội dung HDSD và tham chiếu ảnh.
      if (!adopted && incoming?.sha256 === sha256 &&
          Date.parse(lastEditedTime) <= Date.parse(incoming.prepared_at)) {
        indexMap.set(pageId, { ...indexEntry, reused_local: { data_source_id: sourceId, sha256 } });
        reused++;
        continue;
      }
    }

    try {
      process.stdout.write(` [${i + 1}/${pages.length}] ${pageId}... 📥 Tải nội dung... `);
      const blocks = await withRetry(() => fetchDeep(page.id), 3, 1500);
      const synced_at = new Date().toISOString();

      writeJson(filePath, { page, blocks, synced_at });
      indexMap.set(pageId, indexEntry);
      console.log('✅');
      success++;

      await sleep(400);
    } catch (err) {
      const detail = [err?.status, err?.code, err?.message].filter(Boolean).join(' | ');
      console.log(`❌ Lỗi: ${detail}`);
      if (snapshot) {
        indexMap.set(pageId, previous || { ...indexEntry, last_edited_time: snapshot.lastEditedTime });
      }
      failed++;
    }
  }

  if (failed > 0 && success === 0 && skipped === 0 && reused === 0) {
    throw new Error(`Toàn bộ ${failed} trang đều thất bại.`);
  }

  for (const file of localFiles) {
    if (notionIds.has(file.slice(0, -5))) continue;
    console.log(`🗑️ Đang xóa file cũ (đã xóa trên Notion): ${file}`);
    fs.unlinkSync(path.join(OUTPUT_DIR, file));
    deleted++;
  }

  const finalIndex = Array.from(indexMap.values()).sort((a, b) =>
    (b.last_edited_time || '').localeCompare(a.last_edited_time || '') || a.id.localeCompare(b.id)
  );
  writeJson(INDEX_FILE, finalIndex);

  console.log(`\n✨ HOÀN THÀNH TỔNG KẾT:`);
  console.log(`- Cập nhật/Mới: ${success}`);
  console.log(`- Dùng dữ liệu chuyển giao: ${reused}`);
  console.log(`- Không thay đổi: ${skipped}`);
  console.log(`- Đã xóa: ${deleted}`);
  console.log(`- Thất bại: ${failed}`);
}

main().catch(err => {
  console.error('❌ Sync thất bại nghiêm trọng:', err.message);
  process.exit(1);
});
