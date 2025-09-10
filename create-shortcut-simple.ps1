# ExcelBot AI Masaüstü Kısayolu Oluşturucu
Write-Host "=== ExcelBot AI Masaüstü Kısayolu Oluşturuluyor ===" -ForegroundColor Green

$desktopPath = [System.Environment]::GetFolderPath('Desktop')
$batFilePath = "$desktopPath\ExcelBot-AI-Baslat.bat"
$shortcutPath = "$desktopPath\ExcelBot-AI.lnk"

try {
    $WshShell = New-Object -comObject WScript.Shell
    $Shortcut = $WshShell.CreateShortcut($shortcutPath)
    $Shortcut.TargetPath = $batFilePath
    $Shortcut.WorkingDirectory = "C:\Users\yavuz\Desktop\excelpilotson\assitexcel"
    $Shortcut.Description = "ExcelBot AI - AI destekli Excel formül ve makro yardımcısı"
    $Shortcut.IconLocation = "%SystemRoot%\system32\cmd.exe,0"
    $Shortcut.Save()
    
    Write-Host "✅ Kısayol oluşturuldu: $shortcutPath" -ForegroundColor Green
    
    if (Test-Path $batFilePath) {
        Write-Host "✅ Bat dosyası mevcut" -ForegroundColor Green
    } else {
        Write-Host "Bat dosyası kopyalanıyor..." -ForegroundColor Yellow
        Copy-Item "C:\Users\yavuz\Desktop\ExcelBot-AI-Baslat.bat" $batFilePath -Force
        Write-Host "✅ Bat dosyası kopyalandı" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "🎉 Başarıyla tamamlandı!" -ForegroundColor Green
    Write-Host "Masaüstündeki 'ExcelBot-AI.lnk' kısayoluna çift tıklayın" -ForegroundColor White
    
} catch {
    Write-Host "❌ Hata: $($_.Exception.Message)" -ForegroundColor Red
}

pause
