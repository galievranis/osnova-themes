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
  for (const preset of OsnovaPresetPalettes) {
    const legacy = !preset.id.startsWith('showcase-');
    const platform = preset.name.startsWith('vc.ru ·') ? 'vc.ru' : 'DTF';
    const title = preset.name.replace(/^(DTF|vc\.ru) · /, '') + (legacy ? ' (старый пресет)' : '');
    if (/[\\/]/.test(title) || title === '..') throw Error('Unsafe theme name');
    const directory = path.join(work, platform, title);
    fs.mkdirSync(directory, { recursive: true });
    const changes = structuredClone({ light: preset.light, dark: preset.dark });
    const ids = ['light', 'dark'].map(mode => changes[mode]['--theme-image-pattern']).filter(Boolean);
    if (new Set(ids).size > 1) throw Error('Theme needs multiple SVG files: ' + preset.id);
    let pattern, source = null;
    if (ids.length) {
      if (!/^@pattern:[a-z0-9-]+$/.test(ids[0])) throw Error('Unknown pattern reference');
      source = 'extension/osnova-tokens/patterns/' + ids[0].slice(9) + '.svg';
      pattern = fs.readFileSync(path.join(root, source));
    } else {
      pattern = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="550" height="550" viewBox="0 0 550 550"><title>No pattern in this theme</title></svg>\n');
    }
    const embedded = `url("data:image/svg+xml;base64,${pattern.toString('base64')}")`;
    for (const mode of ['light', 'dark']) if (changes[mode]['--theme-image-pattern']) changes[mode]['--theme-image-pattern'] = embedded;
    const origin = platform === 'DTF' ? 'https://dtf.ru' : 'https://vc.ru';
    let css = OsnovaCSS.export({ origin, theme: preset.base, profileName: preset.name, changes });
    css = css.split(embedded).join('url("./pattern.svg")');
    const header = OsnovaTokens.headerCSS(preset.base, changes);
    if (header) css += '\n/* Header icon integration used by the extension preview. */\n' + header + '\n';
    fs.writeFileSync(path.join(directory, 'theme.css'), css);
    fs.writeFileSync(path.join(directory, 'pattern.svg'), pattern);
    manifest.push({ id: preset.id, name: preset.name, platform, legacy, baseSelector: preset.base,
      directory: platform + '/' + title, origin, patternSource: source, patternEnabled: !!source,
      cssSha256: sha(css), patternSha256: sha(pattern) });
  }
  fs.writeFileSync(path.join(work, 'themes.json'), JSON.stringify({ extensionVersion: version, source: 'extension/osnova-tokens/preset-palettes.js', themes: manifest }, null, 2) + '\n');
  fs.writeFileSync(path.join(work, 'README.txt'), `Osnova Themes · расширение ${version}\n\n` +
    'Состав: 20 актуальных тем (DTF · … и vc.ru · …) и 2 прежних пресета, помеченных «старый пресет».\n' +
    'Это встроенные палитры текущей версии расширения из проекта. Ручные изменения, сохранённые только в Chrome, в архив не входят.\n\n' +
    'Папки DTF и vc.ru → папка темы → theme.css и pattern.svg.\n' +
    'CSS содержит обе цветовые схемы. SVG лежит рядом и подключается относительным URL; сохраняйте соседство файлов.\n' +
    'У четырёх базовых тем без паттерна SVG прозрачный, а рисунок отключён в CSS.\n\n' +
    'Подключайте один файл темы после CSS сайта. Селекторы сохраняют базу экспорта расширения: classic или contrast.\n' +
    'При интеграции замените data-theme во всех правилах файла на идентификатор темы, принятый фронтендом.\n' +
    'В CSS включены правила цвета иконок шапки и области действия градиентного фона, используемые расширением.\n' +
    'Геометрия компонентов остаётся в CSS сайта. Старые 2 пресета содержат частичные переопределения «Классики».\n' +
    'Это пакет для фронтенда с отдельными SVG; строгий импорт расширения не принимает относительные URL и правила интеграции.\n\n' +
    'Кино / тёмная схема: пробный вариант с белым текстом основной кнопки. Общий тёмный акцент снижает контраст части Subtle-кнопок и иконок; вариант сохранён для просмотра.\n' +
    'themes.json содержит список файлов, исходные имена SVG и SHA-256 для сверки.\n');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  cp.execFileSync('python3', ['-c', 'import sys,zipfile,pathlib; root=pathlib.Path(sys.argv[1]); out=sys.argv[2]; z=zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED,compresslevel=9); [(z.write(p,p.relative_to(root).as_posix())) for p in sorted(root.rglob("*")) if p.is_file()]; z.close()', work, output]);
  console.log(JSON.stringify({ archive: output, themes: manifest.length, current: manifest.filter(x => !x.legacy).length, bytes: fs.statSync(output).size }));
} finally { fs.rmSync(work, { recursive: true, force: true }); }
