# Hybrid Face Prototype V1
Status: opt-in prototype; no default character or final episode was replaced.

## Technique
2D vector artwork rendered to a 512×512 transparent texture. Vertices are ray-projected onto the original 3D head/jaw surface, so the features follow head turns, with depth occlusion. No camera-facing billboard. Narto's head silhouette, hair, body, costume and voice stay original. The creature uses the exact V2 head and spectral body. The 3D face is preserved in the original rig, while the opt-in demo hides face meshes and mouth shader and substitutes the flat artwork.

- Reusable: src/hybrid-face-v1.js, createHybridFace2D(T,parent,surfaces,options)
- Prototype adapter/load: test/hybrid-face-preview.cjs. It creates isolated copies of the original rig to expose face parts; no modification to the native default human pipeline.
- Presets: neutral, deadpan, joy, shock, fear, angry, skeptical, sad, cry, disgust, laugh, confused.
- Native sampleSpeech (existing dialogue envelope & estimated visemes) drives the mouth. A/E/I/O/U/M plus manual REST/F/L shapes. Eye direction, blink, tears, and sweat update independently.
- Projection tests: front / three-quarter / side plus 12 rows of emotion renders on the two actual model types. 1,354 of 1,369 projected samples on Narto, 1,303 of 1,369 on the creature. These are ray hits, not a guarantee every possible camera angle is clear.
- Demo: original Narto and creature takes from Tiga Hari Mulas; no generation charges. The first 12 seconds are a deliberately silent expression showcase, then cached voices.
- Next if approved: expose a proper per-character toggle in the editor, optionally blend continuous expression weights instead of preset switches, test every species and dynamic angle before updating existing episodes.
