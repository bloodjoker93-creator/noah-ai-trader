const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p));
test('PWA manifest and iOS icon are valid and precached',()=>{
  const manifest=JSON.parse(read('manifest.webmanifest'));
  const html=read('index.html').toString();
  const sw=read('sw.js').toString();
  assert.equal(manifest.display,'standalone');
  assert.equal(manifest.scope,'./');
  assert.match(html,/rel="apple-touch-icon" sizes="180x180" href="\.\/apple-touch-icon\.png"/);
  for(const [file,size] of [['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]]){
    const bytes=read(file);
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16),size);
    assert.equal(bytes.readUInt32BE(20),size);
    assert.ok(sw.includes("'./"+file+"'"));
    if(size!==180)assert.ok(manifest.icons.some(i=>i.src==='./'+file&&i.sizes===size+'x'+size&&i.type==='image/png'));
  }
  for(const {src} of manifest.icons)assert.ok(read(src).length>0);
  for(const file of [...html.matchAll(/<script src="\.\/([^"]+)"/g)].map(m=>m[1]))assert.ok(sw.includes("'./"+file+"'")&&read(file).length>0);
});
