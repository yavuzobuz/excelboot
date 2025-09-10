# ExcelBot AI Masaüstü Kısayolu Oluşturucu
Write-Host "=== ExcelBot AI Masaüstü Kısayolu Oluşturuluyor ===" -ForegroundColor Green

# Masaüstü yolu
$desktopPath = [System.Environment]::GetFolderPath('Desktop')

# Bat dosyası yolu
$batFilePath = "$desktopPath\ExcelBot-AI-Baslat.bat"

# Kısayol yolu
$shortcutPath = "$desktopPath\🤖 ExcelBot AI.lnk"

# Icon dosyası yolu (varsa)
$iconPath = "C:\Users\yavuz\Desktop\excelpilotson\assitexcel\public\favicon.ico"

try {
    # WScript.Shell COM objesi oluştur
    $WshShell = New-Object -comObject WScript.Shell
    
    # Kısayol oluştur
    $Shortcut = $WshShell.CreateShortcut($shortcutPath)
    $Shortcut.TargetPath = $batFilePath
    $Shortcut.WorkingDirectory = "C:\Users\yavuz\Desktop\excelpilotson\assitexcel"
    $Shortcut.Description = "ExcelBot AI - AI destekli Excel formül ve makro yardımcısı"
    
    # Icon ayarla (varsa)
    if (Test-Path $iconPath) {
        $Shortcut.IconLocation = $iconPath
        Write-Host "✅ Icon ayarlandı: $iconPath" -ForegroundColor Green
    } else {
        # Varsayılan cmd icon'u kullan
        $Shortcut.IconLocation = "%SystemRoot%\system32\cmd.exe,0"
        Write-Host "ℹ️  Varsayılan icon kullanılıyor" -ForegroundColor Yellow
    }
    
    # Kısayolu kaydet
    $Shortcut.Save()
    
    Write-Host "✅ Kısayol oluşturuldu: $shortcutPath" -ForegroundColor Green
    
    # Bat dosyasının var olup olmadığını kontrol et
    if (Test-Path $batFilePath) {
        Write-Host "✅ Bat dosyası mevcut: $batFilePath" -ForegroundColor Green
    } else {
        Write-Host "❌ Bat dosyası bulunamadı: $batFilePath" -ForegroundColor Red
        Write-Host "Bat dosyası otomatik olarak oluşturuluyor..." -ForegroundColor Yellow
        
        # Bat dosyası içeriği
        $batContent = Get-Content "C:\Users\yavuz\Desktop\ExcelBot-AI-Baslat.bat" -Raw -ErrorAction SilentlyContinue
        if ($batContent) {
            # Bat dosyasını masaüstüne kopyala
            Copy-Item "C:\Users\yavuz\Desktop\ExcelBot-AI-Baslat.bat" $batFilePath -Force
            Write-Host "✅ Bat dosyası kopyalandı" -ForegroundColor Green
        }
    }
    
    Write-Host ""
    Write-Host "🎉 Başarıyla tamamlandı!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Kullanım:" -ForegroundColor Yellow
    Write-Host "- Masaüstündeki '🤖 ExcelBot AI' kısayoluna çift tıklayın" -ForegroundColor White
    Write-Host "- Veya 'ExcelBot-AI-Baslat.bat' dosyasını çalıştırın" -ForegroundColor White
    
} catch {
    Write-Host "❌ Hata oluştu: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "Devam etmek için herhangi bir tuşa basın..." -ForegroundColor Cyan
$null = $host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')
