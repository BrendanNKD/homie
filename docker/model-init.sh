#!/bin/sh
set -eu

: "${OLLAMA_CHAT_MODEL:?OLLAMA_CHAT_MODEL is required}"
: "${OLLAMA_EMBED_MODEL:?OLLAMA_EMBED_MODEL is required}"

ollama pull "${OLLAMA_CHAT_MODEL}"

if [ "${OLLAMA_EMBED_MODEL}" != "${OLLAMA_CHAT_MODEL}" ]; then
  ollama pull "${OLLAMA_EMBED_MODEL}"
fi
