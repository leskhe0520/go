#!/bin/sh
# engine.wasm 만들기: clang과 wasm-ld만 있으면 된다
cd "$(dirname "$0")"
F="-O3 -ffast-math -fno-builtin-memset -fno-builtin-memcpy -Wno-everything"
clang --target=wasm32 -msimd128 -mbulk-memory $F -nostdlib -Wl,--no-entry -Wl,-z,stack-size=4194304 -Wl,--strip-all -o engine.wasm engine.c
