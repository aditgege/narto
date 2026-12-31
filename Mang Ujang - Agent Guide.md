# Mang Ujang — Jojo Mart character and prop kit
Mang Ujang is Narto's recurring human friend, a nighttime bakso seller who behaves as though he is having conversations with people nobody else can see. Narto assumes Ujang is talking to himself or imagining things; he has never been diagnosed with anything. The crucial twist is that Ujang's perceptions are real: creatures and people from adjacent dimensions actually occupy spaces that ordinary humans cannot perceive. This is fictional supernatural worldbuilding, not a portrayal of schizophrenia as supernatural or dangerous. Preserve his distinct slender long face, slightly greying side-parted hair, short goatee, ochre work shirt, blue-grey apron and shoulder towel. Narto remains dry, skeptical, and habitually rationalizes everything. Ujang is matter-of-fact, slightly eccentric, calm around the impossible, and treats even a monstrous customer as an ordinary hungry person. Voice not cast yet; do not change the locked Narto voice or spend credits on Ujang until a later script is approved.

### Character chemistry
- At first, show the mundane human POV: Ujang serves a bowl to an empty stool, complains when someone invisible asks for extra noodles, or shifts his cart to make space for an unseen queue.
- Show an objective, audience-only visual clue or reveal later (a physical spoon moves, an exact payment materializes, a change of viewpoint reveals the hidden customer). Ujang is demonstrably correct, not merely an unreliable narrator.
- Narto doesn't suddenly learn about the portal. He explains what he witnesses as wind, a prank, coincidence, or something ordinary. He tolerates Ujang because they are friends. Ujang never needs to convince him.
- Humor comes from their opposing perspectives and practical vendor problems, not from mocking mental illness. Avoid overexplaining the mechanics; build the mystery across episodes.

## Native IDs
- Character presets: narto (existing visual design fixed under a named preset), ujangBakso. Outfit: baksoApron.
- Scenery: baksoCart (0 open, animated steam; 1 closed), baksoStool (0 green, 1 red, 2 blue), baksoTeaTable, baksoBowl, baksoCoffee. The standalone cart is 6.4 × 5.64 × 3.1 native units (3.3 units/m), facing +Z; push handles are to -X. Bowls and cups variant 0 sit on low table at Y 1.65, variant 1 at serving height, variant 2 on floor. Do not scale tabletop items independently without compensating their height.
- Rig: bodyPose sitStool, with planted feet, bent hips and knees. Use low stools height 1.10 with approximately 100% human character height. No root translation required. Transition via bodyPoseFrom/bodyPoseStart/bodyPoseEnd.
- New built-in set: Jojo Mart > Tengah malam / Mang Ujang. Select from the Warung generator. Native function baksoNightClip('warungMalam') / baksoNightSet() (does not alter older sets). Cart, two stools, table, bowls and coffee separately movable.
- Starter project: Mang Ujang - Bakso Kit.json, 6 validated native clips (cart, character, seated, talk, walk, closed variant). Camera examples are in project; all photo previews in naskah/bakso-kit-qc.

## Staging
Default stools: Narto x-2.90 z3.03 yaw -28; Ujang x-5.85 z3.03 yaw 28. Place table x-4.38 z4.35, cart x-9.45 z2.10 yaw 9. Keep storefront entrance unblocked. Night conversations can start with the quiet cart steam and coffee then cut to two-shot or singles. Use only a few natural lines and let their familiar friendship read in behavior.

