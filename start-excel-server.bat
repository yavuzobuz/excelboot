@echo off
chcp 65001 >nul
title Excel AI Yardımcısı - Development Server

echo.
echo ╔═══════════════════════════════════════════════════════╗
echo ║            Excel AI Yardımcısı Sunucusu              ║
echo ╚═══════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0"

echo 📁 Proje Klasörü: %CD%
echo.

:: Node.js kontrolü
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js bulunamadı!
    echo Node.js kurulu olduğundan emin olun: https://nodejs.org
    pause
    exit /b 1
)

echo ✅ Node.js bulundu: 
node --version
echo.

:: NPM paketleri kontrolü
if not exist "node_modules" (
    echo 📦 NPM paketleri yükleniyor...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ NPM paket yüklemesi başarısız!
        pause
        exit /b 1
    )
    echo.
)

echo 🔧 SSL Sertifikaları kontrol ediliyor...
if not exist "certs\localhost.pem" (
    echo ⚠️  SSL sertifikaları bulunamadı
    echo Vite built-in HTTPS kullanılacak
) else (
    echo ✅ SSL sertifikaları mevcut
)
echo.

echo 🚀 Excel Development Server başlatılıyor...
echo.
echo 📍 Sunucu Adresi: https://localhost:5175
echo 📍 Excel Parametreli: https://localhost:5175/?excel=true
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

:: Development server başlat
call npm run dev

echo.
echo 🛑 Sunucu durduruldu.
pause
