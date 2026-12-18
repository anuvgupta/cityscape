# Season 3 improvement plan — closing the gap to the owner's reel

Written 2026-12-18 ~20:25 UTC from a read-only review. **Nothing here was rendered or run.** The
comparisons come from reading the ten 4K stills (`final-01..10.png`), the reel frames
(`refs/reel/full-01..12.png`, `sheet.jpg`), the second reference (`refs/reel2/sheet.jpg`),
`director-notes.md` (season 2, from "OWNER STYLE REFERENCE" on) and `index.html` at v0.67
(19,777 lines, commit 0392a52). Line numbers are approximate and were read at that version; other
agents are editing the file now, so search by the quoted names. Every proposed change is a
hypothesis until it is checked in a render.

Reel 1 frames referred to below (sheet order, left to right, top to bottom):
- full-01/02: foggy wide through a window, red katakana, jellyfish, cyan screens blown into haze.
- full-03/04: look-down past ring-lit cylinder towers into a canyon with a turquoise glow pool.
- full-05: jellyfish hologram seen from a cabin, boombox/dashboard foreground.
- full-06/07: window view, anime screen on a tower, **warm yellow lit avenue** deep below.
- full-08/09: **warm rooftop terrace market**, backlit sign boxes, people close to camera.
- full-10/11/12: rounded vehicle window, rain running down the glass, defocused city lights.

Contents: 1 still-by-still comparison, 2 ranked gaps (25), 3 recurring unfixed notes,
4 second reference video, 5 proposed round structure.

## 1. Still-by-still comparison (harsh)

| Still | Closest reel | What is wrong |
|---|---|---|
| final-01 street, jellyfish | full-08/09, full-05 | Road is light grey, not black-wet, and shows horizontal banding/tiling stripes across the whole lower third. The near headlight is a formless white blob, the largest and brightest thing in frame. Mid buildings carry tidy rows of big rectangular windows: a 10-storey town, not a megacity. Pedestrians are identical, evenly spaced, standing. No shopfront warmth; the only warm light is two lamp heads. Jellyfish bell reads as a striped dome with a second dome inside. Craft are glowing orbs with red tails. Overall value is mid cobalt blue; the reel is near-black with teal pockets. |
| final-02 look-down | full-03/04 | Right half is a carpet of small identical dark blocks: rubble or a tile map, not a city. Streets are thick, uniform, flat cyan bars; the "amber river" is two short orange rectangles. Reel has one turquoise fog pool with volume, bridges with pinpoint lights, and darkness everywhere else. Tower sides are smooth slabs with one-pixel speckle; pink dashed strips read as UI. |
| final-03 neon canyon | full-01/02 (signs) | Sign overload: about 15 vertical signs, same dot-matrix face, same brightness, hung like banners. Colour is salmon/pink, not crimson. Left third is a featureless black building. Air is crisp and clear; reel signs are few and sit in thick haze. The hologram figure is not in the reel and looks like a wireframe toy. |
| final-04 wide, clock tower | full-02/03 | Even blue wash: no true blacks, no hot sources. Low-rise area is flat toy blocks with a diagonal viaduct. Jellyfish is large but flat with scan bands; it does not light the fog or the facades beside it. Paper-looking sign panels float on towers. |
| final-05 tower field | full-03/04 | Good scale. But the "場町" sign is an unlit grey panel, the black ziggurat fills a quarter of the frame with zero detail, and the cyan canyon glow is a shapeless blob. Windows on the right tower are big chunky panes at a different scale from the speckle elsewhere. |
| final-06 plaza "market" | full-08/09 | The biggest miss. Half the frame is empty dark floor with caustic-like ripple patches (reads as a lake, not wet concrete). Stalls are tiny and far away. People are evenly sprinkled single figures. Entirely blue: no warm fluorescent stall interiors, no backlit sign boxes, no chairs, no canopy overhead, nobody near the camera. |
| final-07 aerial | full-01/03 | Best composition, but the right third is an empty foggy plain (the ice lake / edge void). Windows are either single-pixel dots or large blocks, nothing in between. No large screen with imagery; red accents are tiny. |
| final-08 poster frame | full-02/03 | Closest overall. Remaining: jellyfish bell striping, no big cyan screen, right edge shows a flat reflective plain, fog brightness is the same at all depths (reel: black foreground, luminous mid-distance). |
| final-09 window look-down | full-06/07, full-10..12 | Drops are uniform domes of one shape with no trails and no refraction blur; the reel has streaks, running water and a defocused city. Frame is a flat black cut-out: no gasket highlight, no interior, no reflection. Below: blue bars and one orange smear instead of a warm, lamp-dotted avenue. |
| final-10 under the skyway | none | Weakest still. A black slab covers the centre. Bokeh is drawn as outlined rings that read as soap bubbles. No subject. Drop it from the hero set. |

