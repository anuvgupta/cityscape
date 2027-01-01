export const meta = {
  name: 'cityscape-s4-model-detailer',
  description: 'Season 4 side loop: a Fable detailer refines every model group in turn against both reels; Opus merges each pass to main',
  phases: [
    { title: 'Detail', model: 'claude-fable-5-2' },
    { title: 'Merge', model: 'claude-opus-5-5' },
  ],
}
const SCRATCH = '/tmp/claude-0/s/136523097188/scratchpad'
const REPO = '/home/user/cityscape'
const NOTES = SCRATCH + '/director-notes.md'
const PLAN = REPO + '/docs/handoff/season3-plan.md'
const FABLE = 'claude-fable-5-2'   // owner: Fable for design, review, fixing, detail, shots, clips
const OPUS = 'claude-opus-5-5'     // merge + perf engineering
const A = async (p, o) => {
  const r = await agent(p, o)
  if (r == null && o && o.model === FABLE) {
    log('Fable failed or out of usage for ' + o.label + ': retrying on Opus')
    return agent(p, { ...o, model: OPUS, label: o.label + ':opus' })
  }
  return r
}
const REFERENCE = `USER REFERENCE ART (the quality target — compare every screenshot against this):
0) PRIMARY TARGET (the owner's own reference video; it WINS wherever it conflicts with 1-3): ${SCRATCH}/refs/reel/reel.mp4 (15.5 s). READ ${SCRATCH}/refs/reel/sheet.jpg AND at least 3 of the full frames ${SCRATCH}/refs/reel/full-01.png .. full-12.png every time you start, AND AGAIN after every round of your own edits. Owner, verbatim: "the quality should be at this level and buildings should be at this scale, the flying cars and stuff and moving lights and moving volumetric fog, should all match. make sure you revisit the video multiple times after making edits to ensure it matches, and be extra critical to catch any differences." and "you can modify the styling of the city to be closer to this. blue and purple mist are ok".
   What must match: (a) SCALE: colossal dark towers, hundreds of metres tall, the camera often looks DOWN deep canyons to a lit street far below; buildings dwarf everything; (b) LOW-KEY GRADE: mostly near-black blue, light is scarce, deep blue/cyan dominant, small crimson-red accents, warm sodium pinpoints only at street level; NOT bright, NOT rainbow, NOT magenta-heavy; (c) MOVING VOLUMETRIC FOG: thick blue/cyan (purple OK) mist that visibly drifts and swirls between towers, layered depth, distant towers dissolving into it, lights blooming softly into it; (d) MOVING LIGHTS: flying cars/aircraft with headlights, tail lights and light trails weaving between towers at several depths, red blinking beacons, flickering signs, sweeping lights; (e) DETAIL: sparse tiny window lights, thin blue edge LEDs, ring lights on cylindrical tower tops, skybridges, katakana neon, big screens, a floating blue jellyfish hologram; (f) FILMIC: rain everywhere incl. rain on glass in foreground windows, soft focus foregrounds, no hard CG edges.
   MANDATORY COMPARISON LOOP: after EVERY change you make, put your newest screenshot next to the most similar reel frame (ffmpeg hstack into ${SCRATCH}/cmp-<yourlabel>-N.jpg), Read it, and write down every difference you can see (scale, darkness, fog, colour, light count, motion, detail, edges). Be extra critical; assume it does NOT match until it truly does. Fix the biggest differences and repeat. Report the remaining differences honestly.
1) ${SCRATCH}/refs/ref-1-skyline.webp — READ THIS IMAGE. Elevated rooftop view over a dense teal/green + magenta neon megacity: dark silhouetted industrial rooftop foreground (pipes, tanks, antennas, satellite dishes, railings, a lone figure), midground packed towers with thousands of tiny lit windows, glowing spheres/lanterns floating, a giant hologram figure and a hologram statue on rooftops, laser beams fanning up from rooftops, a pagoda, big vertical neon billboards with foreign (Asian) characters, a gunship with a volumetric searchlight cone, a deep canyon street of traffic light trails receding into heavy atmospheric haze. Strong bloom/glow around every light, haze that desaturates and brightens toward distance, layered depth.
2) (described, not on disk) Vertical alley shot: two dark towering walls frame a narrow canyon; overhead sagging power cables; a colossal monolithic tower in the distance glowing pink/violet/cyan with a vertical neon spine, bridges/skyways crossing between buildings with tiny pedestrians, flying cars with orange engine trails; wet reflective ground with puddle reflections of neon; cyan neon outline strips edging the walkways; small glowing foreign-script signs on the walls; silhouetted pedestrians (one in a top hat — steampunk). Deep purple-blue ambience, glowing haze in the distance.
3) (described, not on disk) Rainy elevated pedestrian skyway at street level: wet glossy deck with neon reflections, glass/steel railings with cyan LED strips, a lit benches, a ribbed tube walkway arch, steel truss bridges and an elevated train line crossing overhead, hanging wayfinding signs (railway icons, Japanese text), tall vertical Japanese neon signs, red '食品市場' market sign, flying cars with spray in the rain, heavy rain streaks, towers dissolving upward into grey-blue fog with lit window bands and giant video screens, a lone figure with a backpack, pigeons on the deck. Muted teal-grey palette punctuated by neon.
THE USER WANTS THESE SCENES TO EXIST IN THE CITY: a camera placed at the right spot (rooftop overlook, street canyon looking up at a colossal tower, rainy elevated skyway deck) must produce a frame resembling each reference. So street-level and skyway-level views matter as much as the aerial view — ground/deck surfaces, railings, signage, people silhouettes, overhead cables, bridges and close-range building facades must hold up at close range.
WHAT MAKES THESE READ AS REAL (use as the rubric): bloom/glow on emissives, atmospheric perspective (distance fades into colored luminous haze, not grey), wet reflective ground, dense small-scale detail (cables, pipes, AC units, signs, railings, ledges), huge scale contrast (tiny people vs colossal towers), volumetric light shafts from searchlights/holograms, dark silhouetted foreground framing, neon that LIGHTS nearby surfaces.
ANYTHING THAT LOOKS FAKE OR SHODDY IS A DEFECT: plain untextured boxes, uniform repeating window grids, flat planes that visibly intersect or float, hard-edged alpha planes (mist/god rays cards whose edges show), z-fighting/flicker, objects floating above ground, unlit/black geometry without rim or bounce light, cartoonish saturation without falloff, stretched/aliased sprites, primitives that read as 'programmer art', lights that don't affect their surroundings, scale mismatches.
CAMERA CONTROL: in Playwright use page.evaluate(() => window.__cityCam.set([px,py,pz],[tx,ty,tz], fov)) then wait ~500ms before screenshotting. Ground is y=0; city spans roughly x,z in [-250,250]; use window.__cityscapeBuildings / __cityscapeEnv to find building and river positions for framing.
PERFORMANCE: target iPad Safari. More detail is better ONLY if performant — use InstancedMesh/merged geometry, shared materials, shader tricks instead of geometry, avoid per-frame allocations; check renderer.info (draw calls ideally < 300, triangles < ~1.5M) and report it. Bloom via EffectComposer/UnrealBloomPass is allowed (half-res is fine): add an <script type="importmap"> mapping "three" -> https://cdnjs.cloudflare.com/ajax/libs/three.js/0.166.1/three.module.min.js and "three/addons/" -> https://cdn.jsdelivr.net/npm/three@0.166.1/examples/jsm/ if needed.`

