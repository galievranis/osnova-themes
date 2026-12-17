const assert=require('node:assert/strict');require('./preset-palettes.js');require('./presets.js');
(async()=>{
 const skip=new Set(['showcase-gta','showcase-games','showcase-dtf','showcase-classic','showcase-contrast','showcase-vc-classic','showcase-vc-contrast','preset-games','preset-dtf']);
 const origin='https://vc.ru',data={},storage={async get(k){return{[k]:data[k]}},async set(v){Object.assign(data,v)}};
 let checked=0;
 for(const p of OsnovaPresetPalettes){const key=`osnova-tokens:v1:${origin}:${p.id}`;
  data[key]={light:{...p.light},dark:{...p.dark},presetRevision:p.revision,productionPaletteRevision:1,gamesSoftButtonsRevision:1,gamesSelectionRevision:1,moviesAccentRevision:2,moviesMinimalRevision:1,neutralPaletteRevision:1,menuHoverRevision:1,brandPaletteRevision:1,darkSurfacesRevision:2,skeletonPaletteRevision:1,floatingShadowRevision:1,negativeTextRevision:1,enabled:false};
  if(!skip.has(p.id))for(const mode of ['light','dark']){data[key][mode]['--theme-color-field-border-hover']='#B3D1FF';data[key][mode]['--theme-shadow-field']='0 0 0 3px #E6EFFD';}
  const before=JSON.parse(JSON.stringify(data[key]));await OsnovaPresets.ensure(storage,origin,x=>x);
  if(skip.has(p.id)){assert.deepEqual(data[key].light,before.light);assert.deepEqual(data[key].dark,before.dark);assert.equal(data[key].fieldHoverPaletteRevision,undefined);continue;}
  checked++;assert.equal(data[key].enabled,false);
  for(const m of ['light','dark']){
   assert.equal(data[key][m]['--theme-color-field-border-hover'],p[m]['--theme-color-field-border-hover']);
   assert.equal(data[key][m]['--theme-shadow-field'],'0 0 0 3px var(--theme-color-accent-subtlest)');
   assert.equal(data[key][m]['--theme-color-field-border-focus'],before[m]['--theme-color-field-border-focus']);
   assert.equal(data[key].fieldHoverPaletteBackup[m]['--theme-color-field-border-hover'],'#B3D1FF');
  }
  data[key].dark['--theme-color-field-border-hover']='#123456';await OsnovaPresets.ensure(storage,origin,x=>x);assert.equal(data[key].dark['--theme-color-field-border-hover'],'#123456');
 }
 assert.equal(checked,13);
 const legends=OsnovaPresetPalettes.find(p=>p.id==='showcase-vc-legends');for(const mode of ['light','dark']){assert.equal(legends[mode]['--theme-color-field-border-hover'],'rgba(205, 68, 0, .28)');assert.equal(legends[mode]['--theme-color-field-border-focus'],'#CD4400');}
 console.log('Passed: 13 themes / both modes repaired once, 7 excluded themes and 2 legacy presets untouched, focus and later edits preserved.');
})().catch(e=>{console.error(e);process.exitCode=1});
