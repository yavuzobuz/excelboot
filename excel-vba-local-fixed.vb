' ExcelBot AI — LOCAL API (localhost:3001) için düzeltilmiş

#If VBA7 Then
    Private Declare PtrSafe Function ShellExecute Lib "shell32.dll" Alias "ShellExecuteA" ( _
        ByVal hwnd As LongPtr, ByVal lpOperation As String, ByVal lpFile As String, _
        ByVal lpParameters As String, ByVal lpDirectory As String, ByVal nShowCmd As Long) As LongPtr
#Else
    Private Declare Function ShellExecute Lib "shell32.dll" Alias "ShellExecuteA" ( _
        ByVal hwnd As Long, ByVal lpOperation As String, ByVal lpFile As String, _
        ByVal lpParameters As String, ByVal lpDirectory As String, ByVal nShowCmd As Long) As Long
#End If

Private Const API_BASE As String = "http://localhost:3001"

' JSON güvenli metin
Private Function JsonSafe(ByVal s As String) As String
    s = Replace(s, """", "\""")
    s = Replace(s, vbCrLf, "\n")
    s = Replace(s, vbCr, "\n")
    s = Replace(s, vbLf, "\n")
    JsonSafe = s
End Function

' ——— TÜM SAYFALARI LOCAL API'YE GÖNDER ———
Sub SendAllSheets()
    Dim wb As Workbook
    Dim ws As Worksheet
    Dim payload As String
    Dim sheetsJson As String
    Dim http As Object
    
    Set wb = ActiveWorkbook
    sheetsJson = "["
    
    Dim sheetCount As Integer
    sheetCount = 0
    
    For Each ws In wb.Worksheets
        If sheetCount > 0 Then sheetsJson = sheetsJson & ","
        
        Dim lastRow As Long, lastCol As Long, maxRow As Long
        Dim r As Long, c As Long
        Dim rowJson As String, dataJson As String, cellVal As String
        
        ' Son satır/sütun bul
        On Error Resume Next
        lastRow = ws.Cells(ws.Rows.Count, 1).End(xlUp).Row
        lastCol = ws.Cells(1, ws.Columns.Count).End(xlToLeft).Column
        On Error GoTo 0
        
        If lastRow < 1 Then lastRow = 1
        If lastCol < 1 Then lastCol = 1
        If lastRow > 5 Then maxRow = 5 Else maxRow = lastRow
        
        ' Veri JSON'ı oluştur
        dataJson = "["
        For r = 1 To maxRow
            If r > 1 Then dataJson = dataJson & ","
            rowJson = "["
            For c = 1 To lastCol
                If c > 1 Then rowJson = rowJson & ","
                cellVal = CStr(ws.Cells(r, c).Value)
                If cellVal = "False" Then cellVal = ""
                rowJson = rowJson & """" & JsonSafe(cellVal) & """"
            Next c
            rowJson = rowJson & "]"
            dataJson = dataJson & rowJson
        Next r
        dataJson = dataJson & "]"
        
        ' Sayfa objesi
        sheetsJson = sheetsJson & "{""name"":""" & JsonSafe(ws.Name) & """,""rows"":" & maxRow & ",""cols"":" & lastCol & ",""data"":" & dataJson & "}"
        sheetCount = sheetCount + 1
    Next ws
    
    sheetsJson = sheetsJson & "]"
    payload = "{""workbookName"":""" & JsonSafe(wb.Name) & """,""sheets"":" & sheetsJson & "}"
    
    ' API'ye gönder
    Set http = CreateObject("MSXML2.XMLHTTP")
    On Error GoTo ApiErr
    
    http.Open "POST", API_BASE & "/api/excel-data", False
    http.setRequestHeader "Content-Type", "application/json"
    http.send payload
    
    If http.Status = 200 Then
        Dim response As String
        response = http.responseText
        MsgBox "✅ Veriler başarıyla gönderildi!" & vbCrLf & "Sayfa sayısı: " & sheetCount, vbInformation
        
        ' Web uygulamasını aç
        ShellExecute 0, "open", "http://localhost:5175/?excel=true&vba=true&sent=true", "", "", 1
    Else
        MsgBox "❌ API Hatası: " & http.Status & " - " & http.statusText & vbCrLf & http.responseText, vbCritical
    End If
    
    Set http = Nothing
    Exit Sub
    
ApiErr:
    MsgBox "❌ API sunucusu (localhost:3001) çalışmıyor!" & vbCrLf & "api-server.js'yi başlatın.", vbCritical
    Set http = Nothing
End Sub

' ——— Formül yardımcısı (LOCAL) ———
Sub FormulaHelper()
    Dim prompt As String, http As Object, payload As String
    prompt = InputBox("İstediğiniz formülü anlatın (örn: A1:A10 topla)", "Formül Yardımcısı")
    If prompt = "" Then Exit Sub
    
    payload = "{""prompt"":""" & JsonSafe(prompt) & """}"
    
    Set http = CreateObject("MSXML2.XMLHTTP")
    On Error GoTo FH_ERR
    
    http.Open "POST", API_BASE & "/api/generate-formula", False
    http.setRequestHeader "Content-Type", "application/json"
    http.send payload
    
    If http.Status = 200 Then
        Dim body As String, p As Long, result As String
        body = http.responseText
        p = InStr(1, body, """result"":""", vbTextCompare)
        If p > 0 Then
            result = Mid$(body, p + 10)
            result = Left$(result, InStr(1, result, """", vbTextCompare) - 1)
            ActiveCell.Formula = result
            MsgBox "✅ Formül eklendi: " & result, vbInformation
        Else
            MsgBox "⚠️ Formül formatı: " & body, vbExclamation
        End If
    Else
        MsgBox "❌ Formül API Hatası: " & http.Status & " - " & http.responseText, vbCritical
    End If
    Set http = Nothing
    Exit Sub
    
FH_ERR:
    MsgBox "❌ Formül API bağlantı hatası! localhost:3001 çalışıyor mu?", vbCritical
    Set http = Nothing
End Sub

' ——— Seçili veriyi analiz et (LOCAL) ———
Sub DataAnalyzer()
    Dim rg As Range, i As Long, j As Long
    Dim allData As String, rowJson As String
    Dim http As Object
    
    On Error Resume Next: Set rg = Selection: On Error GoTo 0
    If rg Is Nothing Or rg.Count = 1 Then
        MsgBox "Lütfen analiz edilecek hücre aralığını seçin.", vbExclamation
        Exit Sub
    End If
    
    allData = "["
    For i = 1 To Application.Min(rg.Rows.Count, 5)
        If i > 1 Then allData = allData & ","
        rowJson = "["
        For j = 1 To rg.Columns.Count
            If j > 1 Then rowJson = rowJson & ","
            rowJson = rowJson & """" & JsonSafe(CStr(rg.Cells(i, j).Value)) & """"
        Next j
        rowJson = rowJson & "]"
        allData = allData & rowJson
    Next i
    allData = allData & "]"
    
    Set http = CreateObject("MSXML2.XMLHTTP")
    On Error GoTo AN_ERR
    
    http.Open "POST", API_BASE & "/api/analyze-data", False
    http.setRequestHeader "Content-Type", "application/json"
    http.send "{""selectedData"":" & allData & "}"
    
    If http.Status = 200 Then
        MsgBox "✅ Analiz tamamlandı.", vbInformation
        ShellExecute 0, "open", "http://localhost:5175/?mode=analysis&sent=true", "", "", 1
    Else
        MsgBox "❌ Analiz API Hatası: " & http.Status, vbCritical
    End If
    Set http = Nothing
    Exit Sub
    
AN_ERR:
    MsgBox "❌ Analiz API bağlantı hatası!", vbCritical
    Set http = Nothing
End Sub

' ——— Menü ———
Sub AddExcelBotRibbon()
    Dim cb As CommandBar, menu As CommandBarPopup
    Dim b1 As CommandBarButton, b2 As CommandBarButton, b3 As CommandBarButton
    
    On Error Resume Next
    Application.CommandBars("Worksheet Menu Bar").Controls("ExcelBot AI").Delete
    On Error GoTo 0
    
    Set cb = Application.CommandBars("Worksheet Menu Bar")
    Set menu = cb.Controls.Add(Type:=msoControlPopup, Temporary:=True)
    menu.Caption = "ExcelBot AI"
    
    Set b1 = menu.Controls.Add(Type:=msoControlButton)
    b1.Caption = "📤 Tüm Sayfaları Gönder (LOCAL)"
    b1.OnAction = "SendAllSheets"
    b1.FaceId = 107
    
    Set b2 = menu.Controls.Add(Type:=msoControlButton)
    b2.Caption = "📝 Formül Yardımcısı (LOCAL)"
    b2.OnAction = "FormulaHelper"
    b2.FaceId = 3
    
    Set b3 = menu.Controls.Add(Type:=msoControlButton)
    b3.Caption = "📊 Seçili Veriyi Analiz Et (LOCAL)"
    b3.OnAction = "DataAnalyzer"
    b3.FaceId = 420
End Sub