const REEL2 = `SECOND OWNER REFERENCE (reel 2, magenta balcony over a purple neon megacity): ${SCRATCH}/refs/reel2/sheet.jpg and full-01..08.png. It is the target ONLY for the magenta pocket scene (window.__cityScenes.magentaBalcony: enter()/exit()/cams). Do not push magenta into the main blue city.`
const MATCH = `SCREENSHOT MATCHING (owner's standing order, non-negotiable): after EVERY change, hstack your newest screenshot next to the closest reel frame with ffmpeg (${SCRATCH}/cmp-<yourlabel>-N.jpg), Read it, and list every visible difference (scale, darkness, fog, colour, light count, motion, detail, edges, materials). Assume it does NOT match until it truly does. Fix the biggest difference and repeat. Re-read the reel frames themselves at least every second iteration so your memory of them doesn't drift.`
const RENDER = `RENDERING: cdnjs is blocked in this container. In Playwright (require from /opt/node22/lib/node_modules/playwright; chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})) page.route('https://cdnjs.cloudflare.com/**three.module.min.js') to ${SCRATCH}/three-local/node_modules/three/build/three.module.min.js. A working template is ${SCRATCH}/verify/shoot.mjs. Camera: window.__cityCam.set([px,py,pz],[tx,ty,tz],fov). FPS in SwiftShader is meaningless; use renderer.info calls/triangles. The machine has only 4 cores shared with other agents: prefer 960x540 screenshots while iterating, 1920x1080 only for final checks, and close the browser between batches.`
const COMMIT_RULES = 'COMMIT RULES (main branch): every commit must (1) bump the version label in index.html (<div class="title">Cityscape · vX.YY</div>) by +0.01 from what is on origin/main right now (git fetch first), (2) rename README.md "## Current State (vX.YY)" to the new version with a concise summary of what changed (move the old section to "## Previous State (vX.YY)"), (3) end the commit message with:\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01W5UhwPcK1FbhR8pgYBi7xi\nThen git push origin main (on rejection: git fetch origin main && git merge --no-edit FETCH_HEAD, re-verify the page loads, push again; up to 4 tries). Never force-push. Another workflow also merges to main today, so always fetch right before you commit.'
const WT_RULES = `WORKTREE RULES: you are in an ISOLATED git worktree branched from main (run pwd first; edit and serve THAT directory's index.html, NOT /home/user/cityscape). Other agents work in parallel on other parts of the same file: keep edits inside your own module block / the functions you own, add NEW code as your own clearly-marked module block, and don't reformat or move unrelated code. Do NOT bump the version, do NOT edit README, do NOT push. Commit on your worktree branch (git add -A && git commit) with the message ending in:\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01W5UhwPcK1FbhR8pgYBi7xi`
const clock = (t) => `HARD STOP: run date -u now and regularly. At ${t} UTC stop iterating, make sure the page loads with no console errors, and commit what you have (revert any half-finished part that looks worse than before). The owner's deadline for the whole season is 20:50 UTC (12:50pm PT).`
const WT_SCHEMA = { type: 'object', properties: { branch: { type: 'string' }, sha: { type: 'string' }, changed: { type: 'array', items: { type: 'string' } }, skipped: { type: 'array', items: { type: 'string' } }, screenshots: { type: 'array', items: { type: 'string' } }, perf: { type: 'string' } }, required: ['branch', 'sha', 'changed', 'skipped', 'screenshots', 'perf'] }
const mergeBranches = async (what, results, label, phaseName, stop) => {
  const ok = results.filter(r => r && r.branch && r.sha)
  if (!ok.length) return null
  return A(`
You are the MERGE ENGINEER for: ${what}. Agents committed work on their own worktree branches of the repo at ${REPO}:
${ok.map(r => '- branch ' + r.branch + ' @ ' + r.sha + ': ' + (r.changed || []).slice(0, 8).join('; ')).join('\n')}

1. cd ${REPO}; git status must be clean (stash anything stray and say so); git fetch origin main && git merge --ff-only FETCH_HEAD.
2. Merge each branch in turn (--no-ff). Resolve conflicts keeping BOTH sides' intent.
3. ${RENDER} Verify: no console errors; screenshot each merged feature from at least 3 cameras plus the poster camera of ${SCRATCH}/final-08.png (960x540 is fine) to ${SCRATCH}/merge-${label}-N.png and Read them next to ${SCRATCH}/final-08.png and reel frames ${SCRATCH}/refs/reel/full-02.png and full-07.png. If a branch clearly made the city look WORSE (over-fogged, lower contrast, broken geometry, regression vs final-08), revert that merge (git revert -m 1) and say so. Also check the magenta pocket scene still enters/exits (window.__cityScenes.magentaBalcony).
4. ${COMMIT_RULES}
${clock(stop)}
Return merged and reverted branches, conflicts and resolutions, screenshots, and the new version.`, {
    model: OPUS, label: 'merge:' + label, phase: phaseName,
    schema: { type: 'object', properties: { merged: { type: 'array', items: { type: 'string' } }, reverted: { type: 'array', items: { type: 'string' } }, conflicts: { type: 'array', items: { type: 'string' } }, screenshots: { type: 'array', items: { type: 'string' } }, version: { type: 'string' } }, required: ['merged', 'reverted', 'conflicts', 'screenshots', 'version'] },
  })
}
const GROUPS = [
  { key: 'street-vehicles', what: 'SECOND PASS. Ground cars, taxis, buses/trucks and their lights at street level (3-15 m from camera): real car bodies with glass, wheels, lamps shaped, reflections, rain on paint; hero cars for close shots. Flying craft got two passes already (VEHICLE-KIT); only touch them if a street camera shows a problem.', ref: 'full-11, full-07' },
  { key: 'facade-clutter', what: 'SECOND PASS. The first 3 storeys and tower faces seen from street and market cameras: balconies, AC units, cable runs, pipes, shutters, awnings, shop fronts with lit interiors, sign and screen mounting hardware, fire escapes, grime and wet streaks. Dense small-scale detail like the reel.', ref: 'full-08, full-11, ref-1-skyline' },
  { key: 'market-props', what: 'SECOND PASS (after 11:45 only, when the round-1 market fixer has merged: check git log). Terrace market props: stalls, goods, lanterns, string lights, chairs, tables, crates, plants, canopy beams, sign boxes; make them read as a real lived-in market at 2-8 m.', ref: 'full-08, full-09' },
  { key: 'rooftops-skybridges', what: 'SECOND PASS. Rooftops, crowns and skybridges as seen in look-downs and rooftop overlooks: tanks, dishes, antennas with red beacons, rooftop rings, bridge truss/glass/pinpoints, helipads. (A round-2 fixer adds ring-lit cylinders and more bridges 12:40-14:15: refine what exists, coordinate via git log.)', ref: 'full-03, full-04, ref-1-skyline' },
  { key: 'steampunk-slum', what: 'SECOND PASS. Steampunk pieces, clock tower close-ups, slum shacks and stalls, river boats and bridges at close range.', ref: 'full-02, ref-1-skyline' },
  { key: 'holograms-terrain', what: 'SECOND PASS. Holograms (jellyfish: keep its look, only polish issues seen at distance), hologram figures, cliffs, waterfalls, terrain seams, the ice lake edge.', ref: 'full-05, full-01' },
]
const hm = (s) => { const m = /(\d\d):(\d\d)/.exec(s || ''); return m ? (+m[1]) * 60 + (+m[2]) : null }
const fmt = (mins) => String(Math.floor(mins / 60) % 24).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0')
let now = hm(args && args.start) || 470
const END = 16 * 60 + 40
const done = []
for (const [gi, g] of GROUPS.entries()) {
  if (args && args.floorFrom != null && gi >= args.floorFrom) now = Math.max(now, hm(args.floorAt) || 0)
  if (now > END - 40) { log('Out of time before ' + g.key + '; skipping the remaining groups: ' + GROUPS.slice(gi).map(x => x.key).join(', ')); break }
  const stop = fmt(Math.min(now + 60, END))
  phase('Detail')
  const r = await A(`
You are the MODEL DETAILER, pass ${gi + 1}/${GROUPS.length}: ${g.key}. The owner wants every model in the city refined, with detail added, one group at a time, each checked against the reels. Earlier passes: ${done.join(', ') || 'none'}. A separate loop of fixers is also changing the city (atmosphere, signs, streets, market, tower shaders, lens) in parallel: read git log -15 on origin/main and ${NOTES} first, and don't redo or undo their work.
YOUR MODELS: ${g.what}
Closest reference frames: ${g.ref} (reel 1 in ${SCRATCH}/refs/reel/, reel 2 in ${SCRATCH}/refs/reel2/).
${REFERENCE}
${REEL2}
${RENDER}
${MATCH}
PROCESS: first inventory every mesh/material in your group (grep the modules) and list them. For EACH model: close-up BEFORE screenshot (and a medium-distance one) -> refine geometry (bevels, lathe/extrude, proper silhouettes, merged/instanced), materials (shared procedural CanvasTexture normal/roughness/emissive maps, env reflections on metal/glass) and small detail -> AFTER from the same cameras -> hstack with the reference frame and Read -> iterate until it would pass as film CG at that distance. Prioritise what is visible in the reel-style shots. Register near detail with window.__cityLOD so far views stay cheap; report renderer.info at a wide aerial before/after (must stay within ~+5% calls). End with one wide poster-camera shot to show nothing regressed. Serve your worktree on port ${8600 + gi}.
${WT_RULES}
${clock(stop)}
Return branch, sha, changed (per model), skipped, screenshots, perf, and utcNow (output of date -u +%H:%M right before you return).`, { model: FABLE, label: 'detail:' + g.key, phase: 'Detail', isolation: 'worktree', schema: { ...WT_SCHEMA, properties: { ...WT_SCHEMA.properties, utcNow: { type: 'string' } }, required: [...WT_SCHEMA.required, 'utcNow'] } })
  if (r) { now = hm(r.utcNow) || now + 75; log('Detail ' + g.key + ': ' + r.changed.length + ' models refined, done at ' + r.utcNow) }
  else now += 75
  const m = await mergeBranches('model detail pass ' + g.key, [r], 's4-detail-' + g.key, 'Merge', fmt(Math.min(now + 25, END + 20)))
  if (m) { log('Merged ' + g.key + ' as ' + m.version + (m.reverted.length ? ' (REVERTED)' : '')); now += 20 }
  done.push(g.key)
}
return { done }