Common to all ten: (a) blue is too even and too bright in the shadows; (b) almost no warm light;
(c) nothing is out of focus; (d) light sources do not shape the fog around them.

## 2. Ranked gaps (25)

Effort: S = under half a day for one fixer, M = about a day, L = multi-day or risky refactor.
Gaps 1-15 are the core list; 16-25 are smaller or depend on the first group.

### 1. No warm amber street river at the canyon floor — M, risk low
- **Symptom:** look-downs (final-02, -05, -09) show cyan bars plus one or two orange smears. The reel's signature is a continuous warm avenue dotted with lamps (full-06/07).
- **Root cause:** SKY-WEATHER FX `buildLightMap()` ~17489-17545: `road()` lights only roads with `r > 0.62` and makes them warm only at `r > 0.87`, so about 13% of roads are warm and 25% cyan; `seg < 0.4` then blanks 40% of each run. S2-R4/B haze cards ~13841-13850: `hh > 0.45` skips 55% of runs, `warm = hh < 0.35`, strength `k = 0.30-0.65`. S2-R6/B `buildSpill()` ~14512 adds patchy shop spill only.
- **Change:** pick 3 hero avenues explicitly (road indices nearest the top entries of the existing `cand` tower-density list). For those: force `warm`, `k = 1.6`, widen the gaussian from sigma 0.9 to 2.2 m, no `seg` blanking. In the S2-R4/B build, triple car count on those runs, head-lamp colour `0xffb45a`, and add one `THREE.Points` draw of sodium lamp pinpoints every 12 m on both kerbs. Halve cyan road strength and keep hot cyan pools only at the 5 `hot` intersections.
- **Expected:** every look-down gets a readable warm line against the blue, as in full-07.
- **Risk:** warm light in the mist march could lift the whole floor; clamp with `uFloorK`.

### 2. Fog is an even blue wash; lights do not shape it — L, risk medium
- **Symptom:** final-04/07/08: same fog brightness at all depths, no black foreground, no glowing pockets around signs or the jellyfish. Reel: black near, luminous turquoise mid-distance, halos around every source.
- **Root cause:** `mistMat` ~17546-17650 (`uSteps` 10, `uDens` 0.0027-0.004, `uGlowK` 0.55): in-scatter comes from ambient city glow, the *screen-space* bloom image, and one top-down street map (`tLM`). There is no world-space light volume, so a sign cannot light the fog beside it.
- **Change:** add a light atlas at height: 128x128 x 4 slices (y = 10, 60, 130, 220 m), splatted on build with the brightest emissives (already gathered by S2-R6/B `gatherCands()` ~14420 and r5 `buildHalos()` ~19630). Sample it in the march next to `lmAt()`. Cut the ambient term by about 40%, raise `uGlowK` to ~0.9, add a height falloff to `dens()` so fog pools below 40 m.
- **Expected:** dark crisp foreground, glowing banks around signs, jellyfish and streets; depth by brightness.
- **Risk:** this is where r5 and r6 over-fogged (13:51 and 15:24 notes). Gate on an A/B against final-08 and keep emissives fog-exempt.

### 3. Towers are smooth slabs with pixel speckle — M, risk low
- **Symptom:** final-02/07/08: one-pixel dots on flat black, or oversized panes (final-05 right). Reel towers show dense floor banding, lit clusters and whole lit floors.
- **Root cause:** colossal tower shader in S2-R3/B ~12487-12674 (1.5 m bays x 3.6 m floors, 3-9% lit) and the ring megatower shader ~19470-19544; base FACADE ~774-1074 uses a much larger module, so two window scales clash.
- **Change:** in both tower shaders raise lit fraction to 10-16% in strongly clustered pockets (product of two noise octaves), add whole-floor lit strips on about 1 in 14 floors, a faint spandrel albedo band (0.012 against 0.004) that fog light can catch, and a teal wash fading up from the street. In FACADE, switch buildings over 40 m to the 1.5 x 3.6 m module.
- **Expected:** towers read as hundreds of floors.
- **Risk:** shimmer at distance; fade detail with `fwidth`.

