import { useState, useEffect, type ReactNode } from 'react';
import {
  X, Cpu, Gauge, Globe, Award, Calendar, Car as CarIcon,
  ChevronLeft, ChevronRight, Fuel, Settings, Route, Play
} from 'lucide-react';
import { Car } from '../types';

interface CarDetailsModalProps {
  car: Car | null;      // السيارة المختارة (null = النافذة مغلقة)
  onClose: () => void;
}

export default function CarDetailsModal({ car, onClose }: CarDetailsModalProps) {
  // فهرس الصورة المعروضة حالياً في معرض الصور
  const [activeImage, setActiveImage] = useState(0);
  // هل يعرض المستخدم الفيديو بدل الصور؟
  const [showVideo, setShowVideo] = useState(false);

  // عند تغيير السيارة: نعيد المعرض للبداية
  useEffect(() => {
    setActiveImage(0);
    setShowVideo(false);
  }, [car?.id]);

  // إغلاق النافذة بمفتاح Escape (تحسين تجربة المستخدم)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // منع تمرير الصفحة خلف النافذة أثناء فتحها
  useEffect(() => {
    if (car) {
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = ''; };
    }
  }, [car]);

  if (!car) return null;

  // نجمع كل الصور المتاحة: الصورة الرئيسية + الصور الإضافية (بدون تكرار)
  const gallery = Array.from(new Set([car.image, ...(car.images ?? [])].filter(Boolean)));
  const hasGallery = gallery.length > 1;

  const nextImage = () => setActiveImage((i) => (i + 1) % gallery.length);
  const prevImage = () => setActiveImage((i) => (i - 1 + gallery.length) % gallery.length);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* الخلفية المعتمة — الضغط عليها يغلق النافذة */}
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* محتوى النافذة */}
      <div
        className="relative w-full max-w-3xl bg-[#0d0d0d] border border-amber-500/10 rounded-lg shadow-2xl z-10 my-8 overflow-hidden"
        dir="rtl"
      >
        {/* زر الإغلاق — عائم فوق الصورة */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-20 p-2 text-white/80 hover:text-white bg-black/50 hover:bg-black/70 backdrop-blur-sm rounded-full transition-all"
          title="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ====== منطقة الوسائط: الصور أو الفيديو ====== */}
        <div className="relative h-64 sm:h-80 md:h-96 bg-black overflow-hidden">
          {showVideo && car.video ? (
            <video
              src={car.video}
              controls
              autoPlay
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <>
              <img
                src={gallery[activeImage]}
                alt={car.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* تدرّج أسفل الصورة ليظهر النص بوضوح */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d] via-transparent to-transparent" />

              {/* أسهم التنقّل — تظهر فقط عند وجود أكثر من صورة */}
              {hasGallery && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute top-1/2 -translate-y-1/2 right-3 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-all"
                    title="الصورة السابقة"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute top-1/2 -translate-y-1/2 left-3 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-all"
                    title="الصورة التالية"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {/* مؤشر رقم الصورة */}
                  <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-[11px] py-1 px-2.5 rounded-full font-sans">
                    {activeImage + 1} / {gallery.length}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* شريط مصغّرات الصور + زر الفيديو */}
        {(hasGallery || car.video) && (
          <div className="flex gap-2 p-3 bg-[#0a0a0a] border-b border-white/5 overflow-x-auto">
            {gallery.map((img, idx) => (
              <button
                key={idx}
                onClick={() => { setActiveImage(idx); setShowVideo(false); }}
                className={`shrink-0 w-16 h-12 rounded-sm overflow-hidden border-2 transition-all ${
                  !showVideo && activeImage === idx
                    ? 'border-amber-500'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </button>
            ))}

            {/* زر تشغيل الفيديو — يظهر فقط إن كان للسيارة فيديو */}
            {car.video && (
              <button
                onClick={() => setShowVideo(true)}
                className={`shrink-0 w-16 h-12 rounded-sm border-2 flex items-center justify-center gap-1 transition-all ${
                  showVideo
                    ? 'border-amber-500 bg-amber-500/10 text-amber-500'
                    : 'border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/20'
                }`}
                title="مشاهدة الفيديو"
              >
                <Play className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* ====== تفاصيل السيارة ====== */}
        <div className="p-6 sm:p-8 space-y-6">

          {/* العنوان والسعر */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/5 pb-5">
            <div className="text-right">
              <span className="text-[10px] tracking-[0.15em] font-bold text-amber-500 font-sans uppercase">
                {car.category}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1 font-amiri">
                {car.name}
              </h2>
              {car.tagline && (
                <p className="text-sm text-white/50 mt-1 font-amiri">{car.tagline}</p>
              )}
            </div>
            <div className="text-left">
              <span className="text-[10px] text-white/40 font-sans block">السعر</span>
              <span className="text-xl sm:text-2xl font-bold text-red-500 font-sans">
                {car.price}
              </span>
            </div>
          </div>

          {/* المواصفات في شبكة */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <SpecItem icon={<Calendar className="w-4 h-4" />} label="سنة الصنع" value={String(car.year)} />
            <SpecItem icon={<CarIcon className="w-4 h-4" />} label="الماركة" value={car.brand} />
            <SpecItem icon={<Award className="w-4 h-4" />} label="الموديل" value={car.model} />

            {car.engine && (
              <SpecItem icon={<Cpu className="w-4 h-4" />} label="المحرك" value={car.engine} />
            )}
            {car.horsepower > 0 && (
              <SpecItem icon={<Gauge className="w-4 h-4" />} label="القوة" value={`${car.horsepower} حصان`} />
            )}
            {car.importCountry && (
              <SpecItem icon={<Globe className="w-4 h-4" />} label="بلد الاستيراد" value={car.importCountry} />
            )}
            {car.mileage && (
              <SpecItem icon={<Route className="w-4 h-4" />} label="المسافة المقطوعة" value={car.mileage} />
            )}
            {car.transmission && (
              <SpecItem icon={<Settings className="w-4 h-4" />} label="ناقل الحركة" value={car.transmission} />
            )}
            {car.fuelType && (
              <SpecItem icon={<Fuel className="w-4 h-4" />} label="نوع الوقود" value={car.fuelType} />
            )}
          </div>

          {/* الوصف — ما يكتبه المشرف بنفسه */}
          {car.description && (
            <div className="pt-2 border-t border-white/5">
              <h3 className="text-xs font-bold text-amber-500 mb-2 font-sans uppercase tracking-wider">
                تفاصيل العرض
              </h3>
              <p className="text-sm text-white/70 leading-relaxed font-amiri whitespace-pre-line">
                {car.description}
              </p>
            </div>
          )}

          {/* زر الاتصال للاستفسار */}
          <div className="pt-4 border-t border-white/5">
            <a
              href="#contact"
              onClick={onClose}
              className="block w-full text-center bg-red-600 hover:bg-red-700 text-white text-sm font-bold font-amiri tracking-wider py-3 px-4 rounded-sm transition-all"
            >
              للاستفسار والحجز — تواصل معنا
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// مكوّن صغير مساعد لعرض مواصفة واحدة (أيقونة + عنوان + قيمة)
function SpecItem({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5 bg-white/[0.03] border border-white/5 rounded-sm p-3">
      <span className="text-amber-500/80 mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        <span className="block text-[10px] text-white/40 font-sans">{label}</span>
        <span className="block text-xs text-white font-bold font-amiri truncate">{value}</span>
      </div>
    </div>
  );
}
