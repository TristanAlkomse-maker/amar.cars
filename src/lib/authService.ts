import { supabase } from './supabase';

// ==========================================================================
// تسجيل دخول المشرف بالإيميل وكلمة المرور
// (تُنشئ حساب المشرف مرة واحدة من: Supabase Dashboard → Authentication → Users)
// ==========================================================================
export async function signInAdmin(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error('خطأ في تسجيل الدخول:', error.message);
    throw new Error('الإيميل أو كلمة المرور غير صحيحة.');
  }
}

// ==========================================================================
// تسجيل الخروج
// ==========================================================================
export async function signOutAdmin(): Promise<void> {
  await supabase.auth.signOut();
}

// ==========================================================================
// التحقق: هل يوجد مشرف مسجّل دخوله حالياً؟
// يرجع true إذا كانت هناك جلسة نشطة
// ==========================================================================
export async function isAdminLoggedIn(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return data.session !== null;
}