### 4. No hero video screens, and screens light nothing — M, risk low
- **Symptom:** the reel has a bright cyan screen on a tower in nearly every wide (full-01/02/06/07). Ours has small sign panels, some grey and unlit ("場町" in final-05, noted at 18:00).
- **Root cause:** ENTITIES billboards ~5731 (exposure capped), crown kit ~18219; no large facade-mounted screen type, no spill geometry.
- **Change:** new module with 5-6 screens of about 24 x 14 m flush on tower faces at 60-160 m. Content: animated canvas of invented abstract portraits, eyes and waves (no real brands, no copied imagery), cyan-white, HDR about 2.5. Each screen adds one additive spill quad on the facade below and one entry in the fog light atlas from gap 2. Give every sign a minimum emissive so none reads as paper.
- **Expected:** one or two saturated focal lights per wide frame.
- **Risk:** low; watch the mirrored-texture bug noted at 16:27.

### 5. Rooftop market is an empty blue plaza — L, risk low
- **Symptom:** final-06 against full-08/09 (see table).
- **Root cause:** STEAMPUNK-PLATFORMS kiosk placement ~8540 (`n < area / 260`, kiosks 1.8-2.6 m wide, scattered over the whole deck); S2-R6/B `warmStalls()` ~14549 only recolours shelf strips. There is no market set piece and no camera near one.
- **Change:** build one dedicated terrace set on a mid-height deck: a two-storey stall block about 16 m wide with (a) backlit sign boxes (white with dark characters above, red-orange below), (b) open stall interiors with an emissive goods texture and fluorescent tubes, (c) a dark canopy beam overhead for foreground framing, (d) plastic chairs and planters, (e) 25-30 people clustered within 12 m, three of them within 4 m of the camera, (f) wet floor with amber reflection streaks. Add a 9:16 preset at eye height.
- **Expected:** the reel's warm interior against the blue city.
- **Risk:** close-range people quality (gap 12).

### 6. Signage: salmon pink, one typeface, banner-like, too many — M, risk low
- **Symptom:** final-03. Reel signs are few, crimson, tube-like katakana, varied in size, in haze.
- **Root cause:** palette remap ~17106-17157; sign canvases ~3070 and ~9732; reel dressing ~18574-18837. Red goes pink because HDR red clips, then the composite desaturates highlights (`mix(c, vec3(l), smoothstep(0.85, 1.0, l) * 0.25)` ~17449) and bloom whitens it.
- **Change:** cap red sign HDR near 1.3 and exempt crimson from the highlight desaturation; draw katakana as double-stroke tubes (stroke plus blurred stroke) instead of filled dot-matrix; enforce a hierarchy per 150 m block (one hero sign over 30 m, two medium, a few small); drop about half the signs in the final-03 canyon; slow flicker on about 10%.
- **Expected:** fewer, hotter, more legible red accents.
- **Risk:** low.

### 7. Low-rise blocks read as toy tiles from above — M, risk medium
- **Symptom:** right half of final-02, lower half of final-04.
- **Root cause:** core `generateCity()` (pre-module, ~1800-1975): CELL = 8, small tier `3 + r*4`, medium `8 + r*7`, regular grid, roofs brighter than streets. Sprawl impostors ~18403.
- **Change:** raise the small/medium tier floor to about 18 m inside the core, darken roofs (albedo x0.3), and add roof kits (tanks, ducts, a few red pinpoints) via `roofKits()` ~12316 so roofs have silhouette.
- **Expected:** look-downs become dark mass plus glowing streets.
- **Risk:** touches the seeded generator; keep RNG draw order unchanged.

