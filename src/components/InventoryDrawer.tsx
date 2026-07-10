import { X, Shield, Cpu, Gauge, Globe, Award, Calendar, Car as CarIcon, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Car } from '../types';

interface InventoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCar: (car: Car) => void;
  cars: Car[];         // العروض المميزة المعروضة هنا (معاينة سريعة)
  totalCount?: number; // العدد الكلي للعروض (لعرض "عرض الكل")
}

export default function InventoryDrawer({
  isOpen,
  onClose,
  onSelectCar,
  cars,
  totalCount,
}: InventoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Drawer content */}
      <div className="relative w-full max-w-2xl h-full bg-[#0d0d0d] border-l border-amber-500/10 shadow-2xl flex flex-col z-10 overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex flex-col text-right">
            <span className="text-[10px] tracking-[0.1em] font-bold text-amber-500 font-sans">صالة العرض</span>
            <span className="text-lg font-bold text-white tracking-wide mt-1 font-sans">
              عروض مميزة
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Fleet List Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin">
          {cars.map((car) => (
            <div 
              key={car.id}
              className="bg-[#141414] border border-white/5 hover:border-amber-500/20 rounded-sm overflow-hidden transition-all duration-300 group"
            >
              {/* Car Image with hover zoom */}
              <div className="relative h-48 sm:h-56 overflow-hidden">
                <img 
                  src={car.image} 
                  alt={car.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/40" />
                <span className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-white/10 text-white/90 text-[10px] tracking-widest uppercase font-semibold px-2.5 py-1 rounded-sm">
                  {car.category}
                </span>
                <span className="absolute bottom-4 right-4 text-amber-500 font-mono font-semibold tracking-wide text-sm sm:text-base bg-black/80 backdrop-blur-sm px-3 py-1 rounded-sm border border-amber-500/20">
                  {car.price}
                </span>
              </div>

              {/* Specs & Detail Box */}
              <div className="p-5 sm:p-6 space-y-4">
                <div>
                  <h3 className="text-lg sm:text-xl font-cinzel font-semibold text-white tracking-wider group-hover:text-amber-500 transition-colors">
                    {car.name}
                  </h3>
                  <p className="text-xs text-amber-500/80 font-medium tracking-wide mt-1">
                    {car.tagline}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-white/60 leading-relaxed font-sans">
                  {car.description}
                </p>

                {/* Spec Icons Grid */}
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="bg-[#1a1a1a] p-2 rounded-sm border border-white/5 flex flex-col items-center justify-center text-center">
                    <Award className="w-4 h-4 text-amber-500/80 mb-1" />
                    <span className="text-[9px] text-white/40 font-bold font-sans">الماركة</span>
                    <span className="text-xs font-semibold text-white mt-0.5 truncate max-w-full font-sans">{car.brand}</span>
                  </div>

                  <div className="bg-[#1a1a1a] p-2 rounded-sm border border-white/5 flex flex-col items-center justify-center text-center">
                    <CarIcon className="w-4 h-4 text-amber-500/80 mb-1" />
                    <span className="text-[9px] text-white/40 font-bold font-sans">الموديل</span>
                    <span className="text-xs font-semibold text-white mt-0.5 truncate max-w-full font-sans">{car.model}</span>
                  </div>

                  <div className="bg-[#1a1a1a] p-2 rounded-sm border border-white/5 flex flex-col items-center justify-center text-center">
                    <Calendar className="w-4 h-4 text-amber-500/80 mb-1" />
                    <span className="text-[9px] text-white/40 font-bold font-sans">سنة الصنع</span>
                    <span className="text-xs font-semibold text-white mt-0.5 font-mono">{car.year}</span>
                  </div>

                  <div className="bg-[#1a1a1a] p-2 rounded-sm border border-white/5 flex flex-col items-center justify-center text-center">
                    <Cpu className="w-4 h-4 text-amber-500/80 mb-1" />
                    <span className="text-[9px] text-white/40 font-bold font-sans">نوع المحرك</span>
                    <span className="text-xs font-semibold text-white mt-0.5 truncate max-w-full font-sans" title={car.engine}>{car.engine}</span>
                  </div>

                  <div className="bg-[#1a1a1a] p-2 rounded-sm border border-white/5 flex flex-col items-center justify-center text-center">
                    <Gauge className="w-4 h-4 text-amber-500/80 mb-1" />
                    <span className="text-[9px] text-white/40 font-bold font-sans">قوة المحرك</span>
                    <span className="text-xs font-semibold text-white mt-0.5 font-mono">{car.horsepower} حصان</span>
                  </div>

                  <div className="bg-[#1a1a1a] p-2 rounded-sm border border-white/5 flex flex-col items-center justify-center text-center">
                    <Globe className="w-4 h-4 text-amber-500/80 mb-1" />
                    <span className="text-[9px] text-white/40 font-bold font-sans">دولة الاستيراد</span>
                    <span className="text-xs font-semibold text-white mt-0.5 truncate max-w-full font-sans">{car.importCountry || 'ألمانيا'}</span>
                  </div>
                </div>

                {/* Action CTA */}
                <div className="pt-4 border-t border-white/5 flex gap-3">
                  <button 
                    onClick={() => onSelectCar(car)}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-black text-xs sm:text-sm font-bold tracking-wider py-3 px-4 rounded-sm transition-all flex items-center justify-center gap-1.5 font-sans"
                  >
                    مشاهدة العرض
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* حالة عدم وجود عروض */}
          {cars.length === 0 && (
            <div className="text-center py-16 text-white/40 font-amiri text-sm">
              لا توجد عروض متاحة حالياً.
            </div>
          )}
        </div>

        {/* تذييل: رابط لصفحة كل العروض مع الفلاتر */}
        {totalCount !== undefined && totalCount > 0 && (
          <div className="p-5 border-t border-white/5 bg-[#0a0a0a] shrink-0">
            <Link
              to="/cars"
              onClick={onClose}
              className="w-full bg-red-600 hover:bg-red-700 text-white text-sm font-bold font-amiri py-3 px-4 rounded-sm transition-all flex items-center justify-center gap-2"
            >
              <span>عرض جميع العروض ({totalCount}) مع خيارات البحث</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
