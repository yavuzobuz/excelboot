Attribute VB_Name = "ExcelBotAI"
'ExcelBot AI - VBA Excel Add-in for Office 2024 LTSC
'Version: 1.0.0 Commercial

Private Declare PtrSafe Function ShellExecute Lib "shell32.dll" Alias "ShellExecuteA" _
    (ByVal hwnd As LongPtr, ByVal lpOperation As String, ByVal lpFile As String, _
    ByVal lpParameters As String, ByVal lpDirectory As String, ByVal nShowCmd As Long) As LongPtr

'Ana ExcelBot fonksiyonu
Sub ExcelBotAI()
    Dim selectedRange As Range
    Dim dataText As String
    Dim url As String
    
    'Seçili aralığı kontrol et
    On Error Resume Next
    Set selectedRange = Selection
    On Error GoTo 0
    
    'Veri var mı kontrol et
    If Not selectedRange Is Nothing And selectedRange.Count > 1 Then
        'Seçili veriyi topla
        dataText = ""
        For Each cell In selectedRange
            If Not IsEmpty(cell.Value) Then
                dataText = dataText & CStr(cell.Value) & vbTab
            End If
        Next cell
        
        'URL encode basit versiyonu
        dataText = Replace(dataText, " ", "%20")
        dataText = Replace(dataText, vbTab, "%09")
        dataText = Replace(dataText, vbCrLf, "%0A")
        
        'Veriyle birlikte aç
        url = "https://excelboot.vercel.app/?excel=true&vba=true&data=" & Left(dataText, 500)
    Else
        'Sadece ExcelBot'u aç
        url = "https://excelboot.vercel.app/?excel=true&vba=true&office=2024ltsc"
    End If
    
    'Tarayıcıda aç
    ShellExecute 0, "open", url, "", "", 1
End Sub

'Hızlı formül yardımı
Sub FormulaHelper()
    Dim selectedCell As Range
    Dim currentFormula As String
    
    Set selectedCell = ActiveCell
    
    If selectedCell.HasFormula Then
        currentFormula = selectedCell.Formula
        currentFormula = Replace(currentFormula, "=", "")
        currentFormula = Replace(currentFormula, " ", "%20")
        
        ShellExecute 0, "open", "https://excelboot.vercel.app/?mode=formula&current=" & currentFormula, "", "", 1
    Else
        ShellExecute 0, "open", "https://excelboot.vercel.app/?mode=formula&vba=true", "", "", 1
    End If
End Sub

'Veri analizi
Sub DataAnalyzer()
    Dim selectedRange As Range
    Dim rowCount As Long, colCount As Long
    
    On Error Resume Next
    Set selectedRange = Selection
    On Error GoTo 0
    
    If Not selectedRange Is Nothing And selectedRange.Count > 1 Then
        rowCount = selectedRange.Rows.Count
        colCount = selectedRange.Columns.Count
        
        ShellExecute 0, "open", "https://excelboot.vercel.app/?mode=analysis&rows=" & rowCount & "&cols=" & colCount & "&vba=true", "", "", 1
    Else
        ShellExecute 0, "open", "https://excelboot.vercel.app/?mode=analysis&vba=true", "", "", 1
    End If
End Sub

'Add-in yüklendiğinde çalış
Private Sub Workbook_Open()
    Call AddExcelBotRibbon
End Sub

'Ribbon'a buton ekle
Sub AddExcelBotRibbon()
    Dim cb As CommandBar
    Dim cbb As CommandBarButton
    
    On Error Resume Next
    'Önceki butonu sil
    Application.CommandBars("Worksheet Menu Bar").Controls("ExcelBot AI").Delete
    On Error GoTo 0
    
    'Ana menüye ekle
    Set cb = Application.CommandBars("Worksheet Menu Bar")
    Set cbb = cb.Controls.Add(Type:=msoControlPopup, Before:=cb.Controls.Count + 1, Temporary:=True)
    
    With cbb
        .Caption = "ExcelBot AI"
        .Tag = "ExcelBotAIMenu"
    End With
    
    'Alt menü öğeleri
    Dim subItem1 As CommandBarButton, subItem2 As CommandBarButton, subItem3 As CommandBarButton
    
    Set subItem1 = cbb.Controls.Add(Type:=msoControlButton)
    With subItem1
        .Caption = "ExcelBot AI Aç"
        .OnAction = "ExcelBotAI"
        .FaceId = 107
    End With
    
    Set subItem2 = cbb.Controls.Add(Type:=msoControlButton)
    With subItem2
        .Caption = "Formül Yardımcısı"
        .OnAction = "FormulaHelper"
        .FaceId = 3
    End With
    
    Set subItem3 = cbb.Controls.Add(Type:=msoControlButton)
    With subItem3
        .Caption = "Veri Analizi"
        .OnAction = "DataAnalyzer"
        .FaceId = 420
    End With
End Sub

'Add-in kapatılırken temizle
Private Sub Workbook_BeforeClose(Cancel As Boolean)
    On Error Resume Next
    Application.CommandBars("Worksheet Menu Bar").Controls("ExcelBot AI").Delete
    On Error GoTo 0
End Sub
