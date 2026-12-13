# Cityscape — Handoff (state as of v0.45, 2026-12-11 05:30 UTC)

## 1. TL;DR

- **What this is:** a single-file Three.js (r166) procedural city in `index.html`, no build step, targeting iPad Safari. It's being turned into a **misty steampunk / cyberpunk night city** that the owner will use as a **backdrop for VFX and video production**.
- **Where it stands:** `main` is at **v0.45** and the working tree is clean. A multi-agent workflow built most of the requested features, but **the multi-round visual review/fix loop has not run yet**, and neither has the **realism pass**, **terrain**, **cinematic stills**, or the **10 video clips (the end goal)**. All agents are stopped and no scheduled tasks are active.
- **Honest quality assessment:** all the requested *elements* exist, but up close much of it still reads as programmer art: box mannequins, box robots, a blob airship, flat gear decals, a river that's a flat glowing sheet, and **no bloom yet**. The remaining work is mostly *quality*, judged visually against the reference images.

## 2. Standing rules from the owner (follow these)

- **Commit and push straight to `main`; no PRs needed.** ("you dont need prs right now. you can merge to main directly without my wxplicit permission")
- **Every commit:** bump the version label in `index.html` (`<div class="title">Cityscape · vX.YY</div>`, +0.01) **and** update README's `## Current State (vX.YY)` section with a summary. ("yes always update readme with summary of latest changes and version with each commit we make")
- Commit trailer used so far:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  ```
- **Work autonomously.** The owner set auto permission mode and is frustrated by permission prompts. A prompt stalled the previous run for ~2.5 hours. Avoid needless restarts and outward calls that trigger approvals.
- **Parallelize.** ("the whole point of this was to parallelize not to wait for hours for one thing i asked for")
- **Never call something done without multiple rounds of visual review from multiple angles** (see §8).
- **Models:** reviewers, fixers and the realism artist on **Fable** (`claude-fable-5-2`); the perf/LOD engineer and merge engineer on **Opus 5.5** (`claude-opus-5-5`). The owner also offered: "maybe the realism artist can be fable? you can reduce one of the other agnts to opus if you are worried it will eat too much context".
- **Budget:** "you can use up my 5hr limits but try not to use up my weekly limit completely. leave a little room like 15% usage. 85% of weekly limit is fine tho."

## 3. How the code works (`index.html`, ~10k lines)

### Core (lines ~1–1975, pre-module)
| Area | Where / what |
|---|---|
| HTML/CSS UI | `#stage` (canvas host), `#info` (title + `#debug` camera readout), `#generate-controls` (collapsible settings: Buildings 1–1000 default 700; Clusters 1–5 default 1; Skyscrapers 5%, Tall 17%, Medium 50%, Small 28% auto/disabled), `#controls` (collapsible bottom pads: move/rotate/zoom/elevate). |
| Three import | `import * as THREE from 'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.166.1/three.module.min.js'` — **no importmap yet** (needed if you add `three/addons` such as UnrealBloomPass). |
| Renderer | `WebGLRenderer`, `outputColorSpace = SRGBColorSpace`, pixel ratio capped (LOD module now manages it per quality tier). **Gotcha:** hard-coded shader `vec3` colours are treated as linear; use `new THREE.Color(hex)` uniforms for sRGB-correct colours. |
| Camera | `PerspectiveCamera(55, …, 0.1, 3000)`, custom orbit/zoom/pan/elevate (`orbit`, `zoom`, `pan`, `elevate`), pointer and pinch handlers. **`window.__cityCam.set([px,py,pz],[tx,ty,tz],fov?)`** places the camera exactly; used by every screenshot script. |
| Ground | Cylinder disc radius 800. |
| `BUILDING_MATERIAL` | `MeshStandardMaterial` whose `onBeforeCompile` is now driven by the **FACADE module** (per-building, facade-aligned windows; see below). |
| `generateCity()` | CELL=8, ROAD=3, jittered road grid, 1×1/2×1/1×2/2×2 footprints, 4 height tiers (sky `(25+r*15)*2`, tall `25+r*15`, med `8+r*7`, small `3+r*4`), clusters (95% of sky and 75% of tall inside clusters whose centres lie within 3/4 of the radius). Seeded RNG via `window.__citySeed`. |
| Render loop | `tick()` runs `activeActions`, updates `#debug`, then **`(window.__cityscapeUpdates||[]).forEach(fn=>fn(t))`** (the per-frame hook every module pushes into), then renders. |

