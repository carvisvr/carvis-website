@echo off
cd /d "%~dp0"

echo === CARVIS production build ===
echo.

if not exist "node_modules\" (
    echo node_modules yok - npm install...
    call npm install --no-audit --no-fund
    if errorlevel 1 ( goto END )
)

echo Type-check...
call npx tsc --noEmit
if errorlevel 1 (
    echo Type-check basarisiz. Build durduruldu.
    goto END
)

echo.
echo next build...
call npx next build
if errorlevel 1 (
    echo Build basarisiz.
    goto END
)

echo.
echo Build tamam. Onizleme baslatiliyor: http://localhost:3000
echo Durdurmak icin: Ctrl+C
echo.

call npx next start

echo.
echo Onizleme sunucusu kapandi.

:END
echo.
pause