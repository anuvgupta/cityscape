# Director notes (read every round)

From the director's review of the v0.39 integrated aerial (integrated-v2.png):
- The purple river reads as a flat glowing band floating through the city, not water at street level. It needs banks/embankments, dark reflective water with neon reflections, and mist hugging it — not a uniform emissive strip.
- The god rays drop straight down from the top of the frame like stage spotlights. Either tie them to real sources (moon, searchlights, rooftop beams) with soft falloff, or remove them.
- Low and mid buildings are identical dark boxes with the same window grid. They need facade variety: ledges, AC units, signs, setbacks, lit storefront bands at street level, and varied window patterns and colors.
- The mist is a uniform flat haze. It needs layered depth: denser low in the streets, luminous where neon light hits it, thinning with height.
- No visible moon in the default view, and no bloom: emissives don't glow into the air. Bloom is probably the single biggest win.
- The user wants specific scenes to EXIST: a rooftop overlook over the skyline, a narrow canyon looking up at a colossal tower, and a rainy elevated walkway with railings and an overhead train. Build the geometry needed for those spots, not just aerial dressing.
- Performance budget is an iPad: instancing and shader detail over unique meshes.

## Original-brief items that were missing from v0.39 (being added in the Gaps phase — reviewers must verify each exists and looks good)
- Steampunk is half the brief ("misty steampunk city"), not an afterthought: brass/copper, steam pipes, gears, clock tower, airships with searchlights, wrought-iron bridges.
- Raised ground tiers/plazas that connect to the MIDDLE floors of buildings (not just thin bridges).
- Robots, pedestrian crowds, black-market dealers.
- BOTH an ice lake AND a purple/neon-blue river.
- Sunset preset in addition to night.
- Video-production tooling: cinema mode (hide UI), smooth damped camera, scripted camera paths, freeze toggle, weather sliders, seed, Shots presets with saved camera coordinates.
- "Smooth" and "lively": things move — traffic, people, robots, airships, flickering signs, steam — and the frame rate holds up.

## Director check-in 23:50 UTC (after steampunk/platforms v0.41) — reviewers: verify these, fixers: fix them
Big content step up (tiers, clock tower, train viaduct, monolith, airships). Remaining fakery, in priority order:
1. WINDOWS: every building is a black box with identical big orange square windows → reads as voxel/Minecraft. Windows are far too large for the scale of the people. Need smaller, denser windows, varied per building (blue-white office strips, warm apartments, dark floors, lit horizontal bands, curtain-wall glass), with facade materials that aren't pure black (roughness/metal variation, subtle rim from neon, vertical mullions).
2. RIVER: still a flat lavender plane with cyan edge lines, and a stray plank floats across it (gap-steampunk-platforms-v7-tiers.png). It needs dark water, reflections of the city lights (stretched vertical streaks), embankment walls, and to be at a lower level than the street.
3. NO BLOOM still: neon and windows don't glow into the air. Add UnrealBloomPass (half-res, threshold tuned so only emissives bloom).
4. AIRSHIP: low-poly, with a faceted cone nose, a black-disc propeller and a hard-edged opaque searchlight cone. Use a smooth lathe hull, fins, brass ribs, a gondola with railings and glowing portholes, a propeller blur disc, and a soft additive searchlight with a fresnel/falloff shader plus a light pool on the ground.
5. GEARS are flat decals. Give them thickness (extruded), brass PBR, slow rotation.
6. PLAZAS read as empty grids; they need people, stalls, lamps casting light pools, planters and puddle reflections. Rails and stairs are good.
7. Clouds are flat smeared quads and the haze is a flat fill. Both need depth layering and luminous scattering near the city.

## User direction 00:00 UTC
- Textures and meshes need a lot of work to go from cartoony to realistic while keeping the cyberpunk theme. Example: the blimp currently looks like a blob. A dedicated Opus realism artist now runs every round; everyone else should flag cartoony assets for it.
- Add a level-of-detail system based on distance, so the added detail doesn't overwhelm viewers' GPUs. Everything new must register with window.__cityLOD; the perf/LOD engineer builds it before reviews and audits at the end.

## Director check-in 00:15 UTC (life/districts builder, street-level shots gap-life-districts-v5-*.png)
Good: wet road reflections, crosswalks and lane lines, overhead cables, vertical Japanese neon signs, a quadruped mech in the distance. Street level finally reads as a street.
Bad (programmer art at close range — top priority for the realism artist):
- People are box mannequins (box torso, box limbs, octagon head, a flat top hat). At close range they need real silhouettes: tapered torso, coat/trench coat flaring at the hem, shoulders, hands, bent knees, hat brims. At distance they should be dark silhouettes with rim light from neon. Use a small set of lathe/skinned-feel instanced meshes, not boxes.
- The biped robot is stacked boxes. It needs chamfered armour plates, joints (cylinders/spheres), visible pistons, panel lines, worn paint and an emissive visor with detail.
- Windows from the street are enormous orange rectangles, roughly door-sized, on pure-black walls. This is the single most fake thing at street level. Use real window scale (~1.2m), lit interiors with variation (curtains, blinds, colour temperature), storefronts at ground level with glass and signage, and facade materials that aren't black.
- Building walls are flat black planes with no detail at street level: no doors, shutters, pipes, AC units, grime or wall-mounted signs.

## User direction 00:20 UTC — WINDOWS
The user finds the windows strange: some are very large and flush with the top of the building, and some sit in completely random places. A dedicated Facade & Windows artist runs after the Gaps builders to rebuild the window system per building, aligned to each facade. Reviewers: treat any window touching a roof edge or corner, windows on roof caps/spires/add-ons, misaligned floors, or oversized windows as a hard fail.

## User direction 04:55 UTC — TERRAIN
The user wants terrain around the city: cliffs and light hills, waterfalls, and dramatic views of the city from above. A Terrain builder runs after the LOD setup. Reviewers of slum-river also cover terrain; the cinematographer must include cliff-top overlooks and a waterfall shot.

