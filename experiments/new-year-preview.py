"""Add the holiday palette comparison to a built showcase."""
from pathlib import Path
import argparse,json,re
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output',type=Path,default=root/'dist')
args=parser.parse_args()
out=args.output
for brand in ('dtf','vc'):
 name=f'new-year-{brand}-inverted.svg'
 (out/name).write_bytes((root/'exports/patterns'/name).read_bytes())
configs=[dict(number=1,name='Обратный · 13%',inverted=True,opacity='13%',header='#0B492F',headerGlow='#268257',accent='#B70D3B',
              pattern='#FE4C00',patternStart='#FE4C00',patternEnd='#4D0000',background='#FFEADB',
              gradient='radial-gradient(50% 50% at 50% 50%, #FFFAF0 40%, #FFEADB 100%)')]
configs.append({**configs[0], 'number':2, 'name':'Исходный · 14%', 'inverted':False, 'opacity':'14%'})
configs[0].update(pattern='#FF5C08', patternStart='#FF5C08', patternEnd='#701000')
for number,name,header,glow,accent,center,edge,pattern,pattern_end in [
 (3,'3. Клюква и молоко','#8D1028','#EF9072','#06452E','#FFFCF3','#F9D9D0','#E64A20','#660C24'),
 (4,'4. Красный и золото','#931808','#EBB14D','#0C4A32','#FFF9E6','#FFE2AB','#D85813','#75180C'),
 (5,'5. Бордо и крем','#64182E','#BE6877','#0B4934','#FFFCF3','#EFDACE','#C63E4B','#5E1028'),
 (6,'6. Пряничная','#78301C','#DCA356','#064830','#FFFAEF','#F1D1AE','#C45D18','#662614'),
]:
 configs.append({**configs[0], 'number':number,'name':name,'header':header,'headerGlow':glow,
                 'accent':accent,'text':'#3A2418','background':edge,
                 'pattern':pattern,'patternStart':pattern,'patternEnd':pattern_end,
                 'gradient':f'radial-gradient(50% 50% at 50% 50%, {center} 40%, {edge} 100%)',
                 'headerGradient':f'radial-gradient(84.57% 362.81% at 50% 362.81%, {glow} 0%, {header} 100%)'})

configs.append({**configs[0], 'number':7, 'name':'7. Красный бархат', 'lightSidebar':True,
                'header':'#A41728','headerGradient':'radial-gradient(84.57% 362.81% at 50% 362.81%, #D9443C 0%, #971326 100%)',
                'accent':'#06452E','background':'#8D0D21','text':'#3A2418',
                'pattern':'#FFF8E8','patternStart':'#FFF8E8','patternEnd':'#FFE6CF',
                'gradient':'radial-gradient(50% 50% at 50% 50%, #B7232D 40%, #8D0D21 100%)'})

configs=[v for v in configs if v['number'] in (1,2,3,7)]
cranberry=next(v for v in configs if v['number']==3)
cranberry['name']='Клюква · обратный 13%'
configs.insert(configs.index(cranberry)+1,{**cranberry,'number':8,'name':'Клюква · исходный 14%','inverted':False,'opacity':'14%'})
red_velvet=next(v for v in configs if v['number']==7)
red_velvet['name']='Красный бархат · обратный 13%'
configs.append({**red_velvet,'number':9,'name':'Красный бархат · исходный 14%','inverted':False,'opacity':'14%'})
green_velvet={**red_velvet,'number':10,'name':'Зелёный бархат · обратный 13%',
              'header':'#06412F','headerGradient':'radial-gradient(84.57% 362.81% at 50% 362.81%, #6DA574 0%, #06412F 100%)',
              'accent':'#9C2037','background':'#0A3C30',
              'pattern':'#FFF8E8','patternStart':'#FFF8E8','patternEnd':'#E2F4E6',
              'gradient':'radial-gradient(50% 50% at 50% 50%, #166146 40%, #0A3C30 100%)'}
configs.extend([green_velvet,{**green_velvet,'number':11,'name':'Зелёный бархат · исходный 14%','inverted':False,'opacity':'14%'}])
configs.sort(key=lambda v:(7,9,10,11,3,8,1,2).index(v['number']))

