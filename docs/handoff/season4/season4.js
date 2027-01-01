export const meta = {
  name: 'cityscape-season-4',
  description: 'Season 4: difference-driven fix rounds against both reels (Fable reviewers/fixers), merges, perf, stills and clips by 21:00 UTC',
  phases: [
    { title: 'Review', model: 'claude-fable-5-2' },
    { title: 'Fix', model: 'claude-fable-5-2' },
    { title: 'Performance', model: 'claude-opus-5-5' },
    { title: 'Shots', model: 'claude-fable-5-2' },
    { title: 'Video', model: 'claude-fable-5-2' },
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
const REVIEW_SCHEMA = { type: 'object', properties: { score: { type: 'number' }, differences: { type: 'array', items: { type: 'string' } }, fakeLooking: { type: 'array', items: { type: 'string' } }, fixes: { type: 'array', items: { type: 'string' } }, cams: { type: 'array', items: { type: 'string' } }, screenshots: { type: 'array', items: { type: 'string' } }, perf: { type: 'string' } }, required: ['score', 'differences', 'fakeLooking', 'fixes', 'cams', 'screenshots', 'perf'] }
const REVIEWERS = [
  { key: 'wide', brief: 'Wides, aerials and look-downs: tower scale, facades, skybridges, crowns, jellyfish, screens, flying traffic, the amber traffic river, fog depth and grade. Compare against reel 1 full-01/02 (foggy wide), full-03/04 (look-down), full-06/07 (warm avenue below).', frames: 'full-02, full-03, full-07' },
  { key: 'close', brief: 'Street level, rooftop/terrace market, window/cabin shots, people, signs, wet ground, rain; plus the magenta pocket scene against reel 2. Compare against reel 1 full-05 (cabin), full-08/09 (warm terrace market), full-10/11 (rain on glass), and reel 2 for magentaBalcony.', frames: 'full-05, full-08, full-11, reel2 full-03' },
]
const review = (round, stop, ports) => parallel(REVIEWERS.map((rv, i) => () => A(`
You are the ${rv.key.toUpperCase()} REVIEWER, season 4 review ${round}. Read ${NOTES} (director notes, newest at the bottom) and the plan ${PLAN} first.
TARGET: ${REPO}/index.html on main (git -C ${REPO} log -1). Serve it read-only on port ${ports + i} (python3 -m http.server --bind 127.0.0.1 from ${REPO}); do not edit anything.
YOUR BRIEF: ${rv.brief}
${REFERENCE}
${REEL2}
${RENDER}
1. Read the reel frames named in your brief (${SCRATCH}/refs/reel/${'{'}full-NN.png${'}'}) and ${SCRATCH}/refs/reel2/sheet.jpg.
2. Take 6-8 screenshots at 1920x1080 from different cameras (re-use the cams in ${SCRATCH}/s4-${rv.key}-cams.txt if it exists, plus 2 new; write your cams to that file). Save ${SCRATCH}/s4r${round}-${rv.key}-N.png.
3. For each screenshot make an hstack with the closest reel frame (${SCRATCH}/cmp-s4r${round}-${rv.key}-N.jpg) and Read it. List every difference, harshly.
4. Score 0-10 for how close we are to the reel (10 = indistinguishable, 5 = good game prototype, 3 = programmer art). Do not inflate.
${clock(stop)}
Return score, differences (each naming the screenshot and the reel frame), fakeLooking, fixes (concrete, naming the code area), cams, screenshots, perf (calls/tris at 2 cams).`, { model: FABLE, label: 'review:' + rv.key + ':' + round, phase: 'Review', schema: REVIEW_SCHEMA })))
  .then(rs => rs.filter(Boolean))

const fixer = (round, f, feedback, stop, port) => A(`
You are FIXER ${f.key}, season 4 round ${round}. Another fixer works IN PARALLEL in its own worktree on other gaps, and a separate MODEL DETAILER is refining individual models on main: stay inside your scope.
Read ${NOTES} (director notes) and your gaps in ${PLAN} (section 2) first. Root-cause line numbers there are approximate (from v0.67); search by name.
YOUR GAPS / SCOPE: ${f.scope}
${f.extra || ''}
REVIEWER FEEDBACK (latest review):
${feedback}
${REFERENCE}
${REEL2}
${RENDER}
${MATCH}
PROCESS: serve YOUR worktree on port ${port}. For each gap: BEFORE screenshot at the exit-test camera(s) -> implement -> AFTER -> hstack with the named reel frame and Read -> iterate (at least 3 iterations per gap, more if it still doesn't match). Also take one wide poster-camera shot (the camera of ${SCRATCH}/final-08.png, see window.__cityShots) at the end to prove nothing regressed. Never trade contrast for fog; keep blacks near (2,6,12). Register new meshes with window.__cityLOD; report renderer.info before/after.
${WT_RULES}
${clock(stop)}
Return branch (git rev-parse --abbrev-ref HEAD), sha, changed, skipped (with reasons), after screenshots, perf.`, { model: FABLE, label: 'fix:' + f.key + ':r' + round, phase: 'Fix', isolation: 'worktree', schema: WT_SCHEMA })

const ROUNDS = [
  { n: 1, fixStop: '11:40', mergeStop: '12:05', reviewStop: '12:40', fixers: [
    { key: 'A-dark', scope: 'THE #1 DIFFERENCE from season 3: our frames are brighter and evenly saturated blue/teal; the reel is mostly NEAR-BLACK with light concentrated in a few places (a turquoise fog pool at the canyon floor, a blown-out cyan screen, crimson katakana, warm street). Make the city darker overall and concentrate light: lower ambient/fog in-scatter away from sources, deepen blacks (mean RGB of wides near (8,22,40)), real swirling turquoise fog pools at a few canyon floors / intersections, bigger blown-out cyan hero screens into haze, more crimson accents. Measure mean RGB and the histogram of a wide and a look-down against reel full-01/02/03 before and after. Never lose the fog motion; never crush the silhouettes to pure black (keep rim).' },
    { key: 'B-people', scope: 'Close-range quality at street level and the terrace market (season 3 editor: people are flat silhouettes, chairs blocky, floor reflections red-heavy, a black planter in the market foreground). Make people believable at 3-10 m (sculpted proportions, clothing variety and folds via normal/shading, hair, skin, rim light from stalls, a walk cycle with arm swing), re-dress market props (chairs, tables, goods, crates, awnings, sign boxes), calmer wet-floor reflections carrying both warm and cyan, fix framing obstructions at the market camera. Exit test: market aisle vs reel full-08/09, street vs full-11.' },
  ] },
  { n: 2, fixStop: '14:15', mergeStop: '14:40', reviewStop: '15:15', fixers: [
    { key: 'A-lookdown', scope: 'Look-downs and wides vs reel full-03/04 and full-02: bulky ring-lit cylinder towers (ring light bands, rooftop rings) in the look-down hero views, skybridges at several levels with pinpoints, crimson katakana and four-point star flares on bright lamps and red beacons, more flying craft at several depths with tail-light dashes and trails, drifting layered fog between towers. Also check the default/poster wide. Exit test: look-down vs full-03 and full-04, wide vs full-02.' },
    { key: 'B-magenta-window', scope: 'The magenta pocket scene vs reel 2 (towers are flat dot-matrix cylinders with no city glow below; the camera move stalls): give the towers real facade depth and LED media detail, a deep glowing purple city below with traffic and haze, moving lights, a subtle breeze on gown and hair, and check all 3 cams against reel 2 frames one by one. Then the window/cabin kits vs reel full-05/06/07/10/11: richer cabin (dashboard, LEDs, small screen, reflection in glass), apartment window interior hints, rain trails and condensation. Stay inside the magenta module, the camera-kit module and the uGlass/uMagK blocks.' },
  ] },
  { n: 3, fixStop: '13:50', mergeStop: '14:15', reviewStop: '14:45', fixers: [
    { key: 'A-wides', scope: 'Round 3: close the biggest remaining differences the WIDE reviewer lists below, in order of visual impact. You own the composite/mist shaders this round if a fix needs them. USE YOUR FULL TIME: keep iterating against the reel frames until the hard stop; do not finish early while visible differences remain.' },
    { key: 'B-close', scope: 'Round 3: close the biggest remaining differences the CLOSE reviewer lists below (street, market, window/cabin, people, signs, magenta vs reel 2), in order of visual impact. Do not edit the composite/mist shaders except the uGlass and uMagK blocks. USE YOUR FULL TIME: keep iterating against the reel frames until the hard stop; do not finish early while visible differences remain.' },
  ] },
  { n: 4, fixStop: '16:10', mergeStop: '16:35', reviewStop: null, fixers: [
    { key: 'A-wides2', scope: 'Round 4: close the biggest remaining differences the WIDE reviewer lists below, in order of visual impact (wides, look-downs, fog depth and haze pockets, screens, jellyfish, craft, crimson accents). You own the composite/mist shaders this round if a fix needs them. USE YOUR FULL TIME: keep iterating against the reel frames until the hard stop; do not finish early while visible differences remain.' },
    { key: 'B-close2', scope: 'Round 4: close the biggest remaining differences the CLOSE reviewer lists below (street, market, window/cabin, people, signs incl. any mirrored glyphs, magenta vs reel 2), in order of visual impact. Do not edit the composite/mist shaders except the uGlass and uMagK blocks. USE YOUR FULL TIME: keep iterating against the reel frames until the hard stop; do not finish early while visible differences remain.' },
  ] },
]

const scores = {}
phase('Review')
let critiques = await review(0, '09:55', 8400)
critiques.forEach((c, i) => { scores['r0-' + REVIEWERS[i].key] = c.score })
log('Baseline: ' + critiques.map((c, i) => REVIEWERS[i].key + '=' + c.score).join(', '))
for (const R of ROUNDS) {
  phase('Fix')
  const feedback = critiques.map((c, i) => '### ' + REVIEWERS[i].key + ' ' + c.score + '/10\nScreens: ' + c.screenshots.slice(0, 6).join(', ') + '\nDifferences vs reel:\n' + c.differences.map(x => '  - ' + x).join('\n') + '\nFake-looking:\n' + c.fakeLooking.map(x => '  - ' + x).join('\n') + '\nSuggested fixes:\n' + c.fixes.map(x => '  - ' + x).join('\n')).join('\n\n')
  const res = await parallel(R.fixers.map((f, i) => () => fixer(R.n, f, feedback, R.fixStop, 8500 + R.n * 10 + i)))
  res.forEach((r, i) => r && log('Fix ' + R.fixers[i].key + ' r' + R.n + ': ' + r.changed.length + ' changes, perf ' + r.perf.slice(0, 80)))
  const m = await mergeBranches('season 4 round ' + R.n + ' fixers', res, 's4-r' + R.n, 'Fix', R.mergeStop)
  if (m) log('Merge r' + R.n + ': ' + m.version + ' merged ' + m.merged.length + ', reverted ' + m.reverted.length)
  if (R.reviewStop) {
    phase('Review')
    critiques = await review(R.n, R.reviewStop, 8400 + R.n * 10)
    critiques.forEach((c, i) => { scores['r' + R.n + '-' + REVIEWERS[i].key] = c.score })
    log('Review ' + R.n + ': ' + critiques.map((c, i) => REVIEWERS[i].key + '=' + c.score).join(', '))
  }
}

phase('Performance')
const perf = await A(`
You are the PERFORMANCE / LOD ENGINEER (season 4 audit). Target: iPad Safari. Work on ${REPO}/index.html on main (git fetch; merge FETCH_HEAD; re-read fresh). Seasons 3-4 added light atlases, DOF, screens, a market, interior kits and refined models. Make sure everything new is registered with window.__cityLOD and the quality tiers, find the worst offenders by draw calls, triangles and overdraw, and cut only invisible cost. Do NOT trade away fog, bloom, emissive or detail quality at normal viewing distances (owner priority is looks).
${RENDER}
Measure calls/triangles at 5 cameras (wide aerial, mid skyline, street, market, magenta pocket) before and after on Medium and High; screenshot before/after (${SCRATCH}/perf-s4-before-N.png / -after-N.png) and Read them: no visible change allowed. Budgets: wide aerial Medium < ~400 calls and ~1.5M tris; street < ~600 calls.
${COMMIT_RULES}
${clock('17:15')}
Return what you changed, perf before/after per camera, screenshots.`, { model: OPUS, label: 'perf:s4', phase: 'Performance', schema: { type: 'object', properties: { built: { type: 'array', items: { type: 'string' } }, perfBefore: { type: 'string' }, perfAfter: { type: 'string' }, screenshots: { type: 'array', items: { type: 'string' } } }, required: ['built', 'perfBefore', 'perfAfter', 'screenshots'] } })

phase('Shots')
const shots = await A(`
You are the CINEMATOGRAPHER for season 4. Read ${NOTES}.
${REFERENCE}
${REEL2}
${RENDER}
TARGET: ${REPO}/index.html on main (latest). Scout 30-40 cameras (960x540 while scouting) covering: reel-1 look-downs, foggy wides with the jellyfish and hero screens, the warm avenue from above, the terrace market at eye level, rain-on-glass/cabin interior kits, street canyons, plus 3 shots of the magenta pocket scene (window.__cityScenes.magentaBalcony.enter(), its cams; exit() after). For EACH candidate hstack it with its closest reel frame and Read it; only keep shots that genuinely look like the reels. Pick the best 12 (at least 3 vertical 9:16 compositions), re-render them at 3840x2160 (or 2160x3840 for vertical) to ${REPO}/shots/s4-NN.png, write them as the first entries of window.__cityShots (name, pos, look, fov, plus any focus/kit flags), and add a 'Season 4 shots' list to README.
${COMMIT_RULES}
${clock('17:55')}
Return the 12 with path, score, matching reel frame, description and camera.`, { model: FABLE, label: 'shots:s4', phase: 'Shots', schema: { type: 'object', properties: { bestShots: { type: 'array', items: { type: 'object', properties: { path: { type: 'string' }, score: { type: 'number' }, reel: { type: 'string' }, description: { type: 'string' }, camera: { type: 'string' } }, required: ['path', 'score', 'reel', 'description', 'camera'] } } }, required: ['bestShots'] } })

phase('Video')
const CLIPS = REPO + '/clips/s4'
const CLIP_SCHEMA = { type: 'object', properties: { clips: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, title: { type: 'string' }, kind: { type: 'string' }, durationSec: { type: 'number' }, aspect: { type: 'string' }, plan: { type: 'string' } }, required: ['id', 'title', 'kind', 'durationSec', 'aspect', 'plan'] } } }, required: ['clips'] }
const plan = await A(`
You are the DIRECTOR OF PHOTOGRAPHY planning season 4's clips (the owner's end goal: video backdrops for VFX). Read ${NOTES}, the reel frames and reel 2, and the shots chosen: ${shots ? JSON.stringify(shots.bestShots).slice(0, 4000) : '(see window.__cityShots)'}.
${REFERENCE}
${REEL2}
${RENDER}
The capture API is window.__cityCapture (begin/end/setTime/renderFrame, see the CAPTURE MODULE in index.html; it is deterministic). Plan 10 clips, 8-12 s each: 6 landscape 1920x1080 and 4 vertical 1080x1920. Mirror the reel's camera language: slow drifting moves with gentle handheld float, look-downs, foggy wides with the jellyfish, warm avenue, terrace market, rain on glass, and 1-2 magenta pocket shots matching reel 2. Verify each path at 5 sample times (960x540) for clipping and composition and compare its middle frame to the reel. Order the list by priority (best first), because capture may run out of time.
${clock('18:20')}
Return the clips with exact plans (keyframes, easing, fov, tod, rain, mist, aspect, start time).`, { model: FABLE, label: 'video:plan', phase: 'Video', schema: CLIP_SCHEMA })

