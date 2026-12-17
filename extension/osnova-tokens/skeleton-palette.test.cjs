const assert=require('node:assert/strict');require('./preset-palettes.js');require('./presets.js');
(async()=>{
 const origin='https://vc.ru',key=`osnova-tokens:v1:${origin}:showcase-vc-future`;
 const data={[key]:{light:{'--theme-color-border':'#E5E5E5'},dark:{'--theme-color-border':'#353436'},enabled:false,neutralPaletteRevision:1,brandPaletteRevision:1,menuHoverRevision:1,pageGradientRevision:1,darkSurfacesRevision:2}};
 const storage={async get(k){return{[k]:data[k]}},async set(v){Object.assign(data,v)}};
 const p=OsnovaPresetPalettes.find(p=>p.id==='showcase-vc-future');
 await OsnovaPresets.ensure(storage,origin,x=>x);
 for(const mode of ['light','dark'])assert.equal(data[key][mode]['--theme-color-border'],p[mode]['--theme-color-border']);
 assert.equal(data[key].skeletonPaletteBackup.dark,'#353436');
 assert.equal(data[key].enabled,false);
 data[key].dark['--theme-color-border']='#123456';
 await OsnovaPresets.ensure(storage,origin,x=>x);
 assert.equal(data[key].dark['--theme-color-border'],'#123456');
 const classic=OsnovaPresetPalettes.find(p=>p.id==='showcase-classic');
 assert.equal(classic.light['--theme-color-border'],'#E5E5E5');assert.equal(classic.dark['--theme-color-border'],'#353436');
 console.log('Passed: shared skeleton color migrates in both modes, backup and later edits survive, Classic stays unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1});
