# JOJO MART — Pacing v2

Requested 28 Dec 2026 after Adit reviewed the published-ready clips. Scope: new episodes and their animatics. Preserve all existing source projects, audio takes and Final MP4s. No additional voice credits for QC.

## Why change pacing

Native final timeline audit of 7 episodes:
- Median shots range 2.12–3.50 s. Five of seven have median ≥3 s.
- Across all 176 shots, 119 are ≥3 s; some are legitimate long dialogue/action.
- 38 of 72 embedded-voice shots carry more than 0.60 s of tail after the actual take ends (counted from clip timing, not waveform silence). The 7 masters have about 51.6 s total tail. This is potential review space, **not all removable**: reactions, inner voice mixed into foley, narrative cues and intentional holds may occupy it.
- Example: Tolong Matiiin Lampunya median voice tail ~1.09 s; Tukar Galon ~0.71 s; Bensin Seribu V2 ~0.26 s. Use the latter rhythm as our existing comparison baseline.
- Legacy route planner targets 2.35 scene units/s (~0.71 m/s) for walking and preserves the entire old clip duration. Short paths may therefore feel even slower. New natural route target is 3.75 units/s (~1.14 m/s), pace faster only when motivated.

## Timing targets (24 fps)
These are starting targets, not maximum limits. Keep long lines and meaningful tension when the story needs them.

| Beat | v2 target |
|---|---|
| Opening | action/visual question in first 0–1.5 s; no preamble |
| Voice lead | 2–4 frames (0.08–0.17 s), preferably on action |
| Voice tail | 3–8 frames (0.13–0.33 s) if nothing else happens |
| Conversational answer | generally 0.15–0.40 s response gap; listener starts reacting to the prior line |
| Reaction insert | 0.30–0.70 s; purposeful anticipation 0.60–1.15 s |
| Visual insert | ~0.65–1.60 s |
| Dialogue shot | often 1.3–2.5 s; if line is long, cut to listener/prop during same voice, not truncate it |
| Camera | hard cut, cut-on-action, J/L cut; no routine 2–4 s zoom/orbit. Reserve lingering wide for dramatic payoff |
| Walk/run | 3.75 / 6.2 scene units/s by default, preserve planted feet and stride. Short approach is often 0.8–1.4 s |
| Physical comedy | anticipation ~0.12–0.25 s, action ~0.15–0.60 s, recovery/reaction ~0.20–0.45 s; heavy objects and horror can be slower |

Do not globally speed up finished clips, audio, or all gestures. Dialogue can remain natural; remove pauses between lines, overlap acting, and use camera cuts motivated by changing information. Don't force every video to a short fixed runtime: a 60–90 s episode should earn its duration with more actual beats, not padding.

## Workflow for a new script
1. Build a timed beat sheet with scene purpose, camera, concurrent listener movement, prop action, and foley. A shot without voice is fine if information or stakes visibly change.
2. Make a silent/scratch animatic. If 2 seconds pass with no visible or acoustic change, mark intended tension or cut/reframe. Use action anchors, not endless eye contact. Every reaction has a reason.
3. After approved VO arrives, measure each actual cached take. Fit shot duration to the take, then audit lead/tail and conversational gaps. Never time-stretch voice merely to make the scene fast. Use J/L cuts or carry identical voice across a cut if the source supports it.
4. Run Studio **Pacing QC**. Review each flag; it is diagnostic, not an automatic trim. For embedded voice, aim for tail >0.6 s to be uncommon except intentional beats. External audioFX mixed dialogue is not interpreted as silence; manually listen to it.
5. Use **Jalur 3D → Langkah natural** on new routes: the route active duration is separate from clip duration. For a 4-unit walk, active time ~1.07 s even in a 4 s dialogue clip. Existing global audioFX locks clip duration to protect offsets. Split overlong paths rather than stretching the rig.
6. Review at normal 1× speed (sound on and off) and check that movement, cut timing, facial reaction and Foley coincide. Export only after QC. Do not overwrite prior masters as part of this change.

## Agent-friendly
- src/pacing.js exports auditPacing(), naturalRouteTiming() and pacingStandard.
- Native editor filter: shot number, timestamp and exact flag. It only navigates; it never edits the timeline.
- Source manifest includes pacing bounds. Consult the current manifest for actual supported actions.
- Test script: test/pacing-v2.cjs. Audit runner: test/pacing-audit.cjs.

- In **Aksi prop**, the new default Tempo is Pacing v2, e.g. toss/catch 2.1s instead of 3.4s, inspect 1.7s instead of 3.4s, drop 1.65s instead of 3.4s. Original phase paths are maintained. Choose Lama / dramatis only when justified. In shorthand JSON use `pace: "v2"`; legacy clips retain their saved durations.
