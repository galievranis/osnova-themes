const assert=require('node:assert/strict');require('./preset-palettes.js');require('./presets.js');
(async()=>{
 const names=['background-selected','background-selected-hover','background-highlight','filter-field-background-selected','popover-item-background-selected','popover-item-background-selected-hover','button-subtle','button-subtle-hover','button-subtle-pressed','button-transparent-hover','button-transparent-pressed','accent-subtle','accent-subtlest','accent-tint'].map(n=>'--theme-color-'+n);
 const origin='https://vc.ru',data={},storage={async get(k){return{[k]:data[k]}},async set(v){Object.assign(data,v)}};
 for(const id of ['preset-games','showcase-games']){
  const p=OsnovaPresetPalettes.find(p=>p.id===id),d=p.dark,key=`osnova-tokens:v1:${origin}:${id}`;
  assert.equal(d['--theme-color-background-selected'],d['--theme-color-button-minimal']);assert.equal(d['--theme-color-popover-item-background-selected'],d['--theme-color-button-minimal']);assert.equal(d['--theme-color-popover-item-background-selected-hover'],d['--theme-color-button-subtle-hover']);assert.equal(d['--theme-color-accent'],'#C4FF38');
  data[key]={presetRevision:p.revision,gamesSoftButtonsRevision:1,darkSurfacesRevision:2,neutralPaletteRevision:1,menuHoverRevision:1,brandPaletteRevision:1,skeletonPaletteRevision:1,negativeTextRevision:1,floatingShadowRevision:1,enabled:false,light:{'--theme-color-accent':'#123456'},dark:Object.fromEntries(names.map(n=>[n,'#3E4138']))};
  await OsnovaPresets.ensure(storage,origin,x=>x);
  for(const n of names)assert.equal(data[key].dark[n],d[n],n);
  assert.equal(data[key].light['--theme-color-accent'],'#123456');assert.equal(data[key].enabled,false);assert.equal(data[key].gamesSelectionBackup[names[0]],'#3E4138');
  data[key].dark[names[0]]='#123456';await OsnovaPresets.ensure(storage,origin,x=>x);assert.equal(data[key].dark[names[0]],'#123456');
 }
 console.log('Passed: both Games presets unify all 14 shared selection/hover tokens, keep primary accent, light mode and later edits.');
})().catch(e=>{console.error(e);process.exitCode=1});
