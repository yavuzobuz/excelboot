# ExcelBot AI - Office 2024 LTSC Kesin Calisan Kurulum
# ASCII encoding ile Turkce karakter destegi

Write-Host "========================================" -ForegroundColor Green
Write-Host "  ExcelBot AI - Kesin Calisan Kurulum" -ForegroundColor Green
Write-Host "  Office 2024 LTSC Optimized" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# 1. Excel'i kapat
Write-Host "1. Excel kapatiliyor..." -ForegroundColor Yellow
Get-Process -Name "EXCEL" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 3

# 2. Eski kayitlari temizle
Write-Host "2. Eski kayitlar temizleniyor..." -ForegroundColor Yellow
Remove-Item "HKCU:\SOFTWARE\Microsoft\Office\16.0\WEF" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item "$env:LOCALAPPDATA\Microsoft\Office\16.0\WEF" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item "$env:APPDATA\Microsoft\AddIns\ExcelBot*.xml" -Force -ErrorAction SilentlyContinue

# 3. Gelistirici modunu aktif et
Write-Host "3. Office 2024 LTSC ayarlari yapiliyor..." -ForegroundColor Yellow
$excelOptionsPath = "HKCU:\SOFTWARE\Microsoft\Office\16.0\Excel\Options"
if (-not (Test-Path $excelOptionsPath)) {
    New-Item -Path $excelOptionsPath -Force | Out-Null
}
Set-ItemProperty -Path $excelOptionsPath -Name "DeveloperMode" -Value 1 -Type DWord -Force
Write-Host "Gelistirici modu aktif" -ForegroundColor Green

# 4. Guvenilir katalog olustur
Write-Host "4. Guvenilir katalog olusturuluyor..." -ForegroundColor Yellow
$catalogId = "{OFFICE2024-LTSC-EXCELBOT-AI-12345}"
$catalogPath = "HKCU:\SOFTWARE\Microsoft\Office\16.0\WEF\TrustedCatalogs\$catalogId"
New-Item -Path $catalogPath -Force | Out-Null

# 5. Manifest dosyasini hazirla
$manifestPath = "$env:APPDATA\Microsoft\AddIns\ExcelBot-Office2024-LTSC.xml"
$manifestDir = Split-Path $manifestPath -Parent
if (-not (Test-Path $manifestDir)) {
    New-Item -Path $manifestDir -ItemType Directory -Force | Out-Null
}

# 6. Optimize edilmis manifest'i kopyala
$sourceManifest = "$PSScriptRoot\manifest-office2024-final.xml"
if (Test-Path $sourceManifest) {
    Copy-Item -Path $sourceManifest -Destination $manifestPath -Force
    Write-Host "Manifest dosyasi kopyalandi" -ForegroundColor Green
} else {
    Write-Host "Manifest dosyasi bulunamadi: $sourceManifest" -ForegroundColor Red
    Read-Host "Cikmak icin Enter tusuna basin"
    exit 1
}

# 7. Guvenilir katalog kayitlari
Set-ItemProperty -Path $catalogPath -Name "Id" -Value $catalogId -Force
Set-ItemProperty -Path $catalogPath -Name "Url" -Value "file:///$($manifestPath.Replace('\', '/'))" -Force
Set-ItemProperty -Path $catalogPath -Name "Flags" -Value 1 -Type DWord -Force
Write-Host "Guvenilir katalog kaydedildi" -ForegroundColor Green

# 8. Excel'i baslat
Write-Host "5. Excel baslatiliyor..." -ForegroundColor Yellow
Start-Process "excel.exe"
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "         KURULUM TAMAMLANDI!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Office 2024 LTSC uyumlu manifest yuklendi" -ForegroundColor Green
Write-Host "Guvenilir katalog olusturuldu" -ForegroundColor Green
Write-Host "Gelistirici modu aktif" -ForegroundColor Green
Write-Host "Excel acildi" -ForegroundColor Green
Write-Host ""
Write-Host "Excel'de Ana Sayfa sekmesinde 'ExcelBot AI' grubunu kontrol edin!" -ForegroundColor Cyan
Write-Host ""
Write-Host "Eger gorunmuyorsa:" -ForegroundColor Yellow
Write-Host "1. Excel'i tamamen kapatip yeniden acin" -ForegroundColor White
Write-Host "2. Gelistirici - Eklentiler - Eklentimi Karsiya Yukle" -ForegroundColor White
Write-Host "3. Dosya: $manifestPath" -ForegroundColor White
Write-Host ""
Write-Host "Keyifli calismalar!" -ForegroundColor Cyan
Write-Host ""
Read-Host "Cikmak icin Enter tusuna basin"
