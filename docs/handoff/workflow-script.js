export const meta = {
  name: 'cyberpunk-cityscape-overhaul',
  description: 'Team of agents builds a misty cyberpunk/steampunk night city, iterating via screenshot review until cinematic',
  phases: [
    { title: 'Vision' },
    { title: 'Build' },
    { title: 'Integrate' },
    { title: 'Gaps' },
    { title: 'Facades', model: 'claude-fable-5-2' },
    { title: 'Performance', model: 'claude-opus-5-5' },
    { title: 'Terrain', model: 'claude-fable-5-2' },
    { title: 'Review' },
    { title: 'Fix' },
    { title: 'Realism', model: 'claude-fable-5-2' },
    { title: 'Shots' },
    { title: 'Video', model: 'claude-fable-5-2' },
  ],
}

const SCRATCH = '/tmp/claude-0/s/136523097188/scratchpad'
const REPO = '/home/user/cityscape'
const NOTES_PATH = '/tmp/claude-0/s/136523097188/scratchpad/director-notes.md'
const NOTES = NOTES_PATH
const M = 'claude-opus-5-5'

const FABLE = 'claude-fable-5-2'
const REFERENCE = `USER REFERENCE ART (the quality target — compare every screenshot against this):
1) ${SCRATCH}/refs/ref-1-skyline.webp — READ THIS IMAGE. Elevated rooftop view over a dense teal/green + magenta neon megacity: dark silhouetted industrial rooftop foreground (pipes, tanks, antennas, satellite dishes, railings, a lone figure), midground packed towers with thousands of tiny lit windows, glowing spheres/lanterns floating, a giant hologram figure and a hologram statue on rooftops, laser beams fanning up from rooftops, a pagoda, big vertical neon billboards with foreign (Asian) characters, a gunship with a volumetric searchlight cone, a deep canyon street of traffic light trails receding into heavy atmospheric haze. Strong bloom/glow around every light, haze that desaturates and brightens toward distance, layered depth.
2) (described, not on disk) Vertical alley shot: two dark towering walls frame a narrow canyon; overhead sagging power cables; a colossal monolithic tower in the distance glowing pink/violet/cyan with a vertical neon spine, bridges/skyways crossing between buildings with tiny pedestrians, flying cars with orange engine trails; wet reflective ground with puddle reflections of neon; cyan neon outline strips edging the walkways; small glowing foreign-script signs on the walls; silhouetted pedestrians (one in a top hat — steampunk). Deep purple-blue ambience, glowing haze in the distance.
3) (described, not on disk) Rainy elevated pedestrian skyway at street level: wet glossy deck with neon reflections, glass/steel railings with cyan LED strips, a lit benches, a ribbed tube walkway arch, steel truss bridges and an elevated train line crossing overhead, hanging wayfinding signs (railway icons, Japanese text), tall vertical Japanese neon signs, red '食品市場' market sign, flying cars with spray in the rain, heavy rain streaks, towers dissolving upward into grey-blue fog with lit window bands and giant video screens, a lone figure with a backpack, pigeons on the deck. Muted teal-grey palette punctuated by neon.
THE USER WANTS THESE SCENES TO EXIST IN THE CITY: a camera placed at the right spot (rooftop overlook, street canyon looking up at a colossal tower, rainy elevated skyway deck) must produce a frame resembling each reference. So street-level and skyway-level views matter as much as the aerial view — ground/deck surfaces, railings, signage, people silhouettes, overhead cables, bridges and close-range building facades must hold up at close range.
WHAT MAKES THESE READ AS REAL (use as the rubric): bloom/glow on emissives, atmospheric perspective (distance fades into colored luminous haze, not grey), wet reflective ground, dense small-scale detail (cables, pipes, AC units, signs, railings, ledges), huge scale contrast (tiny people vs colossal towers), volumetric light shafts from searchlights/holograms, dark silhouetted foreground framing, neon that LIGHTS nearby surfaces.
ANYTHING THAT LOOKS FAKE OR SHODDY IS A DEFECT: plain untextured boxes, uniform repeating window grids, flat planes that visibly intersect or float, hard-edged alpha planes (mist/god rays cards whose edges show), z-fighting/flicker, objects floating above ground, unlit/black geometry without rim or bounce light, cartoonish saturation without falloff, stretched/aliased sprites, primitives that read as 'programmer art', lights that don't affect their surroundings, scale mismatches.
CAMERA CONTROL: in Playwright use page.evaluate(() => window.__cityCam.set([px,py,pz],[tx,ty,tz], fov)) then wait ~500ms before screenshotting. Ground is y=0; city spans roughly x,z in [-250,250]; use window.__cityscapeBuildings / __cityscapeEnv to find building and river positions for framing.
PERFORMANCE: target iPad Safari. More detail is better ONLY if performant — use InstancedMesh/merged geometry, shared materials, shader tricks instead of geometry, avoid per-frame allocations; check renderer.info (draw calls ideally < 300, triangles < ~1.5M) and report it. Bloom via EffectComposer/UnrealBloomPass is allowed (half-res is fine): add an <script type="importmap"> mapping "three" -> https://cdnjs.cloudflare.com/ajax/libs/three.js/0.166.1/three.module.min.js and "three/addons/" -> https://cdn.jsdelivr.net/npm/three@0.166.1/examples/jsm/ if needed.`
const COMMIT_RULES = 'COMMIT RULES (main branch): every commit must (1) bump the version label in index.html (<div class="title">Cityscape · vX.YY</div>) by +0.01 from what is there, (2) update README.md section heading "## Current State (vX.YY)" to the new version with a concise summary of what changed, (3) end the commit message with these two lines:\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01W5UhwPcK1FbhR8pgYBi7xi\nThen push: git push origin main (retry up to 4 times on network error). Never force-push.'

const VISION_SCHEMA = {
  type: 'object',
  properties: {
    palette: {
      type: 'object',
      properties: {
        skyZenith: { type: 'string' },
        skyHorizon: { type: 'string' },
        moon: { type: 'string' },
        fog: { type: 'string' },
        ground: { type: 'string' },
        water: { type: 'string' },
        buildingBase: { type: 'string' },
        neonWarm: { type: 'string' },
        neonCool: { type: 'string' },
        accent: { type: 'string' },
      },
      required: ['skyZenith', 'skyHorizon', 'moon', 'fog', 'ground', 'water', 'buildingBase', 'neonWarm', 'neonCool', 'accent'],
    },
    aesthetic: { type: 'string' },
    scopes: {
      type: 'object',
      properties: {
        sky: { type: 'string' },
        buildings: { type: 'string' },
        environment: { type: 'string' },
        particles: { type: 'string' },
        entities: { type: 'string' },
      },
      required: ['sky', 'buildings', 'environment', 'particles', 'entities'],
    },
  },
  required: ['palette', 'aesthetic', 'scopes'],
}

const BUILD_SCHEMA = {
  type: 'object',
  properties: {
    worktreePath: { type: 'string' },
    featuresAdded: { type: 'array', items: { type: 'string' } },
    screenshotPath: { type: 'string' },
    iterationsRun: { type: 'number' },
    notes: { type: 'string' },
  },
  required: ['worktreePath', 'featuresAdded', 'screenshotPath', 'iterationsRun', 'notes'],
}

