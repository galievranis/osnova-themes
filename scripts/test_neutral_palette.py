"""Palette invariants: preserve gray hierarchy, alpha and designed tinted colors."""
import unittest
from pathlib import Path
from literal_colors import literal_palette
from neutral_palette import neutral_palette, channels, luminance, NEUTRAL_TOKENS
from showcase_catalog import published_themes


class NeutralPaletteTest(unittest.TestCase):
    def test_radio_outline_follows_blue_theme_instead_of_nearly_gray_purple(self):
        base = {'--theme-color-background-content': '#F7FAFF', '--theme-color-text-primary': '#201C24',
                '--theme-color-button-minimal': '#EDF0F8', '--theme-color-radio-outline': '#89878B'}
        result = neutral_palette(base, {}, 'light')
        old, _ = channels(base['--theme-color-radio-outline'])
        new, _ = channels(result['--theme-color-radio-outline'])
        self.assertGreater(new[2], new[0])
        self.assertLess(abs(luminance(old) - luminance(new)), .004)

    def test_neutral_design_and_tinted_controls_survive(self):
        base = {'--theme-color-background-content': '#FFFFFF', '--theme-color-text-primary': '#222222',
                '--theme-color-button-minimal': '#F2F2F2', '--theme-color-field-background': '#EDEDED',
                '--theme-color-field-border': 'rgba(0, 0, 0, .03)'}
        self.assertEqual(neutral_palette(base, {}, 'light'), base)
        tinted = {**base, '--theme-color-button-minimal': '#F4F0F9',
                  '--theme-color-check-background': '#EEE5FA'}
        result = neutral_palette(tinted, {}, 'light')
        self.assertEqual(result['--theme-color-check-background'], '#EEE5FA')
        self.assertEqual(result['--theme-color-field-border'], base['--theme-color-field-border'])
        old, alpha = channels(base['--theme-color-field-background'])
        new, new_alpha = channels(result['--theme-color-field-background'])
        self.assertLess(abs(luminance(old) - luminance(new)), .004)
        self.assertEqual(alpha, new_alpha)
        self.assertGreater(max(new) - min(new), 3 / 255)
        self.assertEqual(set(base), set(neutral_palette(base, {}, 'light')))

    def test_tint_never_adds_tokens_or_changes_component_mappings(self):
        root = Path(__file__).resolve().parents[1]
        for catalog in ['themes.json', 'appearance-themes.json']:
            for theme in published_themes(root, catalog):
                for mode, tokens in theme['modes'].items():
                    if theme.get('productionPalette'):
                        continue
                    once = neutral_palette(tokens, theme['grays'], mode)
                    self.assertEqual(set(once), set(tokens))
                    self.assertTrue(all(once[k] == tokens[k] for k in tokens if k not in NEUTRAL_TOKENS))
                    literals = literal_palette(once, {**theme['grays'], **once})
                    self.assertTrue(all(channels(literals[k])[1] >= 0 for k in NEUTRAL_TOKENS if k in literals))


if __name__ == '__main__':
    unittest.main()
