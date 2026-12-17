"""Package legacy presets and all visible showcase themes for browser review."""
import json
import re
import shutil
import base64
from html.parser import HTMLParser
from pathlib import Path
from showcase_catalog import published_themes, FLOATING_DARK_SHADOW
from literal_colors import literal_palette
from brand_palette import brand_palette

ROOT = Path(__file__).resolve().parent.parent
catalog = {theme['id']: theme for theme in published_themes(ROOT, 'appearance-themes.json')}
presets = []
for key in ('games', 'dtf'):
    theme = catalog[key]
    modes = {}
    for mode, source in theme['modes'].items():
        tokens = {'--theme-color-background': source['--theme-color-background']}
        if key == 'games':
            for name in ('--theme-color-brand-header', '--theme-gradient-brand-header', '--theme-color-accent'):
                tokens[name] = source[name]
        color = source['--theme-color-backdrop-pattern']
        tokens['--theme-gradient-pattern'] = f'linear-gradient({color}, {color})'
        tokens['--theme-size-pattern'] = source['--theme-size-backdrop-pattern']
        tokens['--theme-opacity-pattern'] = str(float(source['--theme-opacity-backdrop-pattern'].rstrip('%')) / 100)
        tokens['--theme-image-pattern'] = f'@pattern:{key}'
        if key == 'games':
            tokens = json.loads((ROOT / 'showcase/games-extension-palette.json').read_text())[mode]
        branded = brand_palette({**source, **tokens}, theme['grays'])
        tokens.update({name: value for name, value in branded.items()
                       if name.startswith('--theme-color-brand-') and name != '--theme-color-brand-header'})
        tokens['--theme-color-on-negative'] = '#FFFFFF'
        if mode == 'dark':
            tokens['--theme-shadow-floating'] = FLOATING_DARK_SHADOW
        tokens = literal_palette(tokens)
        modes[mode] = tokens
    presets.append({'id': f'preset-{key}', 'name': theme['name'], 'base': 'classic', 'revision': 4 if key == 'games' else 2, **({'migrateModes': ['dark']} if key == 'games' else {}), **modes})
# Keep the existing hand-edited Games/DTF presets intact. Showcase snapshots use
# separate IDs so installing the catalog never replaces the user's stage edits.
class Cards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'data-appearance-theme' in attrs and 'hidden' not in attrs:
            self.ids.append(attrs['data-appearance-theme'])


cards = Cards()
cards.feed((ROOT / 'public/appearance.html').read_text())
all_themes = {theme['id']: theme for theme in published_themes(ROOT)}
all_themes.update(catalog)
all_themes['vc-contrast'] = all_themes['contrast']
all_themes['vc-new-year'] = all_themes['new-year']
script = (ROOT / 'public/appearance.js').read_text()
artwork = re.search(r'const patternedThemes = \{(.*?)\n  \};', script, re.S)[1]
patterns = dict((a or b, value) for a, b, value in re.findall(r"(?:'([^']+)'|([\w-]+)):\s*'([^']+)'", artwork))
backgrounds = {}
for key, block in re.findall(r"'([^']+)': \{(.*?)\n    \}", re.search(r'const pageGradients = \{(.*?)\n  \};', script, re.S)[1], re.S):
    backgrounds[key] = dict(re.findall(r"(light|dark): '([^']+)'", block))
css = (ROOT / 'public/appearance.css').read_text()
def css_background(selector):
    block = re.search(re.escape(selector) + r'\s*\{([^}]+)\}', css)[1]
    return re.search(r'background-image:\s*([^;]+);', block)[1]
backgrounds['music'] = {
    'light': css_background('[data-appearance-pattern="music"] > body'),
    'dark': css_background('[data-appearance-pattern="music"][data-color-mode="dark"] > body'),
}
holiday_selector = ':is([data-appearance-pattern="new-year"], [data-appearance-pattern="vc-new-year"])'
for key in ('new-year', 'vc-new-year'):
    backgrounds[key] = {
        'light': css_background(holiday_selector + ' > body'),
        'dark': css_background(holiday_selector + '[data-color-mode="dark"] > body'),
    }
