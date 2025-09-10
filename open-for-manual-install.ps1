# Excel Add-in Manuel Kurulum Yardımcısı
Write-Host "🚀 Excel Add-in Manuel Kurulum Başlatılıyor..." -ForegroundColor Green

# Excel'i başlat
Write-Host "📊 Excel başlatılıyor..." -ForegroundColor Yellow
Start-Process "excel.exe" -ErrorAction SilentlyContinue

# Manifest dosyasının tam yolunu göster
$manifestPath = (Get-Item ".\manifest.xml").FullName
Write-Host ""
Write-Host "📋 KURULUM ADIMLARI:" -ForegroundColor Cyan
Write-Host "1. Excel açıldı ✅" -ForegroundColor Green
Write-Host "2. Excel'de: Ekle (Insert) sekmesine gidin" -ForegroundColor White
Write-Host "3. 'Eklenti Al' (Get Add-ins) butonuna tıklayın" -ForegroundColor White
Write-Host "4. 'Manifest Yükle' (Upload My Add-in) seçeneğini seçin" -ForegroundColor White
Write-Host "5. Bu dosyayı seçin:" -ForegroundColor White
Write-Host "   $manifestPath" -ForegroundColor Yellow
Write-Host "6. 'Yükle' butonuna tıklayın" -ForegroundColor White
Write-Host ""
Write-Host "🎯 BAŞARI BELİRTİSİ:" -ForegroundColor Green
Write-Host "Excel'in Ana (Home) sekmesinde 'AI Yardımcı' grubu görünecek" -ForegroundColor White
Write-Host ""

# Manifest dosyasını explorer'da aç
Write-Host "📁 Manifest dosyası klasörü açılıyor..." -ForegroundColor Yellow
Start-Process "explorer.exe" -ArgumentList "/select,`"$manifestPath`""

Write-Host "Hazır! Yukaridaki adimlari takip ederek manuel kurulum yapabilirsiniz." -ForegroundColor Green
