const assert = require('node:assert/strict');
const fs = require('node:fs');
require('./core.js');
require('./css-io.js');
require('./preset-palettes.js');
require('./presets.js');
(async () => {
  const origin = 'https://vc.ru';
  const data = {};
  const storage = { async get(key) { return { [key]: data[key] }; }, async set(update) { Object.assign(data, update); } };
  const source = fs.readFileSync(`${__dirname}/../../public/appearance.js`, 'utf8');
  const sourceCSS = fs.readFileSync(`${__dirname}/../../public/appearance.css`, 'utf8');
  for (const id of ['vc-future', 'vc-transport', 'vc-market', 'vc-science', 'music', 'new-year', 'vc-new-year']) {
    const preset = OsnovaPresetPalettes.find(p => p.id === `showcase-${id}`);
    const block = source.match(new RegExp(`'${id}': \\{([\\s\\S]*?)\\n    \\}`))?.[1];
    const key = `osnova-tokens:v1:${origin}:${preset.id}`;
    data[key] = { enabled: false, light: {}, dark: {} };
    for (const mode of ['light', 'dark']) {
      const selector = (id === 'music' ? '[data-appearance-pattern="music"]' : ':is([data-appearance-pattern="new-year"], [data-appearance-pattern="vc-new-year"])') + (mode === 'dark' ? '[data-color-mode="dark"]' : '') + ' > body';
      const gradient = block ? block.match(new RegExp(`${mode}: '([^']+)'`))[1] : sourceCSS.split(selector + ' {')[1].split('}')[0].match(/background-image:\s*([^;]+);/)[1];
      const value = preset[mode]['--theme-color-background'];
      assert.ok(value.startsWith(gradient + ' '), 'extension uses exact showcase gradient');
      const solid = value.match(/#[a-f\d]{6}$/i)[0];
      data[key][mode] = { '--theme-color-background': solid, '--theme-color-accent': '#123456' };
      const changes = { [mode]: { '--theme-color-background': value } };
      const css = OsnovaCSS.export({ origin, theme: 'classic', changes, browserColors: { light: '#123456' } });
      assert.deepEqual(OsnovaCSS.import(css, origin).changes[mode], changes[mode]);
      assert.deepEqual(OsnovaCSS.import(css.replaceAll(' background-attachment: fixed !important;', ''), origin).changes[mode], changes[mode], 'previous exports remain importable');
      assert.match(css, /body > \* \{ --theme-color-background: #[a-f\d]{6} !important;/i);
      assert.throws(() => OsnovaCSS.import(css.replace('body > *', 'body > div'), origin), /правила фона/);
      assert.throws(() => OsnovaTokens.css('classic', { [mode]: { '--theme-color-background': gradient } }), /подложка/);
    }
    await OsnovaPresets.ensure(storage, origin, x => x);
    for (const mode of ['light', 'dark']) {
      assert.equal(data[key][mode]['--theme-color-background'], preset[mode]['--theme-color-background']);
      assert.equal(data[key][mode]['--theme-color-accent'], '#123456');
    }
    assert.equal(data[key].enabled, false);
    data[key].light['--theme-color-background'] = '#ABCDEF';
    await OsnovaPresets.ensure(storage, origin, x => x);
    assert.equal(data[key].light['--theme-color-background'], '#ABCDEF', 'later manual edits survive');
    delete data[key].pageGradientRevision;
    await OsnovaPresets.ensure(storage, origin, x => x);
    assert.equal(data[key].light['--theme-color-background'], '#ABCDEF', 'migration preserves custom background');
  }
  console.log('Passed: exact showcase gradients, solid descendant fallback, guarded CSS round trip and safe profile migration.');
})().catch(error => { console.error(error); process.exitCode = 1; });