### 8. Jellyfish reads as a striped hat — M, risk low
- **Symptom:** final-01/04/08: horizontal scan bands, a second dome inside, thin straight tentacles. Reel jellyfish (full-05) is a fine luminous mesh with frilled arms and a bright rim.
- **Root cause:** `jellyGeo` ~18686 and `jellyMat` ~18732 in SKYLINE DRESSING.
- **Change:** remove the horizontal band term; add about 32 meridian rib lines and a scalloped margin; replace the inner dome with 4 ruffled oral arms (ribbons with noise-modulated width); add a slow bell contraction; register each jellyfish in the fog light atlas.
- **Expected:** the reel's hero prop instead of a hologram umbrella.
- **Risk:** low.

### 9. Rain on glass is unconvincing — M, risk low
- **Symptom:** final-09: identical dome drops, no trails, nothing blurred behind the glass.
- **Root cause:** composite `uGlass` block ~17365-17395 (two layers at scale 7 and 17) and `__cityReelB.glass()` ~13055-13107.
- **Change:** three drop layers with a size distribution; trickle paths that leave a thinning wet trail; blur the scene behind the glass (4-6 taps scaled by a condensation mask); a faint interior reflection.
- **Expected:** full-10..12 style window shots.
- **Risk:** low; one shader.

### 10. No depth of field — M, risk medium
- **Symptom:** everything is razor sharp (11:45 note). Bokeh in final-10 is outlined rings.
- **Root cause:** there is no DOF pass (no `dof` or `bokeh` code anywhere); the composite has only an edge softness ~17400. Scene depth already exists for the mist pass (`tDepth`).
- **Change:** half-res circle-of-confusion blur driven by `tDepth`, with focus distance and aperture per entry in `__cityShots`; replace ring bokeh with filled soft discs.
- **Expected:** filmic softness; foreground frames melt away.
- **Risk:** iPad cost; tie to quality tier and capture.

### 11. Wet street surface is grey and banded — S/M, risk low
- **Symptom:** final-01 lower third (stripes), final-06 (caustic patches).
- **Root cause:** LIFE-DISTRICTS road and deck materials (~9438-9600) and the reflection patch in S2-R6/B ~14333-14470. The stripes look like a quantised term in the streak or blur code; confirm in a render before changing.
- **Change:** road albedo down to about 0.02, replace any stepped term with continuous noise, make streaks vertical and per-source, restrict ripple highlights to puddle masks.
- **Expected:** black mirror-wet ground carrying sign colours.
- **Risk:** low.

### 12. Street life is sparse and stiff — L, risk medium
- **Symptom:** final-01/06: evenly spaced identical standing figures, no clutter.
- **Root cause:** pedestrian placement ~10837 (uniform scatter) and clutter ~12100-12316.
- **Change:** spawn in groups of 2-5 near stalls, crossings and doorways; a two-pose walk cycle in the vertex shader; more umbrellas; awnings, lit vending machines, AC units and cable runs on the first three storeys.
- **Expected:** density approaching the reel at street level.
- **Risk:** draw-call and triangle budget at street level.

### 13. Slum rooftops are flat boxes — M, risk low
- **Symptom:** 14:22 note (b); the block carpet in final-04.
- **Root cause:** ENVIRONMENT `hutMat` ~4064-4162 on `boxGeo` instances ~4810: detail is shader-only and fades beyond 42 m (`micro` ~733).
- **Change:** two extra roof geometries (pitched sheet, tarp sag), instanced roof clutter, warm bulb pinpoints (one Points draw), 6-8 steam plumes.
- **Expected:** dark silhouettes with warm pinpoints, as directed at 08:33.
- **Risk:** low.

### 14. Edge void (ice lake) — S, risk low
- **Symptom:** empty plain on the right of final-07/08.
- **Root cause:** ice lake ~11169-11191; megatower rings deliberately avoid it (`avoid.push(...)` in `buildRings()` ~19553).
- **Change:** in the reel look, either hide the lake and let the rings fill it, or make it black water reflecting the ring towers. The reel-2 district (section 4) could also occupy this side.
- **Expected:** no horizon gap.
- **Risk:** low; the lake was in the original brief, so keep it behind a flag.