// ========== PHASE 1: VISION ==========
phase('Vision')
const vision = await agent(`
You are the creative director for a cyberpunk/steampunk night city built in Three.js (single-file HTML).

PROJECT: ${REPO}/index.html (main branch, v0.38). Read it first so you know what already exists:
 - Red (#ed2651) box-geometry buildings with yellow/orange windows (shader)
 - Red (#541628) circular ground disc, 1600 diameter
 - Simple ambient + directional light
 - No sky, no fog, flat background (#de5b68)
 - ~700 buildings, 1 cluster, collapsible settings & controls UI

USER BRIEF (verbatim-ish): "smooth, lively, misty steampunk city with realistic night sky & moon or sunset (we don't really need daytime here), particle effects, weather effects, backdrop for visual effects and video production. Also: different types of buildings, architecture, streets, platformed parts of the city where ground is higher up and connects middle floors (skyways), big neon billboards, more light effects at the tops of buildings, more impressively unique architecture, an ice lake, purple or neon blue river, crystal growths, a slum with black market dealings and foreign signs and toxic chemicals and bioengineering, robots, tron bikes. References: Blade Runner, Cyberpunk 2077, Love Death + Robots." Night-only — no day scenes.

DELIVER a unified vision JSON:
1. palette: 10 named hex colors
2. aesthetic: one paragraph that commits to specific mood (which end of the night: moonlit misty, rainy-neon, snow-haze, sunset-dying-light, etc.) — be opinionated, not generic
3. scopes: per-builder (sky / buildings / environment / particles / entities), each scope is a 2-4 sentence concrete feature list the builder must deliver

ALSO: write the full vision to ${SCRATCH}/vision.json (mkdir -p first) so the 5 builders can read from one source.

Tip: fog + moon + mist + a few huge glowing billboards + cluster-top neon crowns does most of the cinematic heavy lifting. Make the vision commit to that mood.
`, { model: M, schema: VISION_SCHEMA, phase: 'Vision' })

log('Vision done. palette.skyZenith=' + vision.palette.skyZenith + '  mood=' + vision.aesthetic.slice(0, 100))

// ========== PHASE 2: BUILD (5 parallel in worktrees) ==========
phase('Build')

const BUILDERS = [
  {
    key: 'sky',
    port: 8011,
    brief: "Layered night sky. Replace the flat background with: (a) a gradient sky (zenith -> horizon from the vision palette) via a large inverted sphere/dome mesh or shader, (b) a procedural moon (bright sphere + halo sprite or shader glow), (c) hundreds to thousands of tiny stars via Points with varied size & brightness (use a seeded hash), optionally slow twinkle, (d) a drifting cloud layer (few large alpha-blended planes at high altitude, slow horizontal drift), (e) volumetric mist/fog at ground level using THREE.Fog or FogExp2 plus 1-2 translucent ground-hugging plane layers. Add a soft hemisphere light tinted by the sky color. Night only."
  },
  {
    key: 'buildings',
    port: 8012,
    brief: "Architectural variety on top of the existing box buildings. (a) Add roof-type variety: pyramidal caps, antenna spires, stepped tops, big HVAC/pipe clusters (steampunk) — procedurally pick a top type per building above a certain height, add those as small child meshes. (b) Add neon crowns on tall (height>25) buildings: a thin emissive rim band near the top in neonWarm/neonCool. (c) Build platform skyway bridges connecting buildings within cluster centers at mid-height (y~15-25): a horizontal cuboid between two nearby tall buildings, plus thin lightstrip emissive edges. Keep the existing building generator intact — hook in with a post-pass that walks cityGroup.children."
  },
  {
    key: 'environment',
    port: 8013,
    brief: "Transform the ground. (a) Replace the solid ground disc with a varied surface: carve out a long sinuous NEON RIVER (plane or extruded path) with emissive water material in the vision palette.water color — add low mist tendrils above it. (b) Add crystal growth clusters in open lots (empty grid cells) — groups of elongated octahedra/prisms with emissive edges, slightly transparent. (c) Mark a slum district: a sub-region at the city edge where buildings are low & dense; add distinctive low huts (small random cuboids), toxic-barrel sprite stacks, neon signage posts (small glowing geometric shapes) — the whole district tinted slightly greener/sicker. Keep the main ground disc; the river is cut over it using a slightly-higher overlay mesh."
  },
  {
    key: 'particles',
    port: 8014,
    brief: "Atmospheric life via InstancedMesh / Points. (a) Rain: ~4000-8000 vertical streaks via Points/LineSegments, falling with a shader (uniform time-based translate, wrap at bottom), tinted cool. (b) Ground mist: 2-3 translucent plane layers at y=0.5..3 with scrolling noise texture or alpha fade. (c) Smoke/steam plumes: ~30 tall plumes rising from random building tops (plane sprites or tiny particle emitters). (d) Embers/dust: 500 small emissive points drifting slowly upward. (e) Faint moon god-rays: 2-3 large translucent angled planes with additive blending radiating from the moon direction. Use animated uniforms in the render loop."
  },
  {
    key: 'entities',
    port: 8015,
    brief: "Populate the city. (a) Flying vehicles: 8-15 small elongated cuboids with emissive underglow, moving along slow bezier/parametric paths at y=40-80 (vary per vehicle). Add thin emissive trail lines behind each. (b) Tron bikes: 10-20 small fast-moving cuboids at y=1 following straight-line avenue paths across the city, leaving a brief emissive trail streak. (c) Neon billboards: on ~15-25 tall buildings, attach a BIG rectangular emissive panel (5x8 units) to one side with a procedural pattern — animated scrolling stripes, grid of changing color cells, or emissive text 'look' (even abstract shapes work; must GLOW strongly). Also add 'foreign' sign tiny billboards at the slum area if coordinates allow. (d) Antenna blink lights: tiny red/white emissive points atop the tallest buildings that blink every ~1s. All movement via time uniform in render loop."
  },
]

const buildResults = await parallel(BUILDERS.map((b, idx) => () => agent(`
You are the ${b.key.toUpperCase()} BUILDER (1 of 5, index ${idx}).

PROJECT: /home/user/cityscape (fresh worktree, you own it). File: index.html.
VISION: read ${SCRATCH}/vision.json — authoritative for palette + aesthetic.

YOUR SCOPE (deliver ALL of this — do not skip items):
${b.brief}

HARD RULES:
- Edit ONLY index.html in your worktree (run \`pwd\` first; your path will be something like /tmp/.../worktrees/...).
- Wrap ALL your new code inside these markers so the integrator can lift it cleanly:
    // ========== BEGIN ${b.key.toUpperCase()} MODULE ==========
    //   (your additions here, including any helpers)
    //   (if you need a per-frame update, push a function to window.__cityscapeUpdates = window.__cityscapeUpdates || [])
    // ========== END ${b.key.toUpperCase()} MODULE ==========
- You may add your markers block just before the final \`</script>\` in index.html.
- Add a ONE-LINE hook INSIDE the existing \`tick()\` render loop function: \`(window.__cityscapeUpdates||[]).forEach(fn=>fn(performance.now()*0.001));\` — add it exactly once, right before \`renderer.render(scene, camera);\`. If this hook is already there (previous builder added it), don't add again.
- Do NOT touch: building generation code, UI controls, slider logic, camera math, the BUILDING_MATERIAL shader onBeforeCompile block.
- Reuse the existing \`import * as THREE from ...\` at top.
- Reuse the existing \`scene\` object.
- iPad GPU budget: use InstancedMesh / Points for anything > 50 instances. Keep extra draw calls under ~200.

SELF-REVIEW WORKFLOW (MANDATORY — iterate at least 3 times):
1. Read index.html + ${SCRATCH}/vision.json.
2. Write v1 of your module inside markers.
3. Serve: \`python3 -m http.server ${b.port} --bind 127.0.0.1 > /tmp/server-${b.key}.log 2>&1 &\` (background, give it 2s to come up, verify with curl).
4. Write a quick playwright script to ${SCRATCH}/pw-${b.key}.mjs that:
    - launches chromium headless (use \`executablePath: '/opt/pw-browsers/chromium'\` with \`args: ['--no-sandbox']\` if the default chromium.launch() fails)
    - opens http://127.0.0.1:${b.port}/ at viewport 1920x1080, waits 4000ms
    - page.screenshot({path:'${SCRATCH}/build-${b.key}-vN.png', fullPage:false})
    - Also captures a second shot after rotating/moving the camera via page.evaluate — eval into the page's module scope is tricky; instead just wait longer after initial load.
5. Run it: \`node ${SCRATCH}/pw-${b.key}.mjs\`.
6. Use the Read tool on the PNG — THIS IS CRITICAL — you must actually SEE your output. Compare against the vision brief: mood, palette, density, detail, atmosphere.
7. Iterate: identify 3+ specific improvements, implement, re-screenshot. MINIMUM 3 iteration passes. Target ≥5 if you find real issues.
8. Only stop when the screenshot looks like it belongs in a Blade Runner reference reel — not just "works".
9. \`git add -A && git commit -m "feat(${b.key}): module v1"\`
10. \`pkill -f "http.server ${b.port}" || true\`

QUALITY BAR: this must look cinematic. If it looks like a flat tech demo, you haven't iterated enough. Be your own harshest critic.

RETURN:
- worktreePath: output of \`pwd\`
- featuresAdded: bullet list of concrete deliverables (be specific)
- screenshotPath: absolute path to the final PNG
- iterationsRun: how many build+review cycles you actually did (truthful)
- notes: anything the integrator should watch for (naming collisions risk, needs-render-loop-hook, etc.)
`, {
  model: M, label: 'builder:' + b.key,
  phase: 'Build',
  schema: BUILD_SCHEMA,
  isolation: 'worktree',
}))).then(rs => rs.filter(Boolean))

