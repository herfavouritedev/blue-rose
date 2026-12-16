import { CONFIG } from '../config.js';

/**
 * Renders Her Royal Gallery (empty-safe) and click-to-zoom / click-to-zoom-out lightbox.
 */
export function initPhotoGallery() {
  const section = document.getElementById('gallery-section');
  const grid = document.getElementById('photo-gallery');
  const jumpLink = document.getElementById('gallery-jump');
  const lightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');

  // Always populate Artist Spotlight regardless of whether photos exist
  const artistMsg = document.getElementById('artist-message');
  const igLink = document.getElementById('artist-ig-link');
  const webLink = document.getElementById('artist-web-link');
  if (artistMsg) artistMsg.textContent = CONFIG.artist.message;
  if (igLink) {
    igLink.textContent = `Instagram ${CONFIG.artist.instagramHandle}`;
    igLink.href = CONFIG.artist.instagramUrl;
  }
  if (webLink) {
    webLink.textContent = CONFIG.artist.websiteLabel;
    webLink.href = CONFIG.artist.websiteUrl;
  }

  const photos = Array.isArray(CONFIG.photos) ? CONFIG.photos : [];
  if (!section || !grid || !photos.length) {
    if (section) section.hidden = true;
    if (jumpLink) jumpLink.hidden = true;
    return;
  }

  let lastTriggerEl = null;

  function openZoom(src, alt, triggerEl) {
    lastTriggerEl = triggerEl;
    lightboxImg.src = src;
    lightboxImg.alt = alt || 'Zoomed royal portrait';
    lightbox.hidden = false;
    requestAnimationFrame(() => {
      lightbox.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';
  }

  function closeZoom() {
    if (lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => {
      lightbox.hidden = true;
      lightboxImg.src = '';
      lastTriggerEl?.focus?.();
    }, 240);
  }

  lightbox.addEventListener('click', closeZoom);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) {
      closeZoom();
    }
  });

  grid.innerHTML = '';
  let remaining = photos.length;

  photos.forEach((item, idx) => {
    if (!item?.src) {
      remaining--;
      return;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'royal-photo-frame';
    btn.setAttribute('aria-label', `Zoom photo ${idx + 1} of ${photos.length}`);

    const img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = item.src;
    img.alt = item.alt || `Royal portrait ${idx + 1}`;
    img.addEventListener('error', () => {
      btn.remove();
      remaining--;
      if (remaining <= 0) {
        section.hidden = true;
        if (jumpLink) jumpLink.hidden = true;
      }
    });

    btn.appendChild(img);
    btn.addEventListener('click', () => openZoom(item.src, img.alt, btn));
    grid.appendChild(btn);
  });

  if (remaining > 0) {
    section.hidden = false;
    if (jumpLink) jumpLink.hidden = false;
  } else {
    section.hidden = true;
    if (jumpLink) jumpLink.hidden = true;
  }
}
