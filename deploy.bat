@echo off
cd /d "%~dp0"

echo === CARVIS Vercel deploy ===
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo HATA: Node.js bulunamadi.
    goto END
)

REM Vercel CLI yoksa global kur
call vercel --version >nul 2>&1
if errorlevel 1 (
    echo Vercel CLI bulunamadi. Global olarak kuruluyor...
    call npm install -g vercel
    if errorlevel 1 (
        echo Vercel CLI kurulumu basarisiz.
        goto END
    )
)

REM Giris yapilmis mi kontrol et
call vercel whoami >nul 2>&1
if errorlevel 1 (
    echo.
    echo Vercel'e giris gerekiyor. Tarayicida acilacak link ile onaylayin.
    call vercel login
    if errorlevel 1 (
        echo Giris yapilamadi.
        goto END
    )
)

echo.
echo Production deploy basliyor...
echo Ilk seferde proje adi/team sorulacak. Sonraki seferlerde otomatik gider.
echo.

call vercel --prod

:END
echo.
pause