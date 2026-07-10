import type { MouseEvent } from 'react';
import { Trash, Calendar, Globe, Gauge, Cpu } from 'lucide-react';
import { Car } from '../types';

interface CarCardProps {
  car: Car;
  onSelect: (car: Car) => void;
  onDelete?: (id: string) => Promise<void>;
  isAdmin?: boolean;
}

// بطاقة سيارة واحدة — مشتركة بين الصفحة الرئيسية وصفحة العروض
// وضعناها في مكوّن مستقل حتى لا نكرّر التصميم في مكانين
export default function CarCard({ car, onSelect, onDelete, isAdmin = false }: CarCardProps) {
  const handleDelete = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!onDelete) return;
    if (confirm('هل أنت متأكد من حذف هذا العرض من المعرض؟')) {
      try {
        await onDelete(car.id);
      } catch (err: any) {
        alert(err.message || 'تعذّر حذف العرض. تأكد من تسجيل دخولك كمشرف.');
      }
    }
  };

  return (
    <div className="bg-[#141414] border border-white/5 hover:border-amber-500/20 rounded-sm overflow-hidden transition-all duration-300 group flex flex-col">

      {/* صورة السيارة */}
      <div className="relative h-52 overflow-hidden shrink-0">
        <img
          src={car.image}
          alt={car.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />

        {/* شارة الفئة */}
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-amber-500 text-[10px] font-bold py-1 px-2 rounded-sm font-sans uppercase tracking-wider">
          {car.category}
        </div>

        {/* زر الحذف — للمشرف فقط */}
        {isAdmin && onDelete && (
          <button
            onClick={handleDelete}
            className="absolute bottom-3 left-3 bg-red-600 hover:bg-red-700 p-2 text-white rounded-full shadow-lg transition-all"
            title="حذف العرض"
          >
            <Trash className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* التفاصيل */}
      <div className="p-5 flex flex-col flex-1 text-right" dir="rtl">
        <h3 className="text-lg font-bold text-white font-amiri truncate">{car.name}</h3>
        {car.tagline && (
          <p className="text-xs text-white/40 mt-1 font-amiri truncate">{car.tagline}</p>
        )}

        {/* مواصفات سريعة */}
        <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] text-white/60">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-amber-500/70 shrink-0" />
            <span>{car.year}</span>
          </div>
          {car.horsepower > 0 && (
            <div className="flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-amber-500/70 shrink-0" />
              <span>{car.horsepower} حصان</span>
            </div>
          )}
          {car.engine && (
            <div className="flex items-center gap-1.5 col-span-2">
              <Cpu className="w-3.5 h-3.5 text-amber-500/70 shrink-0" />
              <span className="truncate">{car.engine}</span>
            </div>
          )}
          {car.importCountry && (
            <div className="flex items-center gap-1.5 col-span-2">
              <Globe className="w-3.5 h-3.5 text-amber-500/70 shrink-0" />
              <span className="truncate">{car.importCountry}</span>
            </div>
          )}
        </div>

        {/* السعر */}
        <div className="mt-4 pt-4 border-t border-white/5">
          <span className="text-[10px] text-white/40 font-sans block">السعر</span>
          <span className="text-lg font-bold text-red-500 font-sans">{car.price}</span>
        </div>

        {/* زر المشاهدة */}
        <button
          onClick={() => onSelect(car)}
          className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white text-sm font-bold font-amiri tracking-wider py-2.5 px-4 rounded-sm transition-all"
        >
          مشاهدة العرض
        </button>
      </div>
    </div>
  );
}