log('Builders finished: ' + buildResults.length + '/5. Iterations: ' + buildResults.map(r => r.iterationsRun).join(','))

// ========== PHASE 3: INTEGRATE ==========
phase('Integrate')

const INT_SCHEMA = {
  type: 'object',
  properties: {
    screenshotPath: { type: 'string' },
    issuesFound: { type: 'array', items: { type: 'string' } },
    modulesIntegrated: { type: 'array', items: { type: 'string' } },
    notes: { type: 'string' },
  },
  required: ['screenshotPath', 'issuesFound', 'modulesIntegrated', 'notes'],
}

const integration = await agent(`
You are the INTEGRATOR. Merge all 5 builder modules into main.

INPUTS (each worktree has markers like \`// ========== BEGIN SKY MODULE ==========\` ... \`// ========== END SKY MODULE ==========\`):
${buildResults.map(r => '- ' + r.worktreePath + '\n  features: ' + r.featuresAdded.join('; ') + '\n  notes: ' + r.notes).join('\n')}

TARGET: /home/user/cityscape/index.html (on main branch).

TASK:
1. Start from current main's index.html.
2. For each worktree, extract the full BEGIN..END module block from their index.html (grep -A for the markers) and append it (keeping the markers) to the main's script module, before the closing \`</script>\`.
3. Make sure there is exactly ONE hook line \`(window.__cityscapeUpdates||[]).forEach(fn=>fn(performance.now()*0.001));\` added inside the \`tick()\` function right before \`renderer.render(scene, camera);\`. If builders added it multiple times, dedupe.
4. Bump the version in the title div (\`Cityscape · vX.XX\`) to v0.39.
5. Validate: serve at port 8020, screenshot at 1920x1080 to ${SCRATCH}/integrated-v1.png via playwright.
6. Read the PNG. Verify: all modules visible? No console errors (check browser console via playwright page.on('console'))? Palette coherent?
7. If broken (syntax error, missing sky, blank screen), DEBUG and fix. Re-screenshot. Keep iterating until the integrated scene renders cleanly.
8. Commit on main: \`git add index.html && git commit -m "feat: integrate sky, buildings, environment, particles, entities modules (v0.39)"\`.

${COMMIT_RULES}
(For this integration commit set the version to exactly v0.39.)

Return structured output.
`, { model: M, schema: INT_SCHEMA, phase: 'Integrate' })

log('Integrated: ' + integration.modulesIntegrated.length + ' modules, ' + integration.issuesFound.length + ' issues flagged')

// ========== PHASE 3b: GAP FEATURES the first build missed (sequential on main) ==========
phase('Gaps')
const GAPS = [
  { key: 'steampunk-platforms', brief: `STEAMPUNK LAYER + RAISED CITY + LANDMARKS.
(a) Steampunk: brass/copper/verdigris materials as accents (pipes, trims, domes), big exposed steam pipe runs along facades and between buildings with valves, giant gears/clock faces on a few towers, a clock tower landmark, Victorian wrought-iron lattice bridges, 2-4 slow airships/zeppelins with gondolas, running lights and volumetric searchlight cones sweeping the city, steam venting from pipes (reuse particle system if present).
(b) Platformed city: 2-3 raised ground tiers (big elevated plazas/decks at y~12-30) that connect to the MIDDLE floors of surrounding buildings, with support columns, stairs/ramps down to street level, railings with LED strips, lit deck surfaces, and an elevated train line on a truss viaduct with a moving lit train (reference 3).
(c) 1-3 colossal unique landmark structures (reference 2 monolith: a huge tiered tower with a vertical neon spine and bridges crossing in front of it), visible from street canyons.` },
  { key: 'life-districts', brief: `LIFE + DISTRICTS.
(a) Robots: instanced walking bipedal robots and a few large quadruped/mech units on streets and plazas, small hover drones with blinking lights; simple procedural walk animation (bob/leg swing) via shader or per-instance matrices.
(b) People: instanced pedestrian silhouettes (several silhouette variants: coat, hat/top hat, umbrella, backpack) walking along sidewalks, plazas and skyways, denser downtown and in the slum; animated, glowing accents on a few.
(c) Black market in the slum: covered stalls with tarps, hanging lamps and neon, dealers + clusters of buyers, crates, crude foreign-script signs (CJK/Cyrillic/Hindi/Arabic-like glyphs on canvas textures), toxic chemical drums with leaking glowing fluid puddles, bioengineering vats/tanks with glowing specimens and tubes.
(d) Water: ensure BOTH a purple/neon-blue river AND a separate frozen ice lake (cracked glossy ice with subsurface glow, frost mist, crystal growths at its shore) exist.
(e) Streets: proper road surfaces with lane lines, wet reflective look, sidewalks/curbs, street lamps, overhead cables between buildings, hanging signs.` },
  { key: 'production-tools', brief: `VIDEO-PRODUCTION TOOLING (the user uses this as a backdrop for VFX/video).
(a) Cinema mode: one button + 'H' key hides ALL UI for clean capture; press again to restore.
(b) Time of day: Night (default) and Sunset presets (sunset: low warm sun near horizon, orange-magenta sky gradient, long light, city lights still on), smoothly transitioned; a control in the settings panel.
(c) Smooth camera: damped/inertial movement for all existing controls; plus 4-6 scripted cinematic camera paths (slow dolly through a street canyon, rise over rooftops to reveal skyline, orbit around the landmark, skyway walk, river flyover, slum crawl) selectable from a menu with play/stop, using Catmull-Rom curves and eased speed.
(d) Freeze toggle: pause all animation (traffic, weather, particles) for still plates; weather sliders for rain intensity and mist density.
(e) Seed input for reproducible cities (generation must use a seeded RNG everywhere).
(f) A 'Shots' preset list (populated later by the cinematographer via window.__cityShots = [{name,pos,look,fov}]) that jumps/flies the camera to saved positions.
Keep the UI minimal and consistent with the existing panels.` },
]
for (const g of GAPS.slice(0, 2)) {
  const res = await agent(`
You are the ${g.key.toUpperCase()} BUILDER. The first build pass missed these features from the user's original request; you are adding them to /home/user/cityscape/index.html on main (latest commit; other agents commit sequentially before/after you — re-read the file fresh, don't undo their work). Read ${NOTES_PATH} (director notes) first.

YOUR SCOPE (deliver ALL of it):
${g.brief}

${REFERENCE}

PROCESS (mandatory, this is not one-shottable):
1. Read index.html (it is large — grep/sed to find the module sections; read what you need, not everything at once) and the reference image.
2. Implement in a clearly marked module block (// ========== BEGIN ${g.key.toUpperCase()} MODULE ========== ... END), hooking per-frame updates via window.__cityscapeUpdates.
3. Serve on port ${8090 + GAPS.indexOf(g)} (cdnjs is blocked in the container: route the three.js CDN URLs to the local copy in ${SCRATCH}/three-local — see earlier ${SCRATCH}/pw-*.mjs scripts) and screenshot EVERY feature from at least 2 camera angles each, including close/street-level, using window.__cityCam.set. Save as ${SCRATCH}/gap-${g.key}-vN-*.png.
4. Read every screenshot, compare to the references, list what looks fake/shoddy, fix it, re-shoot. At least 4 full build→screenshot→critique cycles; stop only when each feature holds up close and from afar.
5. Check renderer.info + rough FPS before/after; stay iPad-friendly (instancing, shared materials).
6. Commit + push.

${COMMIT_RULES}

Return what you built, screenshots, iterations run, and perf numbers.
`, {
    model: FABLE, label: 'gap:' + g.key, phase: 'Gaps',
    schema: {
      type: 'object',
      properties: {
        built: { type: 'array', items: { type: 'string' } },
        screenshots: { type: 'array', items: { type: 'string' } },
        iterationsRun: { type: 'number' },
        perf: { type: 'string' },
      },
      required: ['built', 'screenshots', 'iterationsRun', 'perf'],
    },
  })
  if (res) log('Gap ' + g.key + ': ' + res.built.length + ' items, ' + res.iterationsRun + ' iterations. perf: ' + res.perf.slice(0, 80))
}


