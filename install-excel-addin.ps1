# Excel Add-in Yükleme Script'i
# Bu script Excel eklentisini Office'e kaydeder

Write-Host "📦 Excel Add-in Yükleniyor..." -ForegroundColor Green

# Manifest dosyasını kontrol et
$manifestPath = ".\manifest.xml"
if (-not (Test-Path $manifestPath)) {
    Write-Host "❌ manifest.xml bulunamadı!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ manifest.xml bulundu" -ForegroundColor Green

# Office-addin-dev-certs paketi gerekiyor mu kontrol et
$npmGlobals = npm list -g --depth=0 2>`$null
if ($npmGlobals -notmatch "office-addin-dev-certs") {
    Write-Host "📦 office-addin-dev-certs yükleniyor..." -ForegroundColor Yellow
    npm install -g office-addin-dev-certs
}

# Sertifikaları yükle
Write-Host "🔒 SSL sertifikaları güvenilir hale getiriliyor..." -ForegroundColor Yellow
npx office-addin-dev-certs install

# Excel Add-in'i kur
Write-Host "🚀 Excel Add-in kuruluyor..." -ForegroundColor Green

# Method 1: npx office-addin ile
if (Get-Command "npx" -ErrorAction SilentlyContinue) {
    Write-Host "Method 1: office-addin-debugging ile kuruluyor..." -ForegroundColor Yellow
    try {
        npx office-addin-debugging start manifest.xml
    } catch {
        Write-Host "⚠️ office-addin-debugging hatası, alternatif method deneniyor..." -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️ npx bulunamadı" -ForegroundColor Yellow
}

# Method 2: Manuel kurulum talimatları
Write-Host "" -ForegroundColor White
Write-Host "📋 MANUEL KURULUM TALİMATLARI:" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "1. Excel'i açın" -ForegroundColor White
Write-Host "2. Ekle (Insert) sekmesine gidin" -ForegroundColor White  
Write-Host "3. 'Eklenti Al' (Get Add-ins) tıklayın" -ForegroundColor White
Write-Host "4. 'Manifest Yükle' (Upload My Add-in) seçin" -ForegroundColor White
Write-Host "5. Bu dosyayı seçin: $((Get-Item $manifestPath).FullName)" -ForegroundColor Yellow
Write-Host "" -ForegroundColor White
Write-Host "🌐 Sunucu çalışıyor mu kontrol edin:" -ForegroundColor Cyan
Write-Host "   https://localhost:5175/taskpane.html" -ForegroundColor Yellow
Write-Host "" -ForegroundColor White
Write-Host "✅ Kurulum tamamlandığında AI Yardımcı grubu Excel Ana sekmesinde görünecek" -ForegroundColor Green