### 15. Motion cues — S/M, risk low
- **Symptom:** clips are smooth dolly moves; the reel has handheld float, flicker and running water.
- **Root cause:** CAPTURE module ~19711 and camera paths in PRODUCTION-TOOLS ~16316 have no camera noise.
- **Change:** deterministic low-frequency camera noise (about 0.15 degrees, 0.3 Hz) in capture; sign flicker; animated screens (gap 4); faster fog drift (`uWind`).
- **Expected:** clips feel shot, not rendered.
- **Risk:** must stay deterministic for frame-by-frame capture.

### 16. Grade is one flat cobalt; three grades are stacked — M, risk medium
- **Symptom:** every still sits in the same mid cobalt with lifted shadows. The reel moves between near-black navy, teal-cyan glow and warm yellow.
- **Root cause:** composite ~17420-17450 applies the r3/A reel grade (`uExpo` 0.5, tint `vec3(0.66, 1.0, 0.92)`, 42% desaturation of non-blue hues), then the older r2 split-tone, then the r4/A toe, then a blue floor `+ vec3(0.0, 0.0007, 0.0016)`. The desaturation also mutes amber, which works against gap 1.
- **Change:** collapse to one stage; exempt warm hues (r > g > b) from the desaturation the way crimson is exempt; halve the blue floor; measure mean RGB of a capture against the reel (target near (8,22,40) per the 08:33 note).
- **Expected:** darker blacks, warmer warms, teal rather than cobalt glow.
- **Risk:** global change; only one agent may touch this shader per round.

### 17. Black foreground masses have no rim light — S, risk low
- **Symptom:** ziggurat in final-05, deck slab in final-10, gear cut-out (13:20, 14:22, 18:00).
- **Root cause:** near-black materials with no fill; nothing bounces street or sign light onto them.
- **Change:** add a cheap rim term in the building material patch (FACADE wall material ~804) and the steampunk metals (~6755): fresnel x light-atlas sample, or a fixed cyan-from-below term until the atlas exists.
- **Expected:** silhouettes with a readable edge.
- **Risk:** low.

### 18. Flying craft read as orbs — S, risk low
- **Symptom:** final-01: glowing balls with red tails (09:15, 10:10).
- **Root cause:** r4/A streams ~19224-19440 and the S2-R5/B hull patch ~13920-14000: lamp sprites are larger than the hull at distance.
- **Change:** clamp lamp sprite size to the hull's screen size, lengthen hulls, drop another third of the craft.
- **Expected:** vehicles, not particles.
- **Risk:** low.

### 19. Near lights blow out — S, risk low
- **Symptom:** the headlight blob in final-01.
- **Root cause:** S2-R4/B car light sprites (~13400-13830) have no near-camera size or intensity cap.
- **Change:** cap sprite pixel size and fade intensity inside about 8 m; give hero cars a shaped lamp instead of a disc.
- **Expected:** no white blobs at street level.
- **Risk:** low.

### 20. Skybridges and tower crowns are under-dressed — S/M, risk low
- **Symptom:** the reel's look-downs (full-03/04) are crossed by many bridges carrying green, red and white pinpoints; ours show a few plain dark bars (final-02).
- **Root cause:** `buildReel()` section c ~18873 places few bridges with only an underglow.
- **Change:** roughly double the bridge count between colossal towers, add a window strip and pinpoint lights per bridge (one Points draw), more ring crowns on cylinders.
- **Expected:** layered depth in look-downs.
- **Risk:** low.

### 21. Off-style props in reel shots — S, risk low
- **Symptom:** the hologram figure (final-03, -08) and the bright gold clock faces (final-04) are not in the reel and pull the eye.
- **Root cause:** SKYLINE DRESSING figures ~17934; clock tower in STEAMPUNK-PLATFORMS.
- **Change:** per-shot visibility or dim flags in `__cityShots`; keep steampunk as blue-rimmed silhouettes as directed at 08:05. A separate agent is reworking the clock tower; coordinate rather than duplicate.
- **Expected:** reel shots stay on-style without deleting the steampunk half of the brief.
- **Risk:** low.

