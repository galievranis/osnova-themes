"""Add the selected holiday theme artwork to a built showcase."""
from pathlib import Path
import argparse,re
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output',type=Path,default=root/'dist')
args=parser.parse_args()
out=args.output
for brand in ('dtf','vc'):
 name=f'new-year-{brand}-inverted.svg'
 (out/name).write_bytes((root/'public'/name).read_bytes())
script=(root/'public/appearance.js').read_text()
setup="""
  const holidayAppearance = id => ['new-year','vc-new-year'].includes(id);
  const holidayBackground = mode => mode === 'light'
    ? 'radial-gradient(50% 50% at 50% 50%, #FFFAF0 40%, #FFEADB 100%)'
    : 'radial-gradient(50% 50% at 50% 50%, #201319 0%, #120D11 100%)';
"""
script=script.replace('  const cards =',setup+'\n  const cards =',1)
script=script.replace("const storageKey = 'osnova-appearance-preview';","const storageKey = 'osnova-new-year-local-lab';")
script=script.replace("? preferences.theme : 'classic';","? preferences.theme : 'new-year';")
script=script.replace('  brandThemes[themeBrand(selectedTheme)] = selectedTheme;', """  brandThemes[themeBrand(selectedTheme)] = selectedTheme;
  for (const brand of ['dtf','vc']) {
    if (!cards.some(card => card.dataset.appearanceTheme === brandThemes[brand] && themeBrand(brandThemes[brand]) === brand)) {
      brandThemes[brand] = brand === 'vc' ? 'vc-new-year' : 'new-year';
    }
  }""",1)
anchor="    svg.classList.add('appearance-artwork');"
script=script.replace(anchor,'''
    if (holidayAppearance(themeId)) {
      const patternGradientId = `holiday-pattern-${themeId}`;
      const radial = document.createElementNS(svg.namespaceURI, 'radialGradient');
      radial.id = patternGradientId;
      for (const [offset, color] of [['0%','var(--theme-color-backdrop-pattern)'],['100%','var(--theme-color-pattern-gradient-end)']]) {
        const stop = document.createElementNS(svg.namespaceURI, 'stop');
        stop.setAttribute('offset',offset); stop.setAttribute('stop-color',color); radial.append(stop);
      }
      svg.querySelector('defs').append(radial);
      svg.querySelector('.appearance-backdrop-pattern').style.fill = `url(#${patternGradientId})`;
      const layer = document.createElementNS(svg.namespaceURI, 'foreignObject');
      layer.setAttribute('x','0'); layer.setAttribute('y','36');
      layer.setAttribute('width','190'); layer.setAttribute('height','78');
      layer.setAttribute('pointer-events','none');
      const surface = document.createElement('div');
      surface.style.cssText = `width:100%;height:100%;background:${holidayBackground('light')}`;
      surface.dataset.holidayBackground = '';
      layer.append(surface);
      svg.querySelector('.appearance-backdrop-pattern').before(layer);
    }
'''+anchor)
anchor='    const palette = themeTokens(selectedTheme, mode);'
script=script.replace(anchor,anchor+'''
    const holiday = holidayAppearance(selectedTheme);
    document.body.style.backgroundImage = holiday ? holidayBackground(mode) : '';
    document.body.style.backgroundAttachment = holiday || pageGradients[selectedTheme] ? 'fixed' : '';
''')
anchor='      svg.style.cssText = palette;'
script=script.replace(anchor,anchor+'''
      const v = holidayAppearance(id);
      if (v) svg.querySelector('.appearance-backdrop-pattern').style.fill = mode === 'light' ? `url(#holiday-pattern-${id})` : 'var(--theme-color-backdrop-pattern)';
      if (v) svg.querySelector('[data-holiday-background]').style.background = holidayBackground(mode);
''')
script=script.replace("pageGradients[selectedTheme]?.[mode] || '';", "pageGradients[selectedTheme]?.[mode] || (holidayAppearance(selectedTheme) ? holidayBackground(mode) : '');")
(out/'new-year-lab.js').write_text(script)
html=(out/'index.html').read_text()
html=re.sub(r'appearance.js\?v=\d+','new-year-lab.js?v=27',html)
(out/'new-year-lab.html').write_text(html)
print(f'Built selected holiday theme in {out.name}/new-year-lab.html')
