# JOJO MART — Production QC & storyboard v1

Learning note prepared after studying the public Kisalora 2.5D animation workflow on 28 December 2026. It is a reference for production discipline, **not their skill, source code, visual identity, assets, music, character models, or commands**. All new functionality is original and works in our existing Three.js Studio. Nothing from the repository was installed or executed. Reference links:

- [Main workflow](https://github.com/fxrnands/kisalora-animation/blob/main/plugins/animation-2-5d/skills/animation-2-5d/SKILL.md)
- [Storyboard framing](https://github.com/fxrnands/kisalora-animation/blob/main/plugins/animation-2-5d/skills/animation-2-5d/references/storyboard.md)
- [Camera and acting](https://github.com/fxrnands/kisalora-animation/blob/main/plugins/animation-2-5d/skills/animation-2-5d/references/camera-motion.md)
- [Visual review checklist](https://github.com/fxrnands/kisalora-animation/blob/main/plugins/animation-2-5d/skills/animation-2-5d/references/checks.md)
- [Sound events](https://github.com/fxrnands/kisalora-animation/blob/main/plugins/animation-2-5d/skills/animation-2-5d/references/audio.md)
- [Timing approach](https://github.com/fxrnands/kisalora-animation/blob/main/plugins/animation-2-5d/skills/animation-2-5d/scripts/timing.py) (study only; our estimator is based on the existing JOJO dialogue envelope)
- [Text and cover workflow](https://github.com/fxrnands/kisalora-animation/blob/main/plugins/animation-2-5d/skills/animation-2-5d/references/text-thumbnail.md)
- [License](https://github.com/fxrnands/kisalora-animation/blob/main/LICENSE)

## JOJO MART production sequence

Use Story Framework V2.md and Pacing V2.md first. No external narrator by default, no additional credit spend until user approves production, same locked character voices.

1. Write the premise, dialogue, action beats, intentional hold and camera motivations. Keep the cast and reusable scenery stable. Note asset gaps explicitly.
2. Render boards directly from the **native engine** (same models, location, lens and poses as the intended output). Review setup/action/reaction at 10%, 50%, and 90% of each shot, and inspect important props in close-up. Save board pages, not images from another style. If a crucial camera cut uses a custom stage adapter, attach the actual camera/rig snapshot and make a matching storyboard with that adapter; native re-render of a legacy JSON may not match the custom final video.
3. Check story with muted scratch animatic and Pacing QC first. Confirm staging before ElevenLabs; the real take is only generated or imported when approved. Once cached voice exists, use **Timing kata klip** to make provisional word/phrase anchors. Verify words that trigger turns, reveals and contact by listening. Keep the exact recording; adjust images and gaps around it, never blindly speed the voice.
4. Animate in coherent batches of 5–8 shots. Use purposeful full-body acting: preparation, decisive motion, follow-through, settling. Offset listener reaction by a few frames, keep feet planted, hand/prop contact fixed, and allow hair/antennae and held objects to trail motion slightly. Use Pacing v2, not a rigid minimum shot duration.
5. QC each batch, then the episode. Review all storyboards and dense-scan risky shots. Inspect camera cuts across the boundary and action cycles in motion; the automatic diagnostics are evidence, not a substitute for watching.
6. Align Foley events to actual contact frames, repeat a recognizable SFX for callbacks, control background level around key dialogue, keep atmosphere present but not dominant. Hold music briefly at a reveal only if the story calls for music; reuse authorized audio or original SFX. Do not generate extra sound just for QC.
7. After reviewing subtitle timing and readability, prepare a dedicated cover shot in our original JOJO style. One central visual contradiction, readable even as a small crop; keep the focal face/prop within the middle square. Keep title and caption concise. No automatic posting.

## Native Production QC

Button **Production QC** in the Studio next to Pacing QC.

- **Scan 3 frame/shot**: creates board of every clip and grouped visual flags. Click any image/flag to open that actual clip timestamp. Download JSON auditable report and paged storyboard PNG.
- **Detail klip (4 fps)**: inspect the selected clip at a denser cadence and all sampled images.
- **Per frame (24 fps)**: exact clip-local frame sampling up to 360 frames (15s), useful on contact/camera shots. Keep start/middle/end plus first occurrence per issue; use the exact flag timestamp for visual follow-up. Can stop scans without mutating the project. This is not a claim every frame of a custom final export has been inspected.
- **Timing kata klip**: decode the cached local audio already in the clip; estimate word boundaries and pauses from its amplitude envelope and supplied transcript. Export JSON or explicitly apply phrase-level subtitles in the same existing subtitle style. It is not ASR/forced alignment: timestamps are estimates, transcriptions are not verified automatically, and pause/word boundaries may be wrong. No voice, no transcript or an entirely mixed audioFX track means no word-level report. Caption changes are opt-in and invalidated on transcript, voice, offset or duration edit. No VO change.

Checks are conservative review candidates:
- Human/alien visible arm reach; foot penetration/floating relative to nominal floor; tight actor proximity. Legacy Ubi/Mbah nonstandard models need manual limb inspection.
- Independently placed scenery object bounds overlapping significantly. Furniture contact can be intentional. The test does not resolve all intersections inside a composite prop.
- Speaking/focal face outside view or ray occluded by other visible opaque geometry; POV, detail, OTS and rear shots are excluded from automatic face checks because the face may intentionally be hidden.
- Lens center inside a solid scenery box, including instanced mesh placement. Irregular organic geometry and thin surfaces still need manual inspection.
- Caption placement near focal face, almost-static sampled imagery; both are approximations. They cannot distinguish purposeful suspense or every problematic overlap.
- Existing Pacing QC complements this: voice lead/tail, reply gaps, walking speeds, camera moves and holds.

For a bug report, inspect the actual reported frame, then fix the underlying rig/asset/camera logic if possible, search for the same failure in related shots, document what intentionally overlaps, re-scan and show before/after. Do not suppress a flag merely to pass. Do not describe a sample scan as a complete pass over a different final export. Preserve all previously approved Final MP4s and raw audio.

## Quality and performance choices for our laptop
Our style remains stylized 3D, not flat 2.5D. Polish close-up silhouettes, rounded edges, materials, contact, lighting and distinctive characters at their actual shot scale. Use fine detail where the lens sees it, cheaper geometry for background assets, and striking motivated lighting for a few hero shots only. Do not require maximal mesh density for every background asset. No blanket engine replacement or heavyweight render mode.

Implementation: src/production.js; src/rig.js QC snapshot; independent scenery bounds in src/scenery.js; optional captionCues in native clip JSON; agent metadata in manifest and Panduan AI. QA: test/production-qc-v1.cjs. Verified native storyboard, clickable review, 4fps scan, deliberate actor and scenery overlap fixtures, estimate from actual cached Indonesian voice, caption apply/invalidate and save/reload. All prior projects remain unchanged unless user explicitly edits a clip.
