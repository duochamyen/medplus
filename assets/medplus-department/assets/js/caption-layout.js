(function (app) {
  'use strict';
  function orbitRadius(portrait) {
    return portrait.querySelector('.department-orbit-probe')?.offsetWidth || portrait.offsetWidth;
  }
  function coreSize(portrait, image) {
    return image.offsetWidth * (parseFloat(portrait.style.getPropertyValue('--expanded-core-scale')) || 1);
  }
  function createCaptionLayout(portrait, satellites) {
    const probe = document.createElement('span');
    probe.className = 'department-orbit-probe';
    probe.setAttribute('aria-hidden', 'true');
    portrait.append(probe);
    const main = portrait.closest('main');
    function update() {
      const radius = orbitRadius(portrait);
      const size = Math.max(...satellites.map(node => node.offsetWidth));
      const captionHeight = Math.max(...satellites.map(node => node.querySelector('.satellite-label-text').offsetHeight));
      const captionWidth = Math.max(...satellites.map(node => node.querySelector('.satellite-label-text').offsetWidth));
      const gap = 9, edge = 8;
      // The far corner of an upright caption moves closest to the core on a
      // diagonal orbit phase. Reserve that full corner distance, not just height.
      const captionReach = Math.hypot(captionWidth / 2, size * .54 + gap + captionHeight);
      const scale = Math.min(1, Math.max(.25, 2 * (radius - captionReach - edge) / portrait.offsetWidth));
      portrait.style.setProperty('--expanded-core-scale', scale.toFixed(6));
      main.style.setProperty('--department-menu-min-height', Math.ceil(radius * 2 + size + captionHeight + gap + edge * 2) + 'px');
      main.style.setProperty('--department-caption-space', captionHeight + gap + 'px');
    }
    update();
    window.addEventListener('resize', update);
    document.fonts?.ready.then(update);
    return { update, radius: () => orbitRadius(portrait) };
  }
  Object.assign(app, { createCaptionLayout, departmentOrbitRadius: orbitRadius, departmentCoreSize: coreSize });
})((window.Portfolio ||= {}));
