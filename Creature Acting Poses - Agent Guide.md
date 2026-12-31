# Creature acting poses — reusable in Studio

Use named rig.bodyPose values in the existing body pose dropdown or in agent JSON:
- duelBrace: stylized dramatic two-arm ready/brace pose, independent of face and action. 
- duelRecoil: expressive reaction pose; interpolate from duelBrace, no real weapon model built into the rig. 
- kneel: planted kneeling/body lowering with bent legs; transitions between stand, kneel, and weary. Both feet, knees, hips and torso are coordinated.

Examples (one clip each): 
{"preset":"alien_cyclops","action":"talk","rig":{"bodyPose":"duelBrace","emotion":"angry"}}
{"preset":"alien_insectoid","action":"idle","rig":{"bodyPoseFrom":"duelBrace","bodyPose":"duelRecoil","bodyPoseStart":0.12,"bodyPoseEnd":0.26}}
{"preset":"alien_cyclops","action":"idle","rig":{"bodyPoseFrom":"weary","bodyPose":"kneel","bodyPoseStart":0.29,"bodyPoseEnd":0.85}}
{"preset":"alien_cyclops","action":"idle","rig":{"bodyPoseFrom":"kneel","bodyPose":"weary","bodyPoseStart":0.10,"bodyPoseEnd":0.83}}

Episode adapter test/perang-warung-v3-stage.js attaches stylized glowing fantasy props to hand anchors while bounding shoulder-to-wrist reach and animating expressively, not a general physical simulation. The defeated alien is kneeling before the threat; his prop is left on the ground. Customer shot shows a neutral approach, stop/reaction, and departure along the matching mark; camera follows and lets her exit frame. Existing Warung Final and Action Cut renders are retained. All 16 original VO stems and complete mixed AAC are reused; timing remains 94.5 seconds.
