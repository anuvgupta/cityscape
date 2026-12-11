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
