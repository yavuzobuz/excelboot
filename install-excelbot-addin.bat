@echo off
chcp 65001 >nul
cls
echo =============================================
echo    ExcelBot AI Eklenti Yükleme Scripti
echo =============================================
echo.

:: Manifest dosyasının varlığını kontrol et
if not exist "manifest.xml" (
    echo ❌ HATA: manifest.xml dosyası bulunamadı!
    echo Bu scripti manifest.xml dosyasının bulunduğu klasörde çalıştırın.
    echo.
    pause
    exit /b 1
)

:: Excel'in kurulu olup olmadığını kontrol et
echo 🔍 Excel kurulumu kontrol ediliyor...
reg query "HKLM\SOFTWARE\Microsoft\Office" >nul 2>&1
if errorlevel 1 (
    echo ❌ Microsoft Office/Excel bulunamadı!
    echo Lütfen önce Microsoft Excel'i yükleyin.
    pause
    exit /b 1
)

echo ✅ Excel kurulumu bulundu.
echo.

:: Manifest dosyası yolunu al
set "MANIFEST_PATH=%CD%\manifest.xml"
echo 📂 Manifest dosyası: %MANIFEST_PATH%
echo.

:: Excel'i kapatma uyarısı
echo ⚠️  ÖNEMLİ UYARI:
echo Excel açıksa lütfen kapatın ve herhangi bir tuşa basın.
echo Bu işlem Excel'i yeniden başlatacaktır.
echo.
pause

:: Excel süreçlerini kapat
echo 🔄 Excel süreçleri kapatılıyor...
taskkill /F /IM excel.exe >nul 2>&1
taskkill /F /IM EXCEL.EXE >nul 2>&1
timeout /t 2 >nul

:: Registry'de eklenti kayıt yolu oluştur (Office 365/2016+)
echo 📝 Registry kayıtları yapılıyor...

:: Kullanıcı bazında eklenti kayıtları
set "REG_PATH=HKCU\SOFTWARE\Microsoft\Office\16.0\WEF\TrustedCatalogs"
set "CATALOG_ID={12345678-1234-1234-1234-123456789ABC}"

:: Güvenilir katalog oluştur
reg add "%REG_PATH%\%CATALOG_ID%" /v "Id" /t REG_SZ /d "%CATALOG_ID%" /f >nul 2>&1
reg add "%REG_PATH%\%CATALOG_ID%" /v "Url" /t REG_SZ /d "file:///%MANIFEST_PATH%" /f >nul 2>&1
reg add "%REG_PATH%\%CATALOG_ID%" /v "Flags" /t REG_DWORD /d "1" /f >nul 2>&1

:: Office 2019/365 için alternatif yol
set "REG_PATH2=HKCU\SOFTWARE\Microsoft\Office\16.0\Excel\Options"
reg add "%REG_PATH2%" /v "DeveloperMode" /t REG_DWORD /d "1" /f >nul 2>&1

:: Eklenti manifest dosyasını doğrudan kaydet
set "ADDINS_PATH=%APPDATA%\Microsoft\AddIns"
if not exist "%ADDINS_PATH%" mkdir "%ADDINS_PATH%"
copy "manifest.xml" "%ADDINS_PATH%\ExcelBot-manifest.xml" >nul 2>&1

echo ✅ Registry kayıtları tamamlandı.
echo.

:: Excel'i yeniden başlat
echo 🚀 Excel başlatılıyor...
echo.

:: Excel'i başlat ve geliştirici modunu etkinleştir
start "" "excel.exe"
timeout /t 3 >nul

echo =============================================
echo            KURULUM TAMAMLANDI! 🎉
echo =============================================
echo.
echo ✅ ExcelBot AI eklentisi yüklendi!
echo.
echo 📋 Nasıl Kullanacaksınız:
echo 1. Excel'de 'Ana Sayfa' sekmesine gidin
echo 2. 'AI Yardımcı' grubunu bulun
echo 3. 'ExcelBot AI' butonuna tıklayın
echo.
echo 🔧 Eğer eklenti görünmüyorsa:
echo 1. Geliştirici → Eklentiler → Eklentimi Karşıya Yükle
echo 2. %MANIFEST_PATH% dosyasını seçin
echo.
echo ⚠️  Sorun yaşıyorsanız:
echo - Excel'i tamamen kapatıp yeniden açın
echo - Windows'u yeniden başlatın
echo - Antivirüs yazılımının engellemediğinden emin olun
echo.
echo Keyifli çalışmalar! 🚀
echo.
pause