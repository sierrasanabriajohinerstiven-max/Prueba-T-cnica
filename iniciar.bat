@echo off
REM Instala dependencias y enciende backend y frontend (Windows). Doble clic para ejecutar.
cd /d "%~dp0"
echo Instalando backend...
cd backend
python -m pip install -r requirements.txt
start "Backend - API" cmd /k python -m uvicorn app.api:app --port 8000
cd ..\frontend
echo Instalando frontend...
call npm install
start "Frontend - React" cmd /k npm run dev
timeout /t 6 >nul
start http://localhost:5173
echo Listo. Para apagar, cierra las ventanas "Backend - API" y "Frontend - React".
pause
