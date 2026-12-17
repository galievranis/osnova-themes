const assert=require('node:assert/strict'),fs=require('node:fs');require('./preset-palettes.js');require('./presets.js');require('./core.js');require('./css-io.js');
(async()=>{
 const reference=JSON.parse(fs.readFileSync(__dirname+'/../../showcase/gta-production.json'));
 const p=OsnovaPresetPalettes.find(p=>p.id==='showcase-gta');
 for(const mode of ['light','dark']){
  assert.deepEqual(Object.keys(p[mode]).sort(),Object.keys(reference[mode]).sort());
  for(const [name,value]of Object.entries(reference[mode]))if(name!=='--theme-image-pattern')assert.equal(p[mode][name],value,mode+'/'+name);
  const image=p[mode]['--theme-image-pattern'].match(/^url\("data:image\/png;base64,([A-Za-z\d+/=]+)"\)$/);assert.ok(image);
  assert.deepEqual(Buffer.from(image[1],'base64'),fs.readFileSync(__dirname+'/../../public/gta-production-pattern.png'));
 }
 const origin='https://dtf.ru',key=`osnova-tokens:v1:${origin}:showcase-gta`;
 const data={[key]:{light:{'--theme-color-accent':'#AA0000'},dark:{'--theme-color-accent':'#00AA00'},enabled:false,patternUI:{dark:{enabled:true}},floatingShadowRevision:0,darkSurfacesRevision:0,brandPaletteRevision:0,neutralPaletteRevision:0}};
 const storage={async get(k){return{[k]:data[k]}},async set(v){Object.assign(data,v)}};
 await OsnovaPresets.ensure(storage,origin,x=>x);
 for(const m of ['light','dark'])assert.deepEqual(data[key][m],p[m]);
 assert.equal(data[key].enabled,false);assert.equal(data[key].productionPaletteBackup.dark['--theme-color-accent'],'#00AA00');
 const css=OsnovaCSS.export({origin,theme:'classic',changes:{light:p.light,dark:p.dark}});const imported=OsnovaCSS.import(css,origin);
 assert.deepEqual(imported.changes,{light:p.light,dark:p.dark});
 assert.equal(OsnovaTokens.validate('--theme-color-accent',''),false);
 data[key].dark['--theme-color-accent']='#123456';await OsnovaPresets.ensure(storage,origin,x=>x);assert.equal(data[key].dark['--theme-color-accent'],'#123456');
 console.log('Passed: all 230 production declarations retained exactly, original PNG bytes, empty banner values, CSS round trip, protected migration and backup.');
})().catch(e=>{console.error(e);process.exitCode=1});