script=(root/'public/appearance.js').read_text()
setup='''
  const holidayVariants = CONFIGS;
  const holidayVariant = id => holidayVariants.find(v => id === `new-year-${v.number}` || id === `vc-new-year-${v.number}`);
  const holidayId = (brand, v) => `${brand === 'vc' ? 'vc-' : ''}new-year-${v.number}`;
  const holidayTemplate = document.querySelector('[data-appearance-theme="new-year"]');
  const holidayPanel = holidayTemplate.parentElement.cloneNode(false);
  holidayPanel.id = 'appearance-panel-holiday';
  holidayPanel.setAttribute('aria-labelledby','appearance-tab-holiday');
  holidayPanel.hidden = true;
  for (const v of holidayVariants) {
    const card = holidayTemplate.cloneNode(true);
    card.dataset.appearanceTheme = holidayId('dtf',v);
    card.querySelector('.K0bZe5rs').textContent = v.name;
    holidayPanel.append(card);
  }
  document.getElementById('appearance-theme-grid').append(holidayPanel);
  for (const id of ['new-year','vc-new-year']) document.querySelector(`[data-appearance-theme="${id}"]`).remove();
  const holidayTab = document.getElementById('appearance-tab-dtf').cloneNode(false);
  holidayTab.id = 'appearance-tab-holiday';
  holidayTab.dataset.appearanceBrand = 'holiday';
  holidayTab.textContent = 'Новогодние';
  holidayTab.setAttribute('aria-controls','appearance-panel-holiday');
  holidayTab.setAttribute('aria-selected','false');
  holidayTab.tabIndex = -1;
  document.querySelector('.appearance-brand-tabs').append(holidayTab);
  document.querySelector('.appearance-brand-tabs').setAttribute('aria-label','Раздел тем');
  document.title = '[PD] Оформление';
'''.replace('CONFIGS',json.dumps(configs,ensure_ascii=False))
script=script.replace('  const cards =',setup+'\n  const cards =',1)
anchor="  themes.set('vc-new-year', themes.get('new-year'));"
script=script.replace(anchor,anchor+'''
  for (const v of holidayVariants) {
    const base = themes.get('new-year');
    const light = {...base.modes.light,
      '--theme-color-brand-header': v.header,
      '--theme-color-background': v.background,
      '--theme-color-text-primary': v.text || base.modes.light['--theme-color-text-primary'],
      '--theme-color-accent': v.accent,
      '--theme-color-backdrop-pattern': v.pattern,
      '--theme-color-pattern-glow': v.patternStart,
      '--theme-color-pattern-gradient-end': v.patternEnd,
      '--theme-gradient-backdrop-pattern': 'radial-gradient(50% 50% at 50% 50%, var(--theme-color-backdrop-pattern) 0%, var(--theme-color-pattern-gradient-end) 100%)',
      '--theme-opacity-backdrop-pattern': v.opacity,
      '--theme-gradient-brand-header': v.headerGradient || 'radial-gradient(84.57% 362.81% at 50% 362.81%, hsl(72deg 61.2906% 62.8362%) 0%, #005A37 100%)',
    };
    const theme = {...base, modes: {...base.modes, light}};
    themes.set(holidayId('dtf',v),theme);
    themes.set(holidayId('vc',v),theme);
  }
''',1)
script=script.replace("const themeBrand = id => id.startsWith('vc-') ? 'vc' : 'dtf';", "const themeBrand = id => holidayVariant(id) ? 'holiday' : id.startsWith('vc-') ? 'vc' : 'dtf';")
script=script.replace("const storageKey = 'osnova-appearance-preview';","const storageKey = 'osnova-new-year-local-lab';")
script=script.replace("? preferences.theme : 'classic';","? preferences.theme : 'new-year-1';")
script=script.replace("dtf: 'classic', vc: 'vc-classic'","dtf: 'classic', vc: 'vc-classic', holiday: 'new-year-7'")
script=script.replace('  brandThemes[themeBrand(selectedTheme)] = selectedTheme;', '''  brandThemes[themeBrand(selectedTheme)] = selectedTheme;
  for (const brand of ['dtf','vc','holiday']) {
    if (!cards.some(card => card.dataset.appearanceTheme === brandThemes[brand] && themeBrand(brandThemes[brand]) === brand)) {
      brandThemes[brand] = brand === 'holiday' ? 'new-year-7' : brand === 'vc' ? 'vc-classic' : 'classic';
    }
  }''',1)
