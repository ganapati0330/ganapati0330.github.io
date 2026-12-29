#!/bin/sh
# 本物の Microsoft Project ファイルでの検査。試験用ファイルは MPXJ のソース（junit/data）を使う：git clone --depth 1 https://github.com/joniles/mpxj
# 使い方：NODE_PATH=<@xmldom/xmldom のある node_modules> sh tests/mpp_check.sh <mpxj>/junit
H=$(cd "$(dirname "$0")"; pwd); D=$(cd "$1"; pwd); unset JAVA_TOOL_OPTIONS; W=$(mktemp -d); mkdir $W/out; J=$(python3 -c "import mpxj,os;print(os.path.dirname(mpxj.__file__))")/lib
find "$D" -name "*mspdi*.xml" > $W/xml; echo "== Microsoft Project が保存した XML"; node "$H/msp_real.js" $W/xml ${2:-0}; node "$H/msp_cost.js" $W/xml
find "$D" -name "*.mpp" > $W/list; javac -cp "$J/*" -d $W "$H/Conv.java" 2>/dev/null && java -cp "$W:$J/*" Conv $W/list $W/out 2>/dev/null | tail -1; echo "== .mpp の直接読み取り"; node "$H/mpp_check.js" $W
echo "== 暦上の日時での比較（アプリの判定を使わない）"; node "$H/abs_compare.js" $W/xml $W/list
