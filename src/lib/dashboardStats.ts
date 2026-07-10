import { Car } from '../types';

// شكل الإحصائيات المعروضة في لوحة التحكم
export interface DashboardStats {
  availableCount: number;   // عدد السيارات المعروضة حالياً
  soldCount: number;        // إجمالي السيارات المباعة
  addedThisMonth: number;   // المضافة هذا الشهر
  addedLastMonth: number;   // المضافة الشهر الفائت
  soldThisMonth: number;    // المباعة هذا الشهر
  addedChangePct: number | null; // نسبة تغيّر الإضافات مقارنة بالشهر الفائت
  totalValue: number;       // القيمة الإجمالية للمعروض (بالدينار)
}

// هل التاريخ يقع ضمن الشهر/السنة المحددين؟
function isInMonth(iso: string | undefined, year: number, month: number): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return false; // تاريخ غير صالح
  return d.getFullYear() === year && d.getMonth() === month;
}

// حساب نسبة التغيّر بين قيمتين
// ملاحظة: القسمة على صفر غير معرّفة، لذا نُرجع null بدل رقم مضلّل
function percentChange(current: number, previous: number): number | null {
  if (previous === 0) {
    // لا يوجد أساس للمقارنة — نُظهر "جديد" بدل نسبة وهمية
    return current === 0 ? 0 : null;
  }
  return Math.round(((current - previous) / previous) * 100);
}

// ==========================================================================
// حساب كل إحصائيات لوحة التحكم من قائمة السيارات (بما فيها المباعة)
// ==========================================================================
export function computeStats(allCars: Car[]): DashboardStats {
  const now = new Date();
  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth(); // 0-11

  // الشهر الفائت (يعالج انتقال السنة تلقائياً: يناير → ديسمبر الماضي)
  const prev = new Date(thisYear, thisMonth - 1, 1);
  const lastYear = prev.getFullYear();
  const lastMonth = prev.getMonth();

  const available = allCars.filter((c) => c.status === 'available');
  const sold = allCars.filter((c) => c.status === 'sold');

  const addedThisMonth = allCars.filter((c) =>
    isInMonth(c.createdAt, thisYear, thisMonth)
  ).length;

  const addedLastMonth = allCars.filter((c) =>
    isInMonth(c.createdAt, lastYear, lastMonth)
  ).length;

  const soldThisMonth = sold.filter((c) =>
    isInMonth(c.soldAt, thisYear, thisMonth)
  ).length;

  const totalValue = available.reduce((sum, c) => sum + (c.priceNumber || 0), 0);

  return {
    availableCount: available.length,
    soldCount: sold.length,
    addedThisMonth,
    addedLastMonth,
    soldThisMonth,
    addedChangePct: percentChange(addedThisMonth, addedLastMonth),
    totalValue,
  };
}
