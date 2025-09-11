@echo off
chcp 65001 >nul
title ExcelBot AI - Hızlı Kurulum
cls

echo.
echo     ╔══════════════════════════════════════╗
echo     ║        ExcelBot AI Eklentisi         ║
echo     ║         Hızlı Kurulum v1.0           ║
echo     ╚══════════════════════════════════════╝
echo.
echo 🚀 ExcelBot AI eklentisini yüklemek üzeresiniz!
echo.
echo ⚡ Bu script şunları yapacak:
echo    • Excel'i güvenli şekilde kapatacak
echo    • Eklentiyi Windows registry'ye kaydedecek  
echo    • Excel'i yeniden başlatacak
echo    • Eklentiyi kullanıma hazır hale getirecek
echo.
echo ⚠️  Önemli: Tüm Excel dosyalarınızı kaydedin!
echo.
set /p choice="Kuruluma başlamak için 'E' tuşuna basın (Çıkmak için herhangi bir tuş): "
if /i not "%choice%"=="E" (
    echo İşlem iptal edildi.
    timeout /t 2 >nul
    exit /b 0
)

echo.
echo 🔄 Kurulum başlıyor...
echo.

:: Manifest kontrolü
if not exist "manifest.xml" (
    echo ❌ manifest.xml bulunamadı!
    echo Bu dosyayı manifest.xml ile aynı klasöre koyun.
    pause
    exit /b 1
)

:: PowerShell script'ini çalıştır
if exist "install-excelbot-addin.ps1" (
    echo 🔧 Gelişmiş kurulum başlatılıyor...
    powershell -ExecutionPolicy Bypass -File "install-excelbot-addin.ps1"
) else (
    echo 🔧 Basit kurulum başlatılıyor...
    call "install-excelbot-addin.bat"
)

echo.
echo ✨ Kurulum tamamlandı!
echo Excel'de Ana Sayfa → AI Yardımcı → ExcelBot AI
echo.
pause