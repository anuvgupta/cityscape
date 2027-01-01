// Clip sampler shared by verify and capture. u in [0,1] -> { pos, look, fov }.
// ease: 'sine' (in-out, default) | 'linear' | 'out' (sine out) | 'in' (sine in) | 'soft' (60% linear + 40% sine in-out: never fully stops)
// keys: [{ pos, look, fov }] evenly spaced in eased time (or with explicit k in [0,1]); 2 keys = lerp, 3+ = Catmull-Rom (clamped ends).
export const EASE = {
  linear: (u) => u,
  sine: (u) => 0.5 - 0.5 * Math.cos(Math.PI * u),
  out: (u) => Math.sin(Math.PI * u / 2),
  in: (u) => 1 - Math.cos(Math.PI * u / 2),
  soft: (u) => 0.6 * u + 0.4 * (0.5 - 0.5 * Math.cos(Math.PI * u)),
};
const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
export function sample(clip, u) {
  const K = clip.keys, n = K.length, e = (EASE[clip.ease || 'sine'])(Math.min(1, Math.max(0, u)));
  const ks = K.map((k, i) => k.k != null ? k.k : i / (n - 1));
  let i = 0; while (i < n - 2 && e > ks[i + 1]) i++;
  const t = (e - ks[i]) / (ks[i + 1] - ks[i] || 1);
  const g = (j) => K[Math.min(n - 1, Math.max(0, j))];
  const f = (get) => n === 2 ? get(K[0]) + (get(K[1]) - get(K[0])) * t : cr(get(g(i - 1)), get(g(i)), get(g(i + 1)), get(g(i + 2)), t);
  const v = (name) => [0, 1, 2].map((c) => f((k) => k[name][c]));
  return { pos: v('pos'), look: v('look'), fov: f((k) => k.fov) };
}
