# Local voice cloning, all on D: (C: is nearly full). Two engines, each in its own venv:
#   chatterbox/  Resemble AI Chatterbox (MIT)       python 3.11, torch 2.6 CPU
#   qwen/        Qwen3-TTS 0.6B Base (Apache 2.0)   python 3.12, torch CPU
export UV_CACHE_DIR=D:/cluade-animations/.cache/uv HF_HOME=D:/cluade-animations/.cache/hf PYTHONUTF8=1 HF_HUB_DISABLE_SYMLINKS=1
cd "$(dirname "$0")"
which=$1
if [ "$which" = chatterbox ]; then
  uv venv chatterbox/.venv --python 3.11 && uv pip install --python chatterbox/.venv/Scripts/python.exe torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu \
  && uv pip install --python chatterbox/.venv/Scripts/python.exe chatterbox-tts --extra-index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match
fi
if [ "$which" = qwen ]; then
  uv venv qwen/.venv --python 3.12 && uv pip install --python qwen/.venv/Scripts/python.exe torch torchaudio --index-url https://download.pytorch.org/whl/cpu \
  && uv pip install --python qwen/.venv/Scripts/python.exe qwen-tts soundfile --extra-index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match
fi
echo "INSTALL $which exit $?"