const WT_RULES = `WORKTREE RULES: you are in an ISOLATED git worktree branched from main (run \`pwd\` first; edit THAT directory's index.html and serve THAT directory, NOT /home/user/cityscape). Another agent is working in parallel in its own worktree on a different part of the same file. Keep your edits inside your own module block / scope and avoid reformatting or moving unrelated code, to minimise merge conflicts. Do NOT bump the version label, do NOT edit README, do NOT push. Commit your finished work on this worktree branch (git add -A && git commit) with the message ending in:\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01W5UhwPcK1FbhR8pgYBi7xi\nReturn your branch name (git rev-parse --abbrev-ref HEAD) and final commit sha.`
const WT_SCHEMA_PROPS = { branch: { type: 'string' }, sha: { type: 'string' } }
const mergeBranches = async (what, results, label, phaseName) => {
  const ok = results.filter(Boolean)
  if (!ok.length) return null
  return agent(`
You are the MERGE ENGINEER for: ${what}. Parallel agents each committed work on their own worktree branches (same repo as /home/user/cityscape):
${ok.map(r => '- branch ' + r.branch + ' @ ' + r.sha + ' — ' + (r.changed || r.built || []).slice(0, 6).join('; ')).join('\n')}

1. cd /home/user/cityscape (main; make sure the working tree is clean and up to date with origin/main).
2. git merge each branch in turn (--no-ff). Resolve conflicts by keeping BOTH sides' intent; both features must work. Never drop one agent's work silently.
3. Verify in Playwright (cdnjs is blocked in the container: route the three.js CDN to ${SCRATCH}/three-local, as in the earlier pw-*.mjs scripts) with no console errors. Take screenshots that exercise each merged feature from at least 4 cameras via window.__cityCam.set (${SCRATCH}/merge-${label}-N.png) and Read them. If anything broke, fix it.
4. ${COMMIT_RULES}

Return the merged branches, any conflicts and how you resolved them, and the screenshots.
`, {
    model: M, label: 'merge:' + label, phase: phaseName,
    schema: { type: 'object', properties: { merged: { type: 'array', items: { type: 'string' } }, conflicts: { type: 'array', items: { type: 'string' } }, screenshots: { type: 'array', items: { type: 'string' } } }, required: ['merged', 'conflicts', 'screenshots'] },
  })
}

const PERF_SCHEMA = {
  type: 'object',
  properties: {
    built: { type: 'array', items: { type: 'string' } },
    perfBefore: { type: 'string' },
    perfAfter: { type: 'string' },
    screenshots: { type: 'array', items: { type: 'string' } },
  },
  required: ['built', 'perfBefore', 'perfAfter', 'screenshots'],
}
const perfPrompt = (stage) => `
You are the PERFORMANCE / LOD ENGINEER (${stage}). Viewers will run this on iPads and modest laptops; without distance-based level of detail, the detail being added will overwhelm their GPU. Work on /home/user/cityscape/index.html on main (re-read it fresh; others commit before/after you, so don't undo their visuals). Read ${NOTES} first.

${stage === 'setup' ? `BUILD THE LOD SYSTEM:
- A central LOD manager (window.__cityLOD) that every module can register with: register(object, {near, mid, far, cull}) supporting THREE.LOD-style mesh swaps, distance fade/cull for small props (people, robots, stalls, signs, cables, barrels), and per-chunk instanced batches (split big InstancedMeshes into spatial chunks with bounding spheres so frustum + distance culling works; update instance counts/visibility per chunk, not per instance per frame).
- Far buildings: cheap representation (merged/instanced boxes with the window shader only, no rooftop props). Mid: base detail. Near (< ~80-120 units): full detail (props, pipes, signage, hero materials).
- Hero assets (airships, train, landmarks, vehicles, robots): 2-3 LOD levels each (high-segment near, simplified mid, impostor/very low far).
- Particles and weather: density scales with quality; rain is camera-local (a volume that follows the camera), not city-wide.
- Adaptive quality: measure frame time; auto-step through quality tiers (Low / Medium / High / Ultra) by changing pixel ratio, bloom resolution, LOD distances, shadow on/off and particle counts; add a Quality selector (Auto default) in the settings panel. Ultra is for video capture on strong machines.
- Shared materials and geometries, no per-frame allocations, dispose on regenerate.
- A tiny perf HUD toggle (FPS, draw calls, triangles), hidden in cinema mode.
- Migrate the EXISTING modules (buildings, props, entities, steampunk, life/districts, particles) onto the LOD manager.` : `AUDIT: the fixers and realism artist added detail across several rounds. Make sure everything new is registered with window.__cityLOD (near/mid/far/cull) and with the quality tiers. Find the worst offenders by draw calls, triangles and overdraw (transparent layers, bloom), and fix them without visible quality loss at normal viewing distances.`}

MEASURE (mandatory): in Playwright (cdnjs is blocked in the container: route the three.js CDN to ${SCRATCH}/three-local, as in the earlier pw-*.mjs scripts), record renderer.info.render.calls, triangles and an FPS estimate at 5 cameras via window.__cityCam.set: wide aerial, mid-height skyline, street level downtown, plaza tier, slum. Do it before and after. Headless SwiftShader FPS is only relative, so rely on calls/triangles as the primary budget: wide aerial on Medium should be under ~400 calls and ~1.5M triangles; street level under ~600 calls. Screenshot the same 5 cameras before and after (${SCRATCH}/perf-${stage}-before-N.png / -after-N.png) and Read them: there must be NO visible popping or quality loss at the camera positions shown; near detail must still look as good as before.

${COMMIT_RULES}

Return what you built/changed, the perf numbers before and after per camera, and the screenshot paths.
`


