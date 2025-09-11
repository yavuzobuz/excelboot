@echo off
chcp 65001 > nul
title ExcelBot AI Professional - Customer Installation
color 0B

echo.
echo ===============================================
echo    ExcelBot AI Professional Installation
echo    Customer: Test Müşteri
echo    License: EXLBT-DEMO-54744875-251011-AC8E
echo ===============================================
echo.
echo Bu kurulum sizin iÃ§in Ã¶zel olarak hazÄ±rlanmÄ±ÅŸtÄ±r.
echo License key otomatik olarak tanÄ±mlanacaktÄ±r.
echo.
pause
echo.
echo Kurulum baÅŸlÄ±yor...
powershell.exe -ExecutionPolicy Bypass -File "COMMERCIAL_INSTALLER.ps1" -LicenseKey "EXLBT-DEMO-54744875-251011-AC8E"
echo.
echo ===============================================
echo Kurulum tamamlandÄ±! 
echo Excel'i yeniden baÅŸlatÄ±n.
echo Home sekmesinde "ExcelBot AI Pro" grubunu gÃ¶receksiniz.
echo ===============================================
echo.
echo License bilgileri:
echo - Lisans: EXLBT-DEMO-54744875-251011-AC8E
echo - GeÃ§erlilik: 11.10.2025
echo - MÃ¼ÅŸteri: Test Müşteri
echo.
echo Destek: https://excelboot.vercel.app/support
echo.
pause
