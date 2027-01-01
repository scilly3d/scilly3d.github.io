// node scout.cjs OUT QUERY name=ex,ey,ez,tx,ty,tz,near ...
const {open}=require('./lib.cjs');(async()=>{const [out,q,...v]=process.argv.slice(2);require('fs').mkdirSync(out,{recursive:true});
const{b,p}=await open(1280,800,1,q);for(const s of v){const[n,a]=s.split('=');const f=a.split(',').map(Number);const t=Date.now();
await p.evaluate(async f=>{window.__put(window.__look(f.slice(0,3),f.slice(3,6)),f[6]);await window.__settle();window.__game.frame()},f);
await p.screenshot({path:`${out}/${n}.png`});console.log(n,Date.now()-t)}await b.close()})();
