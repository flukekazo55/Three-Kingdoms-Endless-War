#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
: "${WASI_SDK_PATH:?Set WASI_SDK_PATH to the extracted WASI SDK directory}"
node unreal/Tools/content.mjs
"$WASI_SDK_PATH/bin/clang++" -std=c++20 -O3 -ffp-contract=off -mexec-model=reactor -Wl,--strip-all -Wl,-z,stack-size=262144 \
  unreal/Source/EndlessWar/War.cpp unreal/Source/EndlessWar/Campaign.cpp unreal/Preview/Bridge.cpp -o unreal/Preview/game.wasm
corepack pnpm exec vite build --config unreal/Tools/vite.config.mjs
