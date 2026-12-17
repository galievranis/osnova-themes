const assert=require('node:assert/strict');require('./preset-palettes.js');require('./presets.js');require('./shadow.js');
const token='--theme-shadow-floating';
const geometry=value=>OsnovaShadow.parse(value).map(({inset,x,y,blur,spread})=>({inset,x,y,blur,spread}));
(async()=>{
 const old='0 4px 20px rgba(103, 103, 103, .32), 0 0 0 1px var(--classic-gray-33)';
 for(const p of OsnovaPresetPalettes.filter(p=>!p.productionPalette)){
  assert.deepEqual(geometry(p.dark[token]),geometry(old),p.id);
  const layers=OsnovaShadow.parse(p.dark[token]);assert.equal(layers[0].color,'rgba(0, 0, 0, .32)');assert.equal(layers[1].color,'rgba(255, 255, 255, .08)');assert.equal(p.light[token],undefined,'light shadow is inherited unchanged');
 }
 const origin='https://vc.ru',key=`osnova-tokens:v1:${origin}:showcase-vc-classic`;
 const data={[key]:{light:{'--theme-color-accent':'#123456'},dark:{[token]:old},enabled:false}};
 const storage={async get(k){return{[k]:data[k]}},async set(v){Object.assign(data,v)}};
 await OsnovaPresets.ensure(storage,origin,x=>x);
 assert.equal(data[key].floatingShadowBackup,old);assert.equal(data[key].enabled,false);assert.equal(data[key].light['--theme-color-accent'],'#123456');
 assert.equal(data[key].dark[token],OsnovaPresetPalettes.find(p=>p.id==='showcase-vc-classic').dark[token]);
 data[key].dark[token]='none';await OsnovaPresets.ensure(storage,origin,x=>x);assert.equal(data[key].dark[token],'none');
 console.log('Passed: all dark floating shadows preserve geometry/layers, remove gray halo; light mode and later edits preserved, previous shadow backed up.');
})().catch(e=>{console.error(e);process.exitCode=1});