### 22. No interior foreground kit — M, risk low
- **Symptom:** final-09's frame is a flat black rounded rectangle. The reel frames through cabins with a dashboard, radio and lit clock (full-05), window mullions (full-06/07) and balcony rails (full-03).
- **Root cause:** `glass()` ~13101 offers only 'round', 'rect' or 'none' frames.
- **Change:** three camera-attached kits: cabin (dashboard silhouette, a few small LEDs, gasket highlight), apartment window (mullions, sill), balcony (rail and post). Works with gaps 9 and 10.
- **Expected:** the reel's "inside looking out" framing.
- **Risk:** low.

### 23. Shot list has weak entries and few vertical compositions — S, risk low
- **Symptom:** final-10 has no subject; shots 07/08 are cliff-top presets while terrain is hidden by default; no close market shot.
- **Root cause:** `window.__cityShots` ~462-473.
- **Change:** drop shot 10, re-site 07/08, add a market eye-level preset, a warm-avenue look-down, and 9:16 versions of the three reel shots.
- **Expected:** every preset is a keeper.
- **Risk:** low.

### 24. No lit park or greenery — S/M, risk low
- **Symptom:** the reel's warm avenue ends in a yellow-green lit park (full-06/07) and the terrace has palms and planters; ours has a few palms only (final-06).
- **Root cause:** palms ~7536 and ~8591; no park element.
- **Change:** one small park at the end of a hero avenue (dark tree blobs, yellow-green path lamps), planters on the market terrace.
- **Expected:** a second warm-toned focal area in look-downs.
- **Risk:** low.

### 25. Rain streaks read as scratches — S, risk low
- **Symptom:** long bright streaks across wides (14:53 note; still visible in final-04/07).
- **Root cause:** PARTICLES rain ~5117-5225 (`RAIN_MAX` 7000, uniform length and brightness).
- **Change:** shorten near streaks, cut brightness about 40%, fade with distance, light them only near lamps (the lamp-rain in S2-R3/B ~13107 already does this well).
- **Expected:** rain that is felt, not drawn.
- **Risk:** low.

## 3. Recurring notes that were never really fixed

| Issue | Raised | State at v0.67 |
|---|---|---|
| Warm amber traffic river in canyons | 10:10, 11:45, 12:48, 14:53, 15:56 | Partly. Amber exists but as short smears; 15:56 asked for continuous lines on street axes and that did not land. Gap 1. |
| Rooftop market warm and crowded | 09:40, 13:20 | Not fixed. Stall strips were re-warmed in r6 but final-06 is still an empty blue plaza. Gap 5. |
| Slum rooftops flat untextured boxes | 14:22 | Not fixed; r6 was polish-only. Gap 13. |
| Ice lake reads as a void | 14:22 | Reflections were patched in r6, but the edge still reads empty in final-07/08. Gap 14. |
| Fog lit by nearby neon; brighter mid-distance than foreground | 09:15, 10:41, 13:51 | Partly: halos and screen-space glow, no world-space lighting. Over-fogged twice. Gap 2. |
| Facades are flat slabs / uniform dot windows | 09:15, 09:40, 12:17, 12:48, 13:20 | Partly: the curtain-wall shader landed, still speckle at distance. Gap 3. |
| Streets empty, no clutter | 09:15, 09:40 | Partly: cars landed; people and clutter still thin. Gap 12. |
| Hero video billboard with light spill | 10:41, 12:17 | Not fixed. Gap 4. |
| Soft glow / depth of field | 11:45 | Bloom and edge softness only; no DOF. Gap 10. |
| Black cut-out foregrounds (gear, ziggurat) | 13:20, 14:22, 18:00 | Not fixed; worked around by framing. Gap 17. |
| Unlit grey sign panels; mirrored signs | 13:51, 16:27, 18:00 | Grey panel still in final-05; mirrored signs not re-verified. Gaps 4 and 6. |
| Craft read as orbs or particles | 09:15, 10:10 | Hulls added in r5; still orbs in final-01. Gap 18. |
| Long bright rain streaks | 14:53 | Still visible in wides. Gap 25. |

## 4. Second reference video (reel 2): magenta balcony over a purple neon city

Source: `refs/reel2/sheet.jpg` (12 frames) and `full-01..08.png`. Another agent is building this as
a new district; this section only records what the look needs and where it collides with reel 1.

What it shows:
- A balcony foreground lit saturated red-magenta: tiled floor with a grid shadow, a glass or panel
  wall on the left, a figure in a long satin dress seen from behind (keep it a generic silhouette).
