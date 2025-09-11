@echo off
chcp 65001 > nul
title ExcelBot AI - Customer License Generator
color 0C

echo.
echo ===============================================
echo    ExcelBot AI - Customer License Creator
echo ===============================================
echo.
echo Bu tool ile müşterileriniz için lisans üretebilirsiniz.
echo.

set /p customer_name="Müşteri adı: "
if "%customer_name%"=="" (
    echo Hata: Müşteri adı boş olamaz!
    pause
    goto end
)

set /p customer_email="Müşteri email: "
if "%customer_email%"=="" (
    echo Hata: Email boş olamaz!
    pause
    goto end
)

echo.
echo Lisans tipi:
echo [1] Tam lisans (365 gün)
echo [2] Demo lisans (30 gün)
echo [3] Özel süre
echo.
set /p license_type="Seçiminiz (1-3): "

if "%license_type%"=="1" (
    set valid_days=365
    set demo_flag=
) else if "%license_type%"=="2" (
    set valid_days=30
    set demo_flag=-Demo
) else if "%license_type%"=="3" (
    set /p valid_days="Kaç gün geçerli olsun: "
    set demo_flag=
) else (
    echo Geçersiz seçim!
    pause
    goto end
)

cls
echo.
echo ===============================================
echo         LİSANS OLUŞTURULUYOR
echo ===============================================
echo.
echo Müşteri: %customer_name%
echo Email: %customer_email%
echo Süre: %valid_days% gün
echo.
echo Lütfen bekleyin...
echo.

:: Run license generator
powershell.exe -ExecutionPolicy Bypass -File "LICENSE_GENERATOR.ps1" -CustomerName "%customer_name%" -CustomerEmail "%customer_email%" -ValidDays %valid_days% %demo_flag%

echo.
echo ===============================================
echo LİSANS PAKETİ HAZIR!
echo ===============================================
echo.
echo customer-packages klasöründe ZIP dosyasını bulacaksınız.
echo Bu dosyayı müşteriye gönderebilirsiniz.
echo.
echo ZIP içindekiler:
echo - INSTALL_EXCELBOT.bat (otomatik lisans ile)
echo - COMMERCIAL_INSTALLER.ps1
echo - README.md (kurulum talimatları)
echo.
echo Müşteri sadece INSTALL_EXCELBOT.bat'a sağ tık yapacak!
echo "Run as administrator" seçecek ve kurulum otomatik olacak!
echo.

:end
echo.
echo customer-packages klasörünü açmak ister misiniz? (y/n)
set /p open_folder=""
if /i "%open_folder%"=="y" (
    if exist "customer-packages" (
        start explorer "customer-packages"
    ) else (
        echo Henüz hiç paket oluşturulmamış.
    )
)

echo.
echo Teşekkürler! Günlük satışlarınızı takip etmeyi unutmayın.
pause