### Modules (each wrapped in `// ========== BEGIN X MODULE ==========` … `END`)
| Module (approx lines) | Version | What it does | Globals |
|---|---|---|---|
| FACADE (485–900) | v0.44 | Window system aligned to each building's faces: whole window columns, corner margins, parapet/roof and ground-floor bands, realistic size, 5 facade types (apartment, office curtain-wall bands, steampunk brick/arched, slum shacks, glass tower), storefronts at street level, no windows on roof add-ons. Instancing-aware (`aSeed`, `+8` flag for LOD-batched buildings). | `__cityFacade` |
| LOD (902–1569) | v0.45 | `window.__cityLOD`: `register(obj,{near,mid,far,cull})`, `unregister`, `setQuality('auto'\|'low'\|'medium'\|'high'\|'ultra')`, `onQuality(fn)`. Rebatches ~700 buildings into spatial-chunk InstancedMeshes (~25 calls), chunks static instanced props with screen-size culling, swaps actor and hero LODs, scales particles per tier, adapts to frame time. Quality selector + perf HUD in settings. | `__cityLOD`, `__cityBloom` (hook only; no bloom pass exists yet) |
| SKY (1975–2451) | v0.39 | Gradient dome, moon and halo, seeded stars, cloud strata, FogExp2 and ground-mist layers, fog/lightning sliders. | `__cityscapeSky`, `__cityscapeMoonDir` |
| BUILDINGS (2454–3049) | v0.39 | Roof variety (caps, spires, stepped tops, HVAC/pipes), neon crowns, skyway bridges in clusters, roof vents. | `__cityscapeBuildings`, `__cityscapeRoofVents` |
| ENVIRONMENT (3052–3981) | v0.39 | Neon river, crystal clusters, slum district. Rebuilt on Generate. | `__cityscapeEnv` |
| PARTICLES (3984–4508) | v0.39 | Rain, ground mist, steam plumes, embers, god-ray cards. | `__cityscapeParticles` |
| ENTITIES (4511–5262) | v0.39 | Flying cars with trails, tron bikes, neon billboards, antenna blink lights. | `__cityscapeEntities` |
| STEAMPUNK-PLATFORMS (5264–7401) | v0.41 | Brass/copper accents, steam pipes, gears, clock tower, wrought-iron bridges, airships with searchlights, raised plaza tiers connecting mid-floors (stairs, rails, LED strips), elevated train on a truss viaduct, monolith landmark. | `__cityscapeSteampunk` |
| LIFE-DISTRICTS (7403–9293) | v0.42 | Roads with lane lines, sidewalks, lamps, overhead cables; instanced pedestrians (coat, top-hat, umbrella and backpack variants); biped robots, quadruped mechs, drones; black-market stalls with dealers and buyers, foreign-script signs, toxic drums and spills, bio vats; ice lake. | `__cityscapeLife` |
| PRODUCTION-TOOLS (9295–10062) | v0.43 | Cinema mode (`H` hides all UI), Freeze (`F`, virtual clock), Night/Sunset time of day (`__cityTime = {sunset, sunDir, sunColor}`), damped camera, 6 Catmull-Rom camera paths (`P` play/stop), Shots menu fed by `window.__cityShots=[{name,pos,look,fov}]` (33 presets), rain and mist sliders, seed input. | `__cityProd`, `__cityTime`, `__cityShots`, `__citySeed` |

**Conventions:** put new features in their own module block; push per-frame updates into `window.__cityscapeUpdates`; **register new detail with `window.__cityLOD`**; prefer InstancedMesh, shared materials and shader detail; no per-frame allocations.

## 4. Running and screenshotting (in the cloud container)

- Serve the repo: `python3 -m http.server 8xxx --bind 127.0.0.1`.
- **cdnjs.cloudflare.com is blocked by the container's network proxy.** Install three locally (`npm i three@0.166.1` in a scratch dir) and in Playwright `page.route('https://cdnjs.cloudflare.com/**three.module.min.js', r => r.fulfill({path: '<dir>/node_modules/three/build/three.module.min.js', contentType:'application/javascript'}))`. The working example is `docs/handoff/playwright-example.mjs`. (The owner's iPad loads three from the CDN normally.)
- Chromium + Playwright are preinstalled (`require('playwright')`, `chromium.launch()`). Rendering is SwiftShader (CPU), so **FPS numbers are only relative**; use `renderer.info` (calls, triangles) as the budget.
- Camera: `page.evaluate(() => window.__cityCam.set([x,y,z],[tx,ty,tz],fov))`, then wait ~500 ms. Ground is y=0; the city spans roughly x,z ∈ [-250, 250].
- **Agents must actually Read the PNG screenshots.** That's the whole point.

