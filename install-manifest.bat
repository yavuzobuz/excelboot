@echo off
chcp 65001 > nul
title Excel Eklenti Yükleyici

echo.
echo ===============================================
echo     EXCELBOT AI EKLENTI YÜKLEYICI
echo ===============================================
echo.

echo 1. OFFICE ADD-IN YÖNTEMİ (Web-based)
echo.
echo Adımlar:
echo 1. Excel'de Eklentiler -> Diğer Eklentiler
echo 2. "Manifest Yükle..." seçeneğini tıklayın
echo 3. manifest.xml dosyasını seçin
echo 4. Yükle butonuna tıklayın
echo.

pause

echo.
echo 2. MANUEL MANIFEST KOPYALAMA
echo.

set "manifestSource=%~dp0manifest.xml"
set "officeDir=%USERPROFILE%\AppData\Local\Microsoft\Office\16.0\Wef"

echo Manifest dosyası: %manifestSource%
echo Hedef dizin: %officeDir%

if not exist "%officeDir%" (
    echo Office Wef dizini bulunamadı. Alternatif yollar deneniyor...
    set "officeDir=%USERPROFILE%\AppData\Local\Microsoft\Office\Wef"
)

if not exist "%officeDir%" (
    echo Office dizini oluşturuluyor...
    mkdir "%officeDir%" 2>nul
)

echo.
echo Manifest kopyalanıyor...
copy "%manifestSource%" "%officeDir%\" >nul 2>&1

if %ERRORLEVEL% EQU 0 (
    echo ✓ Manifest başarıyla kopyalandı!
) else (
    echo ✗ Manifest kopyalanamadı. Manuel yükleme gerekli.
)

echo.
echo 3. WEB SUNUCUSU KONTROLÜ
echo.

netstat -ano | findstr :5175 >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ Web sunucusu çalışıyor (localhost:5175)
    start http://localhost:5175/?excel=true
) else (
    echo ✗ Web sunucusu çalışmıyor!
    echo Web sunucusunu başlatın: npm run dev:http
)

echo.
echo ===============================================
echo     MANİFEST DOSYASI BİLGİLERİ
echo ===============================================
echo.
echo ID: ExcelBot-AI-2024-{12345678-9ABC-DEF0-1234-567890ABCDEF}
echo URL: https://localhost:5175/?excel=true
echo Version: 1.0.0.0
echo Provider: ExcelBot AI
echo.

pause