phase('Facades')
const PT = GAPS[2]
const parallelWork = await parallel([
  () => agent(`
You are the ${PT.key.toUpperCase()} BUILDER. The first build pass missed these features from the user's original request; add them to your worktree's index.html. The Facade & Windows artist works in parallel on the building shader/materials — stay out of that code. Read ${NOTES_PATH} (director notes) first.

YOUR SCOPE (deliver ALL of it):
${PT.brief}

PROCESS (mandatory):
1. Read index.html (it is large — grep/sed to find sections; read what you need) .
2. Implement in a clearly marked module block (// ========== BEGIN ${PT.key.toUpperCase()} MODULE ========== ... END) plus minimal hooks where the existing UI/camera code must change.
3. Serve your worktree on port 8093 (cdnjs is blocked in the container: route the three.js CDN to ${SCRATCH}/three-local, as in the earlier pw-*.mjs scripts). Exercise every feature in Playwright (cinema mode on/off, night↔sunset, each camera path at a few timestamps, freeze, weather sliders, seed regenerate, Shots menu) and screenshot them (${SCRATCH}/gap-${PT.key}-vN-*.png). Read every screenshot; the sunset must look like a real sunset over the city, not a tint.
4. At least 3 build→screenshot→critique cycles. Check perf.

${WT_RULES}

Return what you built, screenshots, iterations run, perf, branch, sha.
`, {
    model: FABLE, label: 'gap:' + PT.key, phase: 'Facades', isolation: 'worktree',
    schema: { type: 'object', properties: Object.assign({ built: { type: 'array', items: { type: 'string' } }, screenshots: { type: 'array', items: { type: 'string' } }, iterationsRun: { type: 'number' }, perf: { type: 'string' } }, WT_SCHEMA_PROPS), required: ['built', 'screenshots', 'iterationsRun', 'perf', 'branch', 'sha'] },
  }),
  () => agent(`
You are the FACADE & WINDOWS ARTIST. The user says the building windows look strange: some yellow windows are very large and literally flush with the top of the building, and some are in completely random places. That's not how windows look. Fix it properly. Work in your own worktree's index.html (see worktree rules below); the video-production tools builder works in parallel on UI/camera code — stay out of it. Read ${NOTES} first.

ROOT CAUSE (verified by the director): BUILDING_MATERIAL's onBeforeCompile window shader computes the window grid in WORLD space (vWorldPos, cell 1.4x1.6, cellId from floor(world/cell)). The grid ignores each building's own bounds, so windows get clipped at rooftops and corners, floors don't align, and any mesh reusing BUILDING_MATERIAL (roof caps, spires, tiers, clock tower parts, steampunk add-ons) gets windows painted onto it in random places. Window size is also far too big for the people and robot scale.

REQUIREMENTS:
1. Per-building, facade-aligned grids: compute window placement in each building's LOCAL face space (object-space position + the building's real width/depth/height, via per-instance attributes or per-mesh uniforms; check how buildings are created first). Floors start above a ground-floor band and end below a parapet/roof margin (no window may touch the roof edge or a corner). Use whole numbers of window columns per face, centred, with corner margins, and a consistent floor height (~3.2-3.6 units per floor if people are ~1.8 tall; derive from the actual human/robot scale in the scene).
2. Realistic window size (~1.0-1.4 wide × 1.4-1.8 tall at that scale) with mullions and frames; lit windows vary: warm apartment, cool office strips, curtains/blinds partially drawn (procedural), some flicker or TV-blue, many dark. Lighting comes in coherent patterns (whole floors of offices lit, scattered apartments) rather than per-cell white noise.
3. Several facade TYPES chosen per building (and kept consistent on all its faces): punched-window apartment blocks, office curtain wall with horizontal lit bands, industrial brick/steampunk with arched windows, slum shacks with few small windows, glass towers with vertical mullions. Ground floors get storefront glass and shutters/doors, not upper-floor windows.
4. Facade materials must not be pure black: subtle base colors, roughness variation, grime streaks below sills, floor-line ledges (in shader is fine).
5. Only actual building facades get windows: give roof caps, spires, tiers, pipes, clock tower, gears and other add-ons their own materials (or a uniform flag that disables windows). Top/bottom faces never get windows.
6. Keep it in the shader where possible (cheap) and register any new geometry with window.__cityLOD if it exists. Far LOD can use a cheaper version of the same pattern, but it must line up (no popping).

PROCESS (mandatory): before/after screenshots via window.__cityCam.set at 5+ cameras: street level looking up at a tower, close to a rooftop edge, mid-height across downtown, the slum, and a wide aerial. (cdnjs is blocked in the container: route the three.js CDN to ${SCRATCH}/three-local, as in the earlier pw-*.mjs scripts.) Save as ${SCRATCH}/facades-vN-*.png. Read every shot; check specifically that no window touches a roof edge or corner, floors align, add-ons have no windows, and windows are correctly scaled next to the people. At least 4 build→screenshot→critique cycles. Check perf.

${WT_RULES}

Return what changed, the screenshot paths, the iterations run, and perf.
`, {
    model: FABLE, label: 'facades', phase: 'Facades', isolation: 'worktree',
    schema: { type: 'object', properties: Object.assign({ changed: { type: 'array', items: { type: 'string' } }, screenshots: { type: 'array', items: { type: 'string' } }, iterationsRun: { type: 'number' }, perf: { type: 'string' } }, WT_SCHEMA_PROPS), required: ['changed', 'screenshots', 'iterationsRun', 'perf', 'branch', 'sha'] },
  }),
])
parallelWork.filter(Boolean).forEach(r => log('Parallel done: ' + r.branch + ' (' + r.iterationsRun + ' iterations)'))
await mergeBranches('video-production tools + facade/window rebuild', parallelWork, 'tools-facades', 'Facades')

phase('Performance')
const perfSetup = await agent(perfPrompt('setup'), { model: M, label: 'perf:lod-setup', phase: 'Performance', schema: PERF_SCHEMA })
if (perfSetup) log('LOD setup: ' + perfSetup.perfAfter.slice(0, 120))

phase('Terrain')
const terrain = await agent(`
You are the TERRAIN BUILDER. The user wants terrain around the cityscape: cliffs and gentle hills, with waterfalls and spectacular views of the city from above. Work on /home/user/cityscape/index.html on main (re-read fresh; nobody else is editing right now). Read ${NOTES} (director notes) first.

SCOPE (deliver ALL of it):
- Keep the city floor where buildings stand flat. Around and partly into the city, add natural terrain: rolling low hills at the outskirts, and on one or two sides a dramatic cliff wall/escarpment (layered rock strata, ledges, overhangs) rising roughly 60-150 units, with plateau tops that overlook the skyline. Terrain must blend into the ground disc and horizon (no visible seams or floating edges), and the hills fade into atmospheric haze.
- Waterfalls: 2-3 falls pouring off the cliffs (the tallest a hero waterfall), with animated foam/streak shader, spray and mist particles at the base, a plunge pool, and the water joining the existing neon river or ice lake. They're lit by the city's neon and the moon, and frozen or partly frozen where they meet the ice lake.
- Make the views from above worth having: cliff-top lookouts (a steampunk observation deck with brass railings and lanterns, a lighthouse-like beacon tower, an antenna mast), cliffside dwellings and lit windows carved into the rock, a funicular or cable lift and a switchback road with moving headlights climbing the cliff, and a few industrial structures (pipes, water intakes, a hydro plant at a waterfall's base).
- Realistic materials: a heightfield from layered noise (ridged and fBm) with a rock shader (slope-based rock vs moss/grass/scree, strata bands, wet sheen near the falls, procedural normal detail). Not a smooth plastic blob or a uniform green.
- Performance: chunk the terrain, register with window.__cityLOD (near/mid/far, lower resolution far away), and use shared materials. Make sure the camera far plane covers it.
- Add 2-3 camera paths or Shots presets for cliff-top overlooks and a waterfall reveal (window.__cityShots / the camera paths system, if present).

PROCESS (mandatory): Playwright with the three.js CDN routed to ${SCRATCH}/three-local (as in the earlier pw-*.mjs scripts). Screenshot via window.__cityCam.set from at least 6 cameras: a cliff-top overlook down onto the skyline (reference 1), the hero waterfall from its base, the waterfall from the river, the hills at the horizon from street level, a wide aerial, and the cliff face up close. Save ${SCRATCH}/terrain-vN-*.png. Read every one and compare to the references; anything that looks like a smooth blob, programmer art, a stretched texture or a hard seam is a defect. At least 4 build→screenshot→critique cycles. Check perf (renderer.info) before and after.

${COMMIT_RULES}

Return what you built, the screenshots, iterations run, and perf.
`, {
  model: FABLE, label: 'terrain', phase: 'Terrain',
  schema: { type: 'object', properties: { built: { type: 'array', items: { type: 'string' } }, screenshots: { type: 'array', items: { type: 'string' } }, iterationsRun: { type: 'number' }, perf: { type: 'string' } }, required: ['built', 'screenshots', 'iterationsRun', 'perf'] },
})
if (terrain) log('Terrain: ' + terrain.iterationsRun + ' iterations; ' + terrain.built.slice(0, 4).join('; '))