## 5. Version history of this push (v0.39 → v0.45)

| Ver | Commit | What |
|---|---|---|
| v0.39 | 9c23e5d | Integrated 5 parallel builders: sky, buildings, environment, particles, entities. |
| v0.40 | 56865e7 | `window.__cityCam` placement hook. |
| v0.41 | 8cfe6ff | Steampunk layer, raised plaza tiers, elevated train, monolith + clock tower. |
| v0.42 | aebb9c3 | Life & districts: streets, crowds, robots, black market, ice lake. |
| v0.43 | 1c65289 | Production tools (cinema, sunset, camera paths, freeze, weather, seed, shots). |
| v0.44 | 9aecde2 | Facade-aligned window system (fixes oversized/flush/random windows). |
| v0.45 | ac49af8 | LOD + adaptive quality manager. |

## 6. Not done yet / next steps (in the order planned)

1. **Terrain** (requested; not started): flat city floor; rolling hills at the outskirts; a 60–150-unit cliff escarpment on 1–2 sides with strata, ledges and plateau overlooks; **2–3 waterfalls** (one hero) with foam shader, spray, mist and plunge pool, feeding the river or partly freezing into the ice lake; cliff-top lookouts (brass observation deck, beacon tower, mast), cliffside dwellings, a funicular, a switchback road with moving headlights, a hydro plant; slope-based rock/moss/scree materials; chunked and LOD'd; plus overlook and waterfall camera presets. The full brief is in `docs/handoff/workflow-script.js` (the `terrain` agent).
2. **Review → fix → realism loop** (never ran; the most important part): up to 6 rounds, exiting only when **every region scores ≥ 8/10**. Each round:
   - **5 region reviewers (Fable)** in parallel, 4–6 screenshots each at different heights: `skyline`, `sky-weather` (night *and* sunset), `street` (camera y 1.5–4), `skyway-rooftop` (y 15–60), `slum-river` (+ ice lake, crystals, terrain). They re-shoot last round's camera positions plus new ones, list everything fake-looking, and report perf.
   - **2 fixers (Fable) in parallel worktrees** (A: skyline + sky-weather; B: street + skyway + slum-river), with before/after screenshots from the reviewers' cameras and up to 6 iterations, then an **Opus merge engineer** merges both into `main`.
   - **Realism artist (Fable):** reworks the 4–6 most cartoony assets per round. Priority list: the airship (currently a faceted blob), people (box mannequins), robots (stacked boxes), gears (flat decals), the train/viaduct, flying cars and bikes, facades, billboards/holograms, wet asphalt, river and ice, crystals. Techniques: Lathe/Extrude/RoundedBox geometry, procedural CanvasTexture normal/roughness/grime maps, a PMREM env map, clearcoat on hero assets, textured emissives.
3. **Bloom:** still missing and probably the single biggest visual win. Add an importmap and `UnrealBloomPass` (half-res), hooked to `__cityBloom` / LOD quality tiers.
4. **Perf/LOD audit (Opus):** make sure everything new is registered with `__cityLOD`. Budget: wide aerial on Medium < ~400 calls and ~1.5M triangles; street level < ~600 calls.
5. **Cinematic stills:** 25–35 angles, scored; the top 10 go to `shots/best-NN.png` and are written into `window.__cityShots`. Include ≥2 cliff-top overlooks, 1 waterfall, and one attempt to recreate each reference.
6. **END GOAL — 10 video clips:** see §9.

### Known visual defects (from the director's notes; verify they're gone)
- River: a flat lavender emissive sheet with a stray plank floating over it. It needs dark reflective water, vertical light-streak reflections, embankments, and to sit below street level.
- God rays drop straight down like stage spotlights. Tie them to real sources with soft falloff, or remove them.
- Mist: a uniform flat haze. It should be layered, denser in the streets, and luminous where neon hits it.
- Moon not visible from the default view; clouds are flat smeared quads.
- Plazas read as empty grids; they need people, stalls, light pools and puddles.
- Low and mid buildings: plain dark boxes; walls at street level lack doors, shutters, pipes, AC units, grime and signs (the facade module helped; re-check).

