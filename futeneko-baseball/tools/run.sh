# run.sh CH chr ACTION rotz out size frames...
CH=$1; c=$2; A=$3; R=$4; O=$5; S=$6; shift 6
export FRAMES="$*" SPR_ROTZ=$R BB_NPZ=/home/claude/models/${c}_bb.npz SPR_SCALE=${SC:-2.0} SPR_CZ=${CZ:-0.72} GLB_F=/home/claude/models/fute_bb.glb GLB_K=/home/claude/models/kuro_bb.glb
mkdir -p $O; timeout 280 python3 spr_bb.py -- $CH all $A:0 $O ${S}x$S > $O.log 2>&1; grep -E "ALPHACUT|DONE|Error|Trace" $O.log | head -12
