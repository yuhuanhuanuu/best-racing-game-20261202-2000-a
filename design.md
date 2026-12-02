# Racing Game — design.md (pre-write, 2026-12-02)

Field: best-racing-game-20261202-2000 — "Make the best racing game". $100, top 50 share, free entry. Opens 2026-12-03 04:00 CST (2026-12-02T20:00:00Z), deadline 2026-12-04 04:00 CST (2026-12-03T20:00:00Z). Blind rounds (4 rounds, final re-judges top 200; judge compares entries two at a time by screenshots + source outline; win rate ranks). This document is the complete rewrite spec for the 04:00 record session: it describes everything in prose. No source code is pasted in here; the record session writes code from this spec alone.

## Field facts

- The game is static files under game/, no build step. game/index.html opens in desktop Chrome and plays with no network request. Every script, image, sound and font it loads is a file under game/ or a data: URI. All art is drawn on canvas; all sound is synthesized with WebAudio (oscillator/noise), no audio files.
- Played with keyboard and mouse. Canvas 1280x720.
- The game must show, in its screenshots: a track recognisable from one screenshot, a car on it, a lap counter, a speed readout, and a finish line that means something.
- Original idea, art, sounds and names only — never a copy of a commercial game.
- main.ts at the repo root (kit starter, Node 22 standard library only) copies game/ and screenshots/ to /output and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts. vendor/makefun-game.ts is the kit copy, UNCHANGED. LICENSE is the starter MIT license.
- screenshots/ holds 4 JPEG screenshots (first by name is the cover), real renders of the game's own code in a browser, never edited or borrowed. serve.ts serves game/ locally on port 8080.
- Libraries: none vendored. The game is hand-written canvas code only, so the dossier shows only our own source.

## Hard gates (sealed scorer, valid only when the first four pass)

1. game_files: game/ plain files/dirs only (no symlinks), at most 993 entries and 48 MiB total; every path at most 1000 UTF-8 bytes; game/index.html at most 1 MiB. /output as a whole caps at 1000 entries and 64 MiB (game/ + screenshots/ + dossier.json share it).
2. references: every reference is a data: URI or a path to a regular file inside game/; nothing loads over the network. No http://, https://, //host, fetch, XMLHttpRequest anywhere in game/. One import map at most, valid JSON if present (we use none).
3. screenshots: 3 to 4 images, names of letters/digits/dot/underscore/dash, 1-128 chars, not starting with . or -; each at most 256 KiB; whole PNG or JPEG; long side at most 1280, short side at least 480. Ours: 4 JPEGs, 1280x720, quality 80.
4. dossier_matches: dossier.json byte-for-byte what buildDossier writes from game/ and screenshots/, at most 1.5 MiB.
5. js_parses: shown only, never decides validity. Still: every .js/.mjs file and inline module script must parse as an ES module.

## Shared architecture (all three versions)

