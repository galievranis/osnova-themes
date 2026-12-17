const assert=require('node:assert/strict');require('./preset-palettes.js');require('./presets.js');
(async()=>{
 for(const p of OsnovaPresetPalettes)for(const mode of ['light','dark'])assert.equal(p[mode]['--theme-color-on-negative'],'#FFFFFF',p.id+'/'+mode);
 const origin='https://dtf.ru',key=`osnova-tokens:v1:${origin}:showcase-movies`;
 const data={[key]:{light:{'--theme-color-on-negative':'#FFFFFF'},dark:{'--theme-color-on-negative':'#21152F','--theme-color-on-fill':'#21152F','--theme-color-negative':'#D82A37'},enabled:false,moviesAccentRevision:2,brandPaletteRevision:1,neutralPaletteRevision:1,darkSurfacesRevision:2,skeletonPaletteRevision:1,menuHoverRevision:1}};
 const storage={async get(k){return{[k]:data[k]}},async set(v){Object.assign(data,v)}};
 await OsnovaPresets.ensure(storage,origin,x=>x);
 assert.equal(data[key].light['--theme-color-on-negative'],'#FFFFFF');assert.equal(data[key].dark['--theme-color-on-negative'],'#FFFFFF');
 assert.equal(data[key].dark['--theme-color-on-fill'],'#21152F');assert.equal(data[key].dark['--theme-color-negative'],'#D82A37');assert.equal(data[key].enabled,false);
 data[key].dark['--theme-color-on-negative']='#FFFFEE';await OsnovaPresets.ensure(storage,origin,x=>x);assert.equal(data[key].dark['--theme-color-on-negative'],'#FFFFEE');
 console.log('Passed: all negative button labels are white; migration keeps status fills, primary-button text, enabled state and later edits.');
})().catch(e=>{console.error(e);process.exitCode=1});