const capture = (subset, k) => A(`
You are VIDEO CAPTURE OPERATOR ${k}. Render these clips deterministically frame by frame at 30 fps (UI hidden, High/Ultra quality), in the order given:
${JSON.stringify(subset, null, 2)}
${RENDER}
Serve ${REPO} read-only on port ${8700 + k}; do NOT edit index.html. Per frame: set camera from the plan at t, __cityCapture.setTime(start + t), renderFrame(), screenshot the canvas to ${SCRATCH}/frames4/<id>/f%04d.png. Encode: ffmpeg -y -framerate 30 -i f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow -movflags +faststart ${CLIPS}/<id>.mp4 (mkdir -p). Contact sheet ${SCRATCH}/clip4-<id>-sheet.jpg (8 tiles). Read the sheet and 4 full frames per clip, hstack the middle frame with its reel frame and Read it; check smooth motion, no clipping, no black frames, no UI. One retake allowed per clip if clearly weak. Delete PNG frames after a clip is accepted.
${clock('20:20')} If time runs out, finish the clip in progress if under 10 minutes from done, otherwise stop.
Return per clip: id, mp4, sheet, retakes, honest one-line verdict.`, { model: FABLE, label: 'video:capture-' + k, phase: 'Video', schema: { type: 'object', properties: { results: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, mp4: { type: 'string' }, sheet: { type: 'string' }, retakes: { type: 'number' }, verdict: { type: 'string' } }, required: ['id', 'mp4', 'sheet', 'retakes', 'verdict'] } } }, required: ['results'] } })