script=script.replace("? remembered : brand === 'vc' ? 'vc-classic' : 'classic';", "? remembered : brand === 'holiday' ? 'new-year-7' : brand === 'vc' ? 'vc-classic' : 'classic';")
script=script.replace("{ ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }", "{ ArrowLeft: (index + brandTabs.length - 1) % brandTabs.length, ArrowRight: (index + 1) % brandTabs.length, Home: 0, End: brandTabs.length - 1 }")
anchor='  function patternFor(themeId) {'
script=script.replace(anchor,"  for (const v of holidayVariants) { patternedThemes[holidayId('dtf',v)] = v.inverted ? 'new-year-dtf-inverted.svg' : patternedThemes['new-year']; patternedThemes[holidayId('vc',v)] = v.inverted ? 'new-year-vc-inverted.svg' : patternedThemes['vc-new-year']; }\n\n"+anchor)
anchor="    svg.classList.add('appearance-artwork');"
script=script.replace(anchor,'''
    if (holidayVariant(themeId)) {
      const v = holidayVariant(themeId);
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
      surface.style.cssText = `width:100%;height:100%;background:${v.gradient}`;
      surface.dataset.holidayBackground = '';
      layer.append(surface);
      svg.querySelector('.appearance-backdrop-pattern').before(layer);
    }
'''+anchor)
anchor='    const palette = themeTokens(selectedTheme, mode);'
script=script.replace(anchor,anchor+'''
    const holiday = holidayVariant(selectedTheme);
    root.toggleAttribute('data-holiday-light-sidebar', mode === 'light' && Boolean(holiday?.lightSidebar));
    document.body.style.backgroundImage = holiday ? (mode === 'light' ? holiday.gradient : 'radial-gradient(ellipse 75% 105% at 50% 50%, #48322F 0%, #302127 45%, #211B23 100%)') : '';
    document.body.style.backgroundAttachment = holiday ? 'fixed' : '';
''')
script=script.replace("root.toggleAttribute('data-muted-choice-controls', [","root.toggleAttribute('data-muted-choice-controls', [ ...holidayVariants.flatMap(v => [holidayId('dtf',v),holidayId('vc',v)]),")
anchor='      svg.style.cssText = palette;'
script=script.replace(anchor,anchor+'''
      const v = holidayVariant(id);
      if (v) svg.querySelector('.appearance-backdrop-pattern').style.fill = mode === 'light' ? `url(#holiday-pattern-${id})` : 'var(--theme-color-backdrop-pattern)';
      if (v) svg.querySelector('[data-holiday-background]').style.background = mode === 'light' ? v.gradient : 'radial-gradient(ellipse at center, #48322F, #211B23)';
''')
(out/'new-year-lab.js').write_text(script)
html=(out/'index.html').read_text()
html=re.sub(r'appearance.js\?v=\d+','new-year-lab.js?v=15',html)
html=html.replace('</head>', '''<style>
#appearance-panel-holiday { grid-template-columns: repeat(2, minmax(0, 1fr)); }
@media (min-width: 1024px) {
  #appearance-panel-holiday { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
#appearance-panel-holiday .mADoi96g { height: auto; aspect-ratio: 190 / 114; }
[data-holiday-light-sidebar] .aside--left {
  --theme-color-text-primary: #FFFFFF;
  --theme-color-text-secondary: #FFF5EE;
  --theme-color-text-tertiary: #FFF5EE;
  color: #FFFFFF;
}
[data-holiday-light-sidebar] .aside--left .RCt5iwch {
  --theme-color-text-primary: #641020;
  --theme-color-text-secondary: #641020;
  color: #641020;
}
[data-holiday-light-sidebar] .aside--left .z4vyLIzO:not(.RCt5iwch):hover {
  background-color: rgba(255,255,255,.10);
}
</style></head>''')
(out/'new-year-lab.html').write_text(html)
print(f'Built holiday comparison in {out.name}/new-year-lab.html')
