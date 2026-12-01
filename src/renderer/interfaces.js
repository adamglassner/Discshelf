'use strict';
/* Interfaces: whole looks for DiscHawk, not just colors. Each one moves the window's parts around
   (player on top or at the bottom, where search and the shuffle buttons live), adds the pieces that
   app is known for (iTunes' tab bar, Windows Media Player's feature taskbar, HawkLine's sidebar) and
   names the menus the way that app did. interfaces.css holds the layouts. */
window.DSModules = window.DSModules || {};
window.DSModules.interfaces = (ctx) => {
  const { $, esc, I, state } = ctx;

  const LIST = [
    {
      id: 'bytehawk', name: 'ByteHawk Default', blurb: 'HawkLine: the Bytehawk Studio look, with the menu on the left like our other apps.',
      modes: ['light', 'dark'], accent: true, menus: null,
    },
    {
      id: 'songbird', name: 'Songbird', blurb: 'Mozilla Songbird: glossy controls, the service pane and the filter panes.',
      modes: ['dark', 'light'], modeNames: { dark: 'Charcoal', light: 'Silver' },
      menus: [['file', 'File'], ['view', 'View'], ['playback', 'Controls'], ['tools', 'Tools'], ['help', 'Help']],
    },
    {
      id: 'itunes-modern', name: 'iTunes Modern', blurb: 'iTunes 12: the LCD up top, the Library / For You / Radio tabs and a clean sidebar.',
      modes: ['light', 'dark'], artPane: false,
      menus: [['file', 'File'], ['view', 'View'], ['playback', 'Controls'], ['tools', 'Tools'], ['help', 'Help']],
    },
    {
      id: 'itunes-classic', name: 'iTunes Classic', blurb: 'iTunes 7 to 10: brushed metal, round buttons, the source list and the bottom bar.',
      modes: ['light'],
      menus: [['file', 'File'], ['view', 'View'], ['playback', 'Controls'], ['tools', 'Advanced'], ['help', 'Help']],
    },
    {
      id: 'wmp-modern', name: 'Windows Media Player Modern', short: 'WMP Modern', blurb: 'Windows Media Player 12 (Windows 7): the breadcrumb bar, the Play tab and glass controls along the bottom.',
      modes: ['light'], artPane: false, listPane: true,
      menus: [['file', 'File'], ['view', 'View'], ['playback', 'Play'], ['tools', 'Tools'], ['help', 'Help']],
    },
    {
      id: 'wmp-classic', name: 'Windows Media Player Classic', short: 'WMP Classic', blurb: 'Windows Media Player 9 (Windows XP): the blue feature taskbar and round controls.',
      modes: ['light'], artPane: false,
      menus: [['file', 'File'], ['view', 'View'], ['playback', 'Play'], ['tools', 'Tools'], ['help', 'Help']],
    },
    {
      id: 'realplayer', name: 'RealPlayer', blurb: 'RealPlayer 8: graphite metal, big round buttons, the clip info display and the Channels bar.',
      modes: ['light'], artPane: false,
      menus: [['file', 'File'], ['view', 'View'], ['playback', 'Play'], ['tools', 'Favorites'], ['help', 'Help']],
    },
    {
      id: 'realone', name: 'RealOne', blurb: 'RealOne Player: dark charcoal and blue, the tabs up top and the Now Playing list on the right.',
      modes: ['dark'], artPane: false, listPane: true,
      menus: [['file', 'File'], ['view', 'View'], ['playback', 'Play'], ['tools', 'Tools'], ['help', 'Help']],
    },
  ];
  const byId = new Map(LIST.map((u) => [u.id, u]));
  const current = () => byId.get(state.settings.style) || LIST[0];

  // ---------------------------------------------------------------- moving parts around

  const homes = new Map(); // element -> comment marking where it normally lives
  function remember(el) {
    if (!el || homes.has(el)) return;
    const mark = document.createComment(`home of ${el.id || el.className}`);
    el.parentNode.insertBefore(mark, el);
    homes.set(el, mark);
  }
  function goHome(el) { const m = homes.get(el); if (m && el.previousSibling !== m) m.parentNode.insertBefore(el, m.nextSibling); }
  function moveTo(el, parent, before = null) { remember(el); if (el.parentNode !== parent || (before && el.nextSibling !== before)) parent.insertBefore(el, before); }

  // ---------------------------------------------------------------- the extra pieces each interface adds

  const mark = '<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="13" cy="14" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="13" cy="14" r="2.6" fill="var(--accent)"/><path d="M2.5 27.5h27M26 5v22.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  function build() {
    const app = $('#app');
    const el = (tag, id, cls, html = '') => { const e = document.createElement(tag); e.id = id; e.className = cls; e.innerHTML = html; return e; };

    // Name the sidebar sections so interfaces can leave out the ones their app never had.
    $('#playlist-list').closest('.side-section').classList.add('sec-playlists');
    $('#tool-list').closest('.side-section').classList.add('sec-tools');
    $('#folder-list').closest('.side-section').classList.add('sec-folders');

    // HawkLine: logo at the top of the sidebar, page title + menu button in the title bar, light/dark in the sidebar footer.
    $('#sidebar').prepend(el('div', 'hl-brand', 'ui-only hl', `${mark}<span>DiscHawk</span>`));
    const tb = $('#titlebar');
    tb.querySelector('.brand').after(el('div', 'hl-title', 'ui-only hl', ''));
    tb.append(el('button', 'hl-menu', 'ui-only hl hl-menubtn', `${I.menu}<span>Menu</span>`));
    $('#hl-menu').type = 'button';
    $('.side-actions').prepend(el('button', 'hl-mode', 'side-item ui-only hl', ''));
    $('#hl-mode').type = 'button';

    // iTunes 12: the media picker and the Library / For You / Radio tabs under the player.
    app.insertBefore(el('nav', 'it-nav', 'ui-only itm', `
      <div class="it-left"><button type="button" class="it-arrow" data-cmd="back" title="Back" aria-label="Back">${I.chevronLeft}</button><button type="button" class="it-arrow" data-cmd="forward" title="Forward" aria-label="Forward">${I.chevronRight}</button>
        <button type="button" class="it-picker" data-go="music">${I.music}<span>Music</span></button></div>
      <div class="it-tabs" role="tablist"><button type="button" role="tab" data-go="music">Library</button><button type="button" role="tab" data-go="stats">For You</button><button type="button" role="tab" data-go="albums">Browse</button><button type="button" role="tab" data-go="radio">Radio</button></div>
      <div class="it-right"></div>`), $('#main'));

    // iTunes 7–10: the buttons along the bottom bar.
    $('#statusbar').prepend(el('div', 'itc-left', 'ui-only itc', `<button type="button" class="itc-btn" data-cmd="newPlaylist" title="New playlist" aria-label="New playlist">${I.plus}</button>`));
    $('#statusbar').append(el('div', 'itc-right', 'ui-only itc', `<button type="button" class="itc-btn" data-cmd="showArtPane" title="Show or hide artwork" aria-label="Artwork">${I.image}</button><button type="button" class="itc-btn" data-cmd="equalizer" title="Equalizer" aria-label="Equalizer">${I.eq}</button><button type="button" class="itc-btn" data-cmd="visualizer" title="Visualizer" aria-label="Visualizer">${I.viz}</button>`));

    // WMP 12: breadcrumb + Play / Lyrics / Up Next tabs, then the command bar with search.
    app.insertBefore(el('div', 'wm-top', 'ui-only wmm', `
      <div class="wm-crumbs" id="wm-crumbs"></div>
      <div class="wm-tabs" role="tablist"><button type="button" data-cmd="toggleQueue">Play</button><button type="button" data-cmd="showLyrics">Lyrics</button><button type="button" data-cmd="visualizer">Now Playing</button></div>`), $('#main'));
    app.insertBefore(el('div', 'wm-tools', 'ui-only wmm', `
      <button type="button" class="wm-tool" data-cmd="addMusic">Organize<span class="dd">▾</span></button>
      <button type="button" class="wm-tool" data-cmd="newPlaylist">Create playlist<span class="dd">▾</span></button>
      <span class="wm-sep"></span><span class="wm-spacer"></span>`), $('#main'));

    // WMP 9: the blue feature taskbar down the left, and a header over the library.
    app.insertBefore(el('nav', 'wc-taskbar', 'ui-only wmc', [
      ['visualizer', 'Now Playing'], ['music', 'Media Library'], ['albums', 'Albums'], ['artists', 'Artists'],
      ['radio', 'Radio Tuner'], ['stats', 'Statistics'], ['missing', 'Info Center'], ['settings', 'Skin Chooser'],
    ].map(([go, label]) => `<button type="button" class="wc-feature" ${go === 'visualizer' ? 'data-cmd="visualizer"' : `data-go="${go}"`}>${esc(label)}</button>`).join('')
      + '<div class="wc-logo">' + mark + '<span>DiscHawk</span></div>'), $('#main'));
    app.insertBefore(el('div', 'wc-head', 'ui-only wmc', '<span class="wc-head-title" id="wc-head-title">Media Library</span><span class="wc-spacer"></span>'), $('#main'));

    // RealPlayer 8: the clip info labels in the display, and the Channels bar under the player.
    $('.fp-main').prepend(el('div', 'rp-labels', 'ui-only rp', '<span>Title:</span><span>Author:</span>'));
    app.insertBefore(el('nav', 'rp-channels', 'ui-only rp', ''), $('#main'));

    // RealOne: the tabs across the top.
    app.insertBefore(el('nav', 'ro-tabs', 'ui-only ro', `
      <div class="ro-tablist" role="tablist">${[['music', 'My Library'], ['albums', 'Albums'], ['artists', 'Artists'], ['radio', 'Radio'], ['stats', 'Guide']]
        .map(([go, l]) => `<button type="button" role="tab" data-go="${go}">${esc(l)}</button>`).join('')}</div>
      <button type="button" class="ro-np" data-cmd="toggleQueue">${I.queue}<span>Now Playing</span></button>`), $('#main'));

    // Stop button: the Windows Media Player and Real interfaces have one.
    const stop = el('button', 'btn-stop', 'tbtn ui-only wm', I.stop);
    stop.type = 'button'; stop.title = 'Stop'; stop.setAttribute('aria-label', 'Stop');
    $('#btn-prev').before(stop);

    // One click handler for all of them.
    document.addEventListener('click', (e) => {
      const b = e.target.closest('.ui-only [data-go], .ui-only[data-go], .ui-only [data-cmd], .ui-only[data-cmd], .ui-only [data-channel]');
      if (!b) return;
      if (b.dataset.go) { ctx.setView(b.dataset.go); return; }
      const c = b.dataset.cmd;
      if (b.dataset.channel !== undefined) { const favs = state.settings.radioFavorites || []; const st = favs[parseInt(b.dataset.channel, 10)]; if (st) ctx.playRadio(st, favs); return; }
      if (c === 'back' || c === 'forward') { ctx.historyStep(c === 'back' ? -1 : 1); return; }
      if (c === 'showArtPane') { ctx.runCommand({ name: 'showArtPane', arg: !ctx.artVisible() }); return; }
      if (c === 'addMusic') { ctx.api.popupMenu('file', b.getBoundingClientRect().left, b.getBoundingClientRect().bottom + 2); return; }
      ctx.runCommand({ name: c, arg: c === 'newPlaylist' ? [] : undefined });
    });
    $('#btn-stop').addEventListener('click', () => ctx.runCommand({ name: 'stop' }));
    $('#hl-menu').addEventListener('click', (e) => { const r = e.currentTarget.getBoundingClientRect(); ctx.api.popupMenu('main', r.left, r.bottom + 2); });
    $('#hl-mode').addEventListener('click', () => {
      const dark = document.documentElement.dataset.theme.endsWith('dark');
      ctx.setAppearance({ theme: dark ? 'light' : 'dark' });
    });
  }

  // ---------------------------------------------------------------- applying an interface

  function arrange(id) {
    const search = $('#search').closest('.search');
    const app = $('#app');
    // Start from the normal layout every time.
    for (const el of homes.keys()) goHome(el);
    if (id === 'bytehawk') {
      moveTo($('#sidebar'), app, $('#main'));
      moveTo(search, $('#sidebar'), $('#hl-brand').nextSibling);
    } else if (id === 'itunes-classic') {
      moveTo($('#btn-shuffle'), $('#itc-left'));
      moveTo($('#btn-repeat'), $('#itc-left'));
      moveTo($('#artpane'), $('#sidebar'), $('.side-actions'));
    } else if (id === 'wmp-modern') {
      moveTo(search, $('#wm-tools'));
    } else if (id === 'wmp-classic') {
      moveTo(search, $('#wc-head'));
    } else if (id === 'realone') {
      moveTo(search, $('#ro-tabs'), $('#ro-tabs .ro-np'));
    }
  }

  function renderMenus(u) {
    const bar = $('.menubar');
    const menus = u.menus || [];
    bar.innerHTML = menus.map(([m, label]) => `<button type="button" data-menu="${m}">${esc(label)}</button>`).join('');
  }

  /** Sets the interface and light/dark from the settings. Returns the theme name for the colors. */
  function apply(dark) {
    const u = current();
    const mode = u.modes.includes(dark ? 'dark' : 'light') ? (dark ? 'dark' : 'light') : u.modes[0];
    const root = document.documentElement;
    if (root.dataset.ui !== u.id) {
      root.dataset.ui = u.id;
      arrange(u.id);
      renderMenus(u);
    }
    root.dataset.theme = `${u.id}-${mode}`;
    if ($('#hl-mode')) $('#hl-mode').innerHTML = mode === 'dark' ? `${I.sun}<span class="label">Light mode</span>` : `${I.moon}<span class="label">Dark mode</span>`;
    onView();
    return u;
  }

  /** Keeps the page titles, tabs and breadcrumbs in step with the view that's showing. */
  function onView() {
    const v = state.view || 'music';
    const label = ctx.viewLabel(v);
    const hl = $('#hl-title');
    if (hl) hl.textContent = label;
    const crumbs = $('#wm-crumbs');
    if (crumbs) {
      const area = v === 'radio' ? 'Radio' : ['stats', 'dupes', 'missing', 'settings', 'version'].includes(v) ? 'Tools' : v.startsWith('pl:') ? 'Playlists' : 'Music';
      crumbs.innerHTML = `<span>Library</span><b>›</b><span>${esc(area)}</span><b>›</b><span class="here">${esc(label)}</span>`;
    }
    const wch = $('#wc-head-title');
    if (wch) wch.textContent = v === 'radio' ? 'Radio Tuner' : v === 'settings' ? 'Skin Chooser & Options' : `Media Library · ${label}`;
    const tab = v === 'radio' ? 'radio' : v === 'stats' ? 'stats' : v === 'albums' ? 'albums' : 'music';
    for (const b of document.querySelectorAll('#it-nav .it-tabs [data-go]')) b.setAttribute('aria-selected', String(b.dataset.go === tab));
    for (const b of document.querySelectorAll('#ro-tabs [data-go]')) b.setAttribute('aria-selected', String(b.dataset.go === v || (b.dataset.go === 'music' && tab === 'music' && v !== 'stats')));
    renderChannels();
    for (const b of document.querySelectorAll('#wc-taskbar [data-go]')) {
      const on = b.dataset.go === v || (b.dataset.go === 'music' && !['albums', 'artists', 'radio', 'stats', 'missing', 'settings', 'dupes', 'version'].includes(v));
      b.classList.toggle('on', on);
    }
  }

  /** RealPlayer's Channels bar: your radio favorites as preset buttons, then the library. */
  function renderChannels() {
    const bar = $('#rp-channels');
    if (!bar || document.documentElement.dataset.ui !== 'realplayer') return;
    const favs = (state.settings.radioFavorites || []).slice(0, 8);
    const playing = state.radio && state.radio.station.id;
    bar.innerHTML = `<span class="rp-ch-label">Channels</span>${favs.length
      ? favs.map((s, i) => `<button type="button" class="rp-ch${s.id === playing ? ' on' : ''}" data-channel="${i}" title="${esc(s.name)}">${s.favicon ? `<img src="${esc(s.favicon)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<span>${esc(s.name)}</span></button>`).join('')
      : '<button type="button" class="rp-ch empty" data-go="radio"><span>Star radio stations to put them here</span></button>'}
      <span class="rp-ch-gap"></span>
      ${[['music', 'Songs'], ['albums', 'Albums'], ['artists', 'Artists'], ['radio', 'Radio']].map(([go, l]) => `<button type="button" class="rp-ch lib${state.view === go ? ' on' : ''}" data-go="${go}"><span>${l}</span></button>`).join('')}`;
  }

  return { LIST, byId, current, build, apply, onView, renderChannels };
};
