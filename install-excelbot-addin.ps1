# ExcelBot AI Eklenti Yükleme PowerShell Scripti
# UTF-8 encoding ile Türkçe karakter desteği

# Yönetici kontrolü
if (-NOT ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    Write-Host "⚠️  Bu script yönetici yetkisiyle çalıştırılmalı." -ForegroundColor Yellow
    Write-Host "Script yönetici olarak yeniden başlatılıyor..." -ForegroundColor Cyan
    Start-Process PowerShell -Verb RunAs -ArgumentList "-NoProfile -ExecutionPolicy Bypass -File `"$PSCommandPath`""
    exit
}

Clear-Host
Write-Host "=============================================" -ForegroundColor Green
Write-Host "    ExcelBot AI Eklenti Yükleme Scripti" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
Write-Host ""

# Manifest dosyası kontrolü
$manifestPath = Join-Path $PSScriptRoot "manifest.xml"
if (-not (Test-Path $manifestPath)) {
    Write-Host "❌ HATA: manifest.xml dosyası bulunamadı!" -ForegroundColor Red
    Write-Host "Manifest yolu: $manifestPath" -ForegroundColor Yellow
    Write-Host "Bu scripti manifest.xml dosyasının bulunduğu klasörde çalıştırın." -ForegroundColor White
    Read-Host "Çıkmak için Enter tuşuna basın"
    exit 1
}

Write-Host "✅ Manifest dosyası bulundu: $manifestPath" -ForegroundColor Green
Write-Host ""

# Office/Excel kurulum kontrolü
Write-Host "🔍 Excel kurulumu kontrol ediliyor..." -ForegroundColor Cyan
$officeInstalled = $false

# Farklı Office versiyonlarını kontrol et
$officeVersions = @("16.0", "15.0", "14.0", "12.0")
foreach ($version in $officeVersions) {
    $regPath = "HKLM:\SOFTWARE\Microsoft\Office\$version\Excel"
    if (Test-Path $regPath) {
        $officeInstalled = $true
        $installedVersion = $version
        Write-Host "✅ Excel bulundu (Versiyon: $version)" -ForegroundColor Green
        break
    }
}

if (-not $officeInstalled) {
    Write-Host "❌ Microsoft Excel bulunamadı!" -ForegroundColor Red
    Write-Host "Lütfen önce Microsoft Excel'i yükleyin." -ForegroundColor Yellow
    Read-Host "Çıkmak için Enter tuşuna basın"
    exit 1
}

Write-Host ""

# Excel süreçlerini kapat
Write-Host "⚠️  Excel açıksa kapatılacak. Devam etmek istiyor musunuz? (E/H):" -ForegroundColor Yellow
$response = Read-Host
if ($response -notmatch '^[EeYy]') {
    Write-Host "İşlem iptal edildi." -ForegroundColor Red
    exit 0
}

Write-Host "🔄 Excel süreçleri kapatılıyor..." -ForegroundColor Cyan
Get-Process -Name "EXCEL" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 2

# Registry ayarları
Write-Host "📝 Registry kayıtları yapılıyor..." -ForegroundColor Cyan

try {
    # Geliştirici modunu etkinleştir
    $devModeKey = "HKCU:\SOFTWARE\Microsoft\Office\$installedVersion\Excel\Options"
    if (-not (Test-Path $devModeKey)) {
        New-Item -Path $devModeKey -Force | Out-Null
    }
    Set-ItemProperty -Path $devModeKey -Name "DeveloperMode" -Value 1 -Type DWord
    
    # Güvenilir katalog oluştur
    $catalogId = [System.Guid]::NewGuid().ToString("B")
    $trustedCatalogsKey = "HKCU:\SOFTWARE\Microsoft\Office\$installedVersion\WEF\TrustedCatalogs\$catalogId"
    
    if (-not (Test-Path $trustedCatalogsKey)) {
        New-Item -Path $trustedCatalogsKey -Force | Out-Null
    }
    
    Set-ItemProperty -Path $trustedCatalogsKey -Name "Id" -Value $catalogId -Type String
    Set-ItemProperty -Path $trustedCatalogsKey -Name "Url" -Value "file:///$($manifestPath.Replace('\', '/'))" -Type String
    Set-ItemProperty -Path $trustedCatalogsKey -Name "Flags" -Value 1 -Type DWord
    
    Write-Host "✅ Registry kayıtları başarılı." -ForegroundColor Green
} catch {
    Write-Host "⚠️  Registry kayıt hatası: $($_.Exception.Message)" -ForegroundColor Yellow
}

# AddIns klasörüne kopyala
Write-Host "📂 Eklenti dosyası hazırlanıyor..." -ForegroundColor Cyan
$addInsPath = "$env:APPDATA\Microsoft\AddIns"
if (-not (Test-Path $addInsPath)) {
    New-Item -Path $addInsPath -ItemType Directory -Force | Out-Null
}

$targetManifest = Join-Path $addInsPath "ExcelBot-manifest.xml"
Copy-Item -Path $manifestPath -Destination $targetManifest -Force
Write-Host "✅ Manifest dosyası kopyalandı: $targetManifest" -ForegroundColor Green

Write-Host ""

# Excel'i başlat
Write-Host "🚀 Excel başlatılıyor..." -ForegroundColor Cyan
Start-Process "excel.exe"
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "=============================================" -ForegroundColor Green
Write-Host "            KURULUM TAMAMLANDI! 🎉" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
Write-Host ""
Write-Host "✅ ExcelBot AI eklentisi başarıyla yüklendi!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Nasıl Kullanacaksınız:" -ForegroundColor Yellow
Write-Host "1. Excel'de 'Ana Sayfa' sekmesine gidin" -ForegroundColor White
Write-Host "2. 'AI Yardımcı' grubunu bulun" -ForegroundColor White
Write-Host "3. 'ExcelBot AI' butonuna tıklayın" -ForegroundColor White
Write-Host ""
Write-Host "🔧 Eğer eklenti görünmüyorsa:" -ForegroundColor Yellow
Write-Host "1. Geliştirici → Eklentiler → Eklentimi Karşıya Yükle" -ForegroundColor White
Write-Host "2. Şu dosyayı seçin: $targetManifest" -ForegroundColor White
Write-Host ""
Write-Host "⚠️  Sorun Giderme:" -ForegroundColor Yellow
Write-Host "- Excel'i tamamen kapatıp yeniden açın" -ForegroundColor White
Write-Host "- Windows'u yeniden başlatın" -ForegroundColor White
Write-Host "- Antivirüs yazılımının engellemediğinden emin olun" -ForegroundColor White
Write-Host "- Manifest URL: https://excelboot.vercel.app/" -ForegroundColor White
Write-Host ""
Write-Host "Keyifli çalışmalar! 🚀" -ForegroundColor Cyan
Write-Host ""
Read-Host "Çıkmak için Enter tuşuna basın"