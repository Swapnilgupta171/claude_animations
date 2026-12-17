#!/usr/bin/env bash
# One-time setup of the Felt Sense reel engine on a fresh Linux cloud machine. Run from the repo root.
set -e
if ! command -v ffmpeg >/dev/null || ! (command -v chromium || command -v chromium-browser || command -v google-chrome) >/dev/null; then
  sudo apt-get update -y && (sudo apt-get install -y ffmpeg chromium || sudo apt-get install -y ffmpeg chromium-browser) || true
fi
if ! (command -v chromium || command -v chromium-browser || command -v google-chrome) >/dev/null; then
  # fallback: Chrome for Testing via npx (no system package)
  npx -y @puppeteer/browsers install chrome@stable --path "$HOME/.chrome" && export CHROME="$(ls -d $HOME/.chrome/chrome/*/chrome-linux64/chrome | head -1)"
fi
python3 -m pip install --quiet kokoro-onnx faster-whisper numpy scipy pillow soundfile
fc-list | grep -qi palatino || echo "note: Palatino font missing; captions fall back to the engine's bundled fonts (engine/fonts)."
echo "CHROME=${CHROME:-$(command -v chromium || command -v chromium-browser || command -v google-chrome)}"
echo SETUP OK
