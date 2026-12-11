#!/usr/bin/env bash
# Instala dependencias y enciende backend y frontend (Mac/Linux). Ejecutar: ./iniciar.sh
set -e
cd "$(dirname "$0")"
(cd backend && python3 -m pip install -r requirements.txt)
(cd frontend && npm install)
(cd backend && python3 -m uvicorn app.api:app --port 8000) &
(cd frontend && npm run dev) &
sleep 6
echo "Abre http://localhost:5173  (Ctrl+C para apagar)"
wait