## 7. The agent team and what went wrong (lessons)

- **The orchestration script** is the Claude Code `Workflow` tool, copied to `docs/handoff/workflow-script.js`. Phases: Vision → Build (5 parallel worktree builders) → Integrate → Gaps (steampunk-platforms, life-districts) → Facades + production-tools (parallel worktrees) → merge → Performance (LOD setup) → Terrain → [Review → Fix (parallel A/B worktrees) → merge → Realism] × ≤6 → Performance audit → Shots → Video (plan → 2 parallel capture operators → editor). `docs/handoff/dryrun.js` runs the script with stub agents to catch JS errors (`node dryrun.js workflow-script.js`). **Always dry-run before launching.**
- **Shared steering file:** `docs/handoff/director-notes.md`. Every agent was told to read it first, and the director appended critiques there between rounds. Keep using this pattern.
- **Lessons:**
  1. The first plan was too one-shot: builders self-reviewed but nothing was independently reviewed before the owner saw it. The owner explicitly rejected that.
  2. Sequential agents were too slow; use parallel worktrees plus a merge step.
  3. A script bug (a `const` used before definition) silently killed an agent and then the run, which cost hours. Dry-run first.
  4. Container restarts kill background workflows. Check in periodically (the previous session used 30-minute scheduled check-ins) and resume.
  5. Permission prompts stalled the run for hours.
  6. The first vision drifted to pure cyberpunk; **steampunk is half the brief**.
  7. Several parts of the original brief were initially missed (steampunk, raised platforms, robots, people, black market, ice lake *and* river, sunset, video tooling). Re-check the full brief.
- **Screenshot review tooling:** `docs/handoff/sync_shots.py` copied every screenshot chronologically into `review-shots/` (git-ignored) and built a private gallery artifact for the owner: https://claude.ai/artifact/7VcJYVtR57uV3SG9MY5aTw (704 frames up to 04:20 UTC). The owner wants an auto-updating view of new screenshots as they come in.

## 8. Quality criteria (the rubric agents were judged by — verbatim from the workflow)

> USER REFERENCE ART (the quality target — compare every screenshot against this):
> 1) `docs/handoff/ref-1-skyline.webp` — Elevated rooftop view over a dense teal/green + magenta neon megacity: dark silhouetted industrial rooftop foreground (pipes, tanks, antennas, satellite dishes, railings, a lone figure), midground packed towers with thousands of tiny lit windows, glowing spheres/lanterns floating, a giant hologram figure and a hologram statue on rooftops, laser beams fanning up from rooftops, a pagoda, big vertical neon billboards with foreign (Asian) characters, a gunship with a volumetric searchlight cone, a deep canyon street of traffic light trails receding into heavy atmospheric haze. Strong bloom/glow around every light, haze that desaturates and brightens toward distance, layered depth.
> 2) (described, not on disk) Vertical alley shot: two dark towering walls frame a narrow canyon; overhead sagging power cables; a colossal monolithic tower in the distance glowing pink/violet/cyan with a vertical neon spine, bridges/skyways crossing between buildings with tiny pedestrians, flying cars with orange engine trails; wet reflective ground with puddle reflections of neon; cyan neon outline strips edging the walkways; small glowing foreign-script signs on the walls; silhouetted pedestrians (one in a top hat — steampunk). Deep purple-blue ambience, glowing haze in the distance.
> 3) (described, not on disk) Rainy elevated pedestrian skyway at street level: wet glossy deck with neon reflections, glass/steel railings with cyan LED strips, lit benches, a ribbed tube walkway arch, steel truss bridges and an elevated train line crossing overhead, hanging wayfinding signs (railway icons, Japanese text), tall vertical Japanese neon signs, red '食品市場' market sign, flying cars with spray in the rain, heavy rain streaks, towers dissolving upward into grey-blue fog with lit window bands and giant video screens, a lone figure with a backpack, pigeons on the deck. Muted teal-grey palette punctuated by neon.
>
> THE USER WANTS THESE SCENES TO EXIST IN THE CITY: a camera placed at the right spot (rooftop overlook, street canyon looking up at a colossal tower, rainy elevated skyway deck) must produce a frame resembling each reference. So street-level and skyway-level views matter as much as the aerial view — ground/deck surfaces, railings, signage, people silhouettes, overhead cables, bridges and close-range building facades must hold up at close range.
>
> WHAT MAKES THESE READ AS REAL (use as the rubric): bloom/glow on emissives, atmospheric perspective (distance fades into colored luminous haze, not grey), wet reflective ground, dense small-scale detail (cables, pipes, AC units, signs, railings, ledges), huge scale contrast (tiny people vs colossal towers), volumetric light shafts from searchlights/holograms, dark silhouetted foreground framing, neon that LIGHTS nearby surfaces.
>
> ANYTHING THAT LOOKS FAKE OR SHODDY IS A DEFECT: plain untextured boxes, uniform repeating window grids, flat planes that visibly intersect or float, hard-edged alpha planes (mist/god rays cards whose edges show), z-fighting/flicker, objects floating above ground, unlit/black geometry without rim or bounce light, cartoonish saturation without falloff, stretched/aliased sprites, primitives that read as 'programmer art', lights that don't affect their surroundings, scale mismatches.
>
> PERFORMANCE: target iPad Safari. More detail is better ONLY if performant — use InstancedMesh/merged geometry, shared materials, shader tricks instead of geometry, avoid per-frame allocations; check renderer.info (draw calls ideally < 300, triangles < ~1.5M) and report it.