## Director check-in 10:45 UTC
- v0.47 (an extra steampunk realism pass: rebuilt airships, lathe people, riveted pipes, planters, deck girders) is on main. Build on it.
- An earlier sky-weather reviewer scored 4/10, mainly because there is NO BLOOM AT ALL (window.__cityBloom is undefined and there's no EffectComposer): neon reads as flat coloured tape. Also a clear starry nebula sky shows while it is raining. Fixer A must add bloom (importmap + UnrealBloomPass at half-res, tuned so only emissives bloom, wired to the __cityLOD quality tiers) and make the sky overcast/hazy when rain > 0 in round 1.

## 11:20 UTC — terrain v2 critique (director)
- terrainAerial: GOOD direction. Waterfalls + cliff + city reads. But cliff faces are flat purple slabs with no strata/rock detail; waterfall white is too uniform/opaque (needs streaks, translucency, mist at base). Hills read as smooth grey blobs — add rock outcrops, scrub, path lights, normal variation.
- heroTop: BROKEN — camera is buried in/at the terrain surface; 70% of frame is black ground. Every named overlook camera must sit >= 3m above terrain height at its XZ and look at the skyline. Re-shoot.
- Terrain surface texture shows moiré/stair-step aliasing at distance (top-left of heroTop). Use mip-friendly noise/fade detail with distance.

## 11:48 UTC — round 1 (director)
- Reviewers scored 3.5–4. I agree. Bloom + no stars when raining are the top two; fixers must land both this round.
- Slum market (r1-slum-river-10): composition is great (overpass + spire + clock tower framing). Barrels are low-poly octagon cans with flat lids; crates are plain boxes. Give barrels 16+ segments, rims/ribs, dents, rust/grime; crates need plank seams. Awnings need cloth sag + wet sheen. Rain puddle reflections are good, keep them.
- Terrain (v0.48) is the largest tri cost (777k near tris): LOD the heightfield (distance-based chunk resolution) before adding more.

## 12:20 UTC — round 1 fixes in progress (director)
- fix-A W10 aerial: big improvement. Haze, sunset rim, soft light halos, river glow. Keep it. Downsides: the ground plane edge is a hard rectangle cut off mid-fog (lower-left), so fade the city border into terrain/fog. Laser fan from the spire is too many uniform lines; use 3–5 sweeping beams.
- fix-B sr3 alley: the brick building is the best facade so far. Steam pipes are cartoon: saturated orange, oversized, plastic-smooth. Desaturate to oxidised copper/iron (dark, rough 0.8), thinner diameters, flange bolts, drips/stains. The foreground pipe clamp is a flat orange slab. The right building's glass shows a grey "landscape" reflection, which looks fake; use a dark env reflection with lights.

## 12:50 UTC — v0.49 merged (director), realism:r1 running
- S1 aerial: good. Bloom is subtle and correct. Still: the city sits on a visible flat rectangular slab with a hard edge (lower-left); fade it into terrain/fog. Laser fan still too many lines. The rooftop neon budget helped.
- B st1 street: strong composition (clock tower, black tower, brick warehouse, wet street, umbrella pedestrians). But: (a) stars + nebula while raining — verify that after the merge, rain overcast hides the stars on THIS camera too; (b) the black tower's single drainpipe is a 1km straight orange pole, which is absurd; (c) the pedestrians are grey-green flat cylinders with no lighting response; (d) the crystals at right edge are flat-shaded cyan prisms that look like plastic, so give them refraction/fresnel, internal glow and clustering with smaller shards.
- Realism artist: prioritise robots, pedestrians, crystals, pipes and barrels (the props in hero shots).

## 13:21 UTC — realism:r1 in progress (director)
- realism market-after2 (bio tanks): the mood is excellent. Overcast + moon through cloud + toxic green fog = finally no stars in rain. BUT the specimens inside the tanks are flat 2D stick-figure/jellyfish silhouettes, which looks childish. Replace them with 3D forms (lathe/tube bodies, translucent, subsurface-ish rim, slow bob animation, bubbles rising). Tank glass needs a rim/fresnel highlight + metal caps with bolts/hoses. The ground under the tanks is a flat untextured lilac plane; add wet concrete, grime, cable runs and drain grates.

## 13:53 UTC — round 2 (director). Scores still ~4 after v0.50.
- ALL screenshots/clips: HIDE THE UI (title card, CINEMA/FREEZE panel, GENERATE). Reviewers in r2 shot with the UI visible. Video capture MUST be UI-free.
- r2-slum-river-5 (waterfall base): the cliff rock texture/strata is now good, and the waterfall + mist is decent. BUGS: ~60 small white rectangles float in mid-air left of the falls (windows of a building whose walls are missing? or detached facade quads), which is a bad artifact; find and fix. The 6 white vertical bars at the base (fence?) are flat unlit white, so they need material/lighting. Foreground is a featureless dark plane: add a plunge pool (water surface w/ ripples + foam ring), wet boulders, reeds/scrub.
- r2-skyline-1: same as last time; the city slab edge (lower-left) is still a hard rectangle. Fixer A: blend the city base into terrain/fog THIS round. Laser fan: still ~20 lines, so reduce.

## 14:23 UTC — fix r2 in progress (director)
- fix-r2-B sr2 slum overview: genuinely moody now (elevated train on trestle, toxic glow pools, sodium lamps). Remaining: the huts are all identical axis-aligned cubes on a grid. Vary the footprints, rotate a few degrees, stack 2–3 levels with ladders/catwalks between them, add sloped corrugated roofs, tarps and satellite dishes. Hazard drums are too many and too evenly spaced (polka-dot look), so cut them by ~60% and cluster them.

## 14:54 UTC — fix r2 (director)
- A a2-w6 aerial: the laser fan is now 3–4 beams, good. The holographic figures on rooftops are nice. City-base edge: STILL a hard rectangle at bottom-left and bottom-right (flat lilac fog plane). It must go: extend terrain/ground texture under the fog and darken the plane at the edge.
- B st8 night market: crowd density + string lights + 闇市 gate is great for video. People are pale unlit mannequins (white-grey, arms hanging, identical capsules). Darken the clothing palette (charcoal/navy/olive coats, a few reflective raincoats); add neon rim light from the stalls; vary heights and add walk-cycle arm swing. The crate on the right with giant "ЧИ" is a flat orange slab with a too-large font, so make it a weathered shipping container with ribs.

## 15:57 UTC — v0.52, review loop closed (time guard). Now perf-audit → shots → video.
- perf-audit t1-1 aerial: the city now sprawls to the horizon. The slab edge is GONE, and this finally reads like ref-1. Keep it.
- Shots/video agents: ALWAYS enter cinema mode (H) / hide all UI panels before capture. The perf shot still shows the PATH/SHOT panels.
- Video priority: (1) slow push-in over this sprawl at dusk with beams, (2) night market crowd dolly, (3) waterfall/cliff overlook, (4) street canyon looking up at the monolith in rain, (5) slum flyover with the elevated train.

## 16:28 UTC — v0.53 (perf). Shots agent exploring (director)
- ex2-08 (mid-height skyline over the dome): best frame of the project. Use it as a hero still and as the start/end frame of a drone clip.
- ex2-04 (skyway deck, ref-3 attempt): good bones (glass railings + cyan LEDs, vertical kanji neon, umbrella, robot). It needs rain streaks + wet deck reflections in this view, and the sky above the deck is a flat grey card.
- Ad screens: one billboard shows a Pepsi-like red/white/blue circle logo. Replace it with an invented brand (no real-world logos in video).
- VIDEO TIMEBOX: all 10 clips must be encoded by 20:30 UTC. Prefer 8–12 s clips at 1920x1080/30fps; if render throughput is too slow, drop to 6–8 s rather than skipping clips.

## 17:00 UTC — shots done (best-01..10 in repo shots/), v0.55 capture API. video:plan running.
- best-01 (rooftop tanks foreground, ref-1 match) and best-02 (high skyline over the dome) are strong, film-poster quality. Base clips on these camera positions.
- Video: keep camera motion SLOW (drone ≤ 6 m/s at mid-height, gentle easing), no snapping; motion blur off is OK, but avoid >2px/frame jitter on window grids (aliasing shimmer). Render at deviceScaleFactor 1, 1920x1080.

## 17:31 UTC — video capture underway (3/10 clips in ~15 min, on pace)
- c02 rooftop (ref-1): excellent. c06 zeppelin escort: the airship reads well (ribs, gondola lights, scrolling sign); the waterfall + cliff in the background are a nice touch. The airship's flat grey-brown envelope lacks a specular sheen; fine for now, don't re-render for it.
- Editor: rate honestly; re-render only clips < 7 and only if time allows before 20:30 UTC.

## 18:02 UTC — 8/10 clips encoded (c05 canal + c10 escarpment remain)
- c01 dusk sprawl: lovely sunset rim; the slight haze is good. c04 skyway: wet reflections good; the cyan floor lines crossing the deck look like a hologram grid, fine. c08 slum flyover: dark/muddy, with the green pools the only accents. Editor: consider re-rendering it at a lower altitude, with a bit more exposure and the elevated train in frame moving. c09 ice lake: great composition (moon, monolith, crystals).

## 18:33 UTC — all 10 clips encoded; video:edit running
- c05 neon canal: the reflections are strong, but the canal is very narrow and the camera sits high. Acceptable. c10 escarpment dive: excellent sunset pink, the best wide shot. c03 canyon: good mood but the ground/foreground is empty; fine as a VFX plate. c07 clock tower: hero-grade.

## 2026-12-13 — owner inspiration (not yet acted on)
- Instagram reel: https://www.instagram.com/reel/Dgc-bDGNRfy/?avpt=MWc4dWprbzYyZGRycw== (login-walled; ask the owner what to take from it).

# ===== SEASON 2 (started 2026-12-18 07:40 UTC; hard deadline 20:58 UTC = 12:58pm PT) =====
Owner brought the team back. Starting point: v0.57 on main. Same quality bar (film-trailer, nothing fake). Rounds continue as r3, r4, ...; then perf audit, new stills (shots/best-NN.png) and 10 NEW clips in /home/user/cityscape/clips/s2 (session-1 clips stay in clips/; watch them first and beat them).
Known weak spots from season 1 (prioritise):
- Pedestrians read as pale unlit mannequins. Darken clothing, add rim light from neon, vary silhouettes, add walk cycles with arm swing.
- Slum shacks are identical axis-aligned cubes on a grid: vary footprints, rotation, stacking, sloped corrugated roofs, ladders/catwalks, tarps. Hazard drums too evenly spaced.
- Bio tanks: specimens are flat 2D silhouettes; make them 3D translucent forms with bubbles.
- Airship envelopes: flat grey/brown, no specular. Add a fabric/doped-canvas sheen, panel seams.
- Slum flyover clip (6.5/10) was dim and muddy; locked-off clips feel like stills (add wind, steam, sign flicker, traffic, rain that reads).
- A billboard showed a Pepsi-like red/white/blue circle logo: CHECK it is gone; no real-world brands anywhere.
- Ground at street level is often a flat untextured plane; foregrounds are empty.
OWNER INSPIRATION: Instagram reel https://www.instagram.com/reel/Dgc-bDGNRfy/?avpt=MWc4dWprbzYyZGRycw== (login-walled, can't be fetched; the owner hasn't described it yet; if they do, the director will add notes here).
ALWAYS hide all UI (cinema mode) in screenshots and clips.

## 08:01 UTC — season 2, round 3 reviews done (scores: skyline 4.5, sky 5, street 4.5, skyway 5, slum-river 4.5). Fixers A+B running.
- Director agrees with the r3 critiques. Top priorities this round: (1) outer-ring filler blocks need setbacks/rooftop clutter/crowns, not tiled boxes; (2) mannequin people (still the #1 street-level fake); (3) dithered "TV static" unlit windows on slum/market towers; (4) mountain ring needs aerial perspective + base mist, not a cardboard sawtooth; (5) floating orb lamps need fixtures/poles.
- Reviewers: discard camera positions where a pole or wall fills >40% of frame (r3-slum-river-16 is wasted: a black pole + a blurred wall). Back the camera off or move it.

## 08:05 UTC — OWNER STYLE REFERENCE (overrides earlier palette notes): restyle the city toward this video
The owner uploaded the reference reel: /tmp/claude-0/s/136523097188/scratchpad/refs/reel/reel.mp4 (720x1280, 15.5 s, 24 fps). READ the contact sheet /tmp/claude-0/s/136523097188/scratchpad/refs/reel/sheet.jpg and 2-3 full frames /tmp/claude-0/s/136523097188/scratchpad/refs/reel/full-01..12.png before you change anything. Owner: "you can modify the styling of the city to be closer to this. blue and purple mist are ok".
What the reference looks like (director's read):
- LOW-KEY and DARK. Most of every frame is near-black blue (#02060c–#0a1a2a). Light is scarce and precious; it doesn't flood. Our current frames are far too bright, too magenta/pink and too evenly lit.
- PALETTE: dominant deep blue / cyan / teal (#0a3a5a, #1e90ff, #00c8ff), with SMALL crimson-red accents (#ff1e3c signs, red aircraft beacons), a few warm sodium/yellow pinpoints at street level and in a warm-lit market stall. Purple only as a mist tint. Cut the rainbow of neon colours; cut magenta/pink to rare accents.
- ATMOSPHERE: thick cyan-blue volumetric mist/haze between towers; distant towers dissolve into blue fog; lights bloom softly into the haze. Rain everywhere, including RAIN ON GLASS (droplets/streaks on a window in the foreground).
- ARCHITECTURE: massive, dark, tall towers (some cylindrical with a thin blue ring light at the top), sparse tiny window lights (not dense yellow grids), thin blue vertical LED strips on edges, red beacon lights on tops, skybridges crossing between towers, deep canyon views LOOKING DOWN from great height to a lit street far below.
- SIGNAGE: Japanese katakana neon (アーケード "arcade", ラーメン), a few big screens with anime/face imagery (invented content only, no real brands: the reel shows a Panasonic sign, do NOT copy it), a huge blue JELLYFISH HOLOGRAM floating between buildings (add one or two: translucent bell + trailing tentacles, slow pulse).
- FOREGROUNDS / FRAMING: the camera is often INSIDE looking out: dark window frames, rounded train/airship windows with rain on the glass, a dashboard/boombox silhouette; or on a high balcony with railings. A rooftop terrace market with warm-lit stalls, plastic chairs, silhouetted people walking, palm trees.
- CAMERA (for shots/clips): slow drifting moves, looking down into canyons, sideways pans past windows, shallow depth of field (foreground soft), subtle handheld float. Very cinematic, moody, quiet.
- Keep the steampunk touches (clock tower, airships, gears) but darken them; they should be silhouettes picked out by blue rim light, not bright brass.
TEAM DIRECTION: fixer A (skyline + sky/weather) owns the global grade: darker exposure/tone mapping, blue/cyan fog colour and density, the neon palette shift (fewer colours, blue-dominant, red accents), sparser window lighting, red beacons, the jellyfish hologram. Fixer B owns the street/skyway/slum regions in the new palette, a rooftop terrace market with warm stalls, and an interior-window foreground option (rain-on-glass overlay usable by shots/clips). Reviewers from r4 on: score against BOTH the original refs AND this reel; the reel wins where they conflict.
VIDEO: make 3 of the 10 new clips as vertical 9:16 (1080x1920) reels in the style of the reference (looking down a canyon from a window with rain on the glass, a drifting jellyfish hologram, a rooftop market at night); the other 7 at 1920x1080.

## TASK ID NOTE (director): the live season-2 workflow task is now w2rvqu1oa (run wf_ae9142df-bfb). Earlier ids w3l1e3csr / wtswohb18 are dead.

## 08:33 UTC — r3 (reel-based) scores: skyline 4, sky 3.5, street 3.5, skyway 3.5, slum-river 3.5. Fixers A+B running.
- Director agrees: cmp-slumriver-1 shows the gap clearly. Ours: grey-lilac, evenly lit, box towers with dense peach window grids, lime-green toxic blobs everywhere. Reel: near-black blue, towers 3-5x taller and slimmer, light only in thin blue edges, red pinpoints, a glowing cyan street at the bottom of the canyon, heavy blue fog. Fixer A: the GRADE is the #1 job this round (target mean frame RGB ≈ (8,22,40)); also cut window density ~70% and make them tiny and cool-white/blue, not peach. Fixer B: toxic lime pools down to a few, dimmer; slum becomes dark blue silhouettes with warm pinpoints.

## 09:15 UTC director read (cmp-fixA3-final-1, cmp-B3-st-a)
- GRADE: big win. The wide shot (panel 3) is finally in the reel's near-black blue range, with the jellyfish, rain and ring-lit cylinders reading. Keep it; don't regress.
- Canyon shot (panel 1): the facade neon strips are long, flat, uniformly saturated bars that read as UI/vector graphics, not signs. The reel's neon is small, broken and lettered, with glow falloff. Cut the strip count by ~60%, shorten them, and add bloom falloff. Windows are still flat square sprites; they need varied size, dim interiors and many more of them at a smaller scale on far towers.
- Fog: still a uniform tint. The reel has visible layered fog banks between tower rows and light shafts lit by signs. Add depth-banded fog sheets that drift, plus cone-lit haze around big signs.
- Street (B3): grade is right now, but geometry is low-poly and EMPTY: no cars, no people, no clutter, bare flat facades. The bottom-right "after" frame added STARS and floating blue ORBS in the sky. The reel shows no stars (sky hidden by fog/clouds), so remove them. Orbs read as noise unless they are clearly drones with lights and motion.
- Scale: street-level shots still look like a 6-storey town. Put megatowers in the background of every street view, fading into fog.

## 09:40 UTC director read (v0.58 merged; cmp-B3-r5a)
- v0.58 is on main: the grade, the mist cards and the flying cars landed. Street shots now sit in the reel's value range. Good.
- Still not the reel:
  - The aerial look-down (row 2) is a flat, near-uniform blue mush on the left (a huge untextured facade filling half the frame). Every big surface needs window grids or panel detail; never an empty slab.
  - Streets are still empty and boxy: one or two silhouettes, no cars at street level, no clutter (cables, AC units, signage stacks, vending machines). The reel's density is 10x.
  - The rooftop market (row 4) reads as a dark plaza with a few kiosks. The reel has warm, crowded stalls with awnings, string lights and many silhouettes. Warm stall light is missing entirely, so add sodium/orange pools.
  - The skyline backdrop in row 4 shows LOW boxy towers under a visible cloud sky. Background towers must be colossal and vanish upward into fog.
  - Sky glow is too purple in row 4; keep purple only as mist low down.

## 10:10 UTC director read (v0.59 realism r3; cmp-rz-reel-final)
- The aerial (panel 1) is the closest yet: dark blue, rain streaks, flying car with tail lights, towers fading up. Real progress.
- Gaps vs the reel's window view (panel 2):
  1. The reel has strong cyan-teal LIGHT SOURCES (a big hologram screen, cyan street glow, warm amber traffic streams far below). Our aerial has almost no bright focal point; it is evenly dim. Each frame needs 1-2 hero lights plus a bright street/traffic river far below. Add warm amber traffic streams in the canyons.
  2. Window lights are too uniform and sparse; the reel has dense micro-window fields.
- Low angle (panel 3): towers look like plain dark extrusions with a few windows. The blurry white "orbs" with red tails floating in the sky read as particles/noise, not craft. Either give them recognisable vehicle silhouettes and motion trails, or make them much smaller and rarer. Distant mountains are visible, but the reel has no horizon or terrain: hide it in fog and fill it with more towers.

## 10:41 UTC director read (r4 reviews: 4.5/4.5/4/3.5/4; cmp-skyway-rooftop-r4-3)
- Vertical kanji signs + hologram figure: finally reel-like content. Good.
- The BIG remaining gap is ATMOSPHERE. The reel frame is soaked in luminous blue haze: every light source bleeds into fog (halos, light shafts) and depth layers separate by fog brightness. Ours is crisp, clean and black between towers, like a clear night.
  - Need a fog that is LIT by nearby neon (additive glow sprites or volumetric cards tinted by the sign colour).
  - Stronger bloom radius on signs.
  - Brighter fog in the mid-distance than the foreground (inverse of now).
- Signs are all the same size, font and brightness, packed in rows. Vary scale (one giant hero sign per frame), and have some flicker or be half-broken.
- Reel signs sit on structures with bright glowing screens (anime billboard); ours lack a big video-billboard hero.
- No street depth below: the reel looks down into a glowing hazy canyon full of light. Our canyon bottom is black.

## 11:13 UTC director read (fixer A r4 in progress; cmp-A4-t7)
- Panel 1: a hill silhouette fills 70% of the frame. This is a wasted camera, so remove or move it (terrain must never block a hero view).
- Panel 2 STILL has the long flat horizontal neon bars on the canyon facade. My 09:15 note said cut them; they are still there. Fixer A: remove or shorten them.
- Panel 3 (sunset skyline): best skyline composition yet. But the orange horizon glow and visible mountain range are NOT in the reel. The owner said night-only is fine; use a blue/cyan horizon glow, and replace the mountains with endless towers in fog. The red laser lines between towers look like UI debug lines, so make them rarer and turn them into craft light trails.
- Panel 4: the low city blocks look like a clean flat grid (Sim-city look). The towers are still too thin and sparse versus the reel's packed wall of megastructures. Add mid-height density and fog layers between rows.

## 11:45 UTC director read (fixer A r4 final; cmp-A4-final-reel)
- Panel 3 (tower canyon with jellyfish and craft): strongest match to the reel yet. Scale, palette and craft all read. Make this a hero clip angle.
- Panel 1 (straight-down look): the ground reads as a noisy, uniform blue tile carpet with scattered red debug-looking lines. The reel's look-down has a few bright warm/cyan streets glowing through haze, with everything else lost in darkness and fog. Darken the ground, add 2-3 bright glowing street rivers with amber traffic, and fill the depth with fog.
- Still missing everywhere: the reel's soft glow halo around the bright cyan sources (depth-of-field softness, light bleeding into haze). Ours is razor-sharp. A slight bloom/DOF softening in hero shots would close a lot of the gap.

## 12:17 UTC director read (v0.60 merged; realism r4 running; cmp-realism-billboard-1)
- The realism fix for the mirrored/garbled billboard text is correct: text now reads properly. Good.
- Remaining realism gaps in this frame: the billboard screen is a flat panel with no casing depth, mounting brackets or light spill onto the facade below. The reel's screens throw coloured light onto nearby walls and fog. Facades are still a clean grid of identical lit squares with perfectly straight neon pipes. Add grime, AC units, cable runs and irregular window states.
- SCHEDULE: r5 starts ~12:45 and r6 ~14:45, so both should finish by ~16:45; final shots and video then run to ~20:15. Reviewers and fixers must keep each round under ~2h.

## 12:48 UTC director read (v0.61; r5 reviews so far 4.5/4.5/4; cmp-skyline-r5-2)
- Strong frame: jellyfish in the canyon, vertical kanji, craft and glowing street pools. Scale now reads as megacity.
- vs the reel (left):
  1. The reel's canyon floor is a WARM amber/yellow light river (sodium street with stalls). Our floor pools are icy cyan-white. Add warm amber street/stall light in the deepest canyons; that warm-vs-cool contrast is the reel's signature.
  2. Street-level "lights" are scattered white dots with streaks, like a starfield or particles on the ground. Organise them into traffic lanes (lines of moving head/tail lights) instead of random points.
  3. The red stacked-ring pagoda in the foreground is the brightest object in frame and pulls the eye. Dim it ~50%.
  4. Facades are still clean, flat black slabs. The reel's towers have dense horizontal floor-band texture, balconies and a teal glow wash.

## 13:20 UTC director read (r5 scores 4.5/4.5/4/4/4; fixers r5 running; cmp-skyway-rooftop-r5-1)
- Rooftop/skyway (panel 3) vs the reel's terrace market (panel 4): the reel's market is WARM. Bright fluorescent-lit stall interiors (white/amber), goods visible, people right next to the camera, chairs, rain-wet reflective floor picking up warm light. Ours is a vast empty dark plaza with tiny silhouettes far away. Fixer B:
  - Put 3-4 brightly lit stalls (warm white interiors) close to the camera.
  - Cluster people around them.
  - Shrink the open plaza.
  - Use reflective wet floor highlights in amber.
- Panel 1: the giant steampunk gear silhouette in front of the tower face reads as a clipping artefact (a flat black cut-out). Either light its rim (brass edge highlight) or move it out of hero angles. The tower window grid is still a sparse dot pattern on a flat slab.

## 13:51 UTC director read (fixer A r5 WIP; fix-r5-A-after-s17)
- ATMOSPHERE BREAKTHROUGH: real aerial perspective. Towers fade into blue haze by depth, with massive scale and fog between rows. This is the reel's depth. KEEP IT.
- BUT the pendulum swung too far: the frame is now monotone and dead. Neon signs became dull grey-blue panels (the 'ホ都' sign looks unlit), and there are almost no saturated accents. The reel has punchy saturated cyan screens, hot red katakana and the jellyfish glow cutting THROUGH the fog. Fixer A: keep the fog, but make emissives ignore (or mostly ignore) fog and restore strong bloom on signs. Each frame needs 2-3 saturated hero lights (cyan screen, red sign, warm street) against the haze.

## 14:22 UTC director read (v0.62 merged; realism r5 running; rr5-before-grid)
- Best overall consistency yet. Street with headlights (row 1), jellyfish canyon and the skyway kanji now look like one film.
- Weakest, fix in r6:
  (a) The ice lake (row 2, right) is an empty flat plane with a few crystals. It reads as a void. Either fill it with reflections of the towers, fog and light, or keep it out of the hero set.
  (b) Slum rooftops (row 3, middle) are flat-shaded untextured boxes. One green slab dominates the frame. They need corrugated metal, clutter, lights and steam.
  (c) Row 3 left is an unreadable look-down of black planes. Discard that camera.
  (d) The gear silhouette (row 2, middle) is still a black cut-out (see 13:20 note).
- SCHEDULE: r6 is the LAST round (MAX_ROUNDS reaches r6). Round 6 should finish ~17:00, then perf, stills and 10 clips by ~20:30. Fixers in r6: no risky refactors; polish and hero-angle quality only.

## 14:53 UTC director read (v0.63; r6 reviews running; r6-skyline-18)
- Best frame of the season: the reel-like look-down canyon (dizzying scale, kanji neon, jellyfish glow, craft with tail lights, rain). This is a hero clip angle (vertical 9:16 crop works too).
- Remaining for r6 (last round, polish only):
  1. The canyon floor is still a dark, empty grey plane. Add a warm amber traffic/street river at the bottom (the reel's signature warm-vs-cool contrast). Still missing after three notes.
  2. Foreground rain streaks are long, bright cyan lines and read as scratches. Shorten them, cut their brightness ~40%, and fade them with distance.
  3. Signs are good but sparse at mid-depth. Add 3-5 more small lit signs on mid-distance towers.

## 15:24 UTC director read (r6 scores 5/4.5/4/4.5/3.5; fixers r6 running; cmp-A6-t1-W1)
- Fixer A r6 before/after: the AFTER is flatter and hazier than the BEFORE. The airships disappeared and the window/neon contrast dropped. Don't repeat the 13:51 over-fog mistake. The left (before) has better depth contrast: dark foreground towers crisp, haze only in the distance. Keep the foreground crisp and fog the far layers only, and keep the airships.
- Last round: ship nothing that lowers contrast. Verify each change against BOTH the reel and the before shot.

## 15:56 UTC director read (fixer A r6 WIP; fix-r6-A-after-W18)
- Warm amber streaks now appear in the canyon floor. At last the warm-vs-cool contrast is starting. Good.
- But the amber reads as scattered diagonal motion-blur dashes, not a coherent street. Align them along actual street axes as continuous lines of moving lights, so the street reads as a glowing river.
- The look-down has good depth; the tower tops with signs read well. Keep it.
- TIME: r6 is the final loop round (MAX_ROUNDS hit), so the time guard needs no action. Fixers: wrap up by ~16:30; realism r6 must end by ~17:15 so perf, stills and video can finish by 20:45.

## 16:27 UTC director read (fixer A r6 done, B still running; cmp-final-W12)
- After vs before: richer glow, jellyfish bloom, rain-on-lens bokeh, red craft lights. This is the reel's filmic layer. Good.
- Watch: (1) The red katakana sign renders MIRRORED (camera sees it from behind or underneath). Signs must be single-sided or flip their texture on the back face. Realism r6: check every sign for mirrored glyphs. (2) The after frame got a slight grey-purple lift in the blacks. Keep blacks near (2,6,12).
- TIME GUARD at 16:30: the loop is in its final round (r6), so no action. Fixer B must merge soon; realism r6 then needs to finish by ~17:30.

## 16:58 UTC director read (v0.65 merged; loop finished; perf audit running)
- The loop finished ahead of schedule: v0.64 (r6 fixers) and v0.65 (realism r6) are on main. The final phases (perf, stills, video) have ~4h, so there is room for quality.
- perf-audit-before-2: the reel look is now solid (fogged layers, red vertical katakana, blue haze, rain). For the PERF AUDITOR: do NOT trade away fog, bloom or emissive quality for fps. Only cut invisible cost (offscreen, over-detailed LOD far away).
- For SHOTS/VIDEO agents: the hero angles are the look-down canyon (r6-skyline-18 style), the jellyfish canyon, the misty tower field (this frame) and the street with headlights. Use slow drifting cameras like the reel. 3 of the 10 clips are vertical 9:16 1080x1920. Compare every clip's middle frame with the reel before finalising.

## 18:00 UTC director read (v0.66 perf merged; SHOTS phase running; shot-02)
- shot-02 is a strong still. Glowing blue fog in the lower canyon, red katakana, warm amber street at lower-left, craft and rain: the reel's look.
- Nits for the shots agent: (1) the '場町' sign is a greyish-white panel that looks unlit/paper. Tint it cyan or warm and make it glow. (2) The black foreground ziggurat fills ~35% of the frame with no detail. Reframe slightly right/up, or give it rim light from the street glow.
- VIDEO next (~18:30 start?): ~2h20m left for 10 clips. If capture is slow, prefer 8 clips at full quality over 10 rushed ones, but keep at least 2 vertical.

## 18:31 UTC director read (SHOTS phase still running, 50 candidates; shot-49)
- shot-49 (look-down with red kanji tower and hologram figure) is vivid and graphic: a good still candidate.
- TIME WARNING to the shots agent: pick the best ~10 and FINISH NOW. The video phase must start by ~18:45 to deliver by 20:50. Video agents: budget ~10 min per clip; if behind at 20:15, stop and finalise what exists (at least 2 vertical).

## 18:57 UTC director read (shots finalising: final-01..10 rendered at 4K)
- final-08 (wide megacity, two jellyfish holograms, rain, craft) is the season's poster frame and closest to the reel. Use it as the template for the video's opening wide.
- VIDEO (plan -> 2 capture agents -> edit) must deliver by 20:50. Edit agent: re-render at most 1 clip, not 3, if time is short.

## 19:28 UTC director (v0.67 stills merged; video plan done; 2 capture agents started ~19:19)
- Capture agents: render clips in priority order (hero canyon look-down, jellyfish wide, misty tower field, street headlights first) so the best exist even if time runs out. Hard stop for capture: 20:20. Edit/README must be done by 20:50.

## 19:59 UTC director (3 clips done: c01 12s, c02 10s, c08 8s, all 1920x1080)
- c01 mid-frame: excellent. The reel look with the jellyfish, ring-lit towers and fog.
- PACE: ~13 min per clip per agent. At this rate only ~6-7 clips will exist by the 20:20 capture stop. That is fine; prioritise getting at least 2 VERTICAL clips done next (none yet!). Edit agent: no re-renders; just verify, write README and commit by 20:50.

## 20:26 UTC director: DEADLINE MOVED to 21:30 UTC (1:30pm PT) by the owner
- 7 clips done (c01 c02 c03 c04 c06 c08 c09), ALL landscape. The vertical clips (likely c05/c07/c10) are still missing.
- Capture agents: do the vertical 9:16 clips NOW. Capture may continue until 21:05 UTC. Edit agent: README and commit by 21:25.
- Extra Fable agents (worktrees) may take a few small screenshots after 20:25. Keep them ≤960px so capture isn't starved.

# SEASON 3 (Dec 25, deadline 21:00 UTC = 1pm PT)
## 07:55 UTC director: season 3 starts from v0.68
- Owner's orders: Fable agents for designing, reviewing, fixing, detailing, shots and clips. EVERY agent puts its screenshots side by side with the reel frames after each change and keeps fixing differences until they match. Reel 1 (refs/reel) = main look. Reel 2 (refs/reel2) = the magenta pocket scene only.
- Work is gap-driven from docs/handoff/season3-plan.md. Gap 1 (amber traffic river) and the clock tower already landed in v0.68; the market branch was rejected for mannequin people and blank boards.
- A separate MODEL DETAILER loop refines every model group in turn and merges to main between rounds. Fixers: fetch main and read git log before you start; don't undo the detailer's work.
- Standing: never trade contrast for fog; blacks near (2,6,12); no magenta in the main city; check final-08.png as the poster frame for regressions.

## 12:45 UTC director (v0.76; usage limit 11:00-12:20 stopped all agents, now resumed)
- Main is at v0.76: rounds 1-3 merged (signs, screens, jellyfish, street, market rebuild, infill towers, skybridges, single-stage grade, light-atlas fog, DOF, rain on glass, camera kits). Detail passes merged: facades, people/robots, magenta figure, vehicles, airships/train.
- Scores so far: wide 4.5 -> 4.6 -> 5.5; close 3.5 -> 4.3 -> 4.6. Close-range work (people, market, signs, window shots) lags. Round 4 is split wide/close to target the reviewers' biggest remaining differences.
- Owner asked for extra time on the JELLYFISH and FLYING CARS: a dedicated Fable detailer is on it until 14:40. Round 4 fixer A: do not touch jellyfish/VEHICLE-KIT code unless a fix needs it; coordinate via git log.
- Round 3 changed the grade and fog globally. Reviewers in review 3: check hard for over-fogging and lifted blacks against final-08 and the reel (blacks near 2,6,12).
- Schedule: round 4 fixes until 15:10, merge 15:40; detailer until 16:50; perf until 17:00; stills until 17:50; clip plan until 18:20; capture until 20:20; edit until 20:50. Deadline 21:00.

# SEASON 4 (Fri Jan 1, hard stop 20:50 UTC = 12:50pm PT)
## 09:20 UTC director: season 4 starts from v0.90
- Same orders: Fable for design/review/fixing/detail/shots/clips; every change compared side by side with the reel frames until it matches. Reel 1 = main look; reel 2 = magenta pocket only.
- Season 3 ended at wide 5 / close 5. The editor's common complaint: our frames are BRIGHTER and more evenly blue than the reel, which is mostly near-black with light concentrated in a few spots (turquoise fog pool, blown cyan screens, crimson katakana, warm street). Round 1 attacks that first. Do not over-correct into crushed flat black: keep rim light, fog motion and readable silhouettes.
- Close-range people and market props still read as flat silhouettes and blocky props; round 1 B and the detailer work on them.
- Everyone: work must be committed and pushed by 20:50 UTC. Hard stops in your prompt are absolute.

## 09:24 UTC director check-in
- All three agents are live (baseline reviewers wide/close, detailer street-vehicles) and writing within the last minute. Nothing to judge visually yet; next check at 10:23.

## 09:35 UTC director: Fable->Opus fallback
- Owner: Fable usage is at 80%. Use Fable as long as possible, then switch to Opus. Both season 4 scripts now wrap every Fable agent: if it fails (e.g. out of usage), the same task reruns on Opus (label suffix ':opus'). Restarted: main task wk6bu25yj (run wf_ed1b4efa-a86), detailer wb9iz50xs (run wf_270c2dbf-dcb). Check-ins: look up by run id.

## 10:25 UTC director check-in
- Baseline scores: wide 5, close 4.7. No Opus fallbacks yet (Fable still has usage).
- v0.91 on main: detailer street-vehicles (own van and bus bodies, taxi sign). Detailer now on facade-clutter.
- Fixer B-people r1 finished early (market people lofted with walk cycles, bottle clusters, slatted crates, sagging tarps, round planters). cmp-Bpeople-4: BIG improvement, people now read as people and the yakitori stall is convincing. Remaining vs full-08: (1) every person wears the same grey-blue; the reel has varied dark clothing with a few light tops, hair colours, bags; (2) the crowd moves in one lockstep clump; spread them and vary gait/speed; (3) no upper storey/balcony level with its white sign band and glass rail (full-08's strongest structure); (4) the reel has a white plastic chair foreground and a planter; ours has an empty floor. Round 3 B / detailer market-props: take these.
- Fixer A-dark still running (hard stop 11:40).

## 11:25 UTC director check-in (v0.94)
- Round 1 merged as v0.93 (no reverts). Review 1: wide 5.3 (from 5), close 5 (from 4.7). Still no Opus fallbacks. Detailer market-props merged as v0.94; now on rooftops-skybridges. Round 2 fixers (A-lookdown, B-magenta-window) started early, ~11:10.
- cmp-s4r1-wide-1: the darkness pass WORKS. Near-black city, glowing cyan screens with an eye image, crimson accents, fog between towers: much closer to full-02. Critique: (1) slightly overshot: the mid-ground is flat black where the reel has soft blue haze pockets lifting tower edges; lift the fog glow around the screens and street pools, not the ambient. (2) The jellyfish here is small and faint, bleached into haze; in the reel it is a bright, close column. (3) The reel's frame is layered in depth (foreground slab, glowing mid, hazy far); ours reads as one plane of towers. (4) Five near-identical screens: vary size, content and brightness.
- Reviewer close 1 found MIRRORED glyphs again on the market's red hanging sign and the blue vertical sign. Round 2/3 B: fix with the gl_FrontFacing UV flip (as in the v0.68 billboard fix) for every sign material.

## 12:30 UTC director check-in (v0.96)
- Round 2 merged as v0.96 (megatower look-down set: slabs, ring drums, LED spine, skybridges, star flares, craft lanes; magenta + window kits). Review 2: wide 5.6, close 5.2. Detailer rooftops-skybridges merged; now steampunk-slum. Still no Opus fallbacks.
- The loop is running ~2.5 h ahead of plan. Added ROUND 4 and moved perf/stills/clips later so the time goes to quality: R3 fixes until 13:50 (restarted on the new script at 12:30), review 3, R4 fixes until 16:10, merge 16:35, perf until 17:15, stills 17:55, clip plan 18:20, capture 20:20, edit 20:50. Fixers in R3/R4 are told to use their full time.
- Main task id now w9a93gxyn (same run wf_ed1b4efa-a86).

## 13:25 UTC director: Fable usage exhausted (resets 21:00 UTC)
- The Fable->Opus fallback fired as designed: detail:holograms-terrain and both R3 fixers reran on Opus (':opus' labels). From now on every agent effectively runs on Opus.
- Detailer 1 finished all 6 groups (v0.91-v0.98). Started detailer 2 on Opus (task wxngb01fl, run wf_3afcaa12-40c, script season4-detail2.js, args {start:'13:25'}): people-crowds (clothing variety, spread crowds), signs-screens (mirrored glyph audit, screen variety), water-wet, air-traffic, until 16:40.

## 14:25 UTC director
- Both loops died on the account's 5-hour limit (~13:45) after R3 merged (v0.99) and detailer2 people-crowds merged (v1.00). Limit reset 14:10; resumed: main wiupdikve (run wf_ed1b4efa-a86), detailer2 wbzrdznwa (run wf_3afcaa12-40c, args {start:'13:25',floorFrom:1,floorAt:'14:25'}). Remaining: review 3, R4 (until 16:10), perf, stills, clips; detailer signs-screens, water-wet, air-traffic.

## 15:25 UTC director check-in (v1.01)
- Review 3 (Opus reviewers): wide 5.6, close 5.3 (from 5.6 / 5.2). R4: B-close2 done, A-wides2 running until 16:10. Detailer2 signs-screens merged as v1.01 (hero screens in LED cabinets, six programmes); water-wet running, then air-traffic.
- cmp-s4r3-wide-7 (look-down) is now genuinely close to reel full-03/04: ring-lit cylinder, near-black towers with window bands, cyan katakana panels, red star flares on beacons, turquoise glow columns in the canyon. Remaining: (1) a huge featureless black dome/roof occupies the bottom-centre ~30% of this camera: either a foreground prop too close or an unlit roof: give it rim light and detail or move the camera; (2) the reel's canyon floor has a concentrated cyan fog POOL with light rising; ours has vertical glow shafts mid-canyon; (3) the reel has a tall blue LED-edged spire far back; we lack one bright vertical accent in the distance.
- Stills/clips agents: avoid cameras with that black dome in frame.

## 16:12 UTC director
- Detailer2 finished all four groups (v1.02-v1.04: water-wet, air-traffic depth layer). R4 merged; perf audit running until 17:15, then stills/clips.
- Started a targeted Opus look-down fix (task wa1jdgmyn, run wf_750cf66c-31e): the black dome, canyon-floor turquoise fog pools, one distant blue LED spire. Fix by 16:55, merge by 17:12, so the stills see it. Perf engineer and this fixer both touch main: merge agent must fetch first.

## 16:50 UTC director
- Look-down fix merged as v1.07 (cmp-ldm-w7, before left / after right): the black dome is now a lit drum roof with a cyan LED hoop, a second hooped drum, 4 low street fog pools, and the blue LED spire (in the default wide, shots 01 and 04). Clear improvement. Remaining: a hard-edged cyan facade rectangle mid-canyon right; the spire is a bit bright and ladder-like from the street.
- Stills/clips: the drum roof is now presentable, but prefer cameras where it isn't a third of the frame.

## 18:25 UTC director
- Stills done (v1.08). Clip plan done; two capture operators (Opus) rendering since ~17:40; 4 clips done by 18:23 (s4c01, s4v01-03), all 10 s. s4c01 middle frame: strong; jellyfish between ring-lit cylinders, clock tower, blue spire, red beacons, near-black towers. Closest clip to the reel so far. Capture hard stop 20:20.

## 19:25 UTC director
- All 10 season 4 clips exist (6 landscape, 4 vertical). Capture operator 2 finished at 18:39; operator 1 is still doing retakes (s4c06 re-rendered 19:23), hard stop 20:20. Then the editor rates them and commits by 20:50.

## 19:30 UTC director
- Main season 4 workflow finished: v1.09 (clips reviewed, ratings 5.5-8.5; best s4v01 8.5 look-down, s4v02 cabin 8, s4c06 sign canyon 8, s4c05 round window + train 8). Perf audit: aerial Medium 280 calls / 1.11M tris (on budget); street 459 / 2.62M and market 346 / 2.36M still over the triangle target (market -17%).
- Re-shooting the two weakest clips on Opus (task wp2zpchzv): s4c04 (5.5) and s4c02 (6), hard stop 20:35; the 20:50 wrap-up commits.
