# Jojo Mart Studio – cinematic camera reference

Select through Properti klip → Kamera → Sudut pandang. Eight quick shots map to the same persisted POV IDs. Selection changes framing; it does not change cast, pose, props or scenery.

## JSON agent interface
- pov: exact ID in manifest.cameraPresets (27 choices). POV defaults to normal. Existing IDs keep original target selection.
- povActor: auto, ubi, mbah, jaka, guest0…guest3; explicitly select a visible performer. New presets auto-select speaker, except reaction auto-selects nearest listener.
- angle -180…180; pitch 4…74 (neutral 16); zoom .55…1.75; lift -2…2. Relative angles follow the performer's body yaw. travel: still, push, back, orbit, punch. Legacy chase uses the free camera with follow.
- Objects remain physical obstacles; new single-character shots adjust camera distance/lens if possible, but may require actor repositioning or alternate angle in a tight set.

Valid JSON examples:
{"cam":"pair","speaker":"jaka","pov":"reaction","povActor":"auto","duration":2}
{"cam":"pair","speaker":"jaka","pov":"otsLeft","povActor":"mbah","duration":3}
{"cam":"custom","extras":[{"preset":"alien_bumkin","action":"walk","rig":{"x":-5,"endX":1,"z":4}}],"pov":"rear","povActor":"guest0","travel":"back"}
{"cam":"jaka","rig":{"jaka":{"prop":"bottle"}},"pov":"detail","duration":2}

## Practical coverage for Warung Simpang Nol
- Establishing: reveal location and actor geography.
- Full body / profiles: physical comedy and walking.
- Medium / three-quarter: expressive dialogue.
- Close-up / extreme: reveal and emotional beats.
- Reaction: show the listener, let the joke land.
- Two-shot / over-the-shoulder: customer and keeper exchange. Keep screen direction and eyelines consistent.
- Insert / first: focus product, hand, clue.
- Worm's-eye: dramatic entrance, high angle: vulnerability.
- Overhead: spatial arrangement; rear: follow actor/reveal destination; Dutch: unsettling moment (use sparingly).

Sources consulted:
https://www.adobe.com/uk/creativecloud/video/production/cinematography/camera-shots-and-angles.html
https://www.adobe.com/creativecloud/video/production/cinematography/camera-shots-and-angles/sequence-shot.html
https://www.adobe.com/uk/creativecloud/video/production/cinematography/camera-shots-and-angles/over-the-shoulder-shot.html
https://www.adobe.com/creativecloud/video/production/cinematography/camera-shots-and-angles/close-up-shot.html

Verification: test/cinema-pov.cjs, native Playwright Chromium. All 27 rendered portrait and landscape; 13 actual Jojo views rendered; finite and relative camera positions; reaction auto listener; selection, persistence, reset. Test scene: Camera Coverage Test.json. Native screenshots: test/cinema-pov-qc.
