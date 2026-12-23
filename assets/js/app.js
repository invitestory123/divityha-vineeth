(() => {
  'use strict';

  const config = window.INVITATION_CONFIG;
  if (!config) {
    console.error('INVITATION_CONFIG is missing.');
    return;
  }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const ICONS = {
    cross: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 6v36"/><path d="M14 17h20"/><path d="M24 30c-4 0-7.5 2.5-8 6 3 1 5.5 0 8-2.5 2.5 2.5 5 3.5 8 2.5-.5-3.5-4-6-8-6z"/><circle cx="24" cy="17" r="2.2" fill="currentColor" opacity=".35"/></svg>`,
    lunch: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 30h28a14 14 0 0 0-28 0z"/><path d="M7 33.5h34"/><path d="M24 12.5v3.5"/><circle cx="24" cy="11" r="1.5"/><path d="M17 38c3 2.5 11 2.5 14 0"/></svg>`,
    rings: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="19" cy="29" r="10"/><circle cx="29" cy="29" r="10"/><path d="M29 15.5l-3-3.5 3-3 3 3z"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="1.8"/><path d="M3.5 9.5h17M8 3v4M16 3v4M12 13.5v4M10 15.5h4"/></svg>`
  };

  function applyTheme() {
    if (!config.theme) return;
    const root = document.documentElement;
    Object.entries(config.theme).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }

  function bindObject(obj, prefix = '') {
    if (!obj || typeof obj !== 'object') return;
    Object.entries(obj).forEach(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        bindObject(value, path);
      } else if (typeof value === 'string') {
        $$(`[data-bind="${path}"]`).forEach(el => {
          el.textContent = value;
        });
      }
    });
  }

  function populateContent() {
    applyTheme();
    bindObject(config.copy, 'copy');
    bindObject(config.couple, 'couple');
    bindObject(config.wedding, 'wedding');
    bindObject(config.venue, 'venue');
    bindObject(config.dressCode, 'dressCode');
    bindObject(config.contact, 'contact');

    if (config.site?.title) {
      document.title = config.site.title;
    }

    const brideEl = $('#brideName');
    if (brideEl) {
      const b = config.couple.bride;
      brideEl.innerHTML = `${b.displayFirst}<span>${b.displayLast}</span>`;
    }

    const groomEl = $('#groomName');
    if (groomEl) {
      const g = config.couple.groom;
      groomEl.innerHTML = `${g.displayFirst}<span>${g.displayLast}</span>`;
    }

    const brideShort = config.couple.bride.displayFirst || config.couple.bride.name.split(' ')[0];
    const groomShort = config.couple.groom.displayFirst || config.couple.groom.name.split(' ')[0];
    const sigHtml = `${brideShort}<span>&amp;</span>${groomShort}`;

    const welcomeSig = $('#welcomeSignature');
    if (welcomeSig) welcomeSig.innerHTML = sigHtml;

    const closingNames = $('#closingNames');
    if (closingNames) closingNames.innerHTML = sigHtml;

    const closingDetails = $('#closingDetails');
    if (closingDetails) {
      closingDetails.innerHTML =
        `Wedding Mass: ${config.wedding.date} · ${config.wedding.day} · ${config.wedding.time}` +
        `<br>Reception: January 31, 2027 · Sunday · 6:00 PM`;
    }

    const mapLink = $('#mapLink');
    if (mapLink && config.venue?.mapUrl) {
      mapLink.href = config.venue.mapUrl;
    }

    const introVideoSource = $('#introVideoSource');
    const introVideo = $('#introVideo');
    if (introVideoSource && config.media?.introVideo) {
      introVideoSource.src = config.media.introVideo;
      if (introVideo) introVideo.load();
    }
    if (introVideo && config.media?.introPoster) {
      introVideo.poster = config.media.introPoster;
    }

    const audio = $('#backgroundMusic');
    if (audio && config.media?.music) {
      audio.src = config.media.music;
      audio.volume = 0.5;
    }

    // Calendar icon placeholders
    $$('[data-cal-icon]').forEach(el => {
      if (el.querySelector('.cal-ico')) return;
      const ico = document.createElement('span');
      ico.className = 'cal-ico';
      ico.setAttribute('aria-hidden', 'true');
      ico.innerHTML = ICONS.calendar;
      el.prepend(ico);
    });
  }

  function initHeroAndAudio() {
    const hero = $('#hero');
    const video = $('#introVideo');
    const audio = $('#backgroundMusic');
    const body = document.body;
    if (!hero) return;

    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    const lockTop = () => {
      if (body.classList.contains('intro-locked')) {
        window.scrollTo(0, 0);
      }
    };
    lockTop();
    window.addEventListener('load', lockTop);
    window.addEventListener('pageshow', lockTop);

    function openInvitation() {
      if (hero.classList.contains('is-open')) return;
      hero.classList.remove('is-closed');
      hero.classList.add('is-open');
      body.classList.remove('intro-locked');
      hero.removeAttribute('role');
      hero.removeAttribute('tabindex');
      hero.removeAttribute('aria-label');

      if (video) {
        video.currentTime = 0;
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }

      if (audio && audio.src) {
        audio.volume = 0.5;
        const ap = audio.play();
        if (ap && typeof ap.catch === 'function') ap.catch(() => {});
      }
    }

    hero.addEventListener('click', openInvitation);
    hero.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openInvitation();
      }
    });
  }

  function initCountdown() {
    const daysEl = $('#countdownDays');
    const hoursEl = $('#countdownHours');
    const minutesEl = $('#countdownMinutes');
    const secondsEl = $('#countdownSeconds');
    if (!daysEl || !config.wedding?.isoDate) return;

    const target = new Date(config.wedding.isoDate).getTime();

    function tick() {
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      daysEl.textContent = String(days).padStart(2, '0');
      hoursEl.textContent = String(hours).padStart(2, '0');
      minutesEl.textContent = String(minutes).padStart(2, '0');
      secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    tick();
    setInterval(tick, 1000);
  }

  function initProgramTimeline() {
    const timeline = $('#programTimeline');
    if (!timeline || !Array.isArray(config.program)) return;

    timeline.innerHTML = '';
    config.program.forEach(item => {
      const article = document.createElement('article');
      const timeEl = document.createElement('time');
      timeEl.innerHTML = item.time.replace(/\n/g, '<br>');

      const body = document.createElement('div');
      const titleEl = document.createElement('h3');
      titleEl.textContent = item.title;
      body.appendChild(titleEl);

      if (item.note) {
        const noteEl = document.createElement('p');
        noteEl.textContent = item.note;
        body.appendChild(noteEl);
      }

      article.appendChild(timeEl);
      article.appendChild(body);
      timeline.appendChild(article);
    });
  }

  function initDressPalette() {
    const palette = $('#dressPalette');
    if (!palette || !Array.isArray(config.dressCode?.swatches)) return;

    palette.innerHTML = '';
    config.dressCode.swatches.forEach(color => {
      const swatch = document.createElement('i');
      swatch.style.background = color;
      swatch.title = color;
      palette.appendChild(swatch);
    });
  }

  /* --- Calendar helpers (Google Calendar & ICS download) --- */
  function pairLabel() {
    const b = config.couple.bride.displayFirst || config.couple.bride.name.split(' ')[0];
    const g = config.couple.groom.displayFirst || config.couple.groom.name.split(' ')[0];
    return `${b} & ${g}`;
  }

  function toIcsUtc(date) {
    const pad = n => String(n).padStart(2, '0');
    return (
      date.getUTCFullYear() +
      pad(date.getUTCMonth() + 1) +
      pad(date.getUTCDate()) +
      'T' +
      pad(date.getUTCHours()) +
      pad(date.getUTCMinutes()) +
      pad(date.getUTCSeconds()) +
      'Z'
    );
  }

  function buildEventRecord(ev) {
    const start = new Date(ev.start);
    const end = new Date(ev.end);
    if (isNaN(start) || isNaN(end)) return null;
    const descParts = [
      `${ev.name} — ${pairLabel()}'s Wedding`,
      ev.location
    ];
    if (ev.mapLink) descParts.push(`Location: ${ev.mapLink}`);
    return {
      uid: `${ev.name.toLowerCase().replace(/\W+/g, '-')}-${start.getTime()}@divitha-vineeth`,
      title: `${ev.name} · ${pairLabel()}`,
      start,
      end,
      location: ev.location,
      description: descParts.join('\n')
    };
  }

  function googleCalUrl(rec) {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: rec.title,
      dates: `${toIcsUtc(rec.start)}/${toIcsUtc(rec.end)}`,
      details: rec.description,
      location: rec.location
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function escapeIcs(text) {
    return String(text || '')
      .replace(/\\/g, '\\\\')
      .replace(/\n/g, '\\n')
      .replace(/,/g, '\\,')
      .replace(/;/g, '\\;');
  }

  function downloadIcs(records, filename) {
    const now = toIcsUtc(new Date());
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Divitha & Vineeth//Wedding Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];
    records.forEach(rec => {
      lines.push(
        'BEGIN:VEVENT',
        `UID:${rec.uid}`,
        `DTSTAMP:${now}`,
        `DTSTART:${toIcsUtc(rec.start)}`,
        `DTEND:${toIcsUtc(rec.end)}`,
        `SUMMARY:${escapeIcs(rec.title)}`,
        `DESCRIPTION:${escapeIcs(rec.description)}`,
        `LOCATION:${escapeIcs(rec.location)}`,
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  let openCalMenu = null;
  function closeCalMenu() {
    if (openCalMenu) {
      openCalMenu.remove();
      openCalMenu = null;
    }
  }

  function showCalMenu(anchor, records, filename, menuTitle) {
    closeCalMenu();
    if (!records.length) return;

    const menu = document.createElement('div');
    menu.className = 'cal-menu';
    menu.setAttribute('role', 'menu');

    const title = document.createElement('div');
    title.className = 'cal-menu-title';
    title.textContent = menuTitle || 'Add to calendar';
    menu.appendChild(title);

    if (records.length === 1) {
      const gLink = document.createElement('a');
      gLink.href = googleCalUrl(records[0]);
      gLink.target = '_blank';
      gLink.rel = 'noreferrer';
      gLink.setAttribute('role', 'menuitem');
      gLink.textContent = 'Google Calendar';
      gLink.addEventListener('click', closeCalMenu);
      menu.appendChild(gLink);
    } else {
      records.forEach(rec => {
        const gLink = document.createElement('a');
        gLink.href = googleCalUrl(rec);
        gLink.target = '_blank';
        gLink.rel = 'noreferrer';
        gLink.setAttribute('role', 'menuitem');
        gLink.textContent = `Google · ${rec.title.split(' · ')[0]}`;
        gLink.addEventListener('click', closeCalMenu);
        menu.appendChild(gLink);
      });
    }

    const icsBtn = document.createElement('button');
    icsBtn.type = 'button';
    icsBtn.setAttribute('role', 'menuitem');
    icsBtn.textContent = records.length > 1 ? 'Download all (.ics for Apple / Outlook)' : 'Apple / Outlook (.ics)';
    icsBtn.addEventListener('click', () => {
      downloadIcs(records, filename);
      closeCalMenu();
    });
    menu.appendChild(icsBtn);

    document.body.appendChild(menu);
    const rect = anchor.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const left = Math.min(
      Math.max(12, rect.left + rect.width / 2 - menuRect.width / 2),
      window.innerWidth - menuRect.width - 12
    );
    const top = window.scrollY + rect.bottom + 8;
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    openCalMenu = menu;
  }

  document.addEventListener('click', e => {
    if (openCalMenu && !openCalMenu.contains(e.target) && !e.target.closest('[data-cal-trigger]')) {
      closeCalMenu();
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeCalMenu();
  });

  function initEvents() {
    const container = $('#preWeddingEvents');
    if (!container || !Array.isArray(config.preWeddingEvents)) return;

    const allRecords = [];
    container.innerHTML = '';

    config.preWeddingEvents.forEach(ev => {
      const article = document.createElement('article');
      if (ev.theme) {
        article.style.background = ev.theme.bg;
        article.style.color = ev.theme.text;
        article.style.setProperty('--event-meta', ev.theme.meta);
        article.style.setProperty('--event-accent', ev.theme.accent);
        article.style.setProperty('--event-border', ev.theme.border);
        article.style.setProperty('--event-on-accent', ev.theme.onAccent);
        article.style.setProperty('--event-btn', ev.theme.button);
        article.style.setProperty('--event-icon', ev.theme.accent);
      }

      const iconWrap = document.createElement('span');
      iconWrap.className = 'event-icon';
      iconWrap.setAttribute('aria-hidden', 'true');
      iconWrap.innerHTML = ICONS[ev.icon] || ICONS.rings;
      article.appendChild(iconWrap);

      const h3 = document.createElement('h3');
      h3.textContent = ev.name;
      article.appendChild(h3);

      if (ev.subtitle) {
        const sub = document.createElement('small');
        sub.className = 'event-subtitle';
        sub.textContent = ev.subtitle;
        article.appendChild(sub);
      }

      const rec = buildEventRecord(ev);
      if (rec) allRecords.push(rec);

      const dateBtn = document.createElement('button');
      dateBtn.type = 'button';
      dateBtn.className = 'event-date';
      dateBtn.setAttribute('data-cal-trigger', '');
      dateBtn.innerHTML = `<span class="cal-ico" aria-hidden="true">${ICONS.calendar}</span><span>${ev.date}</span>`;
      if (rec) {
        dateBtn.addEventListener('click', e => {
          e.stopPropagation();
          showCalMenu(dateBtn, [rec], `${ev.name.toLowerCase().replace(/\W+/g, '-')}.ics`, ev.name);
        });
      }
      article.appendChild(dateBtn);

      const timeP = document.createElement('p');
      timeP.textContent = ev.time;
      article.appendChild(timeP);

      const locSmall = document.createElement('small');
      locSmall.textContent = ev.location;
      article.appendChild(locSmall);

      const actions = document.createElement('div');
      actions.className = 'event-actions';

      if (ev.mapLink) {
        const mapBtn = document.createElement('a');
        mapBtn.className = 'event-btn';
        mapBtn.href = ev.mapLink;
        mapBtn.target = '_blank';
        mapBtn.rel = 'noreferrer';
        mapBtn.textContent = 'View Location';
        actions.appendChild(mapBtn);
      }

      if (rec) {
        const calBtn = document.createElement('button');
        calBtn.type = 'button';
        calBtn.className = 'event-btn';
        calBtn.setAttribute('data-cal-trigger', '');
        calBtn.textContent = 'Save Date';
        calBtn.addEventListener('click', e => {
          e.stopPropagation();
          showCalMenu(calBtn, [rec], `${ev.name.toLowerCase().replace(/\W+/g, '-')}.ics`, ev.name);
        });
        actions.appendChild(calBtn);
      }

      article.appendChild(actions);
      container.appendChild(article);
    });

    const addAllBtn = $('#addAllCal');
    if (addAllBtn && allRecords.length) {
      addAllBtn.setAttribute('data-cal-trigger', '');
      addAllBtn.addEventListener('click', e => {
        e.stopPropagation();
        showCalMenu(addAllBtn, allRecords, 'divitha-vineeth-wedding.ics', 'All wedding celebrations');
      });
    }

    const saveDateBtn = $('#saveDateBtn');
    if (saveDateBtn && allRecords.length) {
      saveDateBtn.setAttribute('data-cal-trigger', '');
      saveDateBtn.addEventListener('click', e => {
        e.stopPropagation();
        showCalMenu(saveDateBtn, allRecords, 'divitha-vineeth-wedding.ics', 'Wedding & Reception · Jan 28 & 31');
      });
    }
  }

  /* --- Scratch to Reveal Card + Petal Shower --- */
  function launchPetalShower() {
    const host = document.createElement('div');
    host.className = 'petal-shower';
    document.body.appendChild(host);

    const colors = [
      'rgba(243, 226, 179, 0.92)',
      'rgba(216, 183, 166, 0.9)',
      'rgba(184, 138, 69, 0.88)',
      'rgba(255, 246, 227, 0.92)',
      'rgba(185, 125, 109, 0.85)'
    ];
    const petals = [];
    const w = window.innerWidth;
    const h = window.innerHeight;

    for (let i = 0; i < 48; i++) {
      const el = document.createElement('i');
      const size = 8 + Math.random() * 14;
      el.style.width = `${size}px`;
      el.style.height = `${size * 0.6}px`;
      el.style.borderRadius = '50% 0 50% 0';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.opacity = '0';
      host.appendChild(el);
      petals.push({
        el,
        x: Math.random() * w,
        y: -(Math.random() * h * 0.3 + 25),
        vx: (Math.random() - 0.5) * 1.6,
        vy: 1.3 + Math.random() * 2.4,
        rot: Math.random() * 360,
        rotV: (Math.random() - 0.5) * 4,
        sway: Math.random() * Math.PI * 2,
        swayAmp: 0.4 + Math.random() * 0.8,
        opacity: 0,
        fadeIn: true
      });
    }

    let elapsed = 0;
    const duration = 4600;
    function frame() {
      elapsed += 16;
      const progress = elapsed / duration;
      petals.forEach(p => {
        if (p.fadeIn) {
          p.opacity = Math.min(0.9, p.opacity + 0.06);
          if (p.opacity >= 0.9) p.fadeIn = false;
        }
        if (progress > 0.7) p.opacity -= 0.016;
        p.sway += 0.03;
        p.x += p.vx + Math.sin(p.sway) * p.swayAmp;
        p.y += p.vy;
        p.rot += p.rotV;
        p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`;
        p.el.style.opacity = String(Math.max(0, p.opacity));
      });
      if (progress < 1) requestAnimationFrame(frame);
      else host.remove();
    }
    requestAnimationFrame(frame);
  }

  function initScratchCard() {
    const canvas = $('#scratchCanvas');
    const card = $('#scratchCard');
    if (!canvas || !card) return;
    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    let isRevealed = false;
    let lastPoint = null;
    let maskData = null;

    function loadMask() {
      maskData = null;
      const img = new Image();
      const cw = canvas.width;
      const ch = canvas.height;
      img.onload = () => {
        if (!cw || !ch || canvas.width !== cw || canvas.height !== ch) return;
        const off = document.createElement('canvas');
        off.width = cw;
        off.height = ch;
        const octx = off.getContext('2d');
        octx.drawImage(img, 0, 0, cw, ch);
        maskData = octx.getImageData(0, 0, cw, ch).data;
      };
      img.src = './assets/images/scratch-window.png';
    }

    function paintFoil(w, h) {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#c59d5f');
      grad.addColorStop(0.3, '#e2c58e');
      grad.addColorStop(0.5, '#f4e0b5');
      grad.addColorStop(0.7, '#dfc085');
      grad.addColorStop(1, '#b68c4d');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 160; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = Math.random() * 2 + 0.35;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 232, ${Math.random() * 0.48 + 0.1})`;
        ctx.fill();
      }

      ctx.save();
      ctx.font = `600 ${Math.max(10, Math.min(w * 0.023, 15))}px "DM Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(84, 54, 28, 0.78)';
      ctx.fillText('SCRATCH TO REVEAL  ✦', w / 2, h / 2);
      ctx.restore();
    }

    function resize() {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintFoil(rect.width, rect.height);
      loadMask();
    }

    function getPoint(e) {
      const rect = canvas.getBoundingClientRect();
      const src = e.touches ? e.touches[0] : e;
      return { x: src.clientX - rect.left, y: src.clientY - rect.top };
    }

    function scratch(pt) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 52;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (lastPoint) {
        ctx.beginPath();
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      lastPoint = pt;
    }

    function revealAll() {
      if (isRevealed) return;
      isRevealed = true;
      canvas.style.opacity = '0';
      canvas.style.transform = 'scale(1.04)';
      canvas.style.pointerEvents = 'none';
      canvas.setAttribute('aria-hidden', 'true');
      card.classList.add('is-revealed');

      const note = $('#scratchNote');
      if (note) note.textContent = 'We joyfully await your presence & blessings.';

      const heading = $('#scratchHeading');
      if (heading) heading.textContent = 'Save the Date';

      const saveBtn = $('#saveDateBtn');
      if (saveBtn) saveBtn.hidden = false;

      document.dispatchEvent(new CustomEvent('invitation:date-revealed'));
      setTimeout(launchPetalShower, 260);
    }

    function checkReveal() {
      if (isRevealed || !canvas.width || !canvas.height) return;
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const hasMask = maskData && maskData.length === pixels.length;
      let cleared = 0;
      let total = 0;
      for (let i = 3; i < pixels.length; i += 16) {
        if (hasMask && maskData[i] < 128) continue;
        total++;
        if (pixels[i] === 0) cleared++;
      }
      if (total && cleared / total > 0.38) {
        revealAll();
      }
    }

    canvas.addEventListener('mousedown', e => {
      isDrawing = true;
      scratch(getPoint(e));
    });
    canvas.addEventListener('mousemove', e => {
      if (isDrawing) scratch(getPoint(e));
    });
    window.addEventListener('mouseup', () => {
      if (!isDrawing) return;
      isDrawing = false;
      lastPoint = null;
      checkReveal();
    });
    canvas.addEventListener(
      'touchstart',
      e => {
        e.preventDefault();
        isDrawing = true;
        scratch(getPoint(e));
      },
      { passive: false }
    );
    canvas.addEventListener(
      'touchmove',
      e => {
        e.preventDefault();
        if (isDrawing) scratch(getPoint(e));
      },
      { passive: false }
    );
    canvas.addEventListener('touchend', () => {
      isDrawing = false;
      lastPoint = null;
      checkReveal();
    });
    canvas.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && !isRevealed) {
        e.preventDefault();
        revealAll();
      }
    });

    resize();
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        if (!isRevealed) resize();
      }).observe(card);
    }
  }

  /* --- English / Kannada Family Details Toggle --- */
  function initLangToggle() {
    const buttons = $$('[data-lang-tab]');
    const panels = $$('[data-lang-panel]');
    if (!buttons.length || !panels.length) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.langTab;
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        panels.forEach(p => {
          p.hidden = p.dataset.langPanel !== target;
        });
      });
    });
  }

  /* --- Lightbox for Couple Photos --- */
  function initLightbox() {
    const triggers = $$('[data-lightbox-index]');
    const photos = config.media?.gallery || [];
    if (!triggers.length || !photos.length) return;

    const modal = document.createElement('div');
    modal.className = 'photo-lightbox';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Couple photo viewer');
    modal.hidden = true;
    modal.innerHTML = `
      <button type="button" class="photo-lightbox-close" aria-label="Close photo">&times;</button>
      <button type="button" class="photo-lightbox-nav prev" aria-label="Previous photo">&lsaquo;</button>
      <img src="" alt="" />
      <button type="button" class="photo-lightbox-nav next" aria-label="Next photo">&rsaquo;</button>
      <p class="photo-lightbox-caption"></p>
    `;
    document.body.appendChild(modal);

    const imgEl = modal.querySelector('img');
    const capEl = modal.querySelector('.photo-lightbox-caption');
    const closeBtn = modal.querySelector('.photo-lightbox-close');
    const prevBtn = modal.querySelector('.photo-lightbox-nav.prev');
    const nextBtn = modal.querySelector('.photo-lightbox-nav.next');
    let current = 0;

    function show(idx) {
      current = (idx + photos.length) % photos.length;
      const item = photos[current];
      imgEl.src = item.src;
      imgEl.alt = item.alt || '';
      capEl.textContent = item.caption || '';
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function hide() {
      modal.hidden = true;
      document.body.style.overflow = '';
    }

    triggers.forEach(el => {
      el.addEventListener('click', () => show(Number(el.dataset.lightboxIndex)));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          show(Number(el.dataset.lightboxIndex));
        }
      });
    });

    closeBtn.addEventListener('click', hide);
    prevBtn.addEventListener('click', e => {
      e.stopPropagation();
      show(current - 1);
    });
    nextBtn.addEventListener('click', e => {
      e.stopPropagation();
      show(current + 1);
    });
    modal.addEventListener('click', e => {
      if (e.target === modal) hide();
    });
    document.addEventListener('keydown', e => {
      if (modal.hidden) return;
      if (e.key === 'Escape') hide();
      else if (e.key === 'ArrowLeft') show(current - 1);
      else if (e.key === 'ArrowRight') show(current + 1);
    });
  }

  function init() {
    populateContent();
    initHeroAndAudio();
    initScratchCard();
    initCountdown();
    initProgramTimeline();
    initDressPalette();
    initEvents();
    initLangToggle();
    initLightbox();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