standard = json.loads((ROOT / 'public/tokens.json').read_text())
known = set(standard['light']) | set(standard['dark']) | {'--theme-gradient-brand-header', '--theme-color-header-icon'}
field_review_excluded = {'gta', 'games', 'dtf', 'classic', 'contrast', 'vc-classic', 'vc-contrast'}
for key in cards.ids:
    theme = all_themes[key]
    modes = {}
    for mode, source in theme['modes'].items():
        source = dict(source)
        if theme.get('productionPalette'):
            snapshot = json.loads((ROOT / 'showcase' / theme['productionPalette']).read_text())[mode]
            modes[mode] = {**snapshot, '--theme-image-pattern': 'url("data:image/png;base64,' +
                           base64.b64encode((ROOT / 'public/gta-production-pattern.png').read_bytes()).decode() + '")'}
            continue
        source.setdefault('--theme-color-header-icon', 'var(--theme-color-text-primary)')
        # Resolve helper colors before dropping showcase-only token names.
        needed = {name: value for name, value in source.items() if name in known and
                  (not name.startswith('--theme-shadow-') or (mode == 'dark' and name == '--theme-shadow-floating')
                   or (key not in field_review_excluded and name == '--theme-shadow-field'))}
        literals = literal_palette(needed, {**theme['grays'], **source})
        if key in backgrounds:
            # A background shorthand value carries its original solid fallback.
            literals['--theme-color-background'] = backgrounds[key][mode] + ' ' + literals['--theme-color-background']
        if key in patterns:
            literals['--theme-display-pattern'] = 'block'
            filename = patterns[key].split('?')[0].split('#')[0]
            target = ROOT / f'extension/osnova-tokens/patterns/showcase-{key}.svg'
            shutil.copyfile(ROOT / 'public' / filename, target)
            if key == 'vc-legends':
                # The showcase targets #mask to disable the standalone SVG opacity.
                target.write_text(re.sub(r'<style>.*?</style>', '', target.read_text(), flags=re.S))
            color = source['--theme-color-backdrop-pattern']
            gradient = source.get('--theme-gradient-backdrop-pattern', f'linear-gradient({color}, {color})')
            if key in ('new-year', 'vc-new-year') and mode == 'dark':
                gradient = f'linear-gradient({color}, {color})'
            literals.update(literal_palette({'--theme-gradient-pattern': gradient}, {**theme['grays'], **source}))
            literals['--theme-image-pattern'] = f'@pattern:showcase-{key}'
            literals['--theme-size-pattern'] = '550px'
            literals['--theme-opacity-pattern'] = '0.15' if mode == 'dark' else '0.13' if key in ('new-year', 'vc-new-year') else '0.12'
        else:
            literals['--theme-display-pattern'] = 'none'
            literals['--theme-opacity-pattern'] = '0'
        modes[mode] = literals
    brand = 'vc.ru' if key.startswith('vc-') else 'DTF'
    presets.append({'id': f'showcase-{key}', 'name': f"{brand} · {'Контрастная' if key in ('contrast', 'vc-contrast') else theme['name']}",
                    **({'productionPalette': theme['productionPalette']} if theme.get('productionPalette') else {}),
                    'base': 'contrast' if key in ('contrast', 'vc-contrast') else 'classic',
                    'revision': 1, **modes})

output = ROOT / 'extension/osnova-tokens/preset-palettes.js'
output.write_text('// Generated by scripts/package_extension_presets.py from the saved appearance catalog.\n'
                  'globalThis.OsnovaPresetPalettes = ' + json.dumps(presets, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
print('Packaged saved appearance themes: ' + ', '.join(item['name'] for item in presets))
