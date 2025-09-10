-- ================================================
-- EXCEL BOT AI - USER HISTORY TABLE EKLEMESİ
-- ================================================
-- Bu kodu Supabase Dashboard > SQL Editor'da çalıştırın

-- KULLANICI GEÇMİŞİ TABLOSU
-- ================================================

-- Kullanıcı geçmişi tablosu - Excel işlemlerini ve AI etkileşimlerini saklar
CREATE TABLE IF NOT EXISTS user_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL, -- Auth.users.id ile ilişkilendirilecek
    session_id VARCHAR(255), -- Oturum ID'si
    action_type VARCHAR(50) NOT NULL, -- 'formula_generation', 'macro_generation', 'data_analysis', 'ai_chat'
    
    -- İçerik verileri
    title VARCHAR(255), -- İşlem başlığı
    description TEXT, -- İşlem açıklaması
    input_data JSONB, -- Giriş verisi (Excel data, prompts, etc.)
    output_data JSONB, -- Çıkış verisi (Generated formulas, macros, etc.)
    
    -- AI ve işlem detayları
    ai_model VARCHAR(100), -- Kullanılan AI model (gemini-pro, gpt-4, etc.)
    prompt_text TEXT, -- AI'ya gönderilen prompt
    response_text TEXT, -- AI'dan gelen yanıt
    processing_time_ms INTEGER, -- İşlem süresi (milisaniye)
    
    -- Durum ve metadata
    status VARCHAR(20) CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')) DEFAULT 'pending',
    error_message TEXT, -- Hata mesajı (varsa)
    metadata JSONB, -- Ek metadata (file info, Excel version, etc.)
    
    -- Excel specific data
    excel_version VARCHAR(50), -- Excel version info
    workbook_name VARCHAR(255), -- Excel dosya adı
    worksheet_name VARCHAR(255), -- Çalışma sayfası adı
    cell_range VARCHAR(100), -- Hücre aralığı (A1:C10)
    
    -- İstatistik ve takip
    view_count INTEGER DEFAULT 0, -- Kaç kez görüntülendi
    is_favorite BOOLEAN DEFAULT FALSE, -- Favorilere eklendi mi
    is_shared BOOLEAN DEFAULT FALSE, -- Paylaşıldı mı
    
    -- Zaman damgaları
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE, -- İşlem tamamlanma zamanı
    
    -- Indexes için ek alanlar
    tags TEXT[], -- Etiketler
    category VARCHAR(100) -- Kategori
);

-- İNDEXLER
-- ================================================

-- Birincil indexler
CREATE INDEX IF NOT EXISTS idx_user_history_user_id ON user_history(user_id);
CREATE INDEX IF NOT EXISTS idx_user_history_session_id ON user_history(session_id);
CREATE INDEX IF NOT EXISTS idx_user_history_action_type ON user_history(action_type);
CREATE INDEX IF NOT EXISTS idx_user_history_status ON user_history(status);

-- Zaman bazlı indexler
CREATE INDEX IF NOT EXISTS idx_user_history_created_at ON user_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_history_updated_at ON user_history(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_history_completed_at ON user_history(completed_at DESC);

-- Kompozit indexler
CREATE INDEX IF NOT EXISTS idx_user_history_user_action_created ON user_history(user_id, action_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_history_user_status_created ON user_history(user_id, status, created_at DESC);

-- TRİGGER FUNCTIONS
-- ================================================

-- Updated_at trigger'ı
CREATE TRIGGER update_user_history_updated_at 
    BEFORE UPDATE ON user_history
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- İstatistik güncellemesi için trigger
CREATE OR REPLACE FUNCTION update_user_history_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- Completed_at zamanını ayarla
    IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
        NEW.completed_at = NOW();
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_user_history_stats
    BEFORE UPDATE ON user_history
    FOR EACH ROW EXECUTE FUNCTION update_user_history_stats();

-- ROW LEVEL SECURITY (RLS)
-- ================================================

-- RLS'yi etkinleştir
ALTER TABLE user_history ENABLE ROW LEVEL SECURITY;

-- Policy: Kullanıcılar sadece kendi kayıtlarını görebilir
CREATE POLICY "Users can view own history" ON user_history
    FOR SELECT USING (auth.uid()::text = user_id::text);

-- Policy: Kullanıcılar kendi kayıtlarını ekleyebilir
CREATE POLICY "Users can insert own history" ON user_history
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

-- Policy: Kullanıcılar kendi kayıtlarını güncelleyebilir
CREATE POLICY "Users can update own history" ON user_history
    FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Policy: Kullanıcılar kendi kayıtlarını silebilir
CREATE POLICY "Users can delete own history" ON user_history
    FOR DELETE USING (auth.uid()::text = user_id::text);

-- VERİTABANI İZİNLERİ
-- ================================================

-- Authenticated kullanıcılara gerekli izinleri ver
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON user_history TO authenticated;

-- ================================================
-- USER_HISTORY TABLOSU EKLENDİ! 🎉
-- ================================================

-- Kontrol sorgusu - Tablo oluşturuldu mu?
SELECT 
    table_name, 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'user_history' 
ORDER BY ordinal_position;