**Scoring scale used:** 8 = could be a frame in a cyberpunk film trailer with no obvious CG fakery; 5 = decent game-engine prototype; 3 = programmer art. Score absolute quality; don't inflate because something improved. **Hard fails:** any window touching a roof edge or corner, windows on roof caps/spires/add-ons, misaligned floors, oversized windows.

## 9. End goal: 10 video clips

Owner, verbatim: *"once this is done, id like to see 10 video clips from different places around the cityscapefroms cenic viewpoints, shots flying through the city like a drone shot, stills with some wind movement and lights twiinkling or something, etc. you cna come up wiht the most interesting parts of the city to film and how to film them. but thats the end goal here"*

Planned approach (in the workflow's Video phase):
- **Planning:** a planner scouts ≥25 viewpoints and picks 10 across different places (skyline, street canyon, skyway/train, black market, river, ice lake, cliffs/waterfall, airship, rooftop overlook, long drone fly-through): about 4 drone flights, 3 push-ins or crane moves, and 3 locked-off stills where only ambient things move. Each clip is 6–12 s, mostly night with 1–2 at sunset.
- **Rendering:** headless rendering can't run in real time, so add **`window.__cityCapture`** (`setTime(s)` driving *all* animation from a virtual clock, `renderFrame()`, `hideUI()`, `setCamera(pos, look, fov)`; the Freeze/virtual clock in PRODUCTION-TOOLS is the starting point), check that it's deterministic, then render frame by frame at 1920×1080, 30 fps. Encode with `ffmpeg -framerate 30 -i f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -preset slow -movflags +faststart` (ffmpeg is installed).
- **Review:** two operators render 5 clips each in parallel and check contact sheets and frames (up to 2 retakes). An editor rates every clip and re-renders anything below 7/10.
- **Output:** `clips/` (git-ignored, large files) plus `clips/README.md`, a README section, and adding the clips to the gallery artifact.

### Inspiration from the owner (added 2026-12-13, not yet acted on)

- Instagram reel: https://www.instagram.com/reel/Dgc-bDGNRfy/?avpt=MWc4dWprbzYyZGRycw==. The owner flagged it as inspiration for the next round of clips and look. It can't be fetched from the cloud container (Instagram needs a login), so ask the owner what to take from it (shot style, motion, colour, subject) before using it as a brief.

## 10. The owner's recent instructions, verbatim (chronological)

**Original brief (Dec 10):**
> can you run an agent team of 5 opus agents working on improving this? i want it to look like a smooth, lively, misty steampunk city with realistic night sky & moon or sunset (we dont really need daytime here), particle effects, weather effects, that i can use as a backdrop for visual effects and for video production. if theres anything else that you think willfit in the cyberpunk city design, like different ypes of buildigngs, archictecture, streets, platformed parts of the city ie where the ground is higher up and connects middle floors of buildings, skyways, big neon billboards, more light effects at the tops of buildings, more impressively unique archictecture, an ice llake, purple or neon blue river, crystal growths, a slum wiht black market dealings and foreign signs and toxic chemicals and bioengineering, robots, tron bikes, etc. id like you to also take shots at 10-50 different camera angles and try to find the best angles that look cinematic or emotional. think blade runner, cyberpunk, electric dreams/love death and robots, etc
>
> you can use up my 5hr limits but try not to use up my weekly limit completely. leave a little room like 15% usage. 85% of weekly limit is fine tho.

**Process and quality:**
> make sure to review screenshots of the rendered world after ever significant piece of work so you can review and imporve from visual rather than just guessing from code

> be extremely critical of the results to ensure they mathc up in quality

> we want highest quality visuals here

> do multiple passes of review on each completeed design and dont stop until everything looks incredible

> if you want separate design review agents and buikder agents thats fine just make sure they communicate wiht each other efficiently

> also give them enough relevant context on the app without overloading context windows

> ok switch the agents to fable and have them be more critical of how htings look. they shouldnt look fake or shoddily done. more details is better, while keeping things perfromant.

> but i dont want you to just kick off the agents and then lose track of what happens after that. ideally anything that gets created gets reviewed and upgraded multiple times before getting called done. when you said "the agents are done" that surprised me because, theres no way the result look slike what i actually want. this kind of thing is not one-shottable. i wanted multielp rounds of visual review from multiple camera angles and parts of the scene, followed by adjustments to imrpve any issues found. did you forget to do that?

**References (images attached in chat; #1 saved at `docs/handoff/ref-1-skyline.webp`, #2 and #3 described in §8):**
> heres a reference image

> some more referecnes. we should be able to find these scnees int he city

**Realism, LOD and windows:**
> it looks decent, im glad all the elements are there. i think textures and meshes are going to need a lot of work though. maybe add an opus agent whose only job is to optimize textures and meshes and visual elements to make them go from cartoony to more realistic while keeping the cyberpunk theme. like the blimp, altho its prob half done,just liooks lieka  a blob.

> we also might need some level of detail system based on how far away things are because otherwise the level of detail will overwhelm the gpu of any viewer

> maybe the realism artist can be fable? you can reduce one of the other agnts to opus if you are worried it will eat too much context

> btw i think the windows on buldings honestly look quite strange right now. like some of the yellow windows are very large and are literally flush with the top of th ebuilding thats not how windows actually look. some are in comeptletly random places. can you fix that or ask an agent to

**Terrain:**
> tbh i think there should be a bit of terrain to the cityscape as well, cliffs and light hills, from which we can add waterfalls and sick views of the city from above

**Speed, autonomy and parallelism:**
> also overall you can commit an dpush to main withotu opening prs. however you want each agent to handle its worktrees and branches is fine, but you should get all the chnages merged to main

> i changed permission mode to auto as well, make sure the agents also haev that. i want this to work autonomously

> tell the robots/crowds guy to hurry up. the whole point of this was to parallelize not to wait for hours for one thing i asked for / or paues that and switch to the other work for now

> why do you keep asking me for permission? / you got stuck for 3 hours because of a eprmission prompt

**Review visibility:**
> can you share the screenshots taken somwhere i can view them? maybe copy them all into a folder here in chronological order so i can keep it open and keep reviewing. as they come in you can open them in preview or even better you cna have a brswer window which previews themt o me and auto-updates when new ones come in

**End goal:** see §9.

**Earlier visual preferences that still apply:** windows should be bright, warm yellow-to-orange (not green), randomized within that range, with not every inch filled; page background black; skyscrapers 2× tall height range; 95% of skyscrapers and 75% of tall buildings clustered; cluster centres within 3/4 of the city radius.

## 11. Files in `docs/handoff/`

| File | Purpose |
|---|---|
| `workflow-script.js` | Full multi-agent workflow script (all agent prompts, phases, schemas). Paths inside point at the old session scratchpad (`/tmp/claude-0/s/136523097188/scratchpad`); update `SCRATCH` and `NOTES_PATH`. |
| `director-notes.md` | Accumulated director critiques and owner directions that every agent reads. |
| `ref-1-skyline.webp` | Reference image #1. |
| `playwright-example.mjs` | Working screenshot script with the three.js CDN route-to-local workaround. |
| `sync_shots.py` | Screenshot → chronological folder + gallery-chunk builder. |
| `dryrun.js` | Stub-agent dry run for the workflow script. |
