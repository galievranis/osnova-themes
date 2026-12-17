"""Tint neutral control colors without changing their luminance or alpha."""
import colorsys
import re
from literal_colors import literal_palette
from brand_palette import mix, contrast


NEUTRAL_TOKENS = tuple('--theme-color-' + name for name in (
    'field-background', 'field-background-hover', 'field-background-disabled',
    'field-border', 'field-border-opaque', 'check-background', 'check-border-disabled',
    'field-icon-disabled', 'radio-outline', 'background-secondary', 'border',
    'popover-background', 'popover-item-background-selected',
    'popover-item-background-selected-hover',
))


def channels(value):
    if re.fullmatch(r'#[\da-fA-F]{6}', value):
        return tuple(int(value[i:i+2], 16) / 255 for i in (1, 3, 5)), 1
    match = re.fullmatch(r'rgba?\(([^)]+)\)', value)
    if match:
        parts = [float(part.strip()) for part in match[1].split(',')]
        return tuple(v / 255 for v in parts[:3]), parts[3] if len(parts) == 4 else 1
    raise ValueError('Unsupported control color: ' + value)


def luminance(rgb):
    return sum((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) * w
               for v, w in zip(rgb, (.2126, .7152, .0722)))


def neutral_palette(tokens, grays, mode):
    result = dict(tokens)
    resolved = literal_palette(tokens, {**grays, **tokens})
    island, _ = channels(resolved['--theme-color-background-content'])
    minimal, _ = channels(resolved['--theme-color-button-minimal'])
    dark_fields = set()
    if mode == 'dark':
        # Preserve the showcase's existing dark field contrast in the shared source.
        ink, _ = channels(resolved['--theme-color-text-primary'])
        end = 1 if luminance(ink) > luminance(island) else 0
        for name, weight in (('field-background', .07), ('field-background-hover', .11),
                             ('field-background-disabled', .03)):
            rgb = tuple(int(v * 255 * (1 - weight) + end * 255 * weight + .5) for v in island)
            token = '--theme-color-' + name
            result[token] = '#%02X%02X%02X' % rgb
            dark_fields.add(token)
    chromatic = lambda rgb: max(rgb) - min(rgb) > 3 / 255
    anchor = minimal if chromatic(minimal) else island
    if not chromatic(anchor):
        return result
    hue, _, saturation = colorsys.rgb_to_hls(*anchor)
    saturation = min(saturation, .25)
    for name in NEUTRAL_TOKENS:
        if name not in resolved or name in dark_fields or (mode != 'dark' and 'popover-' in name):
            continue
        rgb, alpha = channels(resolved[name])
        # Keep already designed colored controls, white/black endpoints and opacity.
        if (chromatic(rgb) and name != '--theme-color-radio-outline') or max(rgb) == 0 or min(rgb) == 1:
            continue
        target = luminance(rgb)
        low, high = 0., 1.
        for _ in range(40):
            lightness = (low + high) / 2
            tinted = colorsys.hls_to_rgb(hue, lightness, saturation)
            if luminance(tinted) < target:
                low = lightness
            else:
                high = lightness
        rgb = tuple(round(v * 255) for v in tinted)
        result[name] = ('#%02X%02X%02X' % rgb if alpha == 1 else
                        'rgba(%d, %d, %d, %s)' % (*rgb, format(alpha, '.6g')))
    if mode == 'dark':
        surface = resolved['--theme-color-background-content']
        popover = mix(surface, '#000000', .08)
        selected = mix(popover, resolved['--theme-color-accent'], .08)
        shades = {
            'popover-background': popover,
            'popover-item-background-selected': selected,
            'popover-item-background-selected-hover': mix(selected, '#FFFFFF', .08),
            'border': mix(surface, '#FFFFFF', .08),
        }
        # Unselected controls are raised above both island and popover, rather
        # than reusing Classic's recessed near-black fill.
        control = next(mix(surface, '#FFFFFF', weight / 100) for weight in range(25, 101)
                       if min(contrast(mix(surface, '#FFFFFF', weight / 100), bg)
                              for bg in (surface, popover)) >= 3.1)
        shades.update({'check-background': control, 'radio-outline': control})
        result.update({'--theme-color-' + name: value for name, value in shades.items()
                       if '--theme-color-' + name in result})
    return result
