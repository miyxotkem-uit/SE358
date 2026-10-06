// ==============================================================================
// SE358 - CỔNG THÔNG TIN CHIẾN DỊCH TÌNH NGUYỆN MÙA HÈ
// Supabase Client Wrapper (Hỗ trợ Mock Fallback khi chưa cấu hình Key)
// ==============================================================================

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  !supabaseUrl.includes('your-project-id')
);

if (!isSupabaseConfigured) {
  console.warn(
    '⚠️ [SE358 WARNING]: Supabase chưa được cấu hình khóa thật trong .env. Ứng dụng sẽ sử dụng dữ liệu mô phỏng nội bộ (Mock Mode).'
  );
}

// Khởi tạo client Supabase chuẩn
export const supabase = createClient(
  supabaseUrl || 'https://placeholder-project.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
);
