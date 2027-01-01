// Where the camera is at any moment of a scene, from scenes.json alone: { eye, look }, both [x, y, z] in metres. t runs from 0 to 1.
const mix = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// turn: round a place, looking at it. bearing: 180 when it stands to the south of it, and growing as it goes round by the east.
// glide: from one place to another in a straight line, looking from one place to another.
const MOVES = {
  turn({ round, bearing, away, height }, t) {
    const a = (mix(...bearing, t) - 180) * Math.PI / 180, r = mix(...away, t);
    return { eye: [round[0] + Math.sin(a) * r, mix(...height, t), round[2] + Math.cos(a) * r], look: round };
  },
  glide: ({ eye, look }, t) => ({ eye: mix3(...eye, t), look: mix3(...look, t) }),
};

// back: how many times further off than written, for a tall narrow picture.
exports.at = (camera, t, back = 1) => {
  const { eye, look } = MOVES[camera.move](camera, t);
  return { eye: eye.map((v, i) => look[i] + (v - look[i]) * back), look };
};
