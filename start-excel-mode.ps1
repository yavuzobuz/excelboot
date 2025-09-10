# Excel Mode Başlatma Scripti
Write-Host "=== Excel Mode Başlatılıyor ===" -ForegroundColor Green
Write-Host ""

# Dev server'ın çalışıp çalışmadığını kontrol et
$portCheck = netstat -an | Select-String ":5176.*LISTENING"
if (-not $portCheck) {
    Write-Host "❌ Dev server çalışmıyor. Sunucuyu başlatılıyor..." -ForegroundColor Red
    Write-Host "npm run dev komutu çalıştırılıyor..." -ForegroundColor Yellow
    Start-Process "cmd" -ArgumentList "/c", "npm run dev" -WorkingDirectory (Get-Location)
    Start-Sleep -Seconds 5
} else {
    Write-Host "✅ Dev server çalışıyor (Port 5176)" -ForegroundColor Green
}

Write-Host ""
Write-Host "Excel Mode test seçenekleri:" -ForegroundColor Yellow
Write-Host "1. Tarayıcıda Excel Mode" -ForegroundColor White
Write-Host "2. Excel Eklenti Mode (iframe simülasyonu)" -ForegroundColor White
Write-Host "3. Excel App Route" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Seçim yapın (1-3)"

switch ($choice) {
    "1" {
        Write-Host "Tarayıcıda Excel Mode açılıyor..." -ForegroundColor Green
        Start-Process "https://localhost:5176/?excel=true"
    }
    "2" {
        Write-Host "Excel Eklenti iframe simülasyonu açılıyor..." -ForegroundColor Green
        # HTML dosyası oluştur
        $htmlContent = @"
<!DOCTYPE html>
<html>
<head>
    <title>Excel Add-in Simulation</title>
</head>
<body style="margin:0;padding:0;">
    <iframe src="https://localhost:5176/?excel=true" 
            width="100%" 
            height="100%" 
            frameborder="0"
            style="border:none;">
    </iframe>
</body>
</html>
"@
        $htmlFile = "excel-simulation.html"
        $htmlContent | Out-File -FilePath $htmlFile -Encoding UTF8
        Start-Process $htmlFile
        Write-Host "Not: Bu simülasyon Office.js API'larını içermez, sadece UI'yi test eder." -ForegroundColor Cyan
    }
    "3" {
        Write-Host "Excel App Route açılıyor..." -ForegroundColor Green
        Start-Process "https://localhost:5176/excel-app"
    }
    default {
        Write-Host "Geçersiz seçim. Varsayılan olarak Excel Mode açılıyor..." -ForegroundColor Yellow
        Start-Process "https://localhost:5176/?excel=true"
    }
}

Write-Host ""
Write-Host "Excel Mode başlatıldı! 🎉" -ForegroundColor Green
Write-Host ""
Write-Host "Test etmek için:" -ForegroundColor Yellow
Write-Host "- Sertifika uyarısı çıkarsa 'Advanced' > 'Proceed to localhost' seçin" -ForegroundColor White
Write-Host "- Excel mode aktifse üst kısımda Excel teması görünmelidir" -ForegroundColor White
Write-Host "- 'Excel'den Veri Al' butonu aktif olmalıdır" -ForegroundColor White
Write-Host ""
Write-Host "Gerçek Excel eklentisi için:" -ForegroundColor Cyan
Write-Host "Excel > Geliştirici > Add-ins > Upload My Add-in > manifest.xml seçin" -ForegroundColor White
