import { Car } from '../types';

// شكل الفلاتر المستخدمة في البحث
export interface CarFilters {
  brand: string;    // 'all' = كل الماركات
  model: string;    // 'all' = كل الموديلات
  yearFrom: string;
  yearTo: string;
  priceFrom: string;
  priceTo: string;
}

// القيم الابتدائية (بدون أي فلترة)
export const emptyFilters: CarFilters = {
  brand: 'all',
  model: 'all',
  yearFrom: '',
  yearTo: '',
  priceFrom: '',
  priceTo: '',
};

// ==========================================================================
// دالة الفلترة — تُستخدم في كل مكان يعرض سيارات
// وضعناها هنا بدل تكرارها، فأي تحسين مستقبلي يُطبّق تلقائياً في الصفحتين
// ==========================================================================
export function filterCars(cars: Car[], f: CarFilters): Car[] {
  return cars.filter((car) => {
    if (f.brand !== 'all' && car.brand !== f.brand) return false;
    if (f.model !== 'all' && car.model !== f.model) return false;

    if (f.yearFrom) {
      const from = parseInt(f.yearFrom, 10);
      if (!isNaN(from) && car.year < from) return false;
    }
    if (f.yearTo) {
      const to = parseInt(f.yearTo, 10);
      if (!isNaN(to) && car.year > to) return false;
    }

    if (f.priceFrom) {
      const from = parseFloat(f.priceFrom);
      if (!isNaN(from) && car.priceNumber < from) return false;
    }
    if (f.priceTo) {
      const to = parseFloat(f.priceTo);
      if (!isNaN(to) && car.priceNumber > to) return false;
    }

    return true;
  });
}

// هل يوجد أي فلتر نشط؟ (لإظهار زر "مسح الفلاتر")
export function hasActiveFilters(f: CarFilters): boolean {
  return (
    f.brand !== 'all' ||
    f.model !== 'all' ||
    f.yearFrom !== '' ||
    f.yearTo !== '' ||
    f.priceFrom !== '' ||
    f.priceTo !== ''
  );
}

// استخراج الماركات المتاحة من السيارات الفعلية (مرتّبة أبجدياً)
export function getBrands(cars: Car[]): string[] {
  return Array.from(new Set(cars.map((c) => c.brand))).sort();
}

// استخراج الموديلات المتاحة — تتغيّر حسب الماركة المختارة
export function getModels(cars: Car[], brand: string): string[] {
  const list = brand === 'all' ? cars : cars.filter((c) => c.brand === brand);
  return Array.from(new Set(list.map((c) => c.model))).sort();
}

// سنوات متاحة للفلتر: من السنة الحالية حتى 2000، إضافة لسنوات السيارات الفعلية
export function getYears(cars: Car[]): number[] {
  const current = new Date().getFullYear();
  const standard: number[] = [];
  for (let y = current; y >= 2000; y--) standard.push(y);
  const actual = cars.map((c) => c.year);
  return Array.from(new Set([...actual, ...standard])).sort((a, b) => b - a);
}
