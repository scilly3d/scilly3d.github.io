// Draws one scene of the film, or one picture, from scenes.json.
//   node draw.cjs scene NAME FORMAT OUT [--every 30] [--small 0.5]   the frames, as OUT/FORMAT/NAME/0000.png and on; --every and --small for a quick look
//   node draw.cjs picture NAME OUT                                    one picture, as OUT/NAME.png
// --from ADDRESS: where the explorer is served, if not https://scilly3d.github.io. Frames that are there already are not drawn again.
const fs = require('fs'), path = require('path'), { at } = require('./camera.cjs'), { open } = require('./explorer.cjs');
const plan = require('./scenes.json'), args = process.argv.slice(2), given = {};
for (let i; (i = args.findIndex((a) => a.startsWith('--'))) >= 0;) { const [k, v] = args.splice(i, 2); given[k.slice(2)] = v; }
const from = given.from ?? 'https://scilly3d.github.io', every = +(given.every ?? 1), small = +(given.small ?? 1), WARM = 12; // s

async function scene(name, format, out) {
  const s = plan.scenes[name], f = plan.formats[format], back = s.back?.[format] ?? f.back, { fps } = plan.film, count = Math.round(s.seconds * fps), dir = path.join(out, format, name);
  const file = (i) => path.join(dir, `${String(i).padStart(4, '0')}.png`); fs.mkdirSync(dir, { recursive: true });
  if (every === 1 && fs.existsSync(file(count - 1))) return;
  const stage = await open({ size: f.size.map((v) => Math.round(v * small)), weather: { ...plan.weather, ...s.weather }, detail: s.detail, fps, from });
  await stage.to(at(s.camera, 0, back)); await stage.settle(); await stage.warm(every === 1 ? WARM : 1);
  const began = Date.now(); let drawn = 0;
  for (let i = 0; i < count; i += every) {
    await stage.to(at(s.camera, i / (count - 1), back));
    await stage.draw(file(i)); drawn++; if (drawn === 2 || drawn % 30 === 0) console.log(name, format, `${i + 1} of ${count},`, ((Date.now() - began) / drawn / 1000).toFixed(1), 's each');
  }
  await stage.close();
}

async function picture(name, out) {
  const p = plan.pictures[name], like = p.like && plan.scenes[p.like]; fs.mkdirSync(out, { recursive: true });
  const stage = await open({ program: p.program, options: p.options, size: p.size, density: 2, weather: p.program ? {} : { ...plan.weather, ...like?.weather, ...p.weather }, detail: p.detail, from });
  if (p.after) await stage.step(Math.round(p.after * 30)); else await stage.to(like ? at(like.camera, 0, p.back) : p);
  await stage.settle(); await stage.warm(p.after ? 0 : WARM); await stage.draw(path.join(out, `${name}.png`)); await stage.close(); console.log(name, 'drawn');
}

const [what, ...rest] = args;
({ scene, picture })[what](...rest).catch((e) => { console.error(e); process.exit(1); });
