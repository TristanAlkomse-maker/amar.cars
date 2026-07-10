import { supabase } from './supabase';
import { Car } from '../types';

// ==========================================================================
// دوال الترجمة بين شكل قاعدة البيانات (حروف صغيرة) وشكل React (camelCase)
// ==========================================================================

// من قاعدة البيانات → إلى الكود
// قاعدة البيانات ترجع الأعمدة هكذا: price_number, top_speed ...
// والكود يتوقعها هكذا: priceNumber, topSpeed ...
function fromDatabase(row: any): Car {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    model: row.model,
    year: row.year,
    priceNumber: row.price_number ?? 0,
    price: row.price ?? '',
    tagline: row.tagline ?? '',
    category: row.category ?? '',
    engine: row.engine ?? '',
    horsepower: row.horsepower ?? 0,
    topSpeed: row.top_speed ?? 0,
    description: row.description ?? '',
    image: row.image ?? '',
    images: row.images ?? [],
    accentColor: row.accent_color ?? '#ef4444',
    features: row.features ?? [],
    importCountry: row.import_country ?? '',
    video: row.video ?? undefined,
    mileage: row.mileage ?? undefined,
    transmission: row.transmission ?? undefined,
    fuelType: row.fuel_type ?? undefined,
    status: (row.status ?? 'available') as 'available' | 'sold',
    createdAt: row.created_at ?? undefined,
    soldAt: row.sold_at ?? undefined,
  };
}

// من الكود → إلى قاعدة البيانات
// نحوّل أسماء الحقول قبل الحفظ. لا نرسل id عند الإضافة لأن قاعدة البيانات
// تولّده تلقائياً.
function toDatabase(car: Car) {
  return {
    name: car.name,
    brand: car.brand,
    model: car.model,
    year: car.year,
    price_number: car.priceNumber,
    price: car.price,
    tagline: car.tagline,
    category: car.category,
    engine: car.engine,
    horsepower: car.horsepower,
    top_speed: car.topSpeed,
    description: car.description,
    image: car.image,
    images: car.images ?? [],
    accent_color: car.accentColor,
    features: car.features ?? [],
    import_country: car.importCountry,
    video: car.video ?? null,
    mileage: car.mileage ?? null,
    transmission: car.transmission ?? null,
    fuel_type: car.fuelType ?? null,
    status: car.status ?? 'available',
    sold_at: car.soldAt ?? null,
  };
}

// ==========================================================================
// 1. جلب السيارات المتاحة فقط (المباعة تُخفى عن الزوار)
// ==========================================================================
export async function fetchCars(): Promise<Car[]> {
  const { data, error } = await supabase
    .from('cars')
    .select('*')
    .eq('status', 'available')                  // المباعة لا تظهر في المعرض
    .order('created_at', { ascending: false }); // الأحدث أولاً

  if (error) {
    console.error('خطأ في جلب السيارات:', error.message);
    throw new Error('تعذّر تحميل السيارات من قاعدة البيانات');
  }

  return (data ?? []).map(fromDatabase);
}

// ==========================================================================
// 1.ب جلب كل السيارات بما فيها المباعة — للوحة تحكم المشرف والإحصائيات
// ==========================================================================
export async function fetchAllCars(): Promise<Car[]> {
  const { data, error } = await supabase
    .from('cars')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('خطأ في جلب كل السيارات:', error.message);
    throw new Error('تعذّر تحميل بيانات لوحة التحكم');
  }

  return (data ?? []).map(fromDatabase);
}

// ==========================================================================
// 1.ج وضع علامة "مباعة" على سيارة — الإزالة من الموقع تعني البيع
//     لا نحذف الصف حتى تبقى إحصائيات المبيعات دقيقة في لوحة التحكم
// ==========================================================================
export async function markCarSold(id: string): Promise<void> {
  const { error } = await supabase
    .from('cars')
    .update({ status: 'sold', sold_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('خطأ في تحديث حالة السيارة:', error.message);
    throw new Error('تعذّر إزالة العرض. تأكد من تسجيل دخولك كمشرف.');
  }
}

// ==========================================================================
// 1.د إرجاع سيارة مباعة إلى المعرض (تراجع عن البيع)
// ==========================================================================
export async function markCarActive(id: string): Promise<void> {
  const { error } = await supabase
    .from('cars')
    .update({ status: 'available', sold_at: null })
    .eq('id', id);

  if (error) {
    console.error('خطأ في إعادة العرض:', error.message);
    throw new Error('تعذّر إعادة العرض للمعرض.');
  }
}

// ==========================================================================
// 2. إضافة سيارة جديدة — يتطلب تسجيل دخول المشرف
// ==========================================================================
export async function addCar(car: Car): Promise<Car> {
  const { data, error } = await supabase
    .from('cars')
    .insert(toDatabase(car))
    .select()
    .single(); // نطلب صفاً واحداً فقط (السيارة المُضافة)

  if (error) {
    console.error('خطأ في إضافة السيارة:', error.message);
    throw new Error('تعذّر إضافة السيارة. تأكد من تسجيل الدخول كمشرف.');
  }

  return fromDatabase(data);
}

// ==========================================================================
// 3. تعديل سيارة موجودة — يتطلب تسجيل دخول المشرف
// ==========================================================================
export async function updateCar(car: Car): Promise<Car> {
  const { data, error } = await supabase
    .from('cars')
    .update(toDatabase(car))
    .eq('id', car.id) // عدّل الصف الذي يطابق هذا الـ id فقط
    .select()
    .single();

  if (error) {
    console.error('خطأ في تعديل السيارة:', error.message);
    throw new Error('تعذّر حفظ التعديلات. تأكد من تسجيل الدخول كمشرف.');
  }

  return fromDatabase(data);
}

// ==========================================================================
// 4. حذف سيارة — يتطلب تسجيل دخول المشرف
// ==========================================================================
export async function deleteCar(id: string): Promise<void> {
  const { error } = await supabase.from('cars').delete().eq('id', id);

  if (error) {
    console.error('خطأ في حذف السيارة:', error.message);
    throw new Error('تعذّر حذف السيارة. تأكد من تسجيل الدخول كمشرف.');
  }
}

// ==========================================================================
// 5. رفع ملف (صورة أو فيديو) إلى Supabase Storage
//    يرجع رابط الملف العام بدل تخزين الملف نفسه في قاعدة البيانات
// ==========================================================================
export async function uploadMedia(file: File): Promise<string> {
  // اسم فريد للملف حتى لا تتصادم الملفات ذات الأسماء المتشابهة
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

  const { error } = await supabase.storage
    .from('car-media') // اسم الـ Bucket الذي أنشأته في Supabase
    .upload(fileName, file);

  if (error) {
    console.error('خطأ في رفع الملف:', error.message);
    throw new Error('تعذّر رفع الملف إلى المخزن.');
  }

  // نحصل على الرابط العام للملف بعد رفعه
  const { data } = supabase.storage.from('car-media').getPublicUrl(fileName);
  return data.publicUrl;
}