// ========== PHASE 4+5: REVIEW → FIX LOOP until every region scores >= TARGET ==========
const TARGET = 8
const MAX_ROUNDS = 6

const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    score: { type: 'number' },
    fakeLooking: { type: 'array', items: { type: 'string' } },
    topIssues: { type: 'array', items: { type: 'string' } },
    fixes: { type: 'array', items: { type: 'string' } },
    cameraPositions: { type: 'array', items: { type: 'string' } },
    screenshots: { type: 'array', items: { type: 'string' } },
    perf: { type: 'string' },
  },
  required: ['score', 'fakeLooking', 'topIssues', 'fixes', 'cameraPositions', 'screenshots', 'perf'],
}

const REGIONS = [
  { key: 'skyline', group: 'A', brief: 'The downtown skyline and tower cluster seen from above and from distance: tower silhouettes and variety, facade detail (not uniform window grids), rooftop crowns/holograms/beams, billboards, flying traffic, steampunk elements (brass/copper pipes, clock tower, gears, airships with searchlights), the colossal landmark, atmospheric depth. Shots: wide establishing, elevated 3/4 view, distant horizon view, close fly-by of a tower top.' },
  { key: 'sky-weather', group: 'A', brief: 'Sky, moon, clouds, rain, mist, haze, god rays, bloom/glow and overall color grade — check BOTH the Night and the Sunset time-of-day presets. Shots: horizon with moon, looking up from street through rain, mid-height looking across haze, any view where alpha-card edges / banding / fake rays might show.' },
  { key: 'street', group: 'B', brief: 'Street level canyons (camera y 1.5-4): wet reflective ground, sidewalks, neon edge strips, signage with foreign script on walls, overhead cables, road surfaces/lane lines/street lamps, pedestrian crowds, walking robots, drones, tron bikes, looking UP at a colossal tower (reference 2). Ground-level facades must hold up close.' },
  { key: 'skyway-rooftop', group: 'B', brief: 'Raised ground tiers/plazas connecting the middle floors of buildings, elevated skyways, the elevated train viaduct, and rooftops (camera y 15-60): railings with LED strips, truss bridges, elevated train/walkways, deck surfaces, rooftop industrial silhouette foreground (pipes, tanks, dishes, antennas) overlooking the skyline (references 1 and 3).' },
  { key: 'slum-river', group: 'B', brief: 'The slum district (black market stalls with dealers and buyers, foreign signs, toxic drums and glowing spills, bioengineering vats, dense shacks) and BOTH the neon river AND the frozen ice lake, plus crystal growths, plus the surrounding terrain: cliffs, hills, waterfalls and cliff-top overlooks (check rock materials, waterfall animation and mist, seams where terrain meets the city). Shots: inside the slum at street level, slum edge from a low rooftop, along the river bank, crystals close-up.' },
]

