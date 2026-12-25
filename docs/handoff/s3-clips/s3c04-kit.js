// Capture-side camera kit for landscape window shots (no index.html edit): registers a kit in __cityCamKit.kitsDef.
// def = { sill: yn of the sill top edge (NDC, -1 = frame bottom), mullion: NDC x of a thin mullion or null, pane: wetness }
window.__r04Kit = (name, def) => {
  const K = window.__cityCamKit; if (!K || !K.kitsDef) return false; if (K.kitsDef[name]) return true;
  const REF_TAN = Math.tan(26 * Math.PI / 180), ny = (yn, z) => yn * REF_TAN * Math.abs(z);
  const DARK = [0.016, 0.018, 0.022], VINYL = [0.022, 0.024, 0.03], METAL = [0.05, 0.055, 0.065];
  K.kitsDef[name] = { key: [0.07, 0.24, 0.36], pane: def.pane == null ? 0.55 : def.pane, build(b) {
    const z = -1.3, sy = ny(def.sill == null ? -0.86 : def.sill, z);
    b.box([0, sy - 0.3, -0.95], [12, 0.6, 1.1], null, { col: VINYL, gloss: 0.75 });                 // deep sill
    b.box([0, sy + 0.012, z - 0.03], [12, 0.024, 0.03], null, { col: METAL, gloss: 0.8 });           // bottom sash
    if (def.mullion != null) {                                                                        // anc slides it to an NDC x at any aspect
      const s = Math.sign(def.mullion) || 1, a = Math.abs(def.mullion);
      b.box([0, 0, z - 0.03], [def.mw || 0.03, 4, 0.04], null, { col: DARK, gloss: 0.6, anc: s * a * 1.4634 });
    }
    if (def.clutter) {
      b.cyl([0.5, sy + 0.048, -1.08], 0.038, 0.095, null, { col: [0.05, 0.05, 0.055], gloss: 0.8, r2: 0.032 });
      b.box([-0.14, sy + 0.012, -1.12], [0.17, 0.024, 0.12], [0, 0.3, 0], { col: [0.03, 0.02, 0.02], gloss: 0.3 });
    }
  } };
  return true;
};
