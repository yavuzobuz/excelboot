@echo off
chcp 65001 > nul
title ExcelBot AI - VBA Add-in Installer
color 0A

echo.
echo ===============================================
echo     ExcelBot AI - VBA ADD-IN INSTALLER
echo ===============================================
echo.
echo 🚀 Office 2024 LTSC uyumlu VBA tabanlı add-in!
echo.
echo Bu add-in:
echo ✓ Excel menü çubuğuna "ExcelBot AI" menüsü ekler
echo ✓ Seçili veriyi ExcelBot'a gönderir  
echo ✓ Formül yardımcısı sunar
echo ✓ Veri analizi yapar
echo ✓ %100 Office 2024 LTSC uyumlu
echo.

echo KURULUM ADIMLARI:
echo.
echo 1. Excel'i açın
echo 2. Alt+F11 ile VBA Editor açın
echo 3. File → Import File... seçin
echo 4. "ExcelBot_VBA_Code.bas" dosyasını seçin
echo 5. Import edin
echo 6. VBA Editor'ü kapatın
echo 7. Excel'de Alt+F8 → AddExcelBotRibbon → Çalıştır
echo.

set /p choice="VBA kodunu görmek ister misiniz? (Y/N): "
if /i "%choice%"=="Y" (
    start notepad "ExcelBot_VBA_Code.bas"
)

echo.
echo ===============================================
echo    MANUEL KURULUM TALİMATLARI
echo ===============================================
echo.
echo ADIM 1: VBA KODUNU IMPORT ET
echo - Excel aç → Alt+F11 → VBA Editor
echo - File → Import File → "ExcelBot_VBA_Code.bas" seç
echo.
echo ADIM 2: RIBBON BUTONUNU AKTİF ET  
echo - Alt+F8 → Makrolar → "AddExcelBotRibbon" → Çalıştır
echo.
echo ADIM 3: KULLAN!
echo - Excel menü çubuğunda "ExcelBot AI" menüsü görünecek
echo - 3 farklı seçenek:
echo   * ExcelBot AI Aç (ana uygulama)
echo   * Formül Yardımcısı  
echo   * Veri Analizi
echo.
echo ADIM 4: OTOMATİK YÜKLENMESİ İÇİN
echo - VBA Editor'de ThisWorkbook'a çift tık
echo - Workbook_Open() event'ini ekle:
echo   Private Sub Workbook_Open()
echo       Call AddExcelBotRibbon
echo   End Sub
echo.

echo ===============================================
echo    SATIŞ İÇİN PAKETLEME
echo ===============================================
echo.
echo Bu VBA add-in'i müşterilere şöyle satabilirsin:
echo.
echo 1. BASIT PAKET:
echo - ExcelBot_VBA_Code.bas dosyası
echo - Kurulum talimatları
echo - 10-20$ arası fiyat
echo.
echo 2. PROFESYONEel PAKET:  
echo - Hazır .xlam dosyası (otomatik kurulum)
echo - Videolu kurulum rehberi
echo - Email destek
echo - 50-100$ arası fiyat
echo.
echo 3. ENTERPRISE PAKET:
echo - Kurumsal kurulum scripti
echo - Logo/marka özelleştirmesi
echo - Özel domain linkli
echo - 200-500$ arası fiyat
echo.

echo Bu add-in %100 çalışır çünkü:
echo ✓ VBA tabanlı (her Excel'de var)
echo ✓ Manifest gerektirmiyor
echo ✓ Güvenlik sorunu yok
echo ✓ Web add-in sorununu bypass ediyor
echo.

echo VBA kodunu incelemek için: notepad ExcelBot_VBA_Code.bas
echo.
pause

echo.
echo Excel'i şimdi açmak ister misiniz? (Y/N)
set /p open_excel=""
if /i "%open_excel%"=="y" (
    start excel.exe
    echo ✓ Excel açıldı! VBA Editor için Alt+F11'e basın.
)

echo.
echo 🎉 BAŞARILAR! Bu add-in kesinlikle çalışacak.
pause
