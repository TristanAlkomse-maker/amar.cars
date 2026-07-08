import { createClient } from '@supabase/supabase-js';

// نقرأ القيم من ملف البيئة (.env.local)
// هذه القيم تجدها في: Supabase Dashboard → Project Settings → API
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// تحذير مفيد أثناء التطوير إذا نسيت إضافة القيم
if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'خطأ: لم يتم العثور على إعدادات Supabase. ' +
    'تأكد من إضافة VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env.local'
  );
}

// هذا هو "العميل" الذي سنستخدمه في كل مكان للتحدث مع قاعدة البيانات
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
