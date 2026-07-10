import { useState, useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal, X, ArrowRight, Search, Loader2, AlertCircle } from 'lucide-react';
import { Car } from '../types';
import CarCard from '../components/CarCard';
import {
  CarFilters, emptyFilters, filterCars, hasActiveFilters,
  getBrands, getModels, getYears
} from '../lib/carFilters';

interface CarsPageProps {
  cars: Car[];
  isLoading: boolean;
  loadError: string;
  onRetry: () => void;
  onSelectCar: (car: Car) => void;
  onDeleteCar: (id: string) => Promise<void>;
  isAdmin: boolean;
}

export default function CarsPage({
  cars, isLoading, loadError, onRetry, onSelectCar, onDeleteCar, isAdmin,
}: CarsPageProps) {
  const [filters, setFilters] = useState<CarFilters>(emptyFilters);
  // على الهاتف تكون الفلاتر مخفية افتراضياً لتوفير المساحة
  const [showFilters, setShowFilters] = useState(false);

  const brands = useMemo(() => getBrands(cars), [cars]);
  const models = useMemo(() => getModels(cars, filters.brand), [cars, filters.brand]);
  const years = useMemo(() => getYears(cars), [cars]);
  const filtered = useMemo(() => filterCars(cars, filters), [cars, filters]);

  // تحديث فلتر واحد مع الحفاظ على البقية
  const update = (key: keyof CarFilters, value: string) => {
    setFilters((prev) => {
      // عند تغيير الماركة، نعيد ضبط الموديل (لأن الموديلات تتبع الماركة)
      if (key === 'brand') return { ...prev, brand: value, model: 'all' };
      return { ...prev, [key]: value };
    });
  };

  const isFiltering = hasActiveFilters(filters);

  return (
    <div className="min-h-screen bg-[#0b0b0c] text-[#f2efeb] font-sans">

      {/* ====== رأس الصفحة ====== */}
      <header className="border-b border-white/5 bg-[#0d0d0d]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between" dir="rtl">
          <div className="text-right">
            <span className="text-[10px] tracking-[0.15em] font-bold text-amber-500 font-sans uppercase">
              صالة العرض
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-white font-amiri mt-0.5">
              جميع العروض المتوفرة
            </h1>
          </div>

          <Link
            to="/"
            className="flex items-center gap-1.5 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-sm text-xs transition-all font-amiri"
          >
            <span>الصفحة الرئيسية</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* زر إظهار الفلاتر — للهاتف فقط */}
        <button
          onClick={() => setShowFilters((s) => !s)}
          className="lg:hidden w-full mb-5 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white py-3 rounded-sm text-sm font-bold font-amiri transition-all"
        >
          {showFilters ? <X className="w-4 h-4" /> : <SlidersHorizontal className="w-4 h-4" />}
          <span>{showFilters ? 'إخفاء الفلاتر' : 'خيارات البحث والفلترة'}</span>
        </button>

        <div className="flex flex-col lg:flex-row gap-6" dir="rtl">

          {/* ====== الفلاتر الجانبية (على اليمين في RTL) ====== */}
          <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-72 shrink-0`}>
            <div className="bg-[#101010] border border-white/5 rounded-sm p-5 lg:sticky lg:top-28 space-y-5">

              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-2 text-amber-500">
                  <SlidersHorizontal className="w-4 h-4" />
                  <h2 className="text-sm font-bold font-amiri">خيارات البحث</h2>
                </div>
                {isFiltering && (
                  <button
                    onClick={() => setFilters(emptyFilters)}
                    className="text-[11px] text-red-400 hover:text-red-300 font-amiri transition-colors"
                  >
                    مسح الكل
                  </button>
                )}
              </div>

              {/* الماركة */}
              <FilterField label="الماركة">
                <select
                  value={filters.brand}
                  onChange={(e) => update('brand', e.target.value)}
                  className="filter-input"
                >
                  <option className="bg-[#101010]" value="all">كل الماركات</option>
                  {brands.map((b) => (
                    <option key={b} className="bg-[#101010]" value={b}>{b}</option>
                  ))}
                </select>
              </FilterField>

              {/* الموديل — يتغيّر حسب الماركة */}
              <FilterField label="الموديل">
                <select
                  value={filters.model}
                  onChange={(e) => update('model', e.target.value)}
                  className="filter-input"
                >
                  <option className="bg-[#101010]" value="all">كل الموديلات</option>
                  {models.map((m) => (
                    <option key={m} className="bg-[#101010]" value={m}>{m}</option>
                  ))}
                </select>
              </FilterField>

              {/* نطاق السنة */}
              <FilterField label="سنة الصنع">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={filters.yearFrom}
                    onChange={(e) => update('yearFrom', e.target.value)}
                    className="filter-input"
                  >
                    <option className="bg-[#101010]" value="">من</option>
                    {years.map((y) => (
                      <option key={y} className="bg-[#101010]" value={y}>{y}</option>
                    ))}
                  </select>
                  <select
                    value={filters.yearTo}
                    onChange={(e) => update('yearTo', e.target.value)}
                    className="filter-input"
                  >
                    <option className="bg-[#101010]" value="">إلى</option>
                    {years.map((y) => (
                      <option key={y} className="bg-[#101010]" value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </FilterField>

              {/* نطاق السعر */}
              <FilterField label="السعر (د.ل)">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="من"
                    value={filters.priceFrom}
                    onChange={(e) => update('priceFrom', e.target.value)}
                    className="filter-input"
                  />
                  <input
                    type="number"
                    placeholder="إلى"
                    value={filters.priceTo}
                    onChange={(e) => update('priceTo', e.target.value)}
                    className="filter-input"
                  />
                </div>
              </FilterField>

              {/* عدّاد النتائج */}
              <div className="pt-3 border-t border-white/5 text-center">
                <span className="text-xs text-white/50 font-amiri">
                  عدد النتائج: <span className="text-amber-500 font-bold">{filtered.length}</span>
                </span>
              </div>
            </div>
          </aside>

          {/* ====== شبكة السيارات ====== */}
          <main className="flex-1 min-w-0">

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-3 text-white/60">
                <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
                <span className="font-amiri text-sm">جاري تحميل السيارات...</span>
              </div>
            ) : loadError ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
                <AlertCircle className="w-10 h-10 text-red-500/80" />
                <span className="font-amiri text-white/80 font-bold">{loadError}</span>
                <button
                  onClick={onRetry}
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-bold font-amiri py-2.5 px-6 rounded-sm transition-all"
                >
                  إعادة المحاولة
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
                <Search className="w-10 h-10 text-white/20" />
                <span className="font-amiri text-white/60">
                  {cars.length === 0
                    ? 'لا توجد عروض متاحة حالياً.'
                    : 'لا توجد نتائج مطابقة لبحثك.'}
                </span>
                {isFiltering && (
                  <button
                    onClick={() => setFilters(emptyFilters)}
                    className="text-xs text-amber-500 hover:text-amber-400 font-amiri underline"
                  >
                    مسح الفلاتر وعرض الكل
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map((car) => (
                  <CarCard
                    key={car.id}
                    car={car}
                    onSelect={onSelectCar}
                    onDelete={onDeleteCar}
                    isAdmin={isAdmin}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

// حقل فلتر واحد (عنوان + محتوى)
function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] text-white/50 font-bold font-amiri">{label}</label>
      {children}
    </div>
  );
}
