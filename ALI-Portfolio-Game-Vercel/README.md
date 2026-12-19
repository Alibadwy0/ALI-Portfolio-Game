# ALI: The Story So Far — standalone export v0.18



## Deploy for free on Vercel via GitHub

This is the self-contained static game. No paid backend, API keys, ChatGPT hosting or dependency install are needed. Vercel's Hobby plan is suitable for personal projects, subject to its usage limits. The game uses locally bundled Three.js and local models, textures and artwork. The only external destinations are optional professional links opened by the player.

### 1. Create your GitHub repository

- Extract the archive. The extracted project root must contain `vercel.json`, `package.json`, `dist/`, `art/`, `tests/`, `tools/` and this README.
- In GitHub, create a new repository (for example `ali-portfolio-game`). An empty repository is easiest. Keep the repo private if you do not want to share the editable source; a Vercel deployment can still be public.
- With GitHub Desktop, add the extracted folder as a local repository, commit the files and publish the repository. Or run the following in the extracted project folder using Terminal (replace the repository URL with your own):

```sh
git init
git add .
git commit -m "Initial ALI portfolio game"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

Do not upload the ZIP itself as the website. Upload or push its extracted files, preserving all subfolders.

### 2. Import the GitHub repository into Vercel

1. Go to https://vercel.com/new and choose your personal Hobby account.
2. Import the GitHub repository (authorize repository access if prompted).
3. Leave the Root Directory set to the repository root — **not** `dist`.
4. Choose framework preset **Other**. The included `vercel.json` explicitly uses the static output directory `dist`; Build Command and Install Command are blank.
5. Deploy. Open the resulting `*.vercel.app` URL. Future GitHub pushes can trigger new deployments.

Settings, if you need to configure them manually:

| Setting | Value |
| --- | --- |
| Framework Preset | Other |
| Root Directory | repository root (.) |
| Build Command | blank / skip |
| Install Command | blank / skip |
| Output Directory | dist |
| Environment variables | none |

If Vercel returns 404, check that `vercel.json` is at the GitHub root, and `dist/index.html` is present. The public website opens at `/`, not `/dist/index.html`. If Vercel still uses old settings, redeploy after confirming the correct GitHub commit and output directory.

Official references: https://vercel.com/docs/builds/configure-a-build and https://vercel.com/docs/project-configuration/vercel-json.

### 3. Test offline on your computer

Run this command in the project root (Python 3 required):

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. Do not double-click index.html: JavaScript modules and binary asset fetching need an HTTP server. To run all automated tests, use Node.js 22 or newer and `npm test` (no packages to install).

### Project contents and privacy

- `dist/`: the published game (all seven maps, 3D assets, textures, animation code, cinematic, artwork, UI, vendored Three.js, public résumé).
- `art/`: editable Blender character files, concept artwork and original texture atlases; not deployed by Vercel.
- `tools/`: optional model/texture regeneration scripts; not needed to publish.
- `tests/`: gameplay, model, geometry, portfolio and deployment checks.
- `dist/Ali_Badawy_Resume.pdf`: your original résumé body and layout with the personal phone number removed, per your instructions. Email and professional links retained. The Chapter 7 portfolio includes your WSU AWS Cloud Club activities from August 2023 to present.

Existing game saves are browser-local (localStorage). Progress on the original domain does not automatically transfer to a new Vercel domain; the levels remain selectable.

## Game source

Original browser-based third-person story game. All seven chapters are playable. The playable Ali characters use an original deforming mesh with face textures projected from the approved concept, age-linked outfits and a shared animation rig.
The static application lives in `dist`; serve it through any static HTTP server.

- `dist/src/main.js`: shared renderer, camera, movement, HUD, progression and chapter transition
- `dist/src/world.js`: original procedural hospital and configurable character
- `dist/src/school.js`: school environment, patrols, vision, checkpoints, paper distractions
- `dist/src/stealth.js`: pure line-of-sight and geometry helpers
- `dist/src/neighborhood.js`: original Detroit-inspired neighborhood, court and shot animation
- `dist/src/basketball.js`: power timing, scoring and shot-arc rules
- `dist/src/skateboard.js`: toggleable skateboard riding and gliding movement
- `dist/src/ward.js`: pediatric ward, fictional children and kind acts
- `dist/src/memory.js`: untimed card matching rules
- `dist/src/campus.js`: original Wayne State-inspired campus, classroom and noticeboards
- `dist/src/quiz.js`: scholarship challenge questions, scoring and progression
- `dist/src/detroit.js`: fictional Detroit community, residents and City Hall annex
- `dist/src/budget.js`: resource allocation rules and community needs
- `dist/src/chapters.js`: chapter list and Chapter 1 collectible configuration
- `dist/vendor`: Three.js r180 (MIT license)

Tests: `node tests/stealth.test.mjs` and `node tests/basketball.test.mjs` plus `node tests/memory.test.mjs` and `node tests/quiz.test.mjs` and `node tests/budget.test.mjs`

No real medical protocol or assets from existing games are reproduced. The present-day character is an original stylized likeness approved by Ali. Fictionalized gameplay represents autobiographical milestones.

## Character asset

- `art/ali-concept.png`: approved original concept turnaround.
- `tools/build_ali.py`: reproducible GLB generator (Python, Pillow and NumPy).
- `dist/assets/ali-present.glb`: articulated present-day character with native Idle, Walk and Run clips. Import into Blender using File > Import > glTF 2.0.
- `dist/src/ali-character.js`: contains the historical GLB reader and wardrobe helpers. The live game uses the new deforming actor factory. The archived GLB remains available for Blender editing.

## Graphics pass

Original generated material atlas in `art/material-atlas.png`. Run `python tools/build_textures.py` to rebuild 256px color and tintable material maps. `dist/src/graphics.js` provides world-space tiled materials, procedural sky atmosphere, cutout foliage and contact shadows. Chapter 7 studio and exterior have rebuilt props and buildings; all chapter maps retain original mission locations.

## Character, vehicle and motion pass

- `dist/src/actors.js`: original skinned arms and legs with articulated feet, character profiles, face textures, cloth materials, breathing, walking and sprinting, and shared poses.
- `tools/build_faces.py`: builds adult and clean-shaven younger face approximations from the existing generated character concept.
- `dist/src/vehicles.js`: original sedan and wagon models, wheel arches, panel gaps, lamps, glass and alloy wheels. Vehicles remain parked props.
- `dist/src/skateboard.js`: concave deck, laminated edges, grip, wheel bearings, trucks, original artwork, push and lean poses.

## Reference rebuild (0.11)
The live actor is now a continuous, painted, skinned mesh reconstructed from the original concept's front, side and back silhouettes (not the earlier primitive character). `art/ali-reference.blend` is the editable source with a 14-bone armature and packed face texture; `tools/build_reference_actor.py` regenerates it and the indexed binary/manifest using Blender, Pillow, NumPy and SciPy. The browser loads the ~1.25 MB indexed asset and reuses its geometry across age/outfit variations and the NPCs. Faces, clothes and skin tints are instance-local. The former actor remains a load-failure fallback. Walk/sprint, stealth, shooting and skateboard poses share the same skeleton. The reconstructed head and young variants approximate the source views; they are not scanned likenesses. Run all checks with `node --test tests/*.test.mjs`.

## Locomotion and living world (0.12)

- `dist/src/movement.js`: independent 120Hz substep motor, normalized input, acceleration/braking, momentum-aware direction changes, gravity, buffered jump and coyote time, bounded height-aware collisions and skate ollies.
- The shared reference actor now uses actual ground travel for its stride with walk/jog/run transitions, upper-body counter-rotation, an airborne pose and landing compression.
- Space jumps anywhere outside the basketball challenge; on a skateboard it ollies. Shift still toggles the skateboard in Chapter 3 and sprints in other action chapters; Alt slow-walks. The ward remains at a gentle pace.
- `dist/src/crowd.js`: 51 additional ambient pedestrians across the seven maps (2, 4, 10, 3, 12, 10, 10 respectively); validated lanes, varied looks, short pauses, player yielding, and distance culling. Existing mission NPCs retain their behavior. Background pedestrians are nonblocking and noninteractive.
- Adaptive pixel ratio and throttled minimap drawing preserve responsiveness on slower devices.
- Tests cover motor behavior, pose validity and static-obstacle avoidance in every chapter.

### Chapter 1 art and cinematic revision
The original concept is in art/ali-concept.png. Ali now uses the independent rig and painted portrait baked by tools/build_ali_v2.py; generic NPCs retain the earlier mesh. The village material pack comes from art/egypt-hospital-atlas.jpg. Chapter 1 has a timed three-item hunt, a physically gated front door, and an untimed exterior raffle-seller conversation with an animated camera and gestures. The raffle dialogue and village are dramatized rather than historical reconstructions.

## Connected map rebuild (0.16)

Five original game environments replace the previous compact room/block layouts:
- Chapter 2: connected school hallways, courtyard, classrooms and shortcuts, with original colorful suburban school architecture.
- Chapter 3: 4,148 m² residential district, basketball court, gabled Detroit-style houses, park, connected skating loop.
- Chapter 4: 456 m² original pediatric ward with reception, activity and patient rooms.
- Chapter 5: 5,503 m² compressed Wayne State campus with Gullen Mall, Cass Avenue, Warren Avenue, State Hall, Student Center, Old Main and library buildings.
- Chapter 6: 6,888 m² compressed downtown Detroit with Woodward, Campus Martius, Cadillac Square, Spirit Plaza, City Hall and skyline.

Campus and downtown reference the public maps from Wayne State University (https://maps.wayne.edu/) and the Downtown Detroit Partnership (https://downtowndetroit.org/). These are original gameplay-friendly approximations, not GIS imports, exact building footprints, or copies of existing game/cartoon sets. The school and hospital are fictional. Geometry-backed minimaps, original facade materials and pedestrian routes support the larger environments; mission objectives are retained. Tests validate reachability from every spawn.

## Final presentation update (0.17)
Chapter 7 uses a standalone standing backflip action: Space or the Backflip touch button charges a brief crouch, launches through the ordinary collision motor, performs a tucked 360° rotation around the body center, and returns to a planted landing. Other chapters keep their previous jump / ollie behavior. The original title-screen illustration, generated against Ali's portrait and the supplied Wayne State campus and illustration references, lives in `dist/assets/menu-wayne-state.webp`. Menus remain HTML for accessibility and responsiveness; no game artwork or interface has been copied. The art is a stylized likeness and campus interpretation.
