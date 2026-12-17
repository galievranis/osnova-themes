"""Shared brand shades for showcase themes and their extension snapshots."""
from literal_colors import literal_palette


def mix(a, b, weight):
    return '#' + ''.join(f'{round(int(a[i:i+2], 16) * (1-weight) + int(b[i:i+2], 16) * weight):02X}' for i in (1, 3, 5))


def contrast(a, b):
    def lum(c):
        parts = [int(c[i:i+2], 16)/255 for i in (1, 3, 5)]
        parts = [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in parts]
        return sum(x*w for x, w in zip(parts, (.2126, .7152, .0722)))
    low, high = sorted((lum(a), lum(b)))
    return (high+.05)/(low+.05)


def readable(color, backgrounds):
    score = lambda value: min(contrast(value, bg) for bg in backgrounds)
    if score(color) >= 3.1:
        return color
    endpoint = max(('#000000', '#FFFFFF'), key=score)
    return next((mix(color, endpoint, p/100) for p in range(1, 101)
                 if score(mix(color, endpoint, p/100)) >= 3.1), endpoint)


def brand_palette(tokens, grays):
    keys = ['accent', 'background-content']
    anchors = literal_palette({'--theme-color-'+k: tokens['--theme-color-'+k] for k in keys}, {**grays, **tokens})
    accent, island = [anchors['--theme-color-'+k] for k in keys]
    background = mix(island, accent, .08)
    distribution = mix(island, accent, .12)
    primary = readable(accent, [island, background])
    shades = {
        'primary': primary,
        'primary-bright': readable(mix(primary, '#FFFFFF', .10), [island, background]),
        'background': background,
        'distribution-background': distribution,
        'content-background': mix(island, accent, .16),
        'icon': readable(mix(island, primary, .48), [distribution]),
    }
    return {**tokens, **{'--theme-color-brand-'+key: value for key, value in shades.items()
                        if '--theme-color-brand-'+key in tokens}}
