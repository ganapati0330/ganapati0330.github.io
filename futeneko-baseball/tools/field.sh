CH=$1; c=$2
export BB_NPZ=/home/claude/models/${c}_bb.npz GLB_F=/home/claude/models/fute_bb.glb GLB_K=/home/claude/models/kuro_bb.glb NOBALL=1
export FR_Jog="0 6 12 18 24 30" FR_News_Idle="0" FR_Pitch="86 97" FR_React_Happy="55" FR_React_Guts="30 60 80" FR_React_Sigh="76 140" FR_Catch="0 20 30 36"
for d in 0 1 2 3 4 5 6 7; do SPR_EL=32 SPR_SCALE=1.5 SPR_CZ=0.5 SPR_ROTZ=$((d*45)) timeout 250 python3 spr_bb.py -- $CH all Jog:0,News_Idle:0,Pitch:0,React_Happy:0 f_$c/$d 220x220 > f_$c$d.log 2>&1; tail -1 f_$c$d.log; done
FR_React_Happy="30 50 70" SPR_SCALE=1.5 SPR_CZ=0.58 SPR_ROTZ=0 python3 spr_bb.py -- $CH all React_Guts:0,React_Happy:0,React_Sigh:0 g_$c 480x480 > g_$c.log 2>&1; tail -1 g_$c.log
SPR_SCALE=1.7 SPR_CZ=0.66 SPR_ROTZ=180 python3 spr_bb.py -- $CH all Catch:0 h_$c 480x480 > h_$c.log 2>&1; tail -1 h_$c.log
