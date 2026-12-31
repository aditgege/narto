# JOJO MART - Cinematic Acting and Audio V3

29 December 2026. Adit asked to learn useful principles from [make-disney-animation](https://github.com/MarcelinoBudiman/make-disney-animation) and apply them to our own existing Studio, not install or execute its skill. The public runbook is MIT licensed; we did not copy its source code, external assets or commands. We implemented our own lightweight procedural version adapted to this laptop and original characters.

## Acting beats
An authored cue marks **one story-relevant physical reaction**, not an automatic repeating idle. Generator > Gerak > Beat acting V3.
- motionCue: none, notice (glance/realize), present (offer/reveal), flinch (startled recoil), resolve (decision/emphasis), doubleTake (two-step recognition).
- motionAt: 0..1 fraction of clip where the reaction starts. motionStrength: 0..1 (default .75); motionSide left/right. Plan response timing against real recorded words if present.
- Absolute-time anticipation shortens before the anchor, followed by a quick weighted action and a bounded eased recovery, sometimes a small asymmetrical second reaction. No 60–140Hz fake jitter. Human/Jaka and extras share the solver; do not apply to Ubi or Mbah's special anatomy. No new paid audio.
- Generated actor head deformation is small and volume-conserving; no root squash, no automatic limb lengthening. Bounds cap acting hand reach; held objects and Grounded Posture V2 keep their hand/foot constraints. Longer idle holds are deliberate story choices, not a default.
- Use on active listener reactions as well as the speaker. One meaningful cue per shot; no mechanical zoom or movement in every scene. Existing unconfigured clips continue original motion.

Example: {"preset":"alien_chronid","action":"idle","rig":{"emotion":"shock","motionCue":"doubleTake","motionAt":0.58,"motionStrength":0.7,"motionSide":"right"}}.
A 3s clip at .58 anchors the main response around 1.74s (0.14s preparation, quick rise, settle).

## Looks per shot
Camera tab > Lighting adegan; cinemaLook classic, warm, suspense, cosmic, dramatic; cinemaStrength 0..1.
- classic retains original renderer, lighting and color. Warm for everyday warung; suspense uses a cool rim and optional low-cost outdoor haze; cosmic for portal/sci-fi reveal; dramatic focuses contrast. The existing directional and hemisphere lights are modified selectively, with restrained vignette below captions. No new Blender/Remotion install, heavyweight volumetric render passes, or blanket realistic redesign. Maintain JOJO MART character style and legibility.

## Audio Mixer
Seven local effect categories: ambience, Foley, object, tension, impact, transition, music (user-provided/licensed original material only). Embedded dialogue stays a separate center channel, locked Narto takes remain exact source buffers. Each audioFx entry can specify bus, pan (-1 L to +1 R), fadeIn/out seconds, gain, absolute offset. Mixer bus gains 0..1 (0=mute), master and dialogue gain, duck control. The mixer creates a simple ramp before and after cached voice windows for ambience/tension/transition/music; impact and localized Foley remain independent. Preview uses WebAudio stereo pan for effect cues; export mixes through OfflineAudioContext at 48 kHz, stereo AAC when advanced controls enabled. Pan is manually authored per cue, not automatically tracking objects. Normalization maintains common stereo headroom when necessary. Old projects without mixer settings/fields still use original mono export.
- Preset config JSON: {"audioMix":{"buses":{"ambience":0.65,"foley":0.85,"impact":0.9},"dialogueGain":1,"master":0.95,"duck":0.45}}. Optional fields on audioFx: {"bus":"object","pan":-0.35,"fadeIn":0.03,"fadeOut":0.1} alongside original label/data/duration/offset/gain. No remote file URLs or generated audio automatically. Only imported authorized recordings/SFX and original local Foley. Listen at real playback speed, avoid a bed that competes with natural dialogue.
- Separate distinct sound roles so timing/level can be edited without regenerating Redy or other fixed voices. Add a pause or accent only if the story earns it. The system does not autonomously generate background music or third-party sound.
- Do not automatically alter old Final masters.

## Validation
test/cinema-v3.cjs: native UI mixer and slider changes, generator Gerak control, look selection, local save/reload; old mono 1ch retained, 2ch stereo hard-left/right diagnostic crosses independent channels; peak .737, zero sampled visual flags for four native dialogue shots; repeat seek exact measured actor snapshot. Native MP4 export AAC stereo verified via ffprobe. Four clips alternate original vs warm/notice and original vs cosmic/present, using the exact cached Narto and alien takes. Reusable project and report under naskah/cinema-v3-qc. All audio SFX in the test are original local scratch audio. No claim of live audience retention or perfect studio-grade acoustics; this is a controllable production layer.
