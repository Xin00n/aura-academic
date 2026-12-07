#!/usr/bin/env bash
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [ ! -d "bin/com/aura" ]; then
    echo "Folder bin belum terisi, menjalankan kompilasi terlebih dahulu..."
    ./compile.sh
fi

java -cp bin com.aura.Main "$@"
