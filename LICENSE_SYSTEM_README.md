# 🔑 ExcelBot AI - Lisans Yönetim Sistemi

## 📋 LİSANS ANAHTARı NEREDE?

**Artık lisanslar otomatik olarak üretiliyor!**

### 🎯 MÜŞTERİ İÇİN SÜREÇ:

1. **Sen (Satıcı) olarak:**
   - `CREATE_CUSTOMER_LICENSE.bat` dosyasına çift tık
   - Müşteri bilgilerini gir
   - Otomatik lisans üretilir ve ZIP paketi oluşturulur

2. **Müşteri için:**
   - ZIP paketini müşteriye gönder
   - Müşteri ZIP'i açar
   - `INSTALL_EXCELBOT.bat` dosyasına sağ tık → "Run as administrator"
   - **LİSANS OTOMATIK TANIMLI!** - Müşteri hiçbir şey girmez

---

## 🔥 YENİ LİSANS SİSTEMİ:

### **SATIŞ ADIMI:**
```bash
1. CREATE_CUSTOMER_LICENSE.bat'a çift tık
2. Müşteri adı: "Ahmet Yılmaz"
3. Email: "ahmet@firma.com"
4. Lisans tipi: [1] Tam lisans (365 gün)
5. Enter!
```

### **ÇIKTI:**
- `customer-packages/Ahmet_Yilmaz_ExcelBot_AI.zip` dosyası oluşur
- İçinde özel kurulum dosyası var (lisans gömülü)
- Müşteri README dosyası
- Tüm gerekli kurulum dosyaları

### **MÜŞTERİ KURULUMU:**
```bash
1. ZIP dosyasını aç
2. INSTALL_EXCELBOT.bat'a sağ tık
3. "Run as administrator" seç
4. Enter tuşuna bas (otomatik kurulum)
5. Excel'i yeniden başlat
6. Home sekmesinde "ExcelBot AI Pro" grubu görünür!
```

---

## 📊 LİSANS KAYITLARI:

- **Tüm lisanslar** `licenses.json` dosyasında saklanır
- **Her müşteri** için ayrı ZIP paketi oluşturulur
- **Lisans anahtarı** formatı: `EXLBT-2024-XXXXXXXX-YYMMDD-ZZZZ`

### Örnek Lisans:
```
EXLBT-2024-A1B2C3D4-251011-F7E8
|     |    |        |      |
|     |    |        |      └─ Checksum
|     |    |        └─ Son kullanma tarihi
|     |    └─ Müşteri kodu (hash)
|     └─ Yıl
└─ ExcelBot prefix
```

---

## 💼 TİCARİ KULLANIM:

### **Demo Lisans (30 gün):**
```bash
CREATE_CUSTOMER_LICENSE.bat
Seçim: [2] Demo lisans
Çıktı: EXLBT-DEMO-XXXXXXXX-YYMMDD-ZZZZ
```

### **Tam Lisans (365 gün):**
```bash
CREATE_CUSTOMER_LICENSE.bat  
Seçim: [1] Tam lisans
Çıktı: EXLBT-2024-XXXXXXXX-YYMMDD-ZZZZ
```

### **Özel Süre:**
```bash
CREATE_CUSTOMER_LICENSE.bat
Seçim: [3] Özel süre
Gün sayısı: 90
Çıktı: EXLBT-2024-XXXXXXXX-YYMMDD-ZZZZ
```

---

## ⚡ HIZLI BAŞLANGIÇ:

1. **Müşteri bilgilerini topla**
2. **`CREATE_CUSTOMER_LICENSE.bat`'a çift tık**
3. **Bilgileri gir ve Enter**
4. **`customer-packages` klasöründen ZIP'i al**
5. **ZIP'i müşteriye gönder**
6. **Müşteri kurulumu tek tıkla halleder!**

---

## 🎖️ SONUÇ:

**✅ LİSANS ANAHTARı ARTIK SORU DEĞİL!**
- Otomatik üretiliyor
- Müşteri paketine gömülü
- Tek tıkla kurulum
- Kayıt sistemi mevcut
- Süre kontrolü var

**🚀 HAZIR TİCARİ SİSTEM!**
