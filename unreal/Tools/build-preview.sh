#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
: "${WASI_SDK_PATH:?Set WASI_SDK_PATH to the extracted WASI SDK directory}"
node unreal/Tools/content.mjs
# Some WASI SDK 25 installations omit the target libc++ headers from clang's search path.
"$WASI_SDK_PATH/bin/clang++" -isystem "$WASI_SDK_PATH/share/wasi-sysroot/include/wasm32-wasi/c++/v1" \
  -std=c++20 -O3 -ffp-contract=off -mexec-model=reactor -Wl,--strip-all -Wl,-z,stack-size=262144 \
  unreal/Source/EndlessWar/War.cpp unreal/Source/EndlessWar/Campaign.cpp unreal/Preview/Bridge.cpp -o unreal/Preview/game.wasm
corepack pnpm exec vite build --config unreal/Tools/vite.config.mjs
