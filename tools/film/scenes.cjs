// orbit: round `at`, from azimuth a0 to a1 (degrees, 0 = eye to the south, 90 = to the east), radius and height from..to. slide: eye and target from..to.
const orbit=(at,a,r,h,o={})=>({...o,path:t=>{const az=(a[0]+(a[1]-a[0])*t)*Math.PI/180,R=r[0]+(r[1]-r[0])*t,H=h[0]+(h[1]-h[0])*t;return[[at[0]+Math.sin(az)*R,H,at[2]+Math.cos(az)*R],at]}});
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const slide=(e0,e1,a0,a1,o={})=>({...o,path:t=>[mix(e0,e1,t),mix(a0,a1,t)]});
const Q='sea=calm&date=2026-06-18&tide=high&time=';
module.exports={
 scilly:orbit([-500,0,-1900],[-22,30],[7000,6300],[5900,5200],{q:Q+'15:30',near:60,reach:6}),
 marys:orbit([350,0,-900],[-62,-22],[1750,1500],[470,400],{q:Q+'15:30',near:8,reach:5}),
 tresco:orbit([-1350,0,-5150],[-52,-14],[2500,2150],[560,470],{q:Q+'15:30',near:8,reach:5}),
 martins:slide([800,330,-4250],[2000,280,-4100],[2500,0,-5750],[3250,0,-5500],{q:Q+'15:30',near:8,reach:5}),
 harbour:slide([620,85,-1290],[430,60,-1090],[330,0,-640],[250,0,-600],{q:Q+'15:30',near:1,reach:2}),
 agnes:orbit([-1750,0,1750],[62,22],[1900,1700],[430,380],{q:Q+'15:30',near:8,reach:5}),
};
