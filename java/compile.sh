#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

mkdir -p bin
echo "Mengompilasi source code Java Aura Improvement..."
javac -d bin $(find src -name "*.java")
echo "Kompilasi selesai! File .class tersimpan di folder bin/"
