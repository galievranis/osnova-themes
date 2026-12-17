const assert=require('node:assert/strict');require('./preset-palettes.js');require('./presets.js');
const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
(async()=>{
 const origin='https://dtf.ru',data={};const storage={async get(k){return{[k]:data[k]}},async set(v){Object.assign(data,v)}};
 for(const id of ['preset-games','showcase-games']){
  const p=OsnovaPresetPalettes.find(p=>p.id===id),d=p.dark,key=`osnova-tokens:v1:${origin}:${id}`;
  assert.equal(d['--theme-color-accent'],'#C4FF38');assert.equal(d['--theme-color-round-button-background'],d['--theme-color-button-minimal']);
  for(const name of ['button-minimal','button-minimal-hover','button-minimal-pressed','button-secondary']){
   const fill=d['--theme-color-'+name];assert.ok(parseInt(fill.slice(5,7),16)>parseInt(fill.slice(3,5),16),'purple tint');
   assert.ok(ratio(fill,d['--theme-color-text-primary'])>=4.5,name);
  }
  for(const name of ['button-minimal','button-minimal-hover'])assert.ok(ratio(d['--theme-color-'+name],d['--theme-color-text-secondary'])>=4.5,'reaction label '+name);
  data[key]={presetRevision:p.revision,light:{'--theme-color-button-minimal':'#ABCDEF'},dark:{'--theme-color-button-minimal':'#383838','--theme-color-accent':'#C4FF38'},enabled:false,neutralPaletteRevision:1,brandPaletteRevision:1,darkSurfacesRevision:2,skeletonPaletteRevision:1,negativeTextRevision:1,floatingShadowRevision:1,menuHoverRevision:1};
  await OsnovaPresets.ensure(storage,origin,x=>x);
  assert.equal(data[key].dark['--theme-color-button-minimal'],d['--theme-color-button-minimal']);assert.equal(data[key].light['--theme-color-button-minimal'],'#ABCDEF');assert.equal(data[key].dark['--theme-color-accent'],'#C4FF38');assert.equal(data[key].enabled,false);assert.equal(data[key].gamesSoftButtonsBackup['--theme-color-button-minimal'],'#383838');
  data[key].dark['--theme-color-button-minimal']='#123456';await OsnovaPresets.ensure(storage,origin,x=>x);assert.equal(data[key].dark['--theme-color-button-minimal'],'#123456');
 }
 console.log('Passed: Games purple soft fills, reaction/text contrast, round-button agreement, one-time migration for both presets and saved edits.');
})().catch(e=>{console.error(e);process.exitCode=1});
