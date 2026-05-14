@echo off
cd /d "%~dp0"

echo === CARVIS dev sunucusu ===
echo Klasor: %CD%
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo HATA: Node.js bulunamadi. https://nodejs.org adresinden kurun.
    goto END
)

if not exist "node_modules\" (
    echo node_modules yok - npm install...
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo npm install basarisiz.
        goto END
    )
) else (
    echo node_modules bulundu, kurulum atlandi.
)

if not exist ".env.local" (
    if exist ".env.example" (
        copy /Y ".env.example" ".env.local" >nul
        echo .env.local olusturuldu (.env.example'dan kopyalandi^).
    )
) else (
    echo .env.local mevcut, korundu.
)

echo.
echo Dev sunucusu baslatiliyor...
echo Port 3000 doluysa Next bir sonraki bos portu otomatik secer.
echo Durdurmak icin: Ctrl+C
echo.

call npm run dev

echo.
echo Dev sunucusu kapandi.

:END
echo.
pause