- File layout: game/index.html (canvas + status line + module script), game/src/config.js (constants), game/src/random.js (seeded RNG, mulberry32), game/src/world.js (state, step function, lap/checkpoint logic), game/src/render.js (all drawing), game/src/input.js (keyboard + mouse), game/src/shots.js (screenshot staging), game/src/main.js (loop, screens, audio), game/src/audio.js (WebAudio synth). No other files.
- index.html: dark page background matching the game, one full-window canvas, one visually-hidden status paragraph (role=status, aria-live polite) that the game updates with the current screen and result for screen readers.
- Determinism: every random choice comes from the seeded RNG (seed from URL ?seed=N, default 1). The same seed always gives the same track, rivals and staged frames. No Date.now, no Math.random in game code (Date/Math.random only inside audio timing if unavoidable — never for gameplay).
- Screens: TITLE (game name, best lap from localStorage, controls, click/Enter to start) → COUNTDOWN (3-2-1-GO, 0.7s each) → PLAY → PAUSE (P or Esc, resume/restart/quit-to-title) → FINISH (results: total time, best lap, final position, restart with R, title with T). Mouse: buttons on title and finish screens are clickable; keyboard: arrows/WASD steer + accelerate/brake, Space boost or handbrake (per version), P pause, M mute, R restart, Enter start.
- Audio (WebAudio, created on first user gesture): engine hum (two detuned oscillators, pitch follows speed), skid noise (filtered noise on drift/off-track), boost whoosh (noise sweep), checkpoint chime (two sine notes), countdown beeps, finish fanfare (four-note arpeggio). M toggles mute. No audio files.
- HUD (always visible during play, top of screen, high-contrast, large type): lap counter (LAP 1/3), speed (km/h, big digits), race position (1st/5th), race time (mm:ss.mmm), boost meter (when the version has boost). Bottom-right minimap for top-down versions; progress bar for the pseudo-3D version.
- Shots: shots.json lists 4 scenes: 1-start.jpg (?shot=start&seed=1), 2-play.jpg (?shot=play&seed=1), 3-action.jpg (?shot=action&seed=1), 4-finish.jpg (?shot=finish&seed=1). shots.js stages each scene by playing the real rules forward from a fresh seeded world with a simple autopilot (steer toward the track centre / racing line, accelerate, boost on straights, brake before sharp corners), so each frame is what a real short game looks like and the same seed always gives the same frame. The start scene shows the title screen over a live track; play shows mid-race (lap 2, mid-pack); action shows the version's signature moment (drift / overtake / jump); finish shows the results screen after a full staged race.
- Screenshot capture: serve game/ with node serve.ts, then headless Chrome (google-chrome --headless=new --disable-gpu --screenshot --window-size=1280,720 --virtual-time-budget=8000 --hide-scrollbars "http://localhost:8080/?shot=...&seed=1"), then convert to JPEG quality 80 with PIL into screenshots/. Each JPEG must be at most 256 KiB and 1280x720.
- Verification checklist (every version, run in full before calling it done): MAKEFUN_OUTPUT_DIR=out node main.ts exits 0 and dossier.json parses and is at most 1.5 MiB; run main.ts twice and diff -r the two outputs — byte-identical; game/ at most 993 files and 48 MiB; each screenshot at most 256 KiB at 1280x720; every screenshot has more than 1000 unique colours by PIL (non-blank); pages load with zero console errors and zero failed requests (headless Chrome --enable-logging=stderr --v=0, grep for console errors); zero network references in game/ (grep for http://, https://, fetch(, XMLHttpRequest, //host); vendor/makefun-game.ts md5 matches the kit copy; main.ts dossier logic intact; the 4 screenshots visually inspected (track recognisable, car visible, lap counter, speed, finish line all readable).

## Selection rule

Hard gates first (any fail = out). Then: screenshot readability (track + car + HUD readable at thumbnail size) first, then depth of mechanics, then originality of the look. Keep the best original version; only aggregate if the aggregate re-verifies at least as well as the best original, otherwise fall back.

## Version A — "Neon Apex" (top-down night circuit, the readability pick)

- Look: night Grand Prix. Near-black asphalt with glowing cyan edge lines and magenta kerbs, checkered start/finish line, floodlight cones, grandstand blocks of tiny coloured dots, tyre-marked corners. Player car cyan, rivals in amber, pink, lime and white. UI in cyan/white on dark panels.
- Track: a closed loop built from 10 seeded control points on a 1280x720 field, smoothed into a loop (the centreline), track width about 90 px. Four checkpoint gates spaced around the loop must be crossed in order; crossing the finish line with all four gates passed completes a lap. 3 laps. A wrong-way indicator flashes when the player drives against the centreline direction.
- Player car: top-down rounded rectangle with windshield, headlight cone (soft yellow gradient), brake lights that glow when braking, tyre smoke puffs when drifting. Steering scales with speed (full lock only at low speed); acceleration to a top speed of about 430 px/s; off-track grass slows the car to 45% and kicks up dust; boost pads (glowing strips on two straights) add 40% speed for 1.2 seconds.
- Drift: holding Space (handbrake) cuts grip, lets the tail slide, emits smoke, and charges the boost meter; releasing with a full meter gives a short boost.
- Rivals: 4 AI cars follow the centreline with a per-car lateral offset, each with its own top speed; rubber-banding keeps them within a window (a rival far ahead is capped slightly slower, one far behind slightly faster), so the race stays close without feeling rigged.
- HUD: top-left LAP 1/3 and position (1st/5th); top-centre race time; top-right speed in km/h (big digits) plus boost meter bar; bottom-right minimap (track outline with 5 dots, player dot larger and cyan).
- Shots: start = title screen over the lit track with cars on the grid; play = lap 2, player mid-pack through a corner with a rival alongside; action = player drifting a hairpin, smoke trail, boost meter full; finish = results screen (total time, best lap, 1st place trophy line).
- Why it wins: a top-down circuit reads instantly in one screenshot — track shape, cars, HUD all visible at once. Deepest complete race (laps, rivals, boost, minimap).

## Version B — "Sunset Drift" (pseudo-3D highway, the spectacle pick)

- Look: OutRun-style sunset highway. Orange-to-purple sky gradient with a low sun, layered mountain silhouettes, roadside palms and cacti as canvas-drawn sprites, red/white rumble strips, long shadows. Player car seen from behind (drawn rear view with spoiler, tail lights, exhaust). UI in warm white on dark translucent panels.
- Road: segment-based pseudo-3D renderer. The road is a list of segments, each with a curve value and a height (hills); the renderer projects segments from the player outward with perspective (scale by 1/depth), drawing road, rumble strips, grass/sand shoulders and sprites in back-to-front order. Curves bend the road left/right; hills rise and fall. No library — all projection math hand-written.
- Driving: the car stays near the screen centre; steering moves it across the road width and into curves; speed builds to about 290 km/h on straights; off-road (shoulder) rumbles and caps speed at 40%; traffic cars (7, drawn as rear-view sprites) must be overtaken; hitting one from behind costs speed and time.
- Drift and boost: holding Space on a curve starts a drift (car angle tilts, smoke, speed held through the curve); a clean drift charges boost; releasing with a full meter gives a 2-second boost with a speed-line overlay.
- Race: time attack over 3 checkpoints. Each checkpoint extends the time limit; missing a checkpoint ends the run. Total distance about 12 km; position is ranked against the 7 traffic cars by distance covered. Finish after the third checkpoint shows results (total time, top speed, overtakes, position).
- HUD: bottom-centre big speed (km/h); top-left checkpoint and distance to it; top-right race time and time remaining; top-centre position (1st/8th); boost meter beside the speed.
- Shots: start = title over the sunset road with the sun on the horizon; play = high speed through a curve with two traffic cars ahead; action = drift on a curve, smoke, boost meter full, speed lines; finish = results screen (time, top speed, overtakes).
- Why it wins: the most striking single image — a sunset highway reads as "real racing" at a glance. Strongest spectacle; the risk is the road projection math, so the render loop must be verified frame by frame (no flicker, no segment gaps).

## Version C — "Dust Rally" (top-down desert rally, the character pick)

- Look: desert canyon rally. Sandy dirt track (warm ochre) with darker tyre lines, rock outcrops, cacti and skull-marked danger posts, a river bridge, dust clouds behind every car. Player car burnt-orange with a roof rack; rivals in teal, purple, olive, grey and red. UI in sand/white on dark panels.
- Track: a closed dirt loop through a canyon, built from 9 seeded control points; width about 100 px, with two jump ramps (launch the car briefly — car scales up with a shadow shrinking beneath it — and a river bridge section. 3 laps, 4 checkpoint gates, wrong-way indicator.
- Driving: dirt grip is lower than asphalt (more slide, more dust); jump ramps launch the car (air time about 0.6 s, steering still works, landing kicks dust); hitting a rock costs damage and speed; damage meter at 100% forces a slow limp until the pit lane (a marked spur near the start line) repairs it over 3 seconds.
- Weather: sandstorm gusts roll through every 25-40 seconds (seeded): the screen tints amber, a wind arrow shows, and a lateral push acts on all cars; driving with the gust is faster, against it slower.
- Rivals: 6 AI cars on the centreline with offsets and varied top speeds, rubber-banded like Version A, plus dust trails that make the pack readable.
- HUD: top-left LAP and position (1st/7th); top-centre race time; top-right speed plus damage meter; bottom-right minimap with jump and pit markers.
- Shots: start = title over the canyon track with cars on the grid; play = mid-pack on the dirt with dust clouds; action = player mid-air over a jump ramp with the river below; finish = results screen.
- Why it wins: the most character — jumps, dust, sandstorms and damage give it a story the other two lack. The risk is clutter: the track must stay readable through the dust, so dust is drawn behind cars, never over the HUD.
