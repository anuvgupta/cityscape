# Procedural 3D Cityscape in WebGL — Notes

**Date:** May 15, 2026

## Question

Is it possible to procedurally generate a 3D cityscape with nice shaders for sunlight and maybe nice grass with wind as well, in a web browser (WebGL)? And have it look good and run on iPad browser?

## Feasibility Assessment

Yes, all of that is very doable in WebGL, and iPad Safari handles it well as long as you budget for mobile GPU limits. **Three.js** is the practical choice — it gives you WebGL2, instanced meshes, post-processing, and a sky/sun shader (the built-in `Sky` shader does Preetham atmospheric scattering and looks great with a directional light driving shadows).

### City

Instanced boxes with procedural facade textures (or shader-generated window patterns) let you render thousands of buildings in one draw call.

### Grass

The standard technique is instanced blade geometry where a vertex shader bends each blade using sampled noise + time. Three.js demos like "grass" by Mr.doob and several Shadertoy ports run this pattern.

### Sunlight & Shadows

Cascaded shadow maps or a single shadow map with a tight frustum around the camera give you nice sunlight contact shadows.

## iPad-Specific Guidelines

- Stick to **WebGL2** (supported since iOS 15)
- Keep canvas at `devicePixelRatio` capped around **1.5**
- Use a **single shadow map** at 1024–2048px
- **Instance everything**
- Avoid heavy post-processing (one bloom pass is fine, SSAO usually isn't)
- Aim for **~30–50k instances** total
- Expect **60fps on M-series iPad**, 30fps on older ones

## Prototyping Setup

Single HTML file, Three.js via CDN import map, all code in one `<script type="module">` block. No build step, no npm — just save and refresh.

## Current State (v1.10)

Season 4 wrap-up (hard stop 12:50pm PT, Jan 1 2027). No scene changes besides the version label.
- Re-shot `s4c02` as a slow push over a dark tower crown into a misty sign canyon with the jellyfish, a screen, red katakana and ring-lit tops. Rated 7 (was 6); take 1 is kept locally as `s4c02-take1.mp4`. `s4c04` was not replaced: no screen tower faces down a warm avenue, so the reel's full-06/07 layout needs a scene change first
- `docs/handoff/season4/`: all Season 4 workflow scripts (main loop, two model-detailer runs, the look-down fix, the re-shoot) and the director notes
- Season 4 summary (v0.91 to v1.09): four review-and-fix rounds against both reels. Scores: wide 5 -> 5.3 -> 5.6 -> 5.6, close 4.7 -> 5 -> 5.2 -> 5.3 (no review after round 4). Round 1 made the city darker with light concentrated in a few places, and made market people believable. Round 2 added the megatower look-down set, the magenta scene and window kits. Rounds 3 and 4 went after the reviewers' remaining differences. Ten model-detail passes: street vehicles, facade clutter, market props, rooftops and skybridges, steampunk and slum, holograms and terrain, crowds, signs and screens, wet surfaces, air traffic. A targeted look-down fix (lit drum roof, street fog pools, blue LED spire). A perf audit (market -17% triangles). 12 stills at 4K (`shots/s4-NN.png`). 10 clips in `clips/s4`, best `s4v01` at 8.5
- Fable usage ran out at about 13:00 UTC; the rest of the season ran on Opus through the automatic fallback

## Previous State (v1.09)

Season 4 clips: ten 10-second clips of the Season 4 cameras, rendered and given a final editor review. No scene or code changes besides the version label.
- Camera paths, the sampler and the verify script are in `docs/handoff/s4-clips/` (`s4-clips.json`, `sample.mjs`, `verify.mjs`).

### Season 4 clips
The clips are in `clips/s4` locally (`clips/` is git-ignored, so the MP4s are not in the repo). `clips/s4/README.md` lists each file with its place, shot type, aspect, duration, rating and note. All are 10 s, 30 fps, H.264, rendered frame by frame through `window.__cityCapture` on the High tier; `s4c*` are 1920x1080, `s4v*` are 1080x1920. Ratings are 0-10 from the editor review (five frames per clip plus the contact sheet); all are first takes and nothing was re-rendered after it.
- `s4v01.mp4`: megatower canyon look-down to the fog pool; lateral truck and descent; 9:16; 8.5/10 (brighter and bluer than the reel)
- `s4v02.mp4`: cabin with the jellyfish through the windscreen; slow fly-in; 9:16; 8/10 (dark top band)
- `s4c06.mp4`: sign canyon hero screen and crimson katakana; slow push; 16:9; 8/10 (left third dark tower faces)
- `s4c05.mp4`: rain on the round window, train on the truss deck; lateral track; 16:9; 8/10 (bluer than the reel, heaviest clip)
- `s4c01.mp4`: jellyfish over the megatowers; lateral drift; 16:9; 7.5/10 (mostly dark, no katakana)
- `s4v03.mp4`: terrace market under the canopy; slow push; 9:16; 7/10 (dark canopy top, simple figures)
- `s4v04.mp4`: magenta balcony; rise and approach; 9:16; 6.5/10 (plastic gown, flat city, sign switches in the last second)
- `s4c03.mp4`: west telephoto on the megatowers; long-lens truck; 16:9; 6.5/10 (dark, faint jellyfish cut at the edge)
- `s4c02.mp4`: rooftop neon canyon; slow drift; 16:9; 6/10 (black faces take 30-40% late, soft sign)
- `s4c04.mp4`: warm avenue look-down; push and descent; 16:9; 5.5/10 (thin dim avenue, black wedge tower)

## Previous State (v1.08)

Season 4 cinematographer: 12 new stills (`shots/s4-01..12.png`, 3840x2160 / 2160x3840), scouted from about 60 camera renders at 960x540 and each compared side by side with its closest reel frame. They are the first entries of `window.__cityShots` (block `S4 CINEMATOGRAPHER SHOTS`, also `window.__cityShotsS4`, flagged `s3: true` so no generator moves a building for them). No scene changes. renderer.info on the High tier for these cameras at 960x540: 26-471 draw calls, 0.09-2.5 M triangles (up to 3.8 M at 3840x2160); the city cameras are above the ~300 call / 1.5 M triangle iPad target on High (the rooftop and rain-window cameras are the heaviest), the magenta pocket is 26 calls.

### Season 4 shots
1. `shots/s4-01.png`: **Megatower canyon, oblique look-down** (9:16, reel 1 frame 4). Colossal near-black towers with a ring-lit drum, crimson katakana and a skybridge, the turquoise fog pool glowing far below
2. `shots/s4-02.png`: **Balcony rail over the megatower canyon** (9:16, reel 1 frame 3). The same canyon over a dark foreground rail
3. `shots/s4-03.png`: **Jellyfish hologram in the tower canyon** (9:16, reel 1 frame 2). The blue jellyfish between dark towers, mist and small cyan signs
4. `shots/s4-04.png`: **Cabin, jellyfish through the windscreen** (9:16, reel 1 frame 5). Boombox and green clock under the wet windscreen, the jellyfish bell front-on
5. `shots/s4-05.png`: **Rain on the round window, jellyfish** (9:16, reel 1 frames 10-12). The hologram seen through the rain-beaded rounded window
6. `shots/s4-06.png`: **Terrace market under the canopy** (9:16, reel 1 frame 8). Red yakitori sign, warm stall, shoppers, wet deck
7. `shots/s4-07.png`: **Sign canyon, hero screen and crimson katakana** (9:16, reel 1 frame 1). Cyan screen and a vertical red katakana sign between black towers
8. `shots/s4-08.png`: **Magenta balcony, floor rise** (9:16, reel 2). The figure in the red gown at the rail, LED-skin towers and the vertical sign
9. `shots/s4-09.png`: **Rooftop neon canyon** (16:9, ref 1 / reel 1 frame 2). Dark roofs with red beacons framing a canyon of vertical crimson and cyan signs
10. `shots/s4-10.png`: **Jellyfish over the megatowers** (16:9, reel 1 frame 2). Wide: the jellyfish, ring-lit towers and the clock tower in layered fog
11. `shots/s4-11.png`: **Rain on the window, truss deck and signs** (16:9, reel 1 frame 10). Round rain-streaked window over the truss deck, red hotel katakana
12. `shots/s4-12.png`: **Warm avenue look-down** (16:9, reel 1 frames 6-7). The sodium-lit avenue deep between ring-lit towers

## Previous State (v1.07)

Season 4 look-down fix (dome, fog pool, spire; merged cleanly, no conflicts):
- Look-down drum cap: the black dome filling the bottom of the wide-7 look-down was the roof of hero ring drum `lkdMegaDrums` 0 (34 m under the camera). Its cap shader (megaMat) now reads as a rooftop: 28 radial / 9 concentric panel seams with per-panel tone, louvred vents, a puddle-masked wet sheen (cyan haze + crimson highlight), a broken cyan LED hoop near the rim and a blinking red hatch lamp; detail fades when small on screen. No new geometry.
- Fog pools: POOLS0 grows from 1 to 4 street-level pools at the look-down intersections ((213,-168), (100,-60), (54,-128), (158,-74)); the pool deck stack is lower (2.5-31 m, exp(-y/13)) and the shared mist plume is flatter (core R*0.5, skirt R*0.38, denser), so pools are dense at street level instead of a side-on glow shaft. Wall glow falls off faster with height.
- New S4R4/DOME LED SPIRE module (`window.__citySpire`, 1 draw, 28 tris, `__cityLOD` cull 2600): a 380 m tapering octagonal shaft plus 38 m needle at (10,11) with continuous blue LED edges, crown-bunched LED rings and a blinking red tip, the far blue vertical accent in the default wide, shots 01/04 and the street looking up.

## Previous State (v1.06)

Season 4 performance / LOD audit, part 2:
- Airship hulls (`spAirships`, 3 x ~14k tris, `frustumCulled = false`, placed on the CPU every frame) now have an exact per-instance `__cityLOD.gateInstanced` frustum gate (hull sphere + 20% margin; beams, propellers and light pools are untouched). They are skipped whenever no ship can be on screen: -42k tris at the street and market cameras. Pixel-identical against the ungated batch at 8 cameras (aerial, skyline, market, S3-01/05/08 and a close fly-by).

## Previous State (v1.05)

Season 4 performance / LOD audit, part 1 (deck occluders; no visible change, pixel-identical A/B in deterministic capture). The occluder code itself went out inside the v1.04 merge commit; this entry documents it and removes a stray index.html.orig that commit picked up:
- `__cityLOD` deck occluders: `setOccluders(key, [{x0,x1,z0,z1,y}])`, `occluded(sphere)`, `occluderStats()`, `occlusionOn = false` for A/B. When the camera stands on a solid, hole-free slab, anything whose bounds lie wholly below the slab top inside the cone hidden by the slab edge is skipped: chunked instance batches (chunks now keep the top of their highest instance, actors bounded by body height instead of wander radius) and every `gate()` (gates get a frustum whose `intersectsSphere` also rejects hidden spheres).
- The steampunk plaza decks A/B/C register as occluders (one opaque 0.7 m box each; the stairs sit on top or outside). The terrace market stands on deck B, so street traffic, hero cars, car lights and street crowds under it are no longer drawn there.
- Measured (960x540, renderer.info): market aisle Medium 361 calls / 2.52M tris -> 345 / 2.10M, High 367 / 2.75M -> 351 / 2.29M; street -40k tris; aerial, skyline and magenta pocket unchanged (all within budget: aerial Medium 269 calls / 0.82M, street Medium 450 calls).

## Previous State (v1.04)

Season 4 detail pass, air traffic (merged cleanly, no conflicts):
- Depth traffic layer (new AIR-TRAFFIC DEPTH MODULE after WATER-WET, `window.__cityAirDepth` with `stats`/`root`/`rebuild`; one draw). 192 craft: 120 on free straight lanes at 6 altitudes (42-245 m), checked against about 1800 tower footprints so none fly through walls, plus 72 on long lanes over the far haze ring. Each craft is one camera-facing quad stretched along its motion: twin red tail lamps going away, white head lamps coming on (freighters amber), merging into one dash when too small. Short tapering trails, a 1-1.5 px size floor and a red blink on about 25% of craft. Fog tints them toward the mist colour (dimmed to about 30%) instead of hiding them. They only show beyond 105-160 m, so they hand over to the close craft modules. Convoy phasing makes them read as streams. Rebuilt on Generate.
- Airship searchlight cones: a hot core near the lamp plus a wider mist-lit body. The fresnel edge still fades to zero, so they read as soft volumetric shafts.
- Airship hulls: a cool distance rim (70-260 m) and a faint haze bounce on the belly, so envelopes read as silhouettes with panel seams at medium and far range.

## Previous State (v1.03)

Season 4 detail pass, water-wet (merged; the merge commit went out inside v1.02):
- Awning drips (new WATER-WET MODULE, `window.__cityWaterWet`; `#ww0` turns it off). The facade-clutter block records each shop awning's drip lip in `window.__cityAwningLips` (1665 awnings), with 1-3 drip points each. A drop swells as a bead, falls as a short speed-blurred streak and lands with a splash ring and crown. Half the awnings have a corner dribble that breaks into drops. Tinted cool blue or warm sodium. One additive instanced draw, culled beyond about 38 m, above street level and in aerial views (40 m `__cityLOD.gate` grid).
- Tyre spray: a camera-facing mist plume behind each street car, lit red by its tail lamps (an eighth quad in carLightGeo, no extra draw call, intensity 0.22).
- Canal reflections: rain rings dent the mirrored streaks, and highlights are compressed (gain 2.4 plus a soft knee), so there is no blown cyan slab at street level.
- Rain on glass: beads act as lenses that sample a wider patch of the city, so they read as pale specks over black glass and glint over signs. Fine beads gather in vertical runs. Merge resolution keeps close2's denser medium and large drops but makes them a little rarer (thresholds 0.62/0.9) and uses the smaller lens radii.

## Previous State (v1.02)

Season 4 round 4 fixers (merged):
- Depth veil in the composite: far towers (about 280-900 m) fade into a luminous blue mist lit by a wide bloom gather. The 20-120 m band gets pooled fog glow around screens, signs and streets. Crimson and sodium lights are left out. It is weaker at street level, almost off for window-kit shots, and off in the magenta pocket.
- The hero-screen portrait is now a soft, back-lit three-quarter head in cyan light, with no outlines and no white eyeballs.
- Fewer roof outlines: edge LEDs on about 35% of towers and 45% of megaslabs, the box roofline band on 1 tower in 8, and sprawl crowns lit on 1 roof in 10. Hero-katakana glow sprites are smaller, sign wall-washes have softer edges, and airship searchlights fade near the camera. Skybridge lamps are sparse and jittered. Only crimson beacons keep the four-point star flare, and craft tail streaks are shorter.
- Magenta balcony: the red wall darkens with falloff and has louvre seams, the figure has a magenta rim, the disc crown is darker, the media tower skin is finer and the overShoulder camera is turned 6 degrees.
- Skyway deck: smaller kiosk roof signs, a lit menu board and a crimson デンキ board. Terrace market: dimmer cream boards and lit upper-gallery shopfronts.
- Rain on glass has fewer scanline streaks, more beads and rivulets, and an out-of-focus window frame. Street facades are blue-grey with sparser, cooler windows and stronger wet-road reflections.
- New street blade signs: vertical katakana neon blades in crimson and cyan, raycast onto walls along the close-13 and close-19 avenues and the canyon street (one draw call).
- Cabin jellyfish are a deep saturated blue in close shots.

## Previous State (v1.01)

Season 4 detail pass, signs and screens (merged):
- Hero video screens hang in dark LED cabinets (one instanced draw): a bezel lit by the picture, a light leak at the lip, side vents, red/green status LEDs and blue corner marker lamps (reel full-06/07). Screens sit 0.92 m off the wall.
- Six screen programmes instead of three (new: iris tunnel, audio spectrum with a scope trace, ink/jellyfish filaments). Each screen has its own crop, mirroring, starting programme and grade (cyan, ice-white, deep blue, about one in ten crimson). Blown-out hero screens keep bright programmes. The city now also has a square screen, and the megatower ring has a square and a long banner.
- The portrait programme is shaded and has a softer, lower fringe.
- About 55% of the hero katakana tube words sit on a dark back panel with an edge lit in the sign's colour.
- The terrace market's backlit sign boxes no longer show mirrored text from behind. The fog light atlas takes each screen's grade colour.

## Previous State (v1.00)

Season 4 detail pass, people and crowds (merged):
- Market, street and park crowds now wear real colours. Most clothes are dark with real hues (black, charcoal, navy, burgundy, olive, brown leather, teal, plum, mustard, plus a khaki trench and a red jacket). About 11% wear light tops. Trouser and hair colours vary more.
- People can carry a shoulder bag with a chest strap (24%), hold up an umbrella (10%), or hold a glowing phone that lights the face (20%). This adds about 36 triangles per person.
- Market walkers each have their own stride and pace, and stroller lanes are wider, so the crowd no longer moves in lockstep. The cyan rim light is stronger.
- Skyway-deck pedestrians each walk at their own speed and step rate. They have a wider wardrobe and varied hair, 28% hold a glowing phone, and figures within about 14 m get a neon key light.

## Previous State (v0.99)

Season 4 round 3 fixers (merged):
- Wides: megatower and ring-drum windows are lit floor bands (runs of 3-12 bays, mostly dim blue-white) instead of bright cyan confetti. Three more megatower sites, including a drum in preset 02. Mid-rise facades get dark floor groups and are darker from high cameras. Roof crowns are softer, the red four-point roof flares scale with resolution, far depth-of-field discs are desaturated toward the haze, and high wides get a turquoise canyon glow over lit streets.
- Close shots: deck kiosk backs have a lit menu board, a price strip, LED kick strips and a vending panel. Shot 09 (rain on the window) thins the mist to a near-black city with small signs, and two backlit boards are placed on real facades in that view (1 draw call). Most of the terrace market crowd wears dark clothes. The lobby's cream window wall is now dark panes with ceiling lights. Mirrored signs read correctly. The magenta scene has pinker crown decks and a shorter wideLedge pan.

## Previous State (v0.98)

Season 4 detail pass, holograms and terrain (merged):
- Jellyfish from far away: past about 120 m a coarser bell takes over, with 8 canals, broken contour threads and wavy fibre strokes. The far bell is a brighter, saturated electric blue, tentacles get extra gain, and the glow halo is 40% dimmer so the bell no longer looks milky.
- Hologram figures stand on top of any pyramid cap or tier on their roof. Legs fade inside the see-through robe. The projector is now a soft rayed beam (fresnel^3) with a hot emitter ring, and it fades out by knee height.
- Ice lake edge: crystals are cold blue, the shore frost is broken by noise and about 40% weaker, and the snow bank fades over 13-20 m into dark wet shingle. The disc mesh is enlarged to 1.75R, and the under-ice glow and env reflection are slightly lower.

## Previous State (v0.97)

Season 4 detail pass, steampunk slum (S4P5):
- River barges: lit wheelhouse skylight, festoon bulbs on the canopy eaves, lashed and patched tarp, deck props (lamp, rope, bucket, crate), life rings, rub stripe; sky fill and cyan rim in the shader, stronger lantern spill.
- Barge light on water: one additive, rippled warm pool per barge (one instanced draw, LOD-gated).
- Canal from above: the r5 ground disc is cut along the river mask so the sunken canal, barges and jetties show in look-downs; canal water streaks and swell fade with view steepness.
- Slum: 250 alley lamp posts (in the existing slum kit draw) with a lamp cell map lighting shack walls and roofs, matching lamp pools on the mud.
- Clock tower: lit dials spill warm light onto the surrounding brick and mouldings.

## Previous State (v0.96)

Season 4 round 2 fixers merged:
- Look-down set (S4R2/A, `window.__cityLookdown`): 11-12 bulky megatowers (24-34 units wide) placed off the avenues and named sightlines so look-downs read as massive slabs, not needles: near-black skins with cyan pinpoint windows, ring-lit drums, a blue LED-spine tower, dark skybridges with sign strips, star-flare roof beacons (one Points draw) and flying craft with lamps and trails on canyon lanes.
- Magenta balcony (S4R2/B): city floor lifted so it shows under the ledge; towers re-staged and the three cams re-aimed against reel 2, with a steady drift so moves never stall. Lettered LED media wall with Chinese characters and gold sparkle wipes, pink-room curved tower, neon crown, denser podium carpet, blinking roof beacons, craft, haze sheets, a lower grimy screen wall, glass parapet, wet mosaic and a breezier figure.
- Cabin kit: bigger boombox, clock and new nav screen, switch row, raked stays and soft display reflections in the canopy glass.

## Previous State (v0.95)

Model detail pass, rooftops and skybridges (S4P4, `window.__cityRoofDetail`):
- The 98 skybridges (block and reel) now have Warren truss diagonals and posts, chords, roof ribs and rails, a service duct, cross beams, a cable tray, hatches, portal collars and small marker lamps. Reel bridges use the window-strip shader, and its panes are now finer with a vertical falloff.
- The 21 megatower roofs get parapet handrails, a penthouse door with a lamp and canopy, a ladder, risers, ducts and fan cowls, a dish, a guyed mast with a blinking tip, 5 water tanks on legs and crimson parapet dashes. 3 roofs get braced octagonal helipads with red/cyan perimeter lights.
- 12 cylinder crowns get lathe caps with hatch ribs, plus a mast on the ring-lit shafts. The crown ring lights are now two thin blue bands.
- Rooftop overlook: `pickRoof` now skips roofs with setback tiers, caps, crown kits, megatowers or infill towers, and pans up to the most open bearing, so the tank, dish and mast set is visible again.

## Previous State (v0.94)

Market-props detail pass on the terrace market (one branch merged, no conflicts, no console errors, magenta balcony scene enters/exits, seeded stall layout and crowd unchanged - own RNG).
- Hero stalls: shelf boards with jars/boxes/bottles, basket step with fruit, price tags, hanging dial scale, enamel pendant lamps, till, queue mat, taped cartons, flyers
- Other stalls: hooded task lamps (weak warm light) on ~70% of dim stalls, gas bottles, buckets, drink crates, plastic stools, rubbish bags, brooms, shutter padlocks and notices, A-frame menu boards, stored goods
- Lantern tassels/strings/hooks; string-light sockets, poles, cross arms, junction boxes, conduit and slack feeder cable
- Tables: bowls with chopsticks, bottles, condiment caddies, napkin boxes; stacked monobloc chairs and stools
- Lidded bins, wet-floor board, drain grates; floor props lifted 1.7x into the blue city light; stemmed leaves on tubs and four hanging planters on the gallery rail

## Previous State (v0.93)

Season 4 round 1 fixers: darker city with light concentrated in a few places, and a believable terrace market (two branches merged, no conflicts, no console errors, magenta balcony scene enters/exits).
- Darker overall: surface haze and ground mist sheets are a dark navy veil, mist ambient and light-atlas wash cut, patchy cyan floor carpet removed, jellyfish fog glow tightened
- Turquoise fog pools (`window.__cityBloom.mist.pools` / `.poolSrc`): up to 7 slowly turning plumes, 3 under the steep look-down views and the rest on the hottest intersections, with a turquoise wet-floor term
- Screen hierarchy: a few blown-out hero screens, the rest at 30-60% with readable picture; up to 10 extra crimson katakana tube signs that survive at 400 m; most roof/corner edge LEDs dropped to a faint rim
- Ground lamp halos fold onto dimmer cyan or crimson; park lamps amber
- Terrace market: lofted people with lit-cloth shading and more walkers; counters hold bottles, steamers, bowls, produce and tins; slatted crates, sagging tarp awnings, hooded sign boxes with hot tube cores, ribbed paper lanterns, round concrete planters, monobloc chairs; calmer wet-floor sheen

## Previous State (v0.92)

Season 4 model detail pass: facade clutter (merged from the detailer branch, no conflicts, no console errors; fine clutter only drawn within ~45 m of each facade cell).
- Fire escapes on masonry/brick walk-ups up to 30 m: grating landings, cut-out bar railings (fade to a dim panel at distance), alternating tread flights with handrails, raking brackets, drop ladders; kept clear of the balcony stack
- Shop fronts: striped sloped awnings with valance on the facade shader's shop-bay grid, hooded bulkhead lamps (mostly sodium, some cyan/white, rare flicker), blue/cyan canopy-edge LED strips with some crimson
- Services: sagging cable runs between wall brackets, service pipes with valve boxes, conduit risers with junction boxes, meter cabinets at bay piers
- Windows and balconies: fabric hoods, drying rods with laundry, louvred shutters, barred first-floor cages; balcony rail caps, washing lines or planters
- Towers and offices: condenser racks on bracket shelves with drain lines

## Previous State (v0.91)

Season 4 model detail pass: street vehicles (merged from the detailer branch; aerial/canyon/kerb/poster draw calls +0 to +3, triangles +1 to +6%).
- Van: its own one-box body (short hood, raked windscreen, tall box, wheel arches, mirrors) instead of the car scaled up. Shader glass with rain beads, panel seams, roof ribs, livery band, grille, headlamps with DRL strip, stacked tail lamps
- City bus: new 10.4 m flat-front low-floor body with roof HVAC pods. Lit saloon behind pillared glazing (ceiling tubes, seat backs, seated and standing riders), door leaves, dim cab, amber dot-matrix destination blind, marker and tail lamps, two liveries
- Taxi: lit amber roof sign with glyph bars, checker belt on the doors, stronger amber paint
- Far LOD (45-180 m): van and bus get their own profiles with a lit bus window band and baked head/tail lenses; big flat faces dimmed
- Shared: instance kind maps to a variant (car/taxi/van/bus) in one GLSL helper; per-vertex variant attribute drops the other variants' parts in the vertex shader, so no extra draw calls. `window.__cityR4B` gains `root`, `src`, `setHeroR()` and `freezeT` for close-up stills

## Previous State (v0.90)

Season 3 wrap-up (deadline 21:00 UTC Dec 25). No scene changes besides the version label.
- Re-shot the two weakest clips. `s3v02` is now a 50-degree look-down into a blue fog canyon with skybridges, rated 7 (was 5.5). `s3c04` is now the city framed behind a thin sill and mullion, with screens, the jellyfish and the amber avenue, rated 7 (was 5.5). Take 1 of each is kept locally as `*-take1.mp4`. The new paths are in `docs/handoff/s3-clips/s3-clips.json`, plus `s3c04-kit.js`
- `docs/handoff/season3/`: all Season 3 workflow scripts (main loop, model detailer, the two jellyfish and flying-car passes, re-shoot) and the director notes
- Season 3 summary (v0.69 to v0.89): four review-and-fix rounds against reel 1 and reel 2. Scores: wide 4.5 -> 4.6 -> 5.5 -> 5, close 3.5 -> 4.3 -> 4.6 -> 5 (no review after round 4). Nine model-detail passes plus two dedicated jellyfish and flying-car passes. A perf/LOD audit in four parts. 12 stills at 4K (`shots/s3-NN.png`). 10 clips in `clips/s3`

## Previous State (v0.89)

Season 3 clips: ten 10-second clips of the Season 3 cameras, rendered and given a final editor review. No scene or code changes besides the version label.
- Camera paths, the sampler and the verify script are in `docs/handoff/s3-clips/` (`s3-clips.json`, `sample.mjs`, `verify.mjs`).
- `s3c03` uses its retake path (the push stops at z=-23.6 to avoid a one-frame haze pop).

### Season 3 clips
The clips are in `clips/s3` locally (`clips/` is git-ignored, so the MP4s are not in the repo). `clips/s3/README.md` lists each file with its place, shot type, aspect, duration, rating and note. All are 10 s, 30 fps, H.264, rendered frame by frame through `window.__cityCapture` on the High tier; `s3c*` are 1920x1080, `s3v*` are 1080x1920. Ratings are 0-10 from the editor review; nothing was re-rendered after it.
- `s3c01.mp4`: jellyfish over the fog city; high oblique drift and descent; 16:9; 8/10
- `s3v03.mp4`: cabin with the jellyfish through the windscreen; slow fly-in; 9:16; 7.5/10 (dark)
- `s3v01.mp4`: rain on the round window; lateral track with a tower wipe; 9:16; 7.5/10 (bluer than the reel)
- `s3c02.mp4`: sign canyon hero screen; slow push; 16:9; 7/10 (half the frame is dark tower faces)
- `s3c06.mp4`: megatower canyon at eye level; long-lens truck; 16:9; 7/10 (evenly teal)
- `s3c05.mp4`: rainy skyway deck; very slow dolly; 16:9; 7/10 (empty lower deck)
- `s3c03.mp4`: terrace market aisle; slow push; 16:9; 6.5/10 (flat silhouettes, planter blocks the foreground early)
- `s3v04.mp4`: magenta balcony; rise then drift; 9:16; 6.5/10 (near-pause mid-move, flat towers)
- `s3v02.mp4`: megatower canyon look-down; slow descent; 9:16; 5.5/10 (murky)
- `s3c04.mp4`: apartment window over the avenue; slow drift; 16:9; 5.5/10 (dark surround, sign flicker)

## Previous State (v0.88)

Season 3 stills: the cinematographer's 12 best cameras, re-rendered at 4K and listed first in the Shots menu.
- `window.__cityShots` now starts with 12 `S3-NN` presets (also on `window.__cityShotsS3`). They are added after every module has built and carry `s3: true`, and the generators that keep shot sightlines open skip them, so the city layout is unchanged.
- New shot flag `scene: 'magentaBalcony'`: `goShot` / `__cityCamKit.applyShot` enter the magenta pocket scene for that shot and leave it for any other.
- Stills are in `shots/s3-01.png` .. `s3-12.png` (3840x2160, or 2160x3840 for the 9:16 ones), rendered with the capture API on the High tier, UI hidden.

### Season 3 shots
1. `shots/s3-01.png`: **Jellyfish hologram between the megatowers** (9:16, reel 1 frame 2). The blue jellyfish floats between dark towers that dissolve into cyan mist
2. `shots/s3-02.png`: **Megatower canyon look-down** (9:16, reel 1 frames 3-4). From 180 m, down past ring-lit cylinder towers and a skybridge to the sodium-lit street
3. `shots/s3-03.png`: **Apartment window over the warm avenue** (9:16, reel 1 frames 6-7). Dark window frame, the amber avenue far below between black towers
4. `shots/s3-04.png`: **Rain on the round window** (9:16, reel 1 frames 10-12). Rain-beaded rounded window, lit decks, truss bridges and a red sign below
5. `shots/s3-05.png`: **Cabin, jellyfish hologram** (9:16, reel 1 frame 5). Dashboard, boombox and green clock in the foreground, the jellyfish through the wet windscreen
6. `shots/s3-06.png`: **Terrace market under the canopy** (9:16, reel 1 frame 8). Warm stall, red katakana sign, silhouetted shoppers, plastic chairs
7. `shots/s3-07.png`: **Jellyfish over the fog city** (16:9, reel 1 frame 2). High oblique with the jellyfish, the clock tower and layered blue fog
8. `shots/s3-08.png`: **Sign canyon, hero screen** (16:9, reel 1 frame 1). A big cyan screen and vertical crimson katakana between two black towers
9. `shots/s3-09.png`: **Terrace market, eye level** (16:9, reel 1 frame 9). Down the wet aisle with the crowd, stalls on the left, a truss bridge ahead
10. `shots/s3-10.png`: **Rainy skyway deck** (16:9, reference 3). Wet deck under the steel truss line, vertical neon, palms and a lit kiosk
11. `shots/s3-11.png`: **Magenta balcony, floor rise** (9:16, reel 2). Red tiled terrace, the figure in the satin gown at the rail, LED-skin and dark curved towers
12. `shots/s3-12.png`: **Magenta balcony, wide ledge** (9:16, reel 2). Closer on the figure against the violet LED tower

## Previous State (v0.87)

Season 3 performance / LOD audit, part 4 (overdraw):
- Lamp-lit rain (`reelLampRain`, 5,720 additive streak / splash cards, 11k tris): every card is scaled by a 35-70 m lamp-distance fade and the rain amount, so cards of lamps beyond 70 m (or with no rain) are collapsed in the vertex shader (no fragments, exactly 0 added before), and the batch is gated off when no lamp within 70 m has its rain volume in the frustum. It was invisible but drawn at the aerial, skyline and market cameras.
- Street-glow car lamps and road light pools (`r4bCarLights`) gated by a per-car frustum test (sphere grows with the sprites' pixel-size floor).
- Medium, 960x540: wide aerial 1.50M tris (was 1.77M on v0.84 content before the audit), 367 calls; street 436 calls / 2.04M. Screenshots at the five cameras match the baseline (at most 2 pixels differ by more than 32/255 outside the cinema-mode caption).

## Previous State (v0.86)

Season 3 performance / LOD audit, part 3:
- Steampunk gears (27 x ~3,560 tris) now chunk per gear-train cluster (10 chunks, was 3 city-wide ones), so far trains reach their existing sub-pixel decimated levels: gears 85k -> 37k triangles at the wide aerial camera, +3 to +7 draw calls.
- Totals, v0.84 content without any of the audit -> v0.86 (calls / triangles, 960x540). Medium: wide aerial 364 / 1.77M -> 361 / 1.52M; mid skyline 374 / 2.15M -> 368 / 1.91M; street 425 / 2.36M -> 428 / 2.05M; market 359 / 2.41M -> 350 / 2.15M; magenta pocket 22 / 93k. High: aerial 389 / 1.98M -> 393 / 1.74M; skyline 386 / 2.37M -> 387 / 2.13M; street 442 / 2.50M -> 453 / 2.27M; market 370 / 2.55M -> 368 / 2.34M.
- Screenshots of all five cameras against that baseline: Medium at most 2 pixels and High at most 5 pixels differ by more than 32/255 (moving craft lamps and the cinema-mode caption).

## Previous State (v0.85)

Season 3 performance / LOD audit, part 2 (iPad Safari; only invisible cost cut, looks unchanged):
- Flying craft levels: `__cityLOD.instanceLevels(mesh, { attrs, pos, ext, keep })` places every shader-animated instance on the CPU with the module's own path and packs it into the full hull or a vertex-cluster level (grid 16 / 8), each used only while its cluster cell projects under 0.75 px. Lamp, nozzle and beacon vertices are never merged (`simplify(geo, grid, keep)`). Applied to the reel craft bodies (`reelCraftBody`) and the sky-lane hulls (`r5bCraftHulls`): about 45k fewer triangles at the aerial camera, at most 2 extra draw calls. `__cityLOD.levelsOn = false` for A/B.
- Prop compaction now intersects with the existing chunk-nearest-point cull (it can only ever draw fewer instances than before), and its rebuild test accounts for threshold changes (fov, tier, viewport). Moving-camera check (41-frame aerial-to-street descent, lagging vs eager rebuild): at most 12 pixels differ by more than 32/255.
- Audit of the new season-3 assets: p8 `spSteamworks` (registered, 42k tris in one merged draw), p9 holograms / terrain (no new batches), terrace market, hero lights, magenta pocket and camera kits are all registered or lodSkip by design.
- Medium, 960x540, v0.84 content without the audit -> with it (calls / triangles): wide aerial 357 / 1.76M -> 358 / 1.57M; mid skyline 368 / 2.15M -> 365 / 1.97M; street 417 / 2.35M -> 421 / 2.10M; market 353 / 2.40M -> 351 / 2.21M; magenta pocket 22 / 93k (unchanged). High: aerial 382 / 1.98M -> 384 / 1.78M; skyline 380 / 2.36M -> 378 / 2.18M; street 434 / 2.50M -> 438 / 2.32M; market 364 / 2.55M -> 363 / 2.39M. Screenshots at all five cameras match the baseline (Medium: at most 2 pixels differ by more than 32/255).

## Previous State (v0.84)

Detail pass p9 (holograms + terrain) merged:
- Rooftop hologram figures (`skyHolograms`): robe, hanging sleeve, shoulder mantle, double halo and two projection rings in the same merged instanced draw; scan-row shader (crawling antialiased rows, faint meridians, fresnel silhouette, dropped rows, refresh band, dissolving feet, soft knee). Still somewhat brighter than the target faint glow.
- Jellyfish hologram: soft knee 1.15 -> 2.0, deeper blue rib/margin tint and halo sprites, so stacked bell layers stay electric blue.
- Waterfalls (`?terrain=1`): falling packets, lace toward the foot, ragged widening edges, soft white plume. Frozen fall: fluted ice columns with crevices and moonlit ridges, icicle tips, about half the brightness.
- Cliffs (`terrainRock3`): staggered vertical joints (threshold 0.5), bedding shadow gaps, weathered lips, per-block tone, wet seep sheen; fades out 140-420 m.
- Merge notes: jelly fragment keeps p7's far-range gain reduction together with p9's knee 2.0; glow-volume halo takes p9's deeper blue.

## Previous State (v0.83)

Detail pass p7 (jellyfish + flying cars, pass 2) merged:
- Vehicle kit hulls (orbit spinners, canyon cars, sky-lane hulls, reel craft): angular wedge with straight profiles and hard creases (chine, character line, shoulder, glass shelf, roof edge), per-panel normals; `vkShape()` mirrors it. Octagonal nacelles with intake lip and dark throat (part code 11), wedge sponsons, sill blades, flank scoops, front splitter; lite loft 16 -> 12 stations.
- Kit shading: darker near-silhouette paint, `vkRim()` city rim light, haze-line glint in `vkEnv`, more panel breaks, `vkRain()` splash rings, seat backs and canopy gradient. Flank accent line about 20% (broken marker strip), under-glow rails about 22%.
- Orbit spinners: under-glow pad replaced by a rain wake (6 ragged puffs per car, red at the tail); the under-halo is a dim blinking red belly lamp. White head lamps, red dash tail bar with blue end ticks. Star flares on hero lamp sprites, reel craft lamps and red building beacons, only when large enough to resolve.
- Trails: hero ribbons face the camera, taper from lamp to nothing, waver with age, much dimmer; reel craft streaks taper to a point. Reel craft 2-3 per corridor on the three lower levels; far lamp floor raised.
- Medusa: reel-length tentacles kept inside the bell footprint, pink-red core, less gain at range, no disc from above, moved clear of the tower.
- Merge notes: trail step 0.016 (between S3R4/A 0.011 and p7 0.022); S3R4/A look-down dimming on the bell, strands and glow volume kept and combined with p7's far-range thinning; beacon sprites take p7's gated star flare.

## Previous State (v0.82)

Detail pass p8 (steampunk) merged:
- New `P8 STEAMWORKS` block in the steampunk rebuild, one merged mesh / one draw (`spSteamworks`, LOD cull 620 m): 13 rooftop boiler sets (lathe drum with dished ends, straps, saddles, steam dome, safety valve, firebox with ember glow, banded flue strapped up the facade to a rain cap, guy wires, feed pipe and handwheel, vent stubs) and 12 octagonal tapered brick chimneys (stone plinth, corbelled crown, iron straps, caged ladder, lightning rod, red blinking beacon). Plate seams, rivets, rust and soot-cooled running-bond brick are drawn in the fragment shader (fwidth-faded). Sited only on clear roof slabs (checked against setback tiers / pyramids and neighbours) with its own RNG, so the rest of the layout is unchanged. `__cityscapeSteampunk._p8Sites`, `stats.boilers/chimneys/steamworksTris`.
- Pipe bridges end in a wall plate, flange, packing gland and knee brace at both walls (extra instances in existing batches, no new draws); pipe rim 0.04 -> 0.11.
- Gear tooth tips: dull bronze / cool sheen at under half the old gain (no orange "gold teeth"). Clock dials inside gears (`spClocks`) at about 0.6 of the old opal falloff.
- Steam sprites cooled to blue-grey / cyan-grey; 38 new vents on chimneys, flues and safety valves (steamVents 240 -> 278).

## Previous State (v0.81)

Season 3 performance / LOD audit (iPad Safari). Only invisible cost was cut; fog, bloom, emissive and detail at normal viewing distances are unchanged (same-frame A/B on Medium: 0 to 3 pixels differ by more than 32/255 per 960x540 frame).
- `__cityLOD.gate(obj, fn)` / `gateInstanced(mesh, r)`: exact per-frame visibility gates for shader-placed or moving batches drawn with `frustumCulled = false`. Run in `__cityLOD.frame()` with the final camera pose; a gated object is parked on the hidden layer (its `.visible` is untouched). `gateStats()`, `gatesOn = false` for A/B.
- Gated: street-glow far cars `r4bCars` (CPU copy of the r4Path plus the shader's 180 m cut; 88k tris, hidden at the aerial and skyline cameras), hero cars `r5HeroCars` (per-hero frustum test), the p7 canal barges and their lamps, and the static skyline sprawl / crown kits (`skySprawl*`, `skyCrown_*`). Terrace market people (`tmPeople`, 66k tris) are frustum-culled by their own walker-aware bounding sphere.
- Per-instance screen-size compaction for chunked props: the chunk cull measured every instance at the chunk's nearest point, so city-wide chunks the camera sits inside (steampunk iron / pipes / elbows, rooftop steel) never dropped anything. Instances below half the tier's pixel threshold, by their own distance, are packed out of the instance buffer (per-instance attributes move with them); rebuilt only before the camera could bring a dropped instance to the threshold, or when the threshold changes. `__cityLOD.compactOn = false` for A/B.
- Fixed: decimated prop levels used the source batch's unsliced per-instance attributes (aSeed / aLit / aFx paired with other instances); each chunk now gets its own level shells.
- `__cityLOD.isRegistered(obj)` debug helper.
- Medium, 960x540, calls / triangles before -> after: wide aerial 356 / 1.69M -> 358 / 1.54M; mid skyline 367 / 2.08M -> 364 / 1.92M; street 416 / 2.29M -> 420 / 2.09M; market 352 / 2.34M -> 352 / 2.17M; magenta pocket 22 / 93k (unchanged). High: aerial 381 / 1.91M -> 385 / 1.75M, street 433 / 2.43M -> 438 / 2.31M.

## Previous State (v0.80)

Detail pass p7 (slum and water) merged; its code landed in the v0.79 merge commit, this entry documents it:
- Canal barges are drawn for the first time (own scene group `p7Boats`; the `streetR2` root stays LOD-culled, so the r2 canyon cars under it remain hidden). Lofted working barge (about 2,200 tris) with wheelhouse, nav lights, tarp canopy, cargo, fenders, vertex-colour albedo and baked lantern spill; gentle roll and pitch. 4 moving barges kept to the in-city reach, 5 moored at the new jetties. `window.__cityBoatPos(moored)` framing helper.
- Footbridges built out: deck on girders, twin arch ribs with spandrel posts, piers and footings, post-and-rail parapets with the dim S3R4/B LED line now under the handrail (halos 0.7), corner lamp standards and stair flights. `__cityscapeEnv.bridges`.
- Embankments: quay guard rail (breaks at bridge landings), bollards, ladders, outfall pipes, pontoon jetties with cleats and lamps (`__cityscapeEnv.jetties`). Position-hashed, no RNG draws.
- Slum shacks: doors, awnings with bulbs, downpipes, ladders, TV masts with beacons, header tanks, tarp planks (instanced `p7SlumKit`, LOD cull 170 m). Toxic drums use a lathe profile with shaded hoops and rust.
- Bio-vats: guard rods, brass hoops, bolted flange, handwheel lid, gauge box and riser pipe.

## Previous State (v0.79)

Season 3 round 4 fixers merged (wides + close scenes):
- Look-down fog and grade: rays plunging from height lose ambient, light-atlas and glow in-scatter; deeper toe when the camera looks down from above ~45 m (straight-down frame now near the reel's full-03 levels). Violet removed from main-city fog and mist aloft; look-down light bars, end-on searchlight shafts and beam cards damped; aerial depth of field keeps near roofs crisp.
- Hero screens: 9 canyon screens plus up to 6 line-of-sight screens on the colossal reel towers, lower picture exposure; hero crimson signs 8 -> 6 and deeper, dimmer sign-pass reds, thinner aloft signs; tower edge strips blue only.
- Jellyfish and flying cars: bell, arms and glow fade by view angle from above (merged with the v0.78 bell detail); craft 30% smaller with a soft accent line (merged with the v0.78 variant shapes); wider, fainter tail-light trails.
- Terrace market relit low-key: one stocked hero stall with produce-crate display, shuttered or single-tube stalls, blue-silhouette people (kit.makePeopleMat optional uRowC), three walkers in the reel camera, re-framed reel/stall shots with per-shot focus.
- Rain window shots 09/12 re-aimed to a dark train-line view; hair-fine streaks, fogged lower band, gasket frame.
- Magenta pocket: ~300-block city floor, finer hero LED tower skin, restyled windows/podium/crown, re-aimed overShoulder and wideLedge.
- Skyway deck: continuous wet sheen with long thin lamp streaks (caustic blotches gone).

## Previous State (v0.78)

Jellyfish and flying car detail pass:
- Vehicle kit: five variants from one shared buffer (civil, taxi with roof sign and ochre checker belt, police with red/blue light bar and pale doors, cargo van with boxed ribbed rear and hazard stripe, low long-nose sports). New kit.GLSL_VS / kit.addVariants / kit.varOf; mirror pods, diffuser strakes, roof plinth; variant-only parts collapse in the vertex shader.
- Vehicle shading: sliding neon reflections in the canopy and paint, warm dash glow, segmented red tail bar, dimmer flank accent line.
- Entity orbit spinners, reel craft and sky-lane hulls all use the variants. Entity spinners get an additive thruster flame and headlight cone pass (entSpinnerFx, one draw), thinner trails, smaller under-glow and halo sprites.
- Jellyfish hologram: taller dome, 96 lathe segments, longer and wider oral arms, tentacle lengths skewed to many short and a few long.

## Previous State (v0.77)

Model detail pass: street kit (new STREET-KIT block, window.__cityStreetKit: shared merged geometry for lamp, trunk, crown, lantern, bench):
- Street lamps (about 1,000 instances): cast plinth, tapered post, swept tubular arm with tie strut and a lofted cobra-head housing over a lens tray, still 94 triangles each.
- Park: lamps get a plinth, collared post and lathe-turned post-top lantern; trees get flared S-bent trunks with forking limbs and noise-displaced crowns with a brighter leaf albedo that catches lamp light (placement unchanged); hedge clumps are lumpy; benches are slatted with raked backs, cast side frames and armrests.
- Platform-deck benches use the same kit bench as one instanced batch (spBenches) with a prop LOD policy.
- Vending machines get a top cap, side bezels, a payment column with a lit slot and red indicator, a dispensing-tray recess and a kick plate.

## Previous State (v0.76)

Season 3 round 3 fixers merged (grade, light-shaped fog, depth of field, rain on glass, interior kits):
- Grade: the four stacked composite grade stages are one stage. Warm hues skip the desaturation and cyan tint, so the amber avenue reads amber. Deeper toe, less cobalt in deep shadows, half the blue floor. Tunable through uGr.
- Fog: a world-space light atlas (4 height slices, about 4,300 sources) is sampled in the mist march, so haze glows around signs and the jellyfish (which are also dynamic point sources). Ambient in-scatter is cut 40%, density pools low with a slow drifting bank octave, and the air is clear within about 80 m of the camera. Near towers stay black and crisp. Mist upsample is 9 taps.
- Depth of field: depth-driven disc blur with thin-lens falloff and autofocus on the frame centre (12 taps high, 20 ultra, off on medium/low, ?dof=0). Shots can carry focus / aperture.
- Rain on glass: window-pane mode (setGlass in (1, 2]) with sized drops, beaded trickles, rivulets, condensation blur, meniscus rims and catch-lights, masked to the glass. The reel window frame is an opaque padded frame.
- Camera kits (__cityCamKit): 'cabin' (dashboard, boombox, green 21:34 clock), 'apartment' and 'balcony' foreground meshes, a deterministic handheld float on capture cameras, faster mist drift, and per-shot dim flags (hide rooftop holograms, dim the clock).
- New menu shot list __cityShotsB (07-16, including 9:16 window, cabin-with-jellyfish, apartment and balcony presets).

## Previous State (v0.75)

Model detail pass, airships and elevated train:
- Train cars: lofted body with tumblehome, rounded shoulders and bevelled ends; two full bogies (flanged wheels on the rails, axle boxes, springs, motor), underfloor boxes, roof AC units, conduits, a pantograph on every third car, gangway bellows and couplers.
- Train shader (spTrainP5): gasketed windows, two-leaf doors, amber destination displays, red waist band, panel seams, grime. Dim cool tube-lit interiors with seats, poles and passenger silhouettes replace the blown-out cream band. Only the lead car has a windscreen and headlamps, and only the tail car has red lamps.
- Viaduct: sleepers at about 0.8 spacing, lateral X-bracing, gusset plates, check rail, cable trough, and overhead contact and messenger wires with droppers and insulators.
- Airship envelope (spHull3): pillowed fabric panels, lapped seams with lacing, patches, registration glyphs, warm gondola spill. Ad-screen pink is now crimson.
- Gondola: framed, curtained cabin windows (amber, dimmer), portholes, raked bridge glazing, plate seams and rivets.
- Airship geometry: bow battens, dorsal catwalk, gas valves, beacon mast, fin bracing wires, access trunk, handling lines, detailed engine nacelles. The searchlight is a small hooded lens and its cone is brighter (0.30 to 0.40).

## Previous State (v0.74)

Season 3 model detail pass, vehicles: one shared lofted flying car (VEHICLE-KIT, window.__cityVehKit = { spinner, patch, GLSL }) used by all four flying-vehicle systems, and a more detailed light cycle.

- Flying car: wedge nose, tumblehome greenhouse, fastback, engine pods with recessed burners, lift-fan fairings, twin canted fins and spoiler, slit head lamps, full-width tail bar, fin-tip beacons. Shader zones (no textures): tinted glass with pillars, panel seams, engine louvres, flank accent line, under-glow rails, burner core and vanes, haze reflection.
- Used by entity orbit spinners (entSpinners), canyon spinners (r2CanyonCars), the 51 sky-lane craft (r5bCraftHulls; mirrored frame fixed, uniform 1.22 scale) and the 30 reel craft (reelCraftBody). Lamps, blinkers, trails and ribbons re-seated on the new nose, tail bar, fins and nozzles.
- r4/A box hulls (trafficHulls) hidden: they drew as dark planks behind the sky-lane hulls (one draw call fewer).
- Light cycles: disc wheels, hubs, forks, swing-arms, engine block, exhausts, seat cowl, handlebar, rider arms, red tail lamp; gloss haze reflection; rim emissive cut 2.4 -> 1.8.

## Previous State (v0.73)

Season 3 round 2 fixers: terrace market rebuilt, lit park and street life, low-rise infill towers, skybridges, tower shader and slum roofs.

- Terrace market (window.__cityTerraceMarket): moved under the viaduct clear of plaza trusses; instanced walking/sitting people with clothing, hair and gait variants; human-scale chairs and tables (no blank grey boards); glyph-atlas sign boxes with invented shop words; shelf walls with bottles; upper gallery, cabled canopy with lanterns, planters, palms and a dark wet floor with amber/red smears. Shots aisle, reel (9:16), stall, crowd, high, top.
- Park and street life (window.__cityParkLife): 38 x 26 m lit garden deck near the look-down focus with trees, lamp pools, benches and people; street clutter (shopfronts, vending, condensers, umbrellas). Shots parkLookdown, parkWalk.
- Low-rise infill (window.__cityBlocksB): 341 of 485 low blocks continue up as set-back towers in the reel tower skin, kept clear of decks, bridges, signs, cables and shot sightlines; seeded layout unchanged. 90 skybridges with window strips, sign bars and parapet pinpoints; 18 drum crowns.
- Reel tower shader: tighter lit window pockets, occasional lit floors, finer window module, teal street wash; detailed roofs (parapet, plant boxes, ducts, LED dashes).
- Facade rim light (wet roof sheen, cyan parapet line, street-glow fresnel); about half the slum tarps become pitched corrugated roofs with eave bulbs. Wide-8 balcony camera no longer sits inside a tower.

## Previous State (v0.72)

Model detail pass: magenta pocket scene (figure, ledge, glass rail). Still one draw call for the figure; nothing outside the hidden magenta root changes.

- Figure body lofted from elliptical cross-sections (hips, waist, rib cage, shoulder blades, spine groove, neck), head with jaw/nose/ears, tapered arms with elbows and hands (left hand on the wall frame, right forearm raised in front as in reel 2).
- Floor-length satin gown with modelled folds deepest at the hem, pooled train, waistband, back tie and halter front; anisotropic satin streaks, fold valleys, red wall key and violet city rim.
- Hair: 168 tapered wavy locks from a centre parting over a scalp shell, strand highlights, gentle sway, graded to the reel's pink-red. Skin: wrapped red key, hair shadow on the back, violet rim.
- Fixed skin pixels speckling into the gown shader (part-id threshold) and clamped two fresnel pow() calls.
- Ledge: contact and cast shadow of the figure on the mosaic floor; 3.5 x 5 cm brushed cap rail.
- Glass balustrade: fresnel reflection (red room / violet city), panel joints every 2.2 m, faint smears and a polished top edge.

## Previous State (v0.71)

Model detail pass: people and robots.

- Pedestrians rebuilt as jointed, dressed figures: shaped lathe limbs with knee/elbow rings, trousers pelvis under a shirt hem, shoulder caps, neck, nose/jaw, hair cap plus long-hair/bun kits, backpack straps (index-hashed, so the city layout is unchanged).
- Walk cycle bends knees and elbows and leans into the stride; standing figures get varied arm bends.
- Per-person clothing/skin/hair/shoe palettes, short sleeves, body-width variety; fewer trench coats (30%) and hats (18%).
- People lighting: one-sided neon key, cool fill and key-side rim replace the all-round fresnel glow; drape folds, belt line, collar shadow, soft face.
- Umbrellas held clear of the shoulder in a raised hand; slum dealers, buyers and deck people share the new model.
- Walking robots get knee/elbow joints and greave plates; quadruped mechs get chamfered plates, tube legs, hydraulic rams, foot pads, exhaust stacks and rails (the old box build is now their mid LOD).

## Previous State (v0.70)

Season 3 round 1 fixers (merged 08:3x UTC):
- Hero lights (`window.__cityHeroLights`): 6 face-wide procedural video screens on city towers plus 6 giant screens on the megatower wall, each with a facade wall-wash and a mist glow; 12 katakana tube signs (crimson verticals, white-cyan above screens, per-glyph stutter).
- Signage: 55% fewer small signs aloft and 30% fewer at street level, two colour families only (crimson / blue); billboards palette-snapped, no violet halo, tube glyphs on dark backing; crimson exempt from highlight desaturation.
- Jellyfish rebuilt: deep bell with rolled lip, meridian ribs and fibres, scalloped margin, frilled oral arms.
- Rain about 45% dimmer with shorter streaks. Ice lake: megatower rings reach the shore plus a rim of up to 16 megatowers (`__cityLakeOpen = true` restores the old shore).
- Traffic river: 9 streets / 4 glowing hero avenues with sodium kerb lamps instead of a salmon grid (14000 -> 405 instances); mist light map roads dim cyan.
- Lamp sprites capped (car, bike, beacons, aircraft) and faded near the lens; aircraft hulls longer; shop-spill z-fighting fixed; road grain fades at grazing angles, darker tarmac, cyan/blue/crimson reflections.

## Previous State (v0.69)

Model detail pass (facades):
- New FACADE-RELIEF module (`window.__cityFacadeRelief = { stats, rebuild(), root }`): real instanced geometry over the painted facades with one shared near-black shader (blue rim on upward faces, cyan street bounce, fog-ceiling dissolve, follows the sunset sky). Rebuilds with the reel towers.
- Megatowers: louvred mechanical floors with projecting ledges (465), corner piers on masonry towers, mullion fins; lit windows now sit in pockets per type (apartment clusters, office runs, curtain-wall stacks) instead of a uniform dim sprinkle; faint piers, slab edges and lit/shadow sides.
- Reel towers (29): four skins per seed, weathering streaks, halved window module, ledges, crown parapets, plant penthouses, condensers and masts.
- Low/mid-rise: roof parapets, cornices, shop canopies, downpipes, AC condensers, balcony stacks, fins, and roof clutter on 336 bare roofs.

## Previous State (v0.68)

- **Season 2 wrap-up: six side branches merged** (each built by a separate agent in its own worktree, then smoke-tested together: no page errors, and screenshots compared with v0.67 at the aerial, clock tower and market cameras):
  - **Amber traffic river** (TRAFFIC-RIVER module, `window.__cityTrafficRiver`): 35 arterial street runs, 3,909 light dots in 2 draw calls, amber / warm-white one way and red the other, plus a warmed street mist. From the air the street grid now reads as glowing warm lines under the blue fog, the warm-against-cool contrast of the reel
  - **Realistic clock tower**: the cartoon gear tower is replaced by a masonry tower with lancet windows, cream dials and a slate spire (merged mesh, 3 draw calls near and 2 far). The hands follow real time (10:08 in capture), and `window.__cityClockTime` sets them
  - **Magenta balcony pocket scene** (`window.__cityScenes.magentaBalcony`, from the owner's second reference video): a red-lit terrace with a figure in a satin gown over a magenta / purple neon city. It lives far outside the map and stays hidden until `enter()`; cameras `floorRise`, `overShoulder`, `wideLedge`. Leaving the scene (`exit()`) returns the main city unchanged, within animation noise
  - **Render efficiency** (CPU only): sky-car trail, sprawl-filter and fog-uniform caching, and no matrix updates for parked facade boxes. Draw calls and triangles are unchanged, with pixel differences within noise
  - **Texture detail**: shader-only grain for facades, roofs, roads and sidewalks. At night it mostly shows on the roads; brightness changes by under 2%
  - **Safe fixes**: billboards no longer show mirrored glyphs from behind, there is a NaN guard in the river cell mask, and HANDOFF section 12 covers Season 2
- **Not merged**: the terrace market branch (`worktree-agent-af7d803c48bc64570`). It had good layout and string lights, but the crowd read as grey pole mannequins and blank boards blocked the aisle camera. It is kept on its branch for season 3
- `docs/handoff/season3-plan.md`: the season 3 plan (gaps against the reel, in priority order); `docs/handoff/refs/`: contact sheets of the reference reels; `docs/handoff/workflow-season2.js`: the season 2 agent workflow

## Previous State (v0.67)

- **Cinematic shots gallery, reel pass**: 47 candidate frames rendered at 1920x1080 through `window.__cityCam` (cinema mode, High tier), scored for composition and mood and compared side by side with the owner's reel frames. The top 10 were re-rendered at 2x (3840x2160) into `shots/`, and their camera setups replace the first ten entries of `window.__cityShots` (Shots menu). The new set favours the reel's look: deep look-down canyons between megatowers, rain on a window, and the jellyfish hologram in fog
- Renderer cost at these cameras on the High tier: about 290 to 370 draw calls and 1.4M to 2.1M triangles (dense skyline views are above the 300-call / 1.5M-triangle iPad target)
- Known gap: no waterfall shot. The backdrop megatowers now stand in front of the cliff falls (`trFalls`, x 342 to 376), so every waterfall camera tried shows towers or fog instead of the falls

### Cinematic shots

1. `shots/best-01.png`: **Canyon street, jellyfish hologram** (matches reference 2). Eye level on wet asphalt with parked cars, a pedestrian and the jellyfish hologram between megatowers
2. `shots/best-02.png`: **Megatower canyon look-down** (matches the reel). From 180 m, down past ring-lit cylinder towers to the streets and flying cars far below
3. `shots/best-03.png`: **Rooftop neon canyon** (matches reference 1). From a rooftop into a canyon of vertical red and cyan katakana signs
4. `shots/best-04.png`: **Jellyfish over the fog city**. High oblique over the towers, with the jellyfish hologram and the clock tower in blue mist
5. `shots/best-05.png`: **Dutch tower drop**. A tilted aerial past dark towers down into the misty core
6. `shots/best-06.png`: **Rainy skyway deck** (matches reference 3). A wet deck under the steel truss skyway, with figures, palms and a lit kiosk
7. `shots/best-07.png`: **Cliff-top overlook**. From the cliff deck across the skyline, with the jellyfish hologram glowing in the fog
8. `shots/best-08.png`: **Cliff-top telephoto**. A long lens from the escarpment compresses the megatowers, the jellyfish hologram and the flying cars into one wall of the city
9. `shots/best-09.png`: **Rain on the window** (matches the reel). Through a rain-beaded tower window, down a canyon with a flying car
10. `shots/best-10.png`: **Under the skyway trusses**. Under the elevated deck and its LED rails, with the clock tower beyond

## Previous State (v0.66)

- **Perf / LOD audit 2** (Medium tier, 1280x720, frozen capture clock t = 24 s; no visible change at the audited cameras, mean pixel difference 0.02-1.4 / 255, mostly from re-rolled mist noise):
  - Wide aerial 301 -> 302 calls, 1.285M -> 1.197M tris; mid-height skyline 342 -> 342 calls, 1.675M -> 1.594M; street level 339 -> 340 calls, 1.725M -> 1.670M; plaza tier 350 -> 350 calls, 1.990M -> 1.968M; slum 191 -> 191 calls, 1.099M -> 1.099M. All within budget (aerial under 400 calls and 1.5M tris, street under 600 calls)
  - **Overdraw:** the reel mist cards were the largest raster cost, at 6.6x screen coverage from the aerial camera (8.4x for all transparent layers together). They and the street fog banks (0.7x at street level) now sample a shared 256x256 value-noise lattice texture (`window.__cityVNoise`, 1 fetch instead of 4 hashes per octave, same smoothstep value noise). Cards with zero visible alpha are collapsed in the vertex shader, so they produce no fragments: mist cards under 0.5/255 alpha, and fog banks wholly nearer than 10 m or beyond 340 m
  - **Street lamps** (1,071 x 96 tris, drawn at every camera): finer chunks (12) and sub-pixel decimated levels. Heavy-prop levels now start at 90 tris and use grid steps 32/24/16/8, about 85k fewer triangles at aerial and skyline cameras
  - Registration audit: every module added since v0.53 is either chunked by `__cityLOD`, registered with `register()` (r5b halos/banks/hulls, r6b spill, skyline dressing, terrain), or tier-scaled through `onQuality` (reel mist count, lamp rain, r4b ground cars at 0.7x on Medium, hero-car radius, streaks)

## Previous State (v0.65)

- **Realism r6 (art pass):**
  - **Monolith flank gears:** each now sits in a recessed riveted gear well (soot backplate, brass lip, 16 bolts) and is held by a four-arm iron yoke to the outer axle cap, with warm work lamps and a warm light wash. Stronger worn-brass edge and fresnel catch on every gear, so they no longer read as floating flat cut-outs.
  - **Slum sheet-metal shacks:** deeper corrugation contrast, neon/amber specular glints on the rib crests (killed by rust), and a wet-ground bounce on the bottom metre. At 4 m the walls read as corrugated tin, not a flat box.
  - **Viaduct and deck soffits:** riveted beam flanges get a cool street bounce. Lit fixtures throw wide sodium pools across the joists, with sparse cable-tray LEDs and condensation drip glints, so the underside is no longer an unlit black void.
  - **Wet deck lamp reflections:** identical round pale-yellow blobs on a 12 m grid are now per-lamp on/off, tinted (amber, cyan or red) and ripple-broken, smeared into vertical streaks toward the viewer. The lamp pools on the deck surface follow the same on/off pattern.
  - **Close-range tower facades:** within about 28 m, walls carry broken rain runnels, wet floor-ledge highlights with drip stains, and dark panel seams in the specular, so a wall at 2-10 m is wet precast concrete rather than a pure-black slab.

## Previous State (v0.64)


- **Round 6 merge (fixers A+B):**
  - **Volumetric mist (A):** a moving, ray-marched mist pass (half-res on high, quarter-res on medium) with wind-scrolled noise, a street light-river map (amber/cyan roads, hot intersections, traffic pulses), moon forward scatter, 3 sweeping searchlight shafts and a canyon-floor fog layer. Off with `?mist=0`; API `__cityBloom.mist`. Procedural rain on glass (automatic in heavy rain; `?glass=` / `__cityBloom.setGlass`). Wider, softer bloom. Distinct rose/violet sunset grade. Moon raised to 24 degrees with a skyline gap. Pastel cornice strips and the grey mullion lattice are removed.
  - **Deck polish (B):** steampunk deck signs read upright, palms have real pinnate fronds, skyway stalls are warm-lit again (`warmStalls()` undoes the blue palette remap), and tower clock gears are mounted. New `__cityR6B` module: a camera guard pushes cameras out of deck and environment boxes, and canal and ice-lake reflections now mirror nearby signs, screens and holograms, with a skyline band and rain rings.

## Previous State (v0.63)

- **Realism round 5 (meshes and materials):**
  - **Ground cars:** cars within 45 m of the camera are copied each frame (same analytic path) into a near-LOD hero mesh of up to 28 cars (`r5HeroCars`, 1 draw). Each hero car has a lofted body with rounded sections, a tumblehome greenhouse, wheel-arch cut-outs and tucked bumpers, plus 18-sided tyres with alloy faces and mirrors. Its shader adds a wet clear-coat that reflects a procedural neon city, tinted glass with rain drops, panel seams, a chrome belt line, and LED head and tail light bars. The far slab culls inside the same radius. Debug: `__cityR4B.freezeT` holds the traffic for close-up stills.
  - **Steampunk people:** each figure gets its own build (width, height, stoop), a wet-cloth palette (wool, trench, oxblood, olive, slate, pale shell), drape folds, a face and hands with a dark hair cap, a one-sided coloured rim (cyan, sodium or crimson by block), idle sway and a walking weight shift.
  - **Monolith windows:** each bay holds 3 soft-edged micro-panes, each lit on its own with a random dim/hot level, ceiling falloff and blinds. This replaces the big 'II' icon squares.
  - **Gears:** worn brass tooth tips and chamfers catch a warm fresnel edge and the sodium bounce from below, so the gears no longer read as black cut-outs.
  - **Ice crystals:** quartz shader with refracted fracture veils at two depths, a root-lit core, milky inclusions, glints, twinkling micro-facets and a fresnel city rim. This replaces the flat-shaded pastel prisms.
  - **Slum props:** a prop within about 1.7 m of the lens dissolves, so it no longer fills the frame as a flat slab.

## Previous State (v0.62)

- **Round 5 fixers A+B merged:**
  - **A:** terrain and mountains removed (`?terrain=1` restores them); endless megatower rings on the horizon (r=330-1200 m, micro-window speckle, beacons); volumetric canyon glow with hot cyan pools and a warm sodium floor term (opaque materials only); fog brighter in the mid-distance and a luminous night fog ceiling; wider, softer bloom with lens softness, grain and vignette; sunset graded to night blue.
  - **B (`window.__cityR5B`):** flying craft with instanced dark hulls, head and tail lamps, beacons and short trails (68 air craft; slum and canal tracers removed); about 1,800 sign halos; 333 drifting street fog banks (LOD-aware); thinned neon trims and reel LED tubes; r4 street haze cards fade near the lens.
  - **Merge:** both branches broke up the full-width facade neon bars; the merge keeps one cutter (A's per-cell hash) so the bars are not thinned twice. The canyon glow keeps A's hot pools and uses B's lower eye-level clamp (0.07), so the pools stay out of street-level shots.


- **Realism artist, round 4 (reel materials):**
  - **Jellyfish hologram** (`reelJellyfish`): rebuilt as the reel's medusa. It has a 64-segment mushroom bell with a flared, scalloped skirt, fine holographic contour lines that crawl upward, brighter radial canals and fibrous mesoglea noise. Inside is a soft gonad cross, and below it 4 ruffled oral arms and 44 thin tentacles that carry light pulses. The colour is deep reel blue; it was pale cyan, and its bell was a smooth plastic dome.
  - **Billboards** (`entities` neon boards): real katakana and kanji from the shared canvas atlas (`window.__cityGlyphTex`) replace the procedural pseudo-glyphs, which read as mirrored nonsense. The thick neon-tube frame is now a thin dark bezel with a light-leak lip. The screen shows LED-cabinet mismatch, dead modules and edge falloff. The halo fades out before the quad edge, so there is no visible rectangular card.
  - **Vertical neon sign blades** (`bldSignBlades`): each glyph is its own tube, with a white-hot core, a coloured body, a few dead or stuttering tubes, and light spilling onto a dark, grimy backing. The outline is thin, coloured and broken into runs. Magenta is pushed to the reel's crimson.
  - **Colossal tower windows** (`reelTowers`): lit offices read as light seen through dark glass. Each bay has two lites, and each cell shows one of: the ceiling luminaire row, one lite behind half-open blinds, or a single desk-lamp pinpoint. Lit pockets are smaller. This replaces the big pale pane sprites.
  - **Outer sprawl blocks** (`skySprawl`): finer bays and reel-sparse occupancy. Windows are mostly cool with a warm minority, and lit rooms fall off from the ceiling. Unlit curtain-wall glass is dark with per-pane variation, where it was a tinted lilac or olive sheet. There is less pastel spill, plus rooftop plant boxes and lamp and aviation pinpoints.
  - **Roofs** (lod buildings): near-black tar and membrane, a dimmer parapet (no bright box outlines from above), HVAC boxes with a lit lip, tar patches and sparse rooftop lamp and red-blinking aviation pinpoints.
  - **Bug fix:** `COL.verd` and `COL.verdDk` had slipped into a code comment, so they were undefined. As a result, clock-tower spires and pipe vent caps rendered as flat white cones (the "debug gizmo" triangles). The values are restored as dark verdigris, and the vent caps are now low weathered rain caps over the pipe.

### Previous (v0.60)

- **Round 4 merge (fixers A+B):**
  - **Fog / sky-weather FX:** volumetric height fog is denser and distance fog thins with altitude. Mist drifts and swirls faster. Tower crowns dissolve into fog. There is a canyon-floor glow fog layer and a drifting cyan street pool, hottest downtown. Fog darkens near the camera and turns to a cyan haze in the distance, with a warm haze toward the sun (`fogSunset`). A filmic toe crushes blacks in the grade. Mega towers have fewer, clustered lit windows, and their upper floors and roofs are darker and desaturated.
  - **Street glow (`window.__cityR4B`):** about 830 shader-animated ground cars with full bodies on 193 street runs, head and tail sprites with road light pools, 78 volumetric street-haze cards, and up to 900 wet neon reflection streaks. Each quality tier has its own budget, and it rebuilds when roads change. The reel module now has fewer sky craft (about 30) on 2 corridors per axis, the headlight fan is gone, mist drifts faster, and there is a high mist layer between y 85 and 195.

### Previous (v0.59)

- **Realism artist, round 3 (reel materials):**
  - **Colossal towers:** one shared 1.5 m x 3.6 m curtain-wall grid for mullions, spandrels and windows (they were on two mismatched grids). Each tower now has per-bay glass variation, mechanical floors every 9-15 storeys (louvres plus a ledge that catches blue rim light), rain-wet streaks across the reflection, and lit panes that are small offices: ceiling luminaire line, falloff, blinds and desks. Lit panes cluster in pockets instead of a uniform scatter. Also fixed a per-pixel "TV static" in every pane. The cause was a sin hash of an interpolated seed; it is now snapped and uses a sin-free hash.
  - **Neon and LED strips** (`bldNeon`, `spNeon`, `reelLeds`): built from LED modules with soft joints, per-module brightness drift, dead or flickering modules and long unlit runs. Each has a hot diffuser core with saturated edges. Tower edges now read as broken light, not vector lines.
  - **Flying craft:** craft now have bodies (`reelCraftBody`, 1 draw, about 250 tris each). Each body is a wedge-nosed hull with canopy and twin thruster pods. It rides the same shader path as the lights, banks into the weave, and has dark paint with a blue rim, a side LED line and hot nozzles. Headlights and tail lights are lamp-sized instead of 3 m glowing balls. Also fixed a `pow(negative)` NaN in the trail shader.
  - **Crystals:** changed from double-sided milky cellophane to front-face smoky quartz. A cyan core is visible through the faces, the facets glint, and the roots are frosted and grimy.
  - **Monolith windows:** lit floors are now part-lit pockets, so the tower reads as a dark mass with sparse cold specks.
  - **Props:** market boxes get worn chamfers, contact shadow and grime streaks. Small wares are now printed packaging with a label, a print band and a tape seam. Slum sheet metal gets rust bleed from the laps, rust-washed sheets, splash grime and crested corrugation.

## Previous State (v0.58)

- **Reel look, round 3 (merge of fixers A + B):**
  - **Grade:** reel colour grade in the composite (exposure 0.5, red pulled, blue/teal pushed, non-blue/crimson hues 42% desaturated, contrast gamma, deep-blue black floor, vignette 0.6). Near-black blue night sky with cyan city glow, a darker cloud deck, denser night fog (0.0042) and blue ambient/env light. Sunset is now a blue-hour dusk.
  - **Volumetric mist:** the shared fog chunk drifts (2-octave noise, 3 samples per ray, wind-scrolled, thins with altitude, glows cyan near city light). On top of it, `__cityReelB` adds 233 instanced noise mist cards in street, mid and high layers.
  - **Palette:** `window.__cityReelPalette` remaps emissive colours to about 70% blue/cyan and 15% crimson, keeping sodium only at street level. Facade windows above 9 m are mostly dark and cold-lit with occasional flicker. Bloom threshold is now 0.62 and neon boost 1.4x.
  - **Reel module (`window.__cityReelB`):** colossal dark curtain-wall towers from 105 to 380 m, with edge LEDs, crown rings and blinking red beacons. Also about 130 flying craft on 40 auto-found corridors with head/tail lamps and nav blinkers, lamp-lit rain under street lamps, and a rain-on-glass foreground pane (`glass(on, 'round'|'rect'|'none')`). Two new Reel `__cityShots`.
  - **Merge fix:** the palette remap now skips everything under the `reelB` group, so B's already-graded lights (nav lights, LEDs, beacons) are not recoloured.

### Previously (v0.57)

- **Docs only:** recorded an owner-supplied Instagram reel as video inspiration in HANDOFF.md (section 9). No scene or code changes besides the version label

### Previously (v0.56)

- **Ten cinematic video clips** rendered with the v0.55 capture API and given a final editor review; three weak clips were re-shot with new camera plans (canyon push-in + crane up in heavier rain, a low canal glide that keeps the river centred, a slum flyover that closes on the train trestle). No scene or code changes besides the version label

### Video clips

The clips live in `clips/` locally (the folder is git-ignored, so the MP4s are not in the repo). `clips/README.md` lists each file with its place, shot type, duration and rating. All are 1920x1080, 30 fps, H.264 CRF 18, rendered frame by frame through `window.__cityCapture` on the Ultra tier.

1. `c01-dusk-sprawl`: sunset sprawl, crane descent, 12 s (8/10)
2. `c02-rooftop-ref1`: rooftop overlook, slow push-in, 10 s (7/10)
3. `c03-canyon-ref2`: rainy street canyon, push-in + crane up, 8 s (7/10)
4. `c04-skyway-ref3`: wet skyway plaza, locked-off, 8 s (7.5/10)
5. `c05-neon-canal`: neon canal, low glide, 12 s (7.5/10)
6. `c06-zeppelin-escort`: airship tracking shot, 10 s (8/10)
7. `c07-clocktower-reveal`: clock tower pull-back reveal, 10 s (8.5/10)
8. `c08-slum-flyover`: slum and elevated train, descending flyover, 12 s (6.5/10)
9. `c09-ice-lake`: frozen lake under the monolith, locked-off, 8 s (7/10)
10. `c10-escarpment-dive`: sunset dive through the skyline, 12 s (8.5/10)

## Previous State (v0.55)

- **Deterministic capture API for video** (`window.__cityCapture`, new CAPTURE module at the end of `index.html`). Headless Chromium renders on a CPU rasteriser, so clips are rendered frame by frame from a virtual clock instead of recorded in real time:
  - `begin({ t, tod, rain, mist, quality, bloom, fps })` freezes the production-tools clock, locks the LOD tier (default High), sets time of day and weather, hides all UI and stops the interactive rAF render
  - `setTime(s)` drives all animation (traffic, rain, steam, signs, water, people) from the virtual clock; `setCamera(pos, look, fov)` places the camera exactly with no damping; `renderFrame()` runs updates, LOD, bloom and render synchronously and returns `renderer.info`; `frame(t, pos, look, fov)` does all three
  - `grab(type, q)` returns the frame as a data URL; `hash()` fingerprints the drawing buffer; `end()` returns to real time
  - The render loop body is now `stepFrame()`; the bloom grain and the LOD scan clock follow the virtual clock while capturing. Two renders at the same time give identical pixels (verified on the skyway deck at t = 21 s and 21.5 s)
  - Street traffic and boats integrate `dt`, so render a clip's frames in increasing time order

## Previous State (v0.54)

- **Cinematic shots gallery**: 31 candidate frames rendered at 1920x1080 @2x (3840x2160) through `window.__cityCam`, scored for composition and mood, and the top 10 kept in `shots/`. Their camera setups are now the first ten entries of `window.__cityShots`, so they appear at the top of the Shots menu (district and terrain shots are still appended after them)
- Renderer cost at these cameras on the High tier: 151 to 394 draw calls and 0.81M to 1.83M triangles (the dense skyline views are above the 300-call iPad target)


## Previous State (v0.53)

- **Perf / LOD audit** (no visual changes at the audited cameras; Medium tier, 1280x720, before -> after):
  - Wide aerial 388 -> 349 calls, 1.36M -> 1.24M tris; mid-height skyline 406 -> 368 calls, 1.60M -> 1.49M; street level 407 -> 370 calls, 1.71M -> 1.52M; plaza tier 409 -> 377 calls, 1.86M -> 1.75M; slum 183 -> 182 calls, 0.92M -> 0.83M
  - **Per-instance screen-size culling inside chunks**: `__cityLOD` sorts each prop chunk large to small and trims `mesh.count` to the instances that still project above the tier's pixel threshold at the chunk's nearest point. Small bolts and girders in far chunks stop drawing without adding draw calls
  - **One size class for small batches** (fewer than 400 instances): per-instance culling makes the extra class chunks unnecessary, which saves about 40 calls at the aerial camera
  - **Decimated levels for heavy props** (gears, drums, valve wheels, ice crystals, i.e. 150+ tris each): vertex-cluster levels at grid 24 and 8, used only while a cluster cell projects under about 1.25 px, so the swap is sub-pixel
  - **Actors**: about 14 per chunk instead of 40, so the 128-tri mid body applies per small group, plus a coarse far body under about 7.5 px. Street-level people drop from about 183k to 83k tris
  - Audit: all modules added since v0.45 (rooftop overlook, street R2, terrain, skyline dressing, realism props) are registered with `__cityLOD`, either through the root policy table or through `register()`. The sky mist planes are not in the scene, so they cost nothing

## Previous State (v0.52)

- **Realism pass, round 2** (materials and shaders only; layout and features unchanged):
  - **Parallax window interiors**: every lit pane traces the view ray through a box room (floor, ceiling, side walls, back wall) plus a furniture cut-out plane. Homes show lamp pools, pictures, sofas, plants and the odd figure; offices are deep open-plan floors with rows of ceiling luminaires, desks and glowing monitors that run continuously across bays; shops show shelving with stock, lightbox headers, counters and shoppers; brick lofts get workshop depth. This replaces the painted noise "mountain landscape" and "bar-chart" interiors. It is skipped beyond the facade detail range
  - **Monolith facade**: whole floors are lit or dark with runs along each floor, pale office white and warm interiors with only the odd neon-washed floor, ribbon glazing between thin mullions, ceiling luminaires and desk sills inside, and steel spandrels with panel seams, grime streaks and glass/steel roughness. This replaces the random cyan squares on black
  - **Gears**: 22 finer teeth with curved flanks, a rounded tip land and filleted roots, bevelled web and hub, and brighter, less desaturated brass with a polished horizon-band reflection and worn bright tooth tips (verdigris and grime are kept)
  - **Billboards / LED screens**: a shared ad-content shader cycles portrait, product shot, calligraphy and motion-graphic spots with brush-stroke pseudo-kanji (SDF strokes, AA), a ticker strip and a round-LED pixel matrix that resolves up close. Vertical signs are dark-backed single glyph columns. Exposure is capped so screens bloom as light rather than white blobs
  - **Street mist layers** fade near the lens and when the camera skims their height, so there is no flat lilac slab in the foreground of low shots

## Previous State (v0.51)

- **Round-2 fixers A+B merged**:
  - **Skyline + weather (A)**: an endless instanced suburban sprawl (`skySprawl`, about 1080 boxes, one draw) hides the city slab edge and follows the terrain flatness. About 40% of mid-rise roofs carry a hashed crown kit (pagodas, lattice globes, LED billboards, utility clusters; 4 InstancedMeshes, seeded stream untouched). Stepped towers keep neon on the summit tier only. Soft volumetric sweeping beams replace the laser fan, and lanterns are paper-ribbed spheres with halos. Rain is instanced screen-space ribbons (one draw). There are fewer, noise-eroded steam plumes
  - **Slum, river + street (B)**: the river bed is sunk below the canal water, so it reads as water with neon streaks, and 4 lathe-built lamp barges sail on it. Toxic pools are translucent sludge with glowing veins. Shacks get one paint colour each, 22 oversized slum slabs are hidden and huts fill their lots, and the veil is set to 0.16. Cliff dwellings have recessed openings, and the waterfall has anisotropic streak layers with wispy spray. Life and steampunk people are lathe figures (hands, shoes, coats, hats, umbrellas) with a 128-tri mid LOD. Light-cycles are modelled bikes with translucent fading trail walls
  - **Merge**: no textual conflicts; checked that no crown-kit roof sits on a river-hidden or lowered slum tower (34/34 crowns on visible roofs); removed two redundant `toNonIndexed()` calls that logged three.js warnings

## Previous State (v0.50)

- **Realism pass r1 (meshes + materials, no layout changes)**:
  - **Gears**: `GEO.gear` is now a cast gear (16 flanked teeth, thick rim, thinner web with five windows, raised bored hub, hex bolts); the shader works in the gear's own spinning frame (lathe-turned faces, polished tooth flanks, oil grime in roots, verdigris on the web, rivet ring); monolith gears are 2-3 m thick on axles with bearing housings
  - **Robots + mechs**: rounder biped (lathe chest shell, segmented belly, capsule feet, ear pods, respirator jaw); new `actorMetalMat` (define `LD_METAL`) shades robots and mechs as dark worn metal with reflected neon signs, panel seams and low grime instead of pale plastic
  - **Crystals**: quartz points (irregular hex prism + off-centre termination, B variant with two sibling points); shader adds refracted internal fracture veils, a root-bright core glow, facet contrast and glints
  - **Slum huts / tarps**: per-sheet salvage colours, analytic corrugation bump (aliasing-safe fade), lapped seams with rivets, rust weeping from seams, splash grime, rust-driven roughness/metalness
  - **Market drums**: new `GEO.drum` (chime rims, rolling hoops, recessed lid) in `ldDrums` with a chipped-paint/rust/drip/dent style

### v0.49

- **Round-1 fixers A+B merged**:
  - **Bloom + atmosphere (A)**: self-contained HDR mip-chain bloom (`window.__cityBloom`, no addon download, follows `__cityLOD` tiers, `?bloom=0` to disable); HDR neon/sign/hologram/lantern emissives; analytic exponential height fog with neon-tinted in-scattering replaces the hard-edged mist planes; moon god-ray wedges removed; rain drives a new `uOvercast` sky (lit rain deck, veiled moon, sunset deck); moon raised to 12.5 degrees
  - **Environment + streets (B)**: the river is now a sunken canal (ground mask, stone embankments with LED lip, rippled reflective water, bridge piers); skyways rebuilt as wet decks with Warren trusses, open balustrades or ribbed glass tubes (merged `bldSkywaySteel`/`bldSkywayGlass`, walkable `B.decks`); puddle-only street reflections; finer people/robots; canyon catenary cables and a new rooftop overlook module (`window.__cityRooftop`, "Rooftop overlook" shot); slum huts, signage and mud ground reworked
  - **Merge**: building batches combine both sides (A's `sink`/`signs` plus B's `deck`/`truss`/`glass`/`vault`/`rib`); the searchlight cone keeps A's soft falloff and drifting dust, with the fresnel steepened toward B's to hide the cone outline

### v0.48

- **Terrain + waterfalls** (`BEGIN/END TERRAIN MODULE`, `window.__cityTerrain`): the city floor stays flat; around it a seeded heightfield (ridged + fBm noise) of rolling hills fades into the haze, and on one or two sides a 60-150 u escarpment rises in a separately meshed cliff wall with layered strata, blocky joints, ledges, caprock overhangs and caves, with plateau tops overlooking the skyline
  - **Rock shader** (shared MeshStandard + onBeforeCompile): slope-based rock / scree / moss / grass, height-banded strata, wet sheen near the falls, derivative bump detail, soft neon spill from the city plus a moon/sky fill
  - **Three waterfalls**: a 145 u hero fall, a ribbon fall and a partly frozen fall at the ice lake. Each has an animated foam/streak sheet shader, spray and mist billboards, a plunge pool, and a stream that joins the neon river or the ice lake. There are icicles at the frozen one
  - **Structures**: a steampunk observation deck (brass railings, lanterns, gazebo, telescope), a beacon tower with a rotating beam, an antenna mast, cliff dwellings with lit framed windows and balconies, an aerial cable car with moving cabins, a switchback gallery road with lamps and moving headlights, a hydro plant with penstocks and an intake at the hero fall, and an aqueduct pipe. There are also about 800 boulders and 2600 conifers
  - **Performance**: 6x6 heightfield chunks with 3 LOD levels plus a far ring, chunked curtain meshes registered with `__cityLOD`, instanced trees and boulders, shared materials. The camera far plane was raised to 4600. Default view went from 377 calls / 0.81M triangles to 431 calls / 1.27M triangles, and street-level views stay around 100-130 calls
  - **Shots** "Terrain: …" (cliff overlook, deck rail, hero fall base, fall from river, cliff face, frozen fall, switchbacks, hills horizon, aerial, beacon) and **paths** "Cliff-top overlook", "Waterfall reveal", "Escarpment rim flight"

### v0.47

- **Steampunk/platforms realism pass** (STEAMPUNK-PLATFORMS module):
  - **Airships rebuilt**: smooth lathe envelope (rounded nose, parallel midbody, tapered tail) shaded with 28 fabric gores, panels sagging between nine brass frame rings and soot streaks; a scrolling glyph ad-screen on both flanks; cruciform bevelled fins with hinged rudders that follow the hull; a streamlined lathe gondola with a window band (some cabins dark), promenade deck, railings and suspension struts; copper engine pods on outriggers with **propeller blur discs** (one extra instanced draw); brass searchlight turret
  - **Plaza people** are lathe silhouettes (long coat flaring at the hem, shoulders, tapered legs with boots, counter-swinging arms, hands, rounded backpack); slightly brighter neon rim; they fade out within 2 m of the camera so walk-throughs never fill the frame
  - **Pipes** get a dedicated shader: riveted flange seams along every run, a weld seam, rust/verdigris weeping below the seams
  - **Plazas**: stone planters with brass lips, LED feet and uplit trees (shared foliage material); deep main girders + joists on the deck undersides; the named camera spots are kept clear of stalls
  - **Monolith** windows get mullions, transoms, blinds and a ceiling-light gradient; **train** windows show seat backs, passengers and a light strip instead of blank white panes

### v0.46

- Added `HANDOFF.md` (how the code works, what is in progress, the agent team design, quality rubric, and the owner's verbatim instructions) and `docs/handoff/` (workflow script, director notes, reference image, screenshot tooling) so another agent can take over.

### v0.45

- **LOD + quality manager** (`window.__cityLOD`, `BEGIN/END LOD MODULE` after the facade module; called once per frame from `tick()` before render):
  - **Buildings**: the ~700 facade boxes are re-batched into ~16 spatial-chunk InstancedMeshes (shared unit box + `BUILDING_MATERIAL`, same facade shader, so pixel-identical); the source meshes stay in `cityGroup` for other modules on a hidden layer and are re-batched whenever they change (Generate, slum lowering)
  - **Instanced batches of every module** (buildings decor, environment, entities, steampunk, life/districts) are migrated automatically by a name policy table: static batches are split into spatial chunks with bounding spheres (frustum culling now works) by size class, each chunk culled when its largest instance falls under the tier's pixel threshold; rooftop props cull early, emissive props late, structures never; people/robots/drones cull by distance and switch to a decimated mid mesh under ~14 px; airships/train/vehicles get 3 levels (full / decimated / very low) from projected size. API: `register(obj, {near, mid, far, cull})`, `registerInstanced`, `simplify`, `onQuality`, `stats()`
  - **Quality tiers** Low / Medium / High / Ultra (pixel ratio, LOD distances, particle + rain density, shadow flag, bloom scale hook `window.__cityBloom.setScale`); **Quality** selector in the settings panel, Auto by default (frame-time driven, starts at Medium on tablets, High on desktop, locked on software GL); `?quality=`; **Perf HUD** toggle (settings or I / backquote, `?perf`) with FPS, draw calls, triangles; hidden in cinema mode
  - measured (1280x720): wide aerial 664 -> 339 calls and 1.21M -> 0.63M triangles on Medium; street level 512 -> 352 calls; plaza 1.20M -> 0.84M triangles; pixel diffs LOD on/off < 0.02% at all test cameras

### v0.44

- **Facade-aligned window system** (`FACADE` module after `BUILDING_MATERIAL`, merged from the facades branch): windows laid out in each building's own face space (per-vertex `aFac`/`aFacS`), ground-floor band, whole floors below a parapet margin, whole bays between corner piers, floors aligned on all four faces; scaled to the ~1-unit pedestrians
  - five facade types per building: punched-window apartments, office ribbon windows, industrial brick with arched multi-pane windows, slum sheet-metal shacks (forced inside the slum district), glass curtain wall
  - coherent lit patterns (noise-zoned warm apartments, cool tubes, neon rooms, TV flicker, failing lamps, curtains/blinds, many dark); lit glass shows a procedural interior, dark glass a sky-tinted fresnel sheen
  - position-hashed (no `Math.random`), so seeded cities and saved shots are unchanged; works with sunset, freeze and seed tools

### v0.43

- **Production tools** (`window.__cityProd`, merged from the production-tools branch):
  - **Cinema mode**: Cinema button / H hides all UI (brief toast); H, Esc or double-click/tap restores
  - **Time of day**: Night / Sunset in the settings panel with a 4.5 s cross-fade (sunset sky dome, warm haze, lights, fog and cloud tints follow); state published as `window.__cityTime`
  - **Damped camera**: drag/pinch/wheel/pad ease toward their goal (`__cityCam.set` still snaps); six Catmull-Rom camera paths (Canyon dolly, Rooftop reveal, Landmark orbit, Skyway walk, River flyover, Slum crawl) with play/stop (P / Esc), rebuilt from the live city
  - **Freeze**: button / F stops the virtual clock driving every module (frames are pixel-identical); `setTime(t)` for repeatable plates; Rain and Mist sliders
  - **Seed**: seed input + LOCKED/RANDOM toggle, `?seed=N`; `Math.random` replaced by seeded per-module streams. The page now loads seed 2077 by default; RANDOM makes Generate roll a new seed

### v0.42

- **Life-Districts module** (`window.__cityscapeLife`, between `BEGIN/END LIFE-DISTRICTS MODULE`; rebuilt after every Generate, ~20 instanced draw calls, custom fog-aware shaders):
  - **Streets**: wet asphalt on every road gap (lane dashes, edge lines, zebra crossings, manholes, smeared neon reflections), raised paved sidewalks with curbs and window-light spill, street lamps that light the ground, sagging overhead cables with lanterns, blade/hanging signs
  - **People**: ~1,200 instanced pedestrians (coat, hat, top hat, umbrella, backpack variants, a few with glowing accents) walking sidewalk circuits, standing in plazas, crossing skyway decks and crowding the slum; walk cycle runs in the vertex shader
  - **Robots**: walking bipeds with lit visors, 16 quadruped mechs striding road circuits, hover drones with blinking lights
  - **Black market** in a slum clearing (`slum.market`): tarp stalls, string lamps, neon and painted signs in CJK/Cyrillic/Devanagari/Arabic (canvas atlas), dealers and buyer clusters, crates, leaking toxic drums with glowing puddles, bio vats with floating specimens and tubes
  - **Frozen lake** separate from the river: cracked glossy ice with parallax crack layers and subsurface glow, snow banks, drifting frost mist, crystal growths and skaters
  - hooks added for it: `window.__cityGrid` (street grid + lots), `__cityscapeBuildings.stats.decks`, `__cityscapeEnv.slum.market`; `shots`, `locate(kind, i)`, `stats`, `paused`, `density` exposed
  - cost (headless SwiftShader, 700 buildings): 633 -> 653 draw calls, 0.65M -> 1.11M triangles

### v0.41


- **Steampunk-Platforms module** (`window.__cityscapeSteampunk`, between `BEGIN/END STEAMPUNK-PLATFORMS MODULE`): after every Generate it picks a site in the tall cluster (clear of the river/slum, slid sideways onto a real street) and builds, in ~27 instanced draw calls:
  - a colossal tiered **monolith** (246 u, vertical neon spine, giant gears, portal) and a Victorian **clock tower** (four animated dials, gear trains, verdigris spire)
  - three terraced **plaza decks** at y=14/22/30 that pass around the middle floors of the towers standing in them (glazed shopfronts, link bridges, wrap-around galleries), with grand stairs, stair towers, LED/glass railings, lamps, benches, market stalls, signs, a ribbed tube walkway and a wet reflective deck shader
  - an **elevated train** (two lit consists) on a lattice-truss viaduct with a station, wrought-iron bowstring bridges, sagging cables and blade signs down the approach canyon
  - exposed brass/copper/verdigris **pipe runs** with flanges, valves and steam vents, gears/clock dials on towers, and three **airships** with running lights and sweeping volumetric searchlights
  - `shots` (saved camera coordinates: canyon, skyway, plazaA/B/C, tiers, station, …), `site`, `occupied(x,z)` and `paused` are exposed for other modules

### v0.40

- Added `window.__cityCam.set([px,py,pz],[tx,ty,tz],fov?)` hook so agents and video capture can place the camera exactly (street-level, skyway and rooftop shots).

### v0.39

### Night-City Modules — **v0.39**

Five self-contained modules appended to the script (each between `// ========== BEGIN/END <NAME> MODULE ==========` markers), driven by one shared hook in `tick()` that calls every function in `window.__cityscapeUpdates`:

- **Sky** (`window.__cityscapeSky`): gradient dome matched to `FogExp2(#2a2540)`, procedural moon + halo, 8000-star field, drifting lit cloud layers, ground mist, moonlight/hemisphere relight, lightning (toggle) and a Fog slider in Settings
- **Buildings** (`window.__cityscapeBuildings`): towers retinted `#16141f`; roof decor (pyramids, antenna spires, stepped art-deco tiers, steampunk HVAC/pipes), neon crowns, blinking beacons and skyway bridges in 12 instanced draws
- **Environment** (`window.__cityscapeEnv`): wet-asphalt ground overlay, animated neon river with banks/bridges/mist, crystal clusters, and a toxic slum district (huts, barrels, pools, signs, cables)
- **Particles** (`window.__cityscapeParticles`): rain, ground mist + puffs, rooftop steam plumes, embers, moon god-rays
- **Entities** (`window.__cityscapeEntities`): flying spinner cars with trails, Tron light-bikes on avenues, animated neon billboards, slum glyph signs, antenna masts
- Integration: the environment module re-runs the buildings decor pass after hiding river towers / lowering slum towers, and decor + steam plumes skip hidden towers and honour `scale.y`, so nothing floats over the river or slum


### Rendering / Scene

- Three.js (r166) loaded from CDN, single-file ES module
- WebGL renderer, sRGB output, `devicePixelRatio` capped at 1.5
- Brighter `#de5b68` sky; fog disabled for now — will revisit once the horizon look is decided — **v0.27**
- Camera `far` plane bumped to 3000 so the ground disc renders all the way to its real edge — **v0.26**
- Ambient + directional lighting (no shadows yet)
- `#541628` circular ground disc (1600-unit diameter cylinder, 1 unit thick, top flush with `y=0`) — **v0.27**
- Camera starts further back at `(250, 175, 250)`; `MAX_DISTANCE` bumped to 700 — **v0.22**

### Procedural City

- Grid oversized to ~2.2× target buildings so some lots stay empty and multi-cell footprints fit — **v0.8**
- Per-row / per-column road widths jittered around the base 3-unit spacing (`ROAD ± 1.6`) — **v0.8**
- Variable footprints: ~55% 1×1, ~15% 2×1, ~15% 1×2, ~15% 2×2, so some buildings are squares, some rectangles, some big blocks — **v0.8**
- Random cell-fill fraction per building (small lots 55–90%, larger lots 78–96%)
- Random heights bucketed into four tiers — skyscrapers (50–80, 2× tall), tall (25–40), medium (8–15), small (3–7) — with distribution controlled by sliders — **v0.22**
- 95% of skyscrapers and 75% of tall buildings are placed into cluster centers (count controlled by the Clusters slider, centers constrained to the inner 3/4 of the city radius and spread apart via take-the-farthest sampling, radius scaled to expected per-cluster cell count); the rest plus all medium/small buildings scatter randomly — **v0.31**
- All buildings share a single `MeshStandardMaterial` tinted `#ed2651` — **v0.9**
- Window shader (`onBeforeCompile` on the building material) draws rectangular windows on side faces only, aligned to a world-space 1.4×1.6 grid, with ~45% of cells "lit" via a hash and the bottom 1.5 units skipped so ground floors stay solid; each lit window's color mixes per-cell between warm yellow `#ffd040` and orange `#ff7a00`, routed through emissive so they stay bright on shaded faces instead of getting dimmed by the standard lighting — **v0.38**
- "Generate" button reseeds the layout

### Generation Settings (v0.7)

- Collapsible panel (chevron toggle), defaults collapsed so only Generate + chevron are visible
- **Buildings** slider: total count 1–1000 (default 700) — **v0.27**
- **Clusters** slider: number of skyscraper/tall clusters 1–5 (default 1) — **v0.33**
- **Skyscrapers** / **Tall** / **Medium** sliders: percentages, scaled-down proportionally when their sum would exceed 100 (defaults 5% / 17% / 50%, leaving 28% small) — **v0.32**
- **Small** slider: disabled, auto-updates to `100 − skyscrapers − tall − medium`
- Expanded panel `max-height` is 1500px and has 10px `padding-bottom` so the last slider's thumb isn't clipped by the `overflow: hidden` used for the collapse animation — **v0.23**
- Scene only regenerates when Generate is pressed; sliders just update labels

### Camera Controls

Two parallel input paths feeding the same camera math (`orbit`, `zoom`, `pan`, `elevate`):

**On-screen pad** (bottom-center, glassy backdrop-blur UI, collapsible via a chevron toggle and starts collapsed — **v0.24/v0.26**):

- Move pad (forward/back/left/right) — v0.1
- Rotate pad (yaw + pitch) — v0.1
- Elevate pad (up/down) — **v0.4**
- Zoom pad (+/−) — v0.1
- Held buttons keep applying via an `activeActions` set in the render loop

**Touch / pointer on canvas:**

- 1-finger drag = orbit
- 2-finger pinch = zoom
- 2-finger drag = pan — **v0.3**
- Wheel = zoom

Camera is clamped: distance 2–200, polar angle 0.05 → ~π/2, elevation 1–200.

### UI Chrome

- Top-left info panel with version label and live `cam x, y, z` debug readout — **v0.5**
- Top-right "Generate" button — **v0.6**
- JetBrains Mono font, lime accent color (`#d4ff5f`), safe-area insets for iPad notch/home-bar
- Mobile breakpoint shrinks pad to 36px buttons

### Not Yet Implemented

Compared to the feasibility notes above, still missing: sky/sun shader, shadows, instancing, grass with wind, facade textures.
