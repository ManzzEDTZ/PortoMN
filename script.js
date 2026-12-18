
(() => {
  'use strict';

  const root = document.documentElement;
  const canvas = document.querySelector('.flow-field');
  const ctx = canvas?.getContext('2d', { alpha: true });

  const menuButton = document.querySelector('.menu-button');
  const menu = document.querySelector('.menu-panel');
  const hero = document.querySelector('.hero');

  const dialog = document.querySelector('.media-dialog');
  const dialogStage = document.querySelector('.dialog-stage');
  const dialogNote = document.querySelector('.dialog-note');
  const closeButton = document.querySelector('.dialog-close');

  const reducedMotion = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const RIBBON_DROP = .18;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let scroll = 0;
  let frame = 0;

  // ==========================================
  // FLOW FIELD ANIMATION
  // ==========================================

  function resize() {
    if (!canvas || !ctx) return;

    dpr = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function onScroll() {
    scroll = scrollY;

    root.style.setProperty(
      '--scroll',
      Math.min(
        scroll / (
          document.documentElement.scrollHeight -
          innerHeight || 1
        ),
        1
      ).toFixed(3)
    );

    root.style.setProperty(
      '--hero-progress',
      Math.min(
        scroll / Math.max(hero?.offsetHeight || 1, 1),
        1
      ).toFixed(3)
    );

    if (!frame && ctx) {
      frame = requestAnimationFrame(draw);
    }
  }

  function draw() {
    frame = 0;

    if (!canvas || !ctx) return;

    ctx.clearRect(0, 0, width, height);

    const p = Math.min(
      scroll / Math.max(height * 4, 1),
      1
    );

    const time = reducedMotion
      ? 0
      : performance.now() * .00012;

    const scale = width / 1440;

    const paths = [
      [-.22,.54,.12,.53,.23,.64,.50,.52,.74,.40,.83,.19,1.14,.02],
      [-.16,.37,.10,.35,.21,.42,.43,.60,.62,.76,.80,.37,1.18,.28],
      [-.18,.73,.10,.61,.28,.45,.48,.51,.68,.57,.81,.75,1.18,.62],
      [-.24,.45,.05,.40,.29,.40,.48,.66,.65,.93,.94,.60,1.2,.39],
      [-.12,.83,.09,.78,.28,.64,.48,.43,.67,.24,.91,.45,1.2,.78]
    ];

    paths.forEach((v, index) => {
      const drift =
        (p * (index % 2 ? -.24 : .2)) +
        Math.sin(time + index * 1.8) * .015;

      const y = (n, k) =>
        (
          n +
          drift +
          Math.sin(time * .7 + k + index) * .012 +
          RIBBON_DROP
        ) * height;

      const x = n => n * width;

      const path = new Path2D();

      path.moveTo(x(v[0]), y(v[1], 0));

      path.bezierCurveTo(
        x(v[2]), y(v[3], 1),
        x(v[4]), y(v[5], 2),
        x(v[6]), y(v[7], 3)
      );

      path.bezierCurveTo(
        x(v[8]), y(v[9], 4),
        x(v[10]), y(v[11], 5),
        x(v[12]), y(v[13], 6)
      );

      const broad =
        (index === 0 ? 118 : index === 1 ? 76 : 43) *
        Math.max(.58, scale) *
        (1 + p * .08);

      ctx.save();

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.shadowColor =
        index % 2 ? '#8995ad55' : '#515b6b44';

      ctx.shadowBlur = 34 * Math.max(.7, scale);
      ctx.lineWidth = broad;

      const metal = ctx.createLinearGradient(
        0, 0, width * .8, height
      );

      metal.addColorStop(0, '#9da4b280');
      metal.addColorStop(.14, '#fbfcffc9');
      metal.addColorStop(.27, '#9da5b4c9');
      metal.addColorStop(.39, '#e9edf4e8');
      metal.addColorStop(.51, '#ffffffef');
      metal.addColorStop(.64, '#969dadbd');
      metal.addColorStop(.76, '#f8f9fce0');
      metal.addColorStop(.9, '#aeb4c1c4');
      metal.addColorStop(1, '#fff8');

      ctx.strokeStyle = metal;
      ctx.stroke(path);

      ctx.shadowBlur = 0;
      ctx.lineWidth = Math.max(1, broad * .12);

      const glint = ctx.createLinearGradient(
        0, height * .2, width, height * .8
      );

      glint.addColorStop(0, '#fff0');
      glint.addColorStop(.32, '#dbeaff88');
      glint.addColorStop(.48, '#fff');
      glint.addColorStop(.55, '#ffe6d5a8');
      glint.addColorStop(.72, '#e8f1ff85');
      glint.addColorStop(1, '#fff0');

      ctx.strokeStyle = glint;
      ctx.stroke(path);

      ctx.lineWidth = Math.max(1, broad * .035);
      ctx.strokeStyle = '#fff9';
      ctx.stroke(path);

      ctx.restore();
    });

    if (!reducedMotion) {
      frame = requestAnimationFrame(draw);
    }
  }

  if (canvas && ctx) {
    resize();
    onScroll();

    addEventListener('resize', resize, {
      passive: true
    });

    addEventListener('scroll', onScroll, {
      passive: true
    });
  }

  // ==========================================
  // NAVIGATION
  // ==========================================

  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      const open =
        menuButton.getAttribute('aria-expanded') !== 'true';

      menuButton.setAttribute(
        'aria-expanded',
        String(open)
      );

      menu.setAttribute(
        'aria-hidden',
        String(!open)
      );

      menu.classList.toggle('is-open', open);

      document.body.classList.toggle(
        'menu-open',
        open
      );
    });

    menu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuButton.setAttribute('aria-expanded', 'false');
        menu.setAttribute('aria-hidden', 'true');

        menu.classList.remove('is-open');
        document.body.classList.remove('menu-open');
      });
    });
  }

  // ==========================================
  // SCROLL REVEAL
  // ==========================================

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: .14 }
    );

    document.querySelectorAll('.reveal').forEach(el => {
      revealObserver.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(el => {
      el.classList.add('is-visible');
    });
  }

  // ==========================================
  // WORK ACCORDION
  // ==========================================

  document.querySelectorAll('.work-more').forEach(button => {
    button.addEventListener('click', () => {
      const row = button.closest('.work-row');

      if (!row) return;

      const opening = !row.classList.contains('is-open');

      row.classList.toggle('is-open', opening);

      button.setAttribute(
        'aria-expanded',
        String(opening)
      );
    });
  });

  // ==========================================
  // GALLERY FILTER
  // ==========================================

  document.querySelectorAll('.filter').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach(filter => {
        filter.classList.toggle(
          'is-active',
          filter === button
        );
      });

      document.querySelectorAll('.gallery-card').forEach(card => {
        card.hidden =
          button.dataset.filter !== 'all' &&
          card.dataset.type !== button.dataset.filter;
      });
    });
  });

  // ==========================================
  // MEDIA HELPERS
  // ==========================================

  function localPath(filename) {
    if (filename.startsWith('media/')) {
      return filename;
    }

    return `media/${filename}`;
  }

  function isDrive(url) {
    try {
      const parsed = new URL(url, location.href);

      return parsed.hostname === 'drive.google.com' ||
        parsed.hostname.endsWith('.drive.google.com');
    } catch {
      return false;
    }
  }

  function getDriveId(url) {
    const match =
      url.match(/\/file\/d\/([^/?]+)/) ||
      url.match(/[?&]id=([^&]+)/);

    return match ? match[1] : null;
  }

  function showPlaceholder(title, message) {
    const placeholder = document.createElement('div');
    placeholder.className = 'video-placeholder';

    const content = document.createElement('div');

    const heading = document.createElement('b');
    heading.textContent = title;

    const paragraph = document.createElement('p');
    paragraph.textContent = message;

    content.append(heading, paragraph);
    placeholder.append(content);

    dialogStage.replaceChildren(placeholder);
  }

  // ==========================================
  // GALLERY MEDIA
  // ==========================================

  document.querySelectorAll('.gallery-card').forEach(card => {
    const type = card.dataset.type;
    const filename = card.dataset.file;

    if (!filename) return;

    // ----------------------------------------
    // PHOTO THUMBNAIL
    // ----------------------------------------

    if (type === 'photo') {
      const img = new Image();

      img.className = 'real-photo';
      img.alt = `Media ${filename}`;
      img.src = localPath(filename);

      img.onload = () => {
        const art = card.querySelector('.media-art');

        if (art) art.replaceWith(img);
      };

      img.onerror = () => {
        console.warn('Foto tidak ditemukan:', filename);
      };
    }

    // ----------------------------------------
    // LOCAL VIDEO THUMBNAIL
    // ----------------------------------------

    if (type === 'video' && !isDrive(filename)) {
      const video = document.createElement('video');

      video.className = 'real-video';
      video.src = localPath(filename);
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'metadata';

      video.addEventListener('loadedmetadata', () => {
        const art = card.querySelector('.media-art');

        if (art) art.replaceWith(video);
      }, { once: true });

      video.addEventListener('error', () => {
        console.warn('Video lokal tidak ditemukan:', filename);
      });
    }

    // ----------------------------------------
    // OPEN MODAL
    // ----------------------------------------

    card.addEventListener('click', () => {
      if (!dialog || !dialogStage || !dialogNote) return;

      dialogStage.replaceChildren();

      // PHOTO PREVIEW
      if (type === 'photo') {
        const img = new Image();

        img.src = localPath(filename);
        img.alt = `Pratinjau ${filename}`;
        img.className = 'dialog-photo';

        img.onerror = () => {
          showPlaceholder(
            'FOTO',
            'Tambahkan file foto ke folder media.'
          );
        };

        dialogStage.append(img);

        dialogNote.textContent =
          `FOTO / ${filename.toUpperCase()}`;
      }

      // VIDEO PREVIEW
      else if (type === 'video') {

        // GOOGLE DRIVE
        if (isDrive(filename)) {
          const videoId = getDriveId(filename);

          if (!videoId) {
            showPlaceholder(
              'VIDEO',
              'Link Google Drive tidak valid.'
            );
          } else {
            const ratio = card.dataset.ratio || '16/9';

            const isPortrait = ratio === '9/16';

            const wrapper = document.createElement('div');

            wrapper.className =
              `drive-video-wrapper ${isPortrait ? 'portrait' : 'landscape'}`;

            wrapper.style.aspectRatio = ratio;

            const iframe = document.createElement('iframe');

            iframe.className = 'dialog-video';

            iframe.src =
              `https://drive.google.com/file/d/${encodeURIComponent(videoId)}/preview`;

            iframe.title = 'Video portfolio';

            iframe.allow =
              'autoplay; encrypted-media; fullscreen; picture-in-picture';

            iframe.allowFullscreen = true;

            iframe.referrerPolicy =
              'strict-origin-when-cross-origin';

            iframe.loading = 'eager';

            wrapper.append(iframe);
            dialogStage.append(wrapper);
          }

          dialogNote.textContent = 'VIDEO / GOOGLE DRIVE';
        }

        // LOCAL MP4
        else {
          const video = document.createElement('video');

          video.src = localPath(filename);
          video.controls = true;
          video.autoplay = true;
          video.playsInline = true;
          video.preload = 'metadata';
          video.className = 'dialog-video';

          video.onerror = () => {
            showPlaceholder(
              'VIDEO',
              'File MP4 tidak ditemukan di folder media.'
            );
          };

          dialogStage.append(video);

          dialogNote.textContent =
            `VIDEO / ${filename.toUpperCase()}`;
        }
      }

      if (!dialog.open) {
        dialog.showModal();
      }
    });
  });

  // ==========================================
  // MODAL CLOSE
  // ==========================================

  if (closeButton && dialog) {
    closeButton.addEventListener('click', () => {
      dialog.close();
    });
  }

  if (dialog) {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', () => {
      const video = dialogStage.querySelector('video');

      if (video) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }

      const iframe = dialogStage.querySelector('iframe');

      if (iframe) {
        iframe.src = 'about:blank';
        iframe.remove();
      }

      const wrapper = dialogStage.querySelector(
        '.drive-video-wrapper'
      );

      if (wrapper) wrapper.remove();
    });
  }

})();
