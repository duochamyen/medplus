(function () {
  'use strict';
  const parentOrigin = location.protocol === 'file:' ? '*' : location.origin;
  const attempt = new URLSearchParams(location.search).get('attempt');
  const appliedPalette = new Map();
  let activityController, lastSyncedActivity;
  function setActivity(active) {
    const value = active ? 'true' : 'false';
    if (document.documentElement.dataset.active !== value) document.documentElement.dataset.active = value;
    window.medplusDepartmentSuspended = !active;
    const controller = window.Portfolio?.syncDepartmentActivity;
    if (controller && (controller !== activityController || active !== lastSyncedActivity)) {
      activityController = controller; lastSyncedActivity = active;
      controller.call(window.Portfolio);
    }
  }
  function send(type, extra) {
    if (window.parent !== window) window.parent.postMessage({source:'medplus-department',type,attempt,...extra}, parentOrigin);
  }
  function setTheme(theme, palette) {
    const value = theme === 'dark' ? 'dark' : 'light';
    const changed = document.documentElement.dataset.theme !== value;
    if (changed) document.documentElement.dataset.theme = value;
    for (const key of ['ink','accent']) {
      const value = palette?.[key];
      const styles = document.documentElement.style;
      const liveValue = typeof styles.getPropertyValue === 'function' ? styles.getPropertyValue('--'+key) : appliedPalette.get(key);
      const livePriority = typeof styles.getPropertyPriority === 'function' ? styles.getPropertyPriority('--'+key) : 'important';
      if (typeof value === 'string' && /^(?:#[\da-f]{3,8}|rgba?\([\d.,%\s]+\))$/i.test(value)) {
        if (liveValue !== value || livePriority !== 'important') {
          appliedPalette.set(key,value);
          document.documentElement.style.setProperty('--'+key,value,'important');
        }
      } else if (liveValue || appliedPalette.has(key)) {
        appliedPalette.delete(key);
        document.documentElement.style.removeProperty('--'+key);
      }
    }
    if (changed) document.querySelectorAll('img[data-theme-light]').forEach(syncImage);
  }
  function syncImage(image) {
    const source = document.documentElement.dataset.theme === 'dark' ? image.dataset.themeDark : image.dataset.themeLight;
    if (image.getAttribute('src') !== source) image.setAttribute('src', source);
  }
  function bindImage(image, item) {
    image.dataset.themeLight = item.image;
    image.dataset.themeDark = item.imageDark || item.image;
    syncImage(image);
  }
  setTheme(new URLSearchParams(location.search).get('theme'));
  setActivity(new URLSearchParams(location.search).get('active') !== '0');
  window.addEventListener('message', function (event) {
    if (event.source !== window.parent || (location.protocol !== 'file:' && event.origin !== location.origin)) return;
    if (event.data?.source === 'medplus-app' && event.data.type === 'theme') setTheme(event.data.theme,event.data.palette);
    if (event.data?.source === 'medplus-app' && event.data.type === 'activity') setActivity(event.data.active === true);
  });
  window.medplusDepartmentFrame = {
    bindImage,
    ready() { send('ready'); },
    error() { send('error'); }
  };
  window.addEventListener('DOMContentLoaded', function () {
    const dialog = document.querySelector('.section-dialog');
    const portrait = document.querySelector('.portrait');
    const observer = new MutationObserver(function () {
      send('section', {open:dialog.open || portrait.matches('.is-merging,.is-restoring,.is-popup')});
    });
    observer.observe(dialog, {attributes:true,attributeFilter:['open']});
    observer.observe(portrait, {attributes:true,attributeFilter:['class']});
    document.querySelector('main').addEventListener('click', function (event) {
      if (event.target === event.currentTarget && !portrait.matches('.is-opening,.is-merging,.is-restoring,.is-popup')) send('close');
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      queueMicrotask(function () {
        if (!event.defaultPrevented && !document.querySelector('dialog[open]') && !portrait.matches('.is-merging,.is-restoring,.is-popup')) send('close');
      });
    });
  });
})();
