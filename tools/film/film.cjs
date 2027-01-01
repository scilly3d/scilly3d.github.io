// node film.cjs OUT W H SCALE FPS SECONDS scene [from to] : frames as PNG, steps of the whole scene
const S=require('./scenes.cjs');const [out,W,H,sc,fps,secs,name,from,to]=process.argv.slice(2);const s=S[name];process.env.REACH=s.reach;
const {open}=require('./lib.cjs');const fs=require('fs');(async()=>{fs.mkdirSync(`${out}/${name}`,{recursive:true});const N=Math.round(fps*secs);
const{b,p}=await open(+W,+H,+sc,s.q.replace('dt=','')+`&detail=${s.detail||1.6}`);let t0=Date.now(),k=0;const a=+(from??0),z=+(to??N);
// sea time runs at 30 steps a second whatever the film's rate; skip to where this piece starts
await p.evaluate(async n=>{const g=__game;g.sea.render=()=>{};for(let i=0;i<n;i++)g.frame();g.sea.render=__draw},Math.round(a*30/fps));
for(let i=a;i<z;i++){const e=s.path(i/(N-1));await p.evaluate(async([e,n,near,first])=>{const g=__game,c=g.ctx.camera;__put(__look(...e),near);if(first)await __settle();
g.sea.render=()=>{};for(let j=1;j<n;j++)g.frame();await g.geography.settle?.();await g.scenery.settle?.(c);g.sea.render=__draw;g.frame()},[e,Math.round(30/fps),s.near,i===a]);
await p.screenshot({path:`${out}/${name}/${String(i).padStart(4,'0')}.png`});k++;if(k===2)t0=Date.now()}
console.log(name,k,'frames',((Date.now()-t0)/(k-2||1)/1000).toFixed(2)+'s each');await b.close()})().catch(e=>{console.log(name,'FAIL',e.message);process.exit(1)});