const caps = plan ? await parallel([
  () => capture(plan.clips.filter((_, i) => i % 2 === 0), 1),
  () => capture(plan.clips.filter((_, i) => i % 2 === 1), 2),
]) : []
const clips = caps.filter(Boolean).flatMap(c => c.results)
log('Video: ' + clips.length + ' clips')

const edit = clips.length ? await A(`
You are the FILM EDITOR. Season 4 clips:
${clips.map(c => '- ' + c.id + ': ' + c.mp4 + ' (sheet ' + c.sheet + '): ' + c.verdict).join('\n')}
For each, extract 5 frames (ffmpeg -ss), Read them and the sheet, compare to the reels, rate 0-10 and note problems. NO re-renders (no time). Write ${CLIPS}/README.md (file, place, shot type, aspect, duration, rating, note) and add a 'Season 4 clips' section to the repo README (clips/ is git-ignored; say they are in clips/s4 locally).
${COMMIT_RULES}
${clock('20:50')}
Return the list with ratings.`, { model: FABLE, label: 'video:edit', phase: 'Video', schema: { type: 'object', properties: { clips: { type: 'array', items: { type: 'object', properties: { file: { type: 'string' }, rating: { type: 'number' }, note: { type: 'string' } }, required: ['file', 'rating', 'note'] } } }, required: ['clips'] } }) : null

return { scores, perf: perf && perf.perfAfter, shots: shots && shots.bestShots, clips: edit ? edit.clips : clips }
