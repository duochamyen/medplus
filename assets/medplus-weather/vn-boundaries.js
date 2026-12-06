/* Vietnam administrative boundary lookup. MIT data: see vn-boundaries/LICENSE.txt.
 * Coordinates are checked against polygons, including holes and islands.
 * No nearest-centre guesses and no external geocoding request for Vietnam. */
(()=>{
 'use strict';
 const index=[["01","Hà Nội",[105285352,20564283,106020128,21385421]],["04","Cao Bằng",[105265716,22356642,106837300,23119845]],["08","Tuyên Quang",[104334230,21497579,105599155,23392643]],["11","Điện Biên",[102143914,20884804,103598477,22548166]],["12","Lai Châu",[102320675,21685743,103985094,22811227]],["14","Sơn La",[103212048,20573602,105032914,22030504]],["15","Lào Cai",[103530833,21325940,105100413,22844892]],["19","Thái Nguyên",[105430832,21325724,106247189,22741266]],["20","Lạng Sơn",[106095314,21325233,107363944,22461645]],["22","Quảng Ninh",[106438835,20685198,108093373,21663807]],["24","Bắc Ninh",[105881138,20969346,107033520,21626484]],["25","Phú Thọ",[104813867,20305121,105861808,21719531]],["31","Hải Phòng",[106124276,20123082,107743095,21237375]],["33","Hưng Yên",[105894504,20249010,106659473,21007030]],["37","Ninh Bình",[105542773,19866024,106598691,20703681]],["38","Thanh Hoá",[104374163,19287075,106075950,20670085]],["40","Nghệ An",[103874793,18552120,105966151,19997770]],["42","Hà Tĩnh",[105103870,17913805,106510723,18766263]],["44","Quảng Trị",[105608026,16299517,107389464,18090157]],["46","Huế",[107034486,15994675,108210449,16742918]],["48","Đà Nẵng",[107210540,14951316,112736122,17120279]],["51","Quảng Ngãi",[107332208,13923650,109147416,15433271]],["52","Gia Lai",[107451360,12996020,109370951,14703128]],["56","Khánh Hoà",[108551542,7183812,117827998,12869069]],["66","Đắk Lắk",[107484181,12160547,109458875,13695296]],["68","Lâm Đồng",[107206173,10483130,108969445,12812495]],["75","Đồng Nai",[106411616,10579113,107577774,12298408]],["79","Hồ Chí Minh",[106088109,8577055,107571928,11501040]],["80","Tây Ninh",[105500114,10394556,106748357,11782858]],["82","Đồng Tháp",[105187232,10134823,106807813,10973446]],["86","Vĩnh Long",[105681642,9527162,106791831,10340140]],["91","An Giang",[103457256,9256305,105575720,10961932]],["92","Cần Thơ",[105225759,9245156,106298168,10324991]],["96","Cà Mau",[104522279,8380348,105860463,9637433]]],scale=1000000,rows=new Map(),loading=new Map(),decoded=new Map();
 const source=document.currentScript;let base;
 try{base=new URL('.',source&&source.src?source.src:new URL('assets/medplus-weather/vn-boundaries.js',document.baseURI));}catch(_){base=null;}
 const insideBox=(x,y,b)=>x>=b[0]&&y>=b[1]&&x<=b[2]&&y<=b[3];
 function register(code,value){if(!index.some(p=>p[0]===code)||!Array.isArray(value))return;rows.set(code,value);}
 function registerCompressed(code,encoded){
  const codec=window.MedplusBoundaryCodec;if(!codec)throw new Error('boundary-codec');
  const binary=atob(encoded),bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  register(code,JSON.parse(codec.strFromU8(codec.unzlibSync(bytes))));
 }
 function load(code){
  if(rows.has(code))return Promise.resolve();if(loading.has(code))return loading.get(code);
  const pack=window.MedplusVNBoundaryPack;
  if(pack&&typeof pack[code]==='string'){try{registerCompressed(code,pack[code]);return Promise.resolve();}catch(_){return Promise.reject(new Error('boundary-data'));}}
  const promise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.async=true;
   script.src=base?new URL('vn-boundaries/'+code+'.js',base).href:'assets/medplus-weather/vn-boundaries/'+code+'.js';
   const finish=ok=>{clearTimeout(timer);script.onload=null;script.onerror=null;if(script.parentNode)script.parentNode.removeChild(script);if(ok&&rows.has(code))resolve();else{loading.delete(code);reject(new Error('boundary-load'));}};
   const timer=setTimeout(()=>finish(false),8000);script.onload=()=>finish(true);script.onerror=()=>finish(false);(document.head||document.documentElement).appendChild(script);
  });loading.set(code,promise);return promise;
 }
 function decode(text){
  let offset=0,x=0,y=0;const result=[];
  function next(){let value=0,shift=0,byte;do{if(offset>=text.length||shift>30)throw new Error('boundary-encoding');byte=text.charCodeAt(offset++)-63;value|=(byte&31)<<shift;shift+=5;}while(byte>=32);return value&1?~(value>>>1):value>>>1;}
  while(offset<text.length){x+=next();y+=next();result.push([x,y]);}return result;
 }
 function ringState(x,y,points){
  let inside=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const a=points[j],b=points[i],dx=b[0]-a[0],dy=b[1]-a[1],cross=(x-a[0])*dy-(y-a[1])*dx;
   if(Math.abs(cross)<=1e-5*Math.max(1,Math.abs(dx)+Math.abs(dy))&&x>=Math.min(a[0],b[0])-1e-5&&x<=Math.max(a[0],b[0])+1e-5&&y>=Math.min(a[1],b[1])-1e-5&&y<=Math.max(a[1],b[1])+1e-5)return 2;
   if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }return inside?1:0;
 }
 function wardContains(x,y,ward){
  let polygons=decoded.get(ward[0]);if(!polygons){polygons=ward[3].map(p=>p.map(decode));decoded.set(ward[0],polygons);}
  for(const polygon of polygons){const outer=ringState(x,y,polygon[0]);if(!outer)continue;let excluded=false,boundary=outer===2;for(let i=1;i<polygon.length;i++){const state=ringState(x,y,polygon[i]);if(state===1){excluded=true;break;}if(state===2)boundary=true;}if(!excluded)return boundary?2:1;}return 0;
 }
 async function lookup(latitude,longitude){
  if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)return null;
  const x=longitude*scale,y=latitude*scale,candidates=index.filter(p=>insideBox(x,y,p[2]));if(!candidates.length)return null;
  const loaded=await Promise.allSettled(candidates.map(p=>load(p[0]))),found=[];
  for(const province of candidates)for(const ward of rows.get(province[0])||[]){if(!insideBox(x,y,ward[2]))continue;const state=wardContains(x,y,ward);if(state)found.push({name:ward[1],wardCode:ward[0],admin1:province[1],provinceCode:province[0],country:'Việt Nam',latitude,longitude,source:'gps',named:true,boundary:true,onBoundary:state===2});}
  if(found.length===1)return found[0];
  if(found.length>1)return {ambiguous:true,places:found};
  if(loaded.some(result=>result.status==='rejected'))throw new Error('boundary-unavailable');return null;
 }
 window.MedplusVNBoundaries={register,registerCompressed,lookup};
 /* BOUNDARY_QA_HOOK */
})();
