#!/usr/bin/env sh
# CuentaAlCien: inicio en Mac o Linux.
# Arranca el servidor en segundo plano y abre el navegador; se cierra solo al cerrar la calculadora.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Necesitas instalar Node.js (versión 18 o más reciente): https://nodejs.org"
  exit 1
fi
nohup node servidor.js >/dev/null 2>&1 &
echo "CuentaAlCien está abierta en tu navegador. Puedes cerrar esta terminal."