const lastScores = {}
let round = 0
while (round < MAX_ROUNDS) {
  round++
  phase('Review')
  const prevSummary = Object.keys(lastScores).length ? 'Previous round scores: ' + REGIONS.map(r => r.key + '=' + lastScores[r.key]).join(', ') : 'This is the first review round.'

  const critiques = await parallel(REGIONS.map((rg, idx) => () => agent(`
You are the ${rg.key.toUpperCase()} REGION REVIEWER, review round ${round}. ${prevSummary}

TARGET: /home/user/cityscape/index.html (main branch, latest commit). Read ${NOTES} first — it contains standing notes from the director (may be empty); follow them.

YOUR REGION: ${rg.brief}

${REFERENCE}

WORKFLOW:
1. cd /home/user/cityscape; python3 -m http.server ${8100 + round * 10 + idx} --bind 127.0.0.1 > /dev/null 2>&1 &  (cdnjs is blocked in this container: in Playwright, page.route the three.js CDN URLs to a local copy — see ${SCRATCH}/three-local and earlier ${SCRATCH}/pw-*.mjs scripts for a working pattern.)
2. Take 4-6 screenshots of YOUR REGION from genuinely different camera positions/heights using window.__cityCam.set (1920x1080, wait ~4s after load and ~600ms after each camera move). Save as ${SCRATCH}/r${round}-${rg.key}-N.png. If earlier rounds exist, re-shoot the same camera positions as last round (see ${SCRATCH}/r${round - 1}-${rg.key}-cams.txt if present) PLUS at least 2 new ones; write your positions to ${SCRATCH}/r${round}-${rg.key}-cams.txt.
3. Read EVERY screenshot and the reference image ${SCRATCH}/refs/ref-1-skyline.webp. Inspect each frame region by region.
4. Collect renderer.info (calls, triangles) and a rough FPS (count requestAnimationFrame ticks over 2s) via page.evaluate; report it in perf.
5. Score 0-10 vs the references. 8 = could be a frame in a cyberpunk film trailer with no obvious CG fakery; 5 = decent game-engine prototype; 3 = programmer art. Be harsh; do NOT inflate because things improved — score absolute quality.
6. pkill -f "http.server ${8100 + round * 10 + idx}" || true

Return: score, fakeLooking (every specific thing that looks fake/shoddy, with which screenshot), topIssues, fixes (concrete, implementable, performance-aware), cameraPositions, screenshots, perf.
`, {
    model: FABLE, label: 'review:' + rg.key + ':r' + round,
    phase: 'Review',
    schema: REVIEW_SCHEMA,
  }))).then(rs => rs.filter(Boolean))

  critiques.forEach((c, i) => { lastScores[REGIONS[i].key] = c.score })
  const minScore = critiques.length ? Math.min(...critiques.map(c => c.score)) : 0
  log('Round ' + round + ' scores: ' + REGIONS.map(r => r.key + '=' + lastScores[r.key]).join(', ') + ' (min ' + minScore + ', target ' + TARGET + ')')
  if (critiques.length === REGIONS.length && minScore >= TARGET) { log('All regions at target — leaving loop'); break }

  phase('Fix')
  const fixResults = await parallel(['A', 'B'].map(group => async () => {
    const mine = critiques.map((c, i) => ({ c, rg: REGIONS[i] })).filter(x => x.rg.group === group)
    if (!mine.length) return null
    const compiled = mine.map(x => '### ' + x.rg.key + ' — ' + x.c.score + '/10 (perf: ' + x.c.perf + ')\nScreenshots: ' + x.c.screenshots.join(', ') + '\nLooks fake:\n' + x.c.fakeLooking.map(i => '  - ' + i).join('\n') + '\nIssues:\n' + x.c.topIssues.map(i => '  - ' + i).join('\n') + '\nSuggested fixes:\n' + x.c.fixes.map(f => '  - ' + f).join('\n')).join('\n\n')
    const fixResult = await agent(`
You are FIXER ${group}, round ${round}. You own these regions: ${mine.map(x => x.rg.key).join(', ')}. Another fixer works IN PARALLEL on the other regions in its own worktree — stay within your regions' code.

Read ${NOTES} first (director's standing notes) and follow them.

REVIEWER FEEDBACK FOR YOUR REGIONS:
${compiled}

${REFERENCE}

READ the reference image and the reviewers' screenshots first. Close the gap to the references — not token tweaks. Add real detail (instanced geometry, shader detail, bloom, reflections, haze), remove anything fake-looking. Every fake-looking item above must be fixed or replaced, or explicitly justified as skipped.

PROCESS (mandatory):
1. Serve YOUR WORKTREE on port ${8200 + round * 2 + (group === 'A' ? 0 : 1)}; reuse the reviewers' camera positions (in their cams.txt files) for before/after screenshots: ${SCRATCH}/fix-r${round}-${group}-before-N.png / -after-N.png.
2. Implement, screenshot from ALL those positions, Read them, compare to before AND to the reference. Iterate up to 6 times until every position is visibly better and nothing regressed elsewhere (also take one wide aerial view to check you didn't break the rest).
3. Register any new detail with window.__cityLOD (near/mid/far/cull). Check renderer.info + rough FPS; must not degrade badly (report numbers before/after).
4. Commit per the worktree rules below with message "fix(r${round}/${group}): <summary>".

${WT_RULES}

Return the after screenshot paths, what changed, what you skipped and why, and perf before/after.
`, {
      model: FABLE, label: 'fix:' + group + ':r' + round,
      phase: 'Fix', isolation: 'worktree',
      schema: {
        type: 'object',
        properties: {
          screenshots: { type: 'array', items: { type: 'string' } },
          changed: { type: 'array', items: { type: 'string' } },
          skipped: { type: 'array', items: { type: 'string' } },
          perf: { type: 'string' },
          branch: { type: 'string' },
          sha: { type: 'string' },
        },
        required: ['screenshots', 'changed', 'skipped', 'perf', 'branch', 'sha'],
      },
    })
    if (fixResult) log('Fix ' + group + ' r' + round + ': ' + fixResult.changed.length + ' changes, ' + fixResult.skipped.length + ' skipped. perf: ' + fixResult.perf.slice(0, 80))
    return fixResult
  }))
  await mergeBranches('round ' + round + ' fixers A+B', fixResults, 'fix-r' + round, 'Fix')

  // Dedicated realism pass: meshes, textures, materials — cartoony -> realistic, cyberpunk kept
  const allFake = critiques.map((c, i) => '### ' + REGIONS[i].key + ' (' + c.score + '/10)\n' + c.fakeLooking.map(x => '  - ' + x).join('\n')).join('\n')
  const realism = await agent(`
You are the REALISM ARTIST, round ${round}. Your ONLY job: make meshes, textures and materials go from cartoony/low-poly/flat to realistic, film-quality CG while keeping the neon cyberpunk/steampunk look. Not layout, not new features. Two fixers just committed to /home/user/cityscape/index.html on main — re-read it fresh, don't undo their work. Read ${NOTES} (director notes) first.

THINGS REVIEWERS FLAGGED AS FAKE THIS ROUND:
${allFake}

${REFERENCE}

KNOWN HERO ASSETS TO AUDIT EVERY ROUND (pick the 4-6 that currently look worst, do them properly, and do not touch the ones that are already good):
- the airships/blimps (currently a faceted blob: needs a smooth LatheGeometry hull with enough segments, fins, rib frames and panel seams, a detailed gondola with railings and portholes, engine nacelles with spinning blur props, a soft volumetric searchlight)
- the elevated train and its truss viaduct
- flying cars and tron bikes (silhouettes, panel lines, headlight and taillight glow)
- robots, drones and people (proportions and silhouettes, not capsules)
- building facades and windows (varied window patterns and sizes per building type, mullions, ledges, curtain-wall glass, grime streaks, roughness variation; no pure-black boxes)
- the gears and clock tower (extruded thick gears, brass/copper/verdigris PBR)
- the landmark monolith
- billboards and holograms (scanlines, pixel grid, glow, flicker; no flat colored planes)
- ground, road and plaza surfaces (wet asphalt: dark, glossy, with puddle reflections)
- river and ice (reflective water, cracked ice)
- crystals (refraction-like look, internal glow)

TECHNIQUES (performance-aware for iPad). Register every new or upgraded asset with window.__cityLOD (near/mid/far/cull) so the high detail only renders up close:
- Procedural CanvasTexture maps generated once at load and shared: panel lines, grime, rust, streaks, noise. Use them as normalMap/roughnessMap/emissiveMap, and atlas them where possible.
- An environment map from PMREMGenerator (RoomEnvironment or a small render of the neon city) so metals, glass and wet surfaces get real reflections.
- Bevelled/rounded geometry (RoundedBoxGeometry from three/addons via importmap), Lathe/Extrude for hulls and gears, enough segments on silhouettes; merge static geometry and instance repeats.
- MeshPhysicalMaterial (clearcoat for wet and painted metal) only on hero assets; keep MeshStandardMaterial elsewhere.
- Emissives need texture detail (not uniform flat color), so bloom reads as light rather than blobs.

PROCESS (mandatory): for each asset, take a close-up BEFORE screenshot via window.__cityCam.set (cdnjs is blocked in the container: route the three.js CDN to ${SCRATCH}/three-local, as in the earlier pw-*.mjs scripts) and save ${SCRATCH}/realism-r${round}-<asset>-before.png. Rebuild it, take an AFTER from the same camera, Read both and compare to the reference. Iterate at least 3 times per asset until it would pass as film CG at that distance. Then take one wide aerial shot to check nothing regressed. Check renderer.info + rough FPS before/after; keep draw calls and triangles in budget, using LOD or instancing if needed.

${COMMIT_RULES}

Return the assets you reworked, the before/after screenshot paths, and perf before/after.
`, {
    model: FABLE, label: 'realism:r' + round, phase: 'Realism',
    schema: {
      type: 'object',
      properties: {
        assets: { type: 'array', items: { type: 'string' } },
        screenshots: { type: 'array', items: { type: 'string' } },
        perf: { type: 'string' },
      },
      required: ['assets', 'screenshots', 'perf'],
    },
  })
  if (realism) log('Realism r' + round + ': ' + realism.assets.join(', ') + ' | perf: ' + realism.perf.slice(0, 80))
}

phase('Performance')
const perfAudit = await agent(perfPrompt('audit'), { model: M, label: 'perf:audit', phase: 'Performance', schema: PERF_SCHEMA })
if (perfAudit) log('Perf audit: ' + perfAudit.perfAfter.slice(0, 120))

// ========== PHASE 6: CINEMATIC SHOT GATHERING ==========
phase('Shots')

const shotsResult = await agent(`
You are the CINEMATOGRAPHER.

${REFERENCE}
Include at least 2 cliff-top overlook shots down onto the city and one waterfall shot. For EACH of the 3 references, hunt for a camera position that recreates it and include your best attempt per reference in the top 10 (state which reference it matches). Frame shots that echo the references: elevated rooftop over the skyline with silhouetted foreground, narrow street canyons looking up at a colossal tower, etc. Only keep shots that look real, not like a tech demo.

TARGET: /home/user/cityscape/index.html (main, now at v0.39+, post-review-rounds).

TASK:
1. cd /home/user/cityscape; python3 -m http.server 8099 --bind 127.0.0.1 > /tmp/shots.log 2>&1 &
2. Write ${SCRATCH}/pw-shots.mjs that opens http://127.0.0.1:8099/ at viewport 1920x1080 (deviceScaleFactor 2 for final shots — user wants these for video production).
3. Wait 5s for scene to stabilize.
4. Take 25-35 screenshots at varied camera angles. To move the camera, simulate pointer drag/pan/zoom events on the #stage canvas via playwright mouse:
   - Low ground-level shots (small elevations via the elevate pad or by panning down after rotating up)
   - High oblique overhead
   - Close-ups on billboards / crystal clusters
   - Horizon shots framing the moon
   - Wide establishing shots
   - Dutch angles (rotate+tilt combos)
   - Shots along the river (if present)
   - Shots inside/through the slum district
   - Through-the-skyway shots
   - Rainy foreground shots (particle emphasis)
   Save each as ${SCRATCH}/shot-NN.png with NN = 01..30 (zero-padded).
5. Read EACH shot via the Read tool and score 0-10 on cinematic quality (composition + mood + emotional resonance).
6. Pick the TOP 10 highest-scoring shots.
7. Copy them to /home/user/cityscape/shots/best-01.png ... best-10.png (mkdir -p first).
8. Commit: git add shots && git commit -m "feat: cinematic shots gallery"

Also write the top 10 camera setups into index.html as window.__cityShots = [{name, pos:[x,y,z], look:[x,y,z], fov}] so they appear in the Shots preset menu, and record each shot's camera in the return value. Also add a short 'Cinematic shots' list to README referencing shots/best-NN.png with one-line descriptions.
${COMMIT_RULES}

RETURN top 10 as structured data.
`, {
  model: FABLE, label: 'shots',
  phase: 'Shots',
  schema: {
    type: 'object',
    properties: {
      bestShots: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            rank: { type: 'number' },
            path: { type: 'string' },
            score: { type: 'number' },
            description: { type: 'string' },
            camera: { type: 'string' },
          },
          required: ['rank', 'path', 'score', 'description', 'camera'],
        },
      },
      totalTaken: { type: 'number' },
    },
    required: ['bestShots', 'totalTaken'],
  },
})

