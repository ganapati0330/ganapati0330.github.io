#!/bin/sh
# Microsoft Project の計算を再現した独立ライブラリとの突き合わせ（要 java と pip の mpxj）
cd "$(dirname "$0")"; unset JAVA_TOOL_OPTIONS; W=$(mktemp -d); J=$(python3 -c "import mpxj,os;print(os.path.dirname(mpxj.__file__))")/lib
node mpxj_make.js $W/x && javac -encoding UTF-8 -cp "$J/*" -d $W Mspdi.java 2>/dev/null && java -Dstdout.encoding=UTF-8 -Dfile.encoding=UTF-8 -cp "$W:$J/*" Mspdi $W/x 2>/dev/null