- A city in purple-magenta haze with real, bright commercial density at podium level.
- Three hero towers: one with a full-facade LED media wall of white vertical dashes that animate, one
  dark curved tower with scattered magenta-lit floors, one with a gold animated media facade. A
  fourth carries a tall vertical sign (invent the characters; do not copy the real ones).
- A round-topped podium building with a warm lit ring, and stepped terraces with dark planting.

Collisions with the reel-1 look, all in shared code:
- The composite grade ~17420-17432 desaturates non-blue, non-crimson hues by 42% and tints by
  `vec3(0.66, 1.0, 0.92)`. That will turn magenta, purple and gold to grey-blue. The district
  needs a per-region grade weight (a uniform driven by camera position, or a per-shot flag).
- The palette remap ~17106-17157 shifts emissive colours toward blue above y = 12; the new
  district's emissives must opt out.
- Fog colour is global (`PAL.fog`, `FogExp2` ~2618); a purple district needs a regional tint in the
  fog chunk ~17157 and in the mist march, or it will sit in blue haze.

Placement advice: put it outside the sightlines of the ten hero shots. The ice-lake side of the
city is the natural site: it is the one empty edge (gap 14), so the district would fill a known
void rather than disturb an existing scene. Gate everything behind its own module and a flag so
the reel-1 stills are bit-identical with it off.

## 5. Proposed season 3 round structure

Season 2 lesson: three notes on the same issue did not produce a fix because each round was
"review everything, fix what you can". Season 3 should be issue-driven: each round has a fixed gap
list, and a gap is closed only when a named reel frame and our frame are compared side by side.

Round 0 — baseline (no look changes)
- One agent: re-render the ten hero shots plus the market preset at 1080p as the locked baseline,
  measure mean RGB against the reel frames, and confirm or refute the unverified root causes in
  this plan (the road banding in gap 11 first).
- Add a look flag for the reel-2 district grade so later rounds cannot break reel-1 stills.

Round 1 — light where the reel has it (gaps 1, 4, 6, 8, 14, 19, 25)
- Fixer A (atmosphere and sky modules): gaps 1 (light map part), 8, 14, 25.
- Fixer B (street modules): gap 1 (cars, lamps, spill), 19.
- Fixer C (signage and screens, new module): gaps 4, 6.
- Exit test: look-down against full-07, wide against full-02.

Round 2 — surfaces and set pieces (gaps 3, 5, 11, 20, 24)
- Fixer A: gap 3 (both tower shaders), gap 20.
- Fixer B: gap 5 (terrace market set), gap 11, gap 24.
- Exit test: market against full-08, look-down against full-03.

Round 3 — lens and atmosphere (gaps 2, 10, 16, 9, 22, 17)
- Fixer A alone owns the composite and mist shaders this round: gaps 2, 16, 10 in that order, each
  with an A/B against the round-2 stills. No other agent edits lines ~17317-17780.
- Fixer D (camera-attached kits, own module): gaps 9, 22. Fixer B: gap 17.
- Exit test: window shot against full-11, wide against full-01. Reject any change that lowers
  contrast (15:24 note).

Round 4 — life and finish (gaps 7, 12, 13, 15, 18, 21, 23)
- Fixer B: gaps 12, 13. Fixer A: gaps 7, 18, 21. Fixer D: gaps 15, 23.
- Then perf audit, stills, clips, as in season 2.

Per round: 3 reviewers (wide/aerial, street/market, lens/window), 2-4 fixers in parallel
worktrees, 1 merge engineer, then a short realism pass. Each fixer adds its own module block and
avoids editing another fixer's module; the composite shader has one owner per round. Budget
roughly 2 h per round; the season-2 capture rate was about 13 minutes per clip per agent, so plan
the video phase for at least 2.5 h.

Model note: HANDOFF.md section 2 assigns perf and merge to Opus; the owner's latest message asks
for Fable on the current batch of agents. Confirm with the owner which applies to season 3.

Rules carried over: never trade contrast for fog; keep blacks near (2,6,12); check every change
against both the reel frame and the previous still; register new meshes with `__cityLOD`; keep
capture deterministic; dry-run the workflow script before launch.