log('Shot gathering done. Took ' + shotsResult.totalTaken + ', kept top ' + shotsResult.bestShots.length + '. Best score: ' + Math.max(...shotsResult.bestShots.map(s => s.score)))

// ========== PHASE 7: VIDEO CLIPS (the end goal) ==========
phase('Video')
const CLIPS_DIR = '/home/user/cityscape/clips'
const CLIP_SCHEMA = { type: 'object', properties: { clips: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, title: { type: 'string' }, kind: { type: 'string' }, durationSec: { type: 'number' }, plan: { type: 'string' } }, required: ['id', 'title', 'kind', 'durationSec', 'plan'] } }, captureApi: { type: 'string' } }, required: ['clips', 'captureApi'] }
const clipPlan = await agent(`
You are the DIRECTOR OF PHOTOGRAPHY planning the user's end goal: 10 video clips from different places around the cityscape. Use scenic viewpoints, drone-style flights through the city, and near-still shots where only wind, rain, steam, flickering neon and twinkling lights move. Think Blade Runner 2049 establishing shots, Love Death + Robots, a cyberpunk game trailer. Read ${NOTES} and the three references (${SCRATCH}/refs/ref-1-skyline.webp plus the two described below).

${REFERENCE}

1. Explore the current city on main (Playwright with the three.js CDN routed to ${SCRATCH}/three-local, as in the earlier pw-*.mjs scripts; window.__cityCam.set; window.__cityShots and camera paths if present). Scout at least 25 candidate viewpoints and read the screenshots (${SCRATCH}/scout-NN.png). Pick the 10 most cinematic and emotionally striking, covering different places: skyline, street canyon, skyway/elevated train, slum black market, river, ice lake, cliffs/waterfall, airship, rooftop overlook, and a long drone fly-through. Aim for a mix of roughly 4 drone flights, 3 slow push-ins or crane moves, and 3 locked-off stills with ambient motion.
2. DETERMINISTIC CAPTURE API: headless Chromium renders on a CPU rasteriser, so real-time recording would stutter. Make sure index.html exposes window.__cityCapture with: setTime(seconds) to drive ALL animation (traffic, rain, steam, signs, water, people) from a virtual clock instead of performance.now; renderFrame() to render synchronously; hideUI(); and setCamera(pos, look, fov). If parts of it are missing, implement them now on main (reuse the freeze/virtual clock from the production tools), verify that two renders at the same time are identical, and commit + push following: ${COMMIT_RULES}
3. For each clip write an exact plan: start/end camera keyframes (and intermediate ones for flights), Catmull-Rom path, easing, fov, duration (6-12 s), time-of-day (mostly night; 1-2 at sunset), weather intensity, and what should move in frame.

Return the 10 clips and a short description of the capture API.
`, { model: FABLE, label: 'video:plan', phase: 'Video', schema: CLIP_SCHEMA })

const captureOne = (subset, k) => agent(`
You are VIDEO CAPTURE OPERATOR ${k}. Render these clips at 1920x1080, 30 fps (deviceScaleFactor 1, UI hidden, Ultra quality if the quality tiers exist), deterministically, frame by frame:
${JSON.stringify(subset, null, 2)}

Capture API (from the planner): ${clipPlan.captureApi}

PROCESS: serve /home/user/cityscape (read-only — do NOT edit index.html) on port ${8300 + k}, with Playwright routing the three.js CDN to ${SCRATCH}/three-local. For each frame f: t = f/30; set the camera from the plan's path at t; call __cityCapture.setTime(startTime + t) and renderFrame(); then screenshot the canvas to ${SCRATCH}/frames/<id>/f%04d.png. Encode with: ffmpeg -y -framerate 30 -i f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow -movflags +faststart ${CLIPS_DIR}/<id>.mp4 (mkdir -p first). Also make a contact sheet (ffmpeg tile of 8 frames) at ${SCRATCH}/clip-<id>-sheet.png.
QUALITY CHECK (mandatory): Read the contact sheet and at least 4 full frames per clip. Check that motion is smooth (no jumps between frames, no camera clipping through buildings, no popping LODs), the framing is cinematic, nothing is broken (no black frames, no UI) and the light and weather animate. If a clip is weak, adjust its camera plan (better framing, slower move, different lens) and re-render; up to 2 retakes per clip. Delete the PNG frames of a clip once its final mp4 is accepted, to save disk.
Return per clip: id, mp4 path, contact-sheet path, retakes, and an honest one-line verdict.
`, { model: FABLE, label: 'video:capture-' + k, phase: 'Video', schema: { type: 'object', properties: { results: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, mp4: { type: 'string' }, sheet: { type: 'string' }, retakes: { type: 'number' }, verdict: { type: 'string' } }, required: ['id', 'mp4', 'sheet', 'retakes', 'verdict'] } } }, required: ['results'] } })

const caps = clipPlan ? await parallel([
  () => captureOne(clipPlan.clips.slice(0, 5), 1),
  () => captureOne(clipPlan.clips.slice(5), 2),
]) : []
const clipResults = caps.filter(Boolean).flatMap(c => c.results)
log('Video: ' + clipResults.length + ' clips rendered')

const videoReview = clipResults.length ? await agent(`
You are the FILM EDITOR doing a final, harsh review of the user's 10 clips (the end goal of this whole project).
${clipResults.map(c => '- ' + c.id + ': ' + c.mp4 + ' (sheet ' + c.sheet + ') — operator verdict: ' + c.verdict).join('\n')}
For each clip, extract 6 frames spread across it (ffmpeg -ss), Read them and the contact sheet, and check smoothness by extracting 3 consecutive frames at the midpoint. Rate each clip 0-10 for cinematic and emotional impact, and list what's wrong. Re-render (same process as the operators: deterministic frame capture, ffmpeg H.264 CRF 18) any clip below 7 with a better camera plan, up to 3 clips. Then write ${CLIPS_DIR}/README.md: one line per clip (file, place, shot type, duration, rating). Also add a short 'Video clips' section to the repo README (the clips folder itself is git-ignored; mention it's in clips/ locally) and follow: ${COMMIT_RULES}
Return the final list with ratings.
`, { model: FABLE, label: 'video:edit', phase: 'Video', schema: { type: 'object', properties: { clips: { type: 'array', items: { type: 'object', properties: { file: { type: 'string' }, rating: { type: 'number' }, note: { type: 'string' } }, required: ['file', 'rating', 'note'] } } }, required: ['clips'] } }) : null

return {
  vision: { palette: vision.palette, aesthetic: vision.aesthetic.slice(0, 200) },
  buildersCompleted: buildResults.length,
  integratedScreenshot: integration.screenshotPath,
  finalShots: shotsResult.bestShots,
  clips: videoReview ? videoReview.clips : clipResults,
}
