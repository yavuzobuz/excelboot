# ExcelBot AI - Office 2024 LTSC Kesin Çalışan Kurulum
# UTF-8 encoding ile Türkçe karakter desteği

Write-Host "========================================" -ForegroundColor Green
Write-Host "  ExcelBot AI - Kesin Çalışan Kurulum" -ForegroundColor Green
Write-Host "  Office 2024 LTSC Optimized" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Yönetici yetkisi kontrolü
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Host "⚠️  Bu script yönetici yetkisiyle çalıştırılmalı." -ForegroundColor Yellow
    Write-Host "Script yönetici olarak yeniden başlatılıyor..." -ForegroundColor Cyan
    Start-Process PowerShell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`""
    exit
}

# 1. Excel'i kapat
Write-Host "1. Excel kapatılıyor..." -ForegroundColor Yellow
Get-Process -Name "EXCEL" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 3

# 2. Eski kayıtları temizle
Write-Host "2. Eski kayıtlar temizleniyor..." -ForegroundColor Yellow
Remove-Item "HKCU:\SOFTWARE\Microsoft\Office\16.0\WEF" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item "$env:LOCALAPPDATA\Microsoft\Office\16.0\WEF" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item "$env:APPDATA\Microsoft\AddIns\ExcelBot*.xml" -Force -ErrorAction SilentlyContinue

# 3. Geliştirici modunu aktif et
Write-Host "3. Office 2024 LTSC ayarları yapılıyor..." -ForegroundColor Yellow
$excelOptionsPath = "HKCU:\SOFTWARE\Microsoft\Office\16.0\Excel\Options"
if (-not (Test-Path $excelOptionsPath)) {
    New-Item -Path $excelOptionsPath -Force | Out-Null
}
Set-ItemProperty -Path $excelOptionsPath -Name "DeveloperMode" -Value 1 -Type DWord -Force
Write-Host "✅ Geliştirici modu aktif" -ForegroundColor Green

# 4. Güvenilir katalog oluştur
Write-Host "4. Güvenilir katalog oluşturuluyor..." -ForegroundColor Yellow
$catalogId = "{OFFICE2024-LTSC-EXCELBOT-AI-12345}"
$catalogPath = "HKCU:\SOFTWARE\Microsoft\Office\16.0\WEF\TrustedCatalogs\$catalogId"
New-Item -Path $catalogPath -Force | Out-Null

# 5. Manifest dosyasını hazırla
$manifestPath = "$env:APPDATA\Microsoft\AddIns\ExcelBot-Office2024-LTSC.xml"
$manifestDir = Split-Path $manifestPath -Parent
if (-not (Test-Path $manifestDir)) {
    New-Item -Path $manifestDir -ItemType Directory -Force | Out-Null
}

# 6. Optimize edilmiş manifest'i kopyala
$sourceManifest = "$PSScriptRoot\manifest-office2024-final.xml"
if (Test-Path $sourceManifest) {
    Copy-Item -Path $sourceManifest -Destination $manifestPath -Force
    Write-Host "✅ Manifest dosyası kopyalandı" -ForegroundColor Green
} else {
    Write-Host "❌ Manifest dosyası bulunamadı: $sourceManifest" -ForegroundColor Red
    Read-Host "Cikmak icin Enter tusuna basin"
    exit 1
}

# 7. Güvenilir katalog kayıtları
Set-ItemProperty -Path $catalogPath -Name "Id" -Value $catalogId -Force
Set-ItemProperty -Path $catalogPath -Name "Url" -Value "file:///$($manifestPath.Replace('\', '/'))" -Force
Set-ItemProperty -Path $catalogPath -Name "Flags" -Value 1 -Type DWord -Force
Write-Host "✅ Güvenilir katalog kaydedildi" -ForegroundColor Green

# 8. Excel'i başlat
Write-Host "5. Excel başlatılıyor..." -ForegroundColor Yellow
Start-Process "excel.exe"
Start-Sleep -Seconds 5

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "         KURULUM TAMAMLANDI! 🎉" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "✅ Office 2024 LTSC uyumlu manifest yüklendi" -ForegroundColor Green
Write-Host "✅ Güvenilir katalog oluşturuldu" -ForegroundColor Green
Write-Host "✅ Geliştirici modu aktif" -ForegroundColor Green
Write-Host "✅ Excel açıldı" -ForegroundColor Green
Write-Host ""
Write-Host "🔍 Excel'de Ana Sayfa sekmesinde 'ExcelBot AI' grubunu kontrol edin!" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Eğer görünmüyorsa:" -ForegroundColor Yellow
Write-Host "1. Excel'i tamamen kapatıp yeniden açın" -ForegroundColor White
Write-Host "2. Geliştirici → Eklentiler → Eklentimi Karşıya Yükle" -ForegroundColor White
Write-Host "3. Dosya: $manifestPath" -ForegroundColor White
Write-Host ""
Write-Host "Keyifli çalışmalar! 🚀" -ForegroundColor Cyan
Write-Host ""
Read-Host "Cikmak icin Enter tusuna basin"
