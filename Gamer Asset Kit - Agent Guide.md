# JOJO MART — Gamer asset kit

Original, independent Three.js prop library (src/gamer-assets.js).
* createJojoGamerAssets(THREE,world) returns gamingPhone(color), mug(parent,color), bed(parent), sideTable(parent), bedsideLamp(parent).
* gamingPhone returns root, display, update(time,state,side): battle / lose / win / topup. All screen art is original and procedurally drawn. Two-hand contact is staged in test/perang-tetangga-stage.js using shoulder-bounded sleeve control.
* Character designs and native interior/pavement sets: naskah/perang-tetangga-qc/gamer-cast-sets.json, Nenek Ningsih with white bun, round glasses, batik; Pak Darman, Pak Eko. Drop-in character/sets using standard checkExtras and checkScenery. Grandma recline and quilt are episode staging, not a global pose change.
* Importable episode base: naskah/Perang Antar Tetangga.json. For complete custom camera/prop animation and exact timings, use test/perang-tetangga.cjs and test/perang-tetangga-stage.js; no third-party game graphics or protected soundtrack.
* Native storyboard and 3-sample-per-shot audit under naskah/perang-tetangga-qc. Cached voice takes and separated stereo audio buses are retained. Earlier episodes unaffected.
