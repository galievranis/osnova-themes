/* Developer handoff: one stylesheet and one editable SVG per built-in preset. */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const cp = require('node:child_process');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
require(root + '/extension/osnova-tokens/core.js');
require(root + '/extension/osnova-tokens/css-io.js');
require(root + '/extension/osnova-tokens/preset-palettes.js');
const version = JSON.parse(fs.readFileSync(root + '/extension/osnova-tokens/manifest.json')).version;
const output = path.join(root, 'exports', `osnova-themes-${version}.zip`);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'osnova-theme-bundle-'));
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
try {
  const manifest = [];
  for (const preset of OsnovaPresetPalettes.filter(preset => preset.id.startsWith('showcase-'))) {
    const legacy = !preset.id.startsWith('showcase-');
    const platform = preset.name.startsWith('vc.ru ·') ? 'vc.ru' : 'DTF';
    const title = preset.name.replace(/^(DTF|vc\.ru) · /, '') + (legacy ? ' (старый пресет)' : '');
    if (/[\\/]/.test(title) || title === '..') throw Error('Unsafe theme name');
    const directory = path.join(work, platform, title);
    fs.mkdirSync(directory, { recursive: true });
    const changes = structuredClone({ light: preset.light, dark: preset.dark });
    const ids = ['light', 'dark'].map(mode => changes[mode]['--theme-image-pattern']).filter(Boolean);
    if (new Set(ids).size > 1) throw Error('Theme needs multiple SVG files: ' + preset.id);
    let pattern, source = null, patternName = 'pattern.svg', mime = 'image/svg+xml';
    const inlinePNG = ids[0]?.match(/^url\("data:image\/png;base64,([A-Za-z\d+/=]+)"\)$/);
    if (inlinePNG) {
      pattern = Buffer.from(inlinePNG[1], 'base64');
      patternName = 'pattern.png'; mime = 'image/png'; source = 'public/gta-production-pattern.png';
    } else if (ids.length) {
      if (!/^@pattern:[a-z0-9-]+$/.test(ids[0])) throw Error('Unknown pattern reference');
      source = 'extension/osnova-tokens/patterns/' + ids[0].slice(9) + '.svg';
      pattern = fs.readFileSync(path.join(root, source));
    } else {
      pattern = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="550" height="550" viewBox="0 0 550 550"><title>No pattern in this theme</title></svg>\n');
    }
    const embedded = `url("data:${mime};base64,${pattern.toString('base64')}")`;
    for (const mode of ['light', 'dark']) if (changes[mode]['--theme-image-pattern']) changes[mode]['--theme-image-pattern'] = embedded;
    const origin = platform === 'DTF' ? 'https://dtf.ru' : 'https://vc.ru';
    let css = OsnovaCSS.export({ origin, theme: preset.base, profileName: preset.name, changes });
    css = css.split(embedded).join(`url("./${patternName}")`);
    const header = OsnovaTokens.headerCSS(preset.base, changes);
    if (header) css += '\n/* Header icon integration used by the extension preview. */\n' + header + '\n';
    fs.writeFileSync(path.join(directory, 'theme.css'), css);
    fs.writeFileSync(path.join(directory, patternName), pattern);
    let vector = null;
    if (inlinePNG) {
      vector = fs.readFileSync(path.join(root, 'public/pattern-gta.svg'));
      fs.writeFileSync(path.join(directory, 'pattern.svg'), vector);
      fs.writeFileSync(path.join(directory, 'README.txt'),
        'GTA: theme.css использует исходный pattern.png из продакшена. Его байты сохранены без изменений.\n' +
        'pattern.svg — редактируемый вектор из исходников проекта. Он немного отличается от продового PNG.\n' +
        'SVG приложен отдельно для работы с вектором; CSS остаётся на PNG, чтобы точно сохранить вид продовой темы.\n');
    }
    manifest.push({ id: preset.id, name: preset.name, platform, legacy, baseSelector: preset.base,
      directory: platform + '/' + title, origin, patternSource: source, patternFile: patternName, patternEnabled: !!source,
      ...(vector ? { vectorFile: 'pattern.svg', vectorMatchesProduction: false, vectorSha256: sha(vector) } : {}),
      cssSha256: sha(css), patternSha256: sha(pattern) });
  }
  fs.writeFileSync(path.join(work, 'themes.json'), JSON.stringify({ extensionVersion: version, source: 'extension/osnova-tokens/preset-palettes.js', themes: manifest }, null, 2) + '\n');
  fs.writeFileSync(path.join(work, 'README.txt'), `Osnova Themes · расширение ${version}\n\n` +
    'Состав: только 20 актуальных тем (DTF · … и vc.ru · …). Старые частичные пресеты исключены.\n' +
    'Это встроенные палитры текущей версии расширения из проекта. Ручные изменения, сохранённые только в Chrome, в архив не входят.\n\n' +
    'Папки DTF и vc.ru → папка темы → theme.css и pattern.svg. У GTA дополнительно исходный pattern.png из прода и README о различиях SVG/PNG.\n' +
    'CSS содержит обе цветовые схемы. Рисунок лежит рядом и подключается относительным URL; сохраняйте соседство файлов.\n' +
    'У четырёх базовых тем без паттерна SVG прозрачный, а рисунок отключён в CSS.\n\n' +
    'Подключайте один файл темы после CSS сайта. Селекторы сохраняют базу экспорта расширения: classic или contrast.\n' +
    'При интеграции замените data-theme во всех правилах файла на идентификатор темы, принятый фронтендом.\n' +
    'В CSS включены правила цвета иконок шапки и области действия градиентного фона, используемые расширением.\n' +
    'Геометрия компонентов остаётся в CSS сайта.\n' +
    'Это пакет для фронтенда с отдельными SVG; строгий импорт расширения не принимает относительные URL и правила интеграции.\n\n' +
    'Кино / тёмная схема: пробный вариант с белым текстом основной кнопки. Общий тёмный акцент снижает контраст части Subtle-кнопок и иконок; вариант сохранён для просмотра.\n' +
    'themes.json содержит список файлов, исходные имена SVG и SHA-256 для сверки.\n');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  cp.execFileSync('python3', ['-c', 'import sys,zipfile,pathlib; root=pathlib.Path(sys.argv[1]); out=sys.argv[2]; z=zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED,compresslevel=9); [(z.write(p,p.relative_to(root).as_posix())) for p in sorted(root.rglob("*")) if p.is_file()]; z.close()', work, output]);
  console.log(JSON.stringify({ archive: output, themes: manifest.length, current: manifest.filter(x => !x.legacy).length, bytes: fs.statSync(output).size }));
} finally { fs.rmSync(work, { recursive: true, force: true }); }
