/* Capture local showcase palettes using real browser states and current site CSS.
 * Requires Playwright; OSNOVA_PLAYWRIGHT_MODULE and OSNOVA_BROWSER_BIN are optional.
 */
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.OSNOVA_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
require(root + '/extension/osnova-tokens/preset-palettes.js');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.OSNOVA_BROWSER_BIN ? { executablePath: process.env.OSNOVA_BROWSER_BIN } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.route('**/*', r => r.request().url().startsWith('http://127.0.0.1:5173/') ? r.continue() : r.abort());
    await page.goto('http://127.0.0.1:5173/');
    // Disable transitions only; sample final colors rather than interpolation frames.
    await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
    const specs = await page.evaluate(() => {
      const host = document.createElement('div');
      host.id = 'audit-fixtures';
      document.getElementById('appearance-components').append(host);
      let n = 0;
      const specs = [];
      function add(component, state, html, target, pseudo, pseudoTarget, refs) {
        const id = 'audit-' + n++;
        const wrap = document.createElement('div'); wrap.id = id; wrap.innerHTML = html; host.append(wrap);
        specs.push({ component, state, id, target, pseudo: pseudo || [], pseudoTarget: pseudoTarget || target, refs });
      }
      for (const type of ['primary', 'secondary', 'minimal', 'transparent', 'subtle', 'outline', 'negative']) {
        for (const state of ['default', 'hover', 'pressed', 'disabled']) {
          const refs = type === 'negative'
            ? ['--theme-color-negative' + (state === 'hover' ? '-strong' : state === 'pressed' ? '-strongest' : ''), '--theme-color-on-negative']
            : ['--theme-color-' + (type === 'primary' ? 'accent' : 'button-' + type)];
          add('button-' + type, state, `<button class="button button--size-l button--type-${type}" ${state === 'disabled' ? 'disabled' : ''}>Кнопка</button>`, 'button', state === 'hover' ? ['hover'] : state === 'pressed' ? ['hover', 'active'] : [], 'button', refs);
        }
      }
      for (const active of [false, true]) for (const state of ['default', 'hover']) {
        add('reaction', (active ? 'selected-' : 'unselected-') + state,
          `<button class="reaction-item ${active ? 'reaction-item--active' : ''}">❤ 30</button>`, '.reaction-item', state === 'hover' ? ['hover'] : [], '.reaction-item', active
            ? ['--theme-color-accent', '--theme-color-accent-strongest', '--theme-color-on-fill']
            : ['--theme-color-button-minimal', '--theme-color-button-minimal-hover', '--theme-color-text-secondary']);
      }
      for (const state of ['default', 'hover', 'focus', 'disabled', 'invalid']) {
        add('field', state, `<div class="field field--large ${state === 'disabled' ? 'field--disabled' : state === 'invalid' ? 'field--invalid' : state === 'focus' ? 'field--focused' : ''}"><div class="field__wrapper"><div class="field__wrapper-body"><input value="Текст в поле" ${state === 'disabled' ? 'disabled' : ''}></div></div></div>`, '.field__wrapper', state === 'hover' ? ['hover'] : [], '.field__wrapper', ['--theme-color-field-background', '--theme-color-field-border', '--theme-color-text-primary']);
      }
      for (const component of ['radio', 'checkbox']) for (const checked of [false, true]) {
        for (const state of ['default', 'hover', 'focus', 'disabled', 'invalid']) {
          const classes = [component, checked && component + '--checked', state === 'disabled' && component + '--disabled', state === 'invalid' && component + '--invalid'].filter(Boolean).join(' ');
          add(component, (checked ? 'selected-' : 'unselected-') + state,
            `<label class="${classes}"><input class="${component}__input" type="${component}" ${checked ? 'checked' : ''} ${state === 'disabled' ? 'disabled' : ''}><span class="${component}__control">${component === 'checkbox' && checked ? '<span class="checkbox__icon">✓</span>' : ''}</span><span>Элемент</span></label>`, '.' + component + '__control', state === 'hover' ? ['hover'] : state === 'focus' ? ['focus'] : [], state === 'focus' ? 'input' : 'label', ['--theme-color-check-background', '--theme-color-field-border', '--theme-color-accent', '--theme-color-field-icon']);
        }
      }
      for (const shape of ['bar', 'circle']) for (const phase of ['default', 'pulse-low']) {
        add('skeleton-' + shape, phase, `<div class="skeleton-${shape}" style="width:${shape === 'bar' ? '160px' : '28px'};opacity:${phase === 'pulse-low' ? '.5' : '1'}"></div>`, '.skeleton-' + shape, [], null, ['--theme-color-border']);
      }
      add('skeleton-user-list', 'default', '<div class="user-list-skeleton"><div class="skeleton-bar" style="width:160px"></div></div>', '.skeleton-bar', [], null, ['--theme-color-media-background']);
      add('popover', 'default', '<div class="popover__surface">Поповер</div>', '.popover__surface', [], null, ['--theme-color-popover-background', '--theme-color-text-primary']);
      for (const selected of [false, true]) for (const state of ['default', 'hover', 'focus']) {
        add('menu', (selected ? 'selected-' : 'unselected-') + state,
          `<div class="context-list-option context-list-option--selectable ${selected ? 'context-list-option--selected' : ''} ${state === 'focus' ? 'context-list-option--focused' : ''}" tabindex="0"><span class="context-list-option__label">Пункт меню</span>${selected ? '<span class="context-list-option__tick">✓</span>' : ''}</div>`, '.context-list-option', state === 'hover' ? ['hover'] : [], '.context-list-option', ['--theme-color-popover-item-background-selected', '--theme-color-popover-item-background-selected-hover', '--theme-color-text-primary', '--theme-color-positive']);
      }
      return specs;
    });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root: doc } = await cdp.send('DOM.getDocument');
    // Apply pseudo states to separate fixtures, so every recorded state is real CSS.
    for (const spec of specs) if (spec.pseudo.length) {
      const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: doc.nodeId, selector: '#' + spec.id + ' ' + spec.pseudoTarget });
      await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: spec.pseudo });
    }
    const records = [];
    const presets = OsnovaPresetPalettes.filter(p => p.id.startsWith('showcase-'));
    for (const preset of presets) {
      const id = preset.id.slice(9), brand = id.startsWith('vc-') ? 'vc' : 'dtf';
      await page.locator('#appearance-tab-' + brand).click();
      await page.locator('button[data-appearance-theme="' + id + '"]').click();
      for (const mode of ['light', 'dark']) {
        await page.locator('label:has(input[name="color-mode"][value="' + mode + '"])').click();
        await page.mouse.move(0, 0);
        const states = await page.evaluate(specs => {
          const color = (el, pseudo) => {
            const s = getComputedStyle(el, pseudo);
            return { fill: s.backgroundColor, image: s.backgroundImage, text: s.color, border: s.borderTopColor, borderWidth: s.borderTopWidth, shadow: s.boxShadow, opacity: s.opacity };
          };
          const entries = specs.map(spec => {
            const wrap = document.getElementById(spec.id), el = wrap.querySelector(spec.target);
            const marker = spec.component === 'radio' && spec.state.startsWith('selected-') ? color(el, '::after').fill : spec.component === 'checkbox' && wrap.querySelector('.checkbox__icon') ? color(wrap.querySelector('.checkbox__icon')).text : spec.component === 'menu' && wrap.querySelector('.context-list-option__tick') ? color(wrap.querySelector('.context-list-option__tick')).text : null;
            return { ...spec, colors: color(el), marker, source: 'showcase-css' };
          });
          entries.push({ component: 'page', state: 'default', colors: color(document.body), source: 'showcase-css', refs: ['--theme-color-background'] });
          entries.push({ component: 'island', state: 'default', colors: color(document.getElementById('appearance-components')), source: 'showcase-css', refs: ['--theme-color-background-content'] });
          const write = document.querySelector('[data-appearance-write] > .button--type-secondary');
          if (write) entries.push({ component: 'header-secondary', state: 'default', colors: color(write), source: 'showcase-css', refs: ['--theme-color-button-secondary', '--theme-color-text-primary'] });
          return entries;
        }, specs);
        records.push({ id, name: preset.name, mode, tokens: preset[mode], states });
        if ((id === 'vc-future' && mode === 'light') || (['movies', 'games'].includes(id) && mode === 'dark')) {
          await page.locator('#audit-fixtures').evaluate(el => el.style.display = 'none');
          await page.locator('#appearance-components').screenshot({ path: root + (id === 'movies' ? '/exports/cinema-white-button-preview.png' : id === 'games' ? '/exports/games-dark-buttons-preview.png' : '/exports/future-controls.png') });
          await page.locator('#audit-fixtures').evaluate(el => el.style.display = '');
        }
      }
    }
    fs.writeFileSync(root + '/exports/theme-state-colors.json', JSON.stringify({ capturedAt: new Date().toISOString(), source: 'Local showcase, saved extension palettes; actual CSS states sampled in Chrome', records }, null, 2));
    console.log(`Captured ${records.length} palettes, ${records.reduce((n, r) => n + r.states.length, 0)} states.`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
