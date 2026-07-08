import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Cpu, Gauge, Sparkles, Info, Globe, Award, Calendar, Car as CarIcon, Image, Video, MessageCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Car } from '../types';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedCar?: Car | null;
}

export default function BookingModal({
  isOpen,
  onClose,
  preselectedCar,
}: BookingModalProps) {
  if (!isOpen || !preselectedCar) return null;

  const car = preselectedCar;
  const [activeMediaTab, setActiveMediaTab] = useState<'image' | 'video'>('image');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Collect all images ensuring the main image is always at index 0 and unique
  const allImages = useMemo(() => {
    const list = [car.image];
    if (car.images && Array.isArray(car.images)) {
      car.images.forEach((img) => {
        if (img && img.trim() !== '' && !list.includes(img.trim())) {
          list.push(img.trim());
        }
      });
    }
    return list.filter(Boolean);
  }, [car.image, car.images]);

  // Reset image index when car changes
  useEffect(() => {
    setSelectedImageIndex(0);
  }, [car.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop overlay */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 bg-black/85 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="relative w-full max-w-2xl bg-[#0b0b0c] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] rounded-lg overflow-hidden z-10 flex flex-col max-h-[90vh]"
      >
        
        {/* Header */}
        <div className="p-5 border-b border-white/5 flex items-center justify-between bg-[#101011]">
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-bold text-white tracking-widest uppercase font-sans">
              تفاصيل العرض والمواصفات
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-white/50 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
          
          {/* Interactive Media Player Section */}
          <div className="relative w-full rounded-md overflow-hidden border border-white/10 bg-black/40 flex flex-col">
            
            {/* Viewport */}
            <div className="relative h-60 sm:h-80 w-full overflow-hidden flex items-center justify-center bg-[#0d0d0e]">
              {activeMediaTab === 'image' ? (
                <div className="relative w-full h-full">
                  <img 
                    src={allImages[selectedImageIndex] || car.image} 
                    alt={car.name} 
                    className="w-full h-full object-cover transition-all duration-700 ease-out hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent pointer-events-none" />

                  {/* Left & Right navigation arrows */}
                  {allImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
                        }}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-black border border-white/10 hover:border-amber-500 transition-all cursor-pointer z-20"
                        title="الصورة السابقة"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-black border border-white/10 hover:border-amber-500 transition-all cursor-pointer z-20"
                        title="الصورة التالية"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      
                      {/* Image counter indicator */}
                      <div className="absolute top-4 right-4 bg-black/75 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-sm text-[10px] text-white/90 font-mono font-bold z-20">
                        {selectedImageIndex + 1} / {allImages.length}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="relative w-full h-full bg-black flex items-center justify-center">
                  <video
                    src={car.video || 'https://assets.mixkit.co/videos/preview/mixkit-sports-car-driving-on-a-wet-highway-at-night-34185-large.mp4'}
                    className="w-full h-full object-cover"
                    controls
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                </div>
              )}

              {/* Tagline & overlay */}
              <div className="absolute bottom-4 right-4 text-right pointer-events-none z-10">
                <span className="bg-amber-500/20 text-amber-400 text-[10px] tracking-wider uppercase font-bold px-2.5 py-1 rounded-sm border border-amber-500/30">
                  {car.category}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white mt-2 font-amiri tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  {car.name}
                </h2>
                <p className="text-xs text-white/70 font-sans mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                  {car.tagline}
                </p>
              </div>

              {/* Price display */}
              <div className="absolute bottom-4 left-4 z-10 pointer-events-none">
                <span className="text-lg sm:text-xl font-bold text-amber-500 bg-black/85 px-4 py-2 rounded-md border border-amber-500/30 font-mono shadow-lg">
                  {car.price}
                </span>
              </div>
            </div>

            {/* Thumbnails row */}
            {activeMediaTab === 'image' && allImages.length > 1 && (
              <div className="bg-[#0e0e0f] border-t border-white/5 p-3 flex gap-2 overflow-x-auto scrollbar-thin justify-start" dir="rtl">
                {allImages.map((imgUrl, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    className={`relative w-20 h-14 rounded overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      selectedImageIndex === index 
                        ? 'border-amber-500 scale-[0.98]' 
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <img 
                      src={imgUrl} 
                      alt={`صورة ${index + 1}`} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                    {index === 0 && (
                      <span className="absolute bottom-0 inset-x-0 bg-amber-500/90 text-black text-[8px] font-bold py-0.5 text-center">
                        الرئيسية
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Media Selector Tabs */}
            <div className="bg-[#121213] border-t border-white/5 p-2 flex items-center justify-center gap-2">
              <button
                onClick={() => setActiveMediaTab('image')}
                className={`flex-1 max-w-[160px] py-2 px-4 rounded text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeMediaTab === 'image'
                    ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                <Image className="w-4 h-4" />
                <span>عرض الصور</span>
              </button>

              <button
                onClick={() => setActiveMediaTab('video')}
                className={`flex-1 max-w-[160px] py-2 px-4 rounded text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeMediaTab === 'video'
                    ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                <Video className="w-4 h-4" />
                <span>العرض المرئي (فيديو)</span>
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2 text-right">
            <h3 className="text-sm font-bold text-white/80 font-amiri">وصف السيارة</h3>
            <p className="text-xs sm:text-sm text-white/60 leading-relaxed font-sans">
              {car.description}
            </p>
          </div>

          {/* Specs Grid */}
          <div className="space-y-3 text-right">
            <h3 className="text-sm font-bold text-white/80 font-amiri">المواصفات الفنية</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              
              <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                <Award className="w-5 h-5 text-amber-500 mb-1.5" />
                <span className="text-[10px] text-white/40 font-bold font-sans">الماركة</span>
                <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-sans">{car.brand}</span>
              </div>

              <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                <CarIcon className="w-5 h-5 text-amber-500 mb-1.5" />
                <span className="text-[10px] text-white/40 font-bold font-sans">الموديل</span>
                <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-sans">{car.model}</span>
              </div>

              <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                <Calendar className="w-5 h-5 text-amber-500 mb-1.5" />
                <span className="text-[10px] text-white/40 font-bold font-sans">سنة الصنع</span>
                <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-mono">{car.year}</span>
              </div>

              <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                <Cpu className="w-5 h-5 text-amber-500 mb-1.5" />
                <span className="text-[10px] text-white/40 font-bold font-sans">نوع المحرك</span>
                <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-sans truncate max-w-full" title={car.engine}>{car.engine}</span>
              </div>

              <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                <Gauge className="w-5 h-5 text-amber-500 mb-1.5" />
                <span className="text-[10px] text-white/40 font-bold font-sans">قوة المحرك</span>
                <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-mono">{car.horsepower} حصان</span>
              </div>

              <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                <Globe className="w-5 h-5 text-amber-500 mb-1.5" />
                <span className="text-[10px] text-white/40 font-bold font-sans">دولة الاستيراد</span>
                <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-sans truncate max-w-full">{car.importCountry || 'ألمانيا'}</span>
              </div>

              {car.mileage && (
                <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                  <Gauge className="w-5 h-5 text-amber-500 mb-1.5" />
                  <span className="text-[10px] text-white/40 font-bold font-sans">المسافة المقطوعة</span>
                  <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-sans">{car.mileage}</span>
                </div>
              )}

              {car.transmission && (
                <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                  <Cpu className="w-5 h-5 text-amber-500 mb-1.5" />
                  <span className="text-[10px] text-white/40 font-bold font-sans">ناقل الحركة</span>
                  <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-sans">{car.transmission}</span>
                </div>
              )}

              {car.fuelType && (
                <div className="bg-[#121213] p-3 rounded-md border border-white/5 flex flex-col items-center justify-center text-center">
                  <Sparkles className="w-5 h-5 text-amber-500 mb-1.5" />
                  <span className="text-[10px] text-white/40 font-bold font-sans">نوع الوقود</span>
                  <span className="text-xs sm:text-sm font-semibold text-white mt-1 font-sans">{car.fuelType}</span>
                </div>
              )}

            </div>
          </div>

          {/* Key Highlights */}
          <div className="space-y-3 text-right">
            <h3 className="text-sm font-bold text-white/80 font-amiri flex items-center justify-end gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" /> ميزات السيارة البارزة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#121213] p-4 rounded-md border border-white/5">
              {car.features.map((feat, idx) => (
                <div key={idx} className="flex items-center justify-end gap-2 text-xs sm:text-sm text-white/70">
                  <span className="truncate">{feat}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#101011] border-t border-white/5 flex flex-col sm:flex-row-reverse gap-3">
          <a
            href={`https://wa.me/218930544909?text=${encodeURIComponent(
              `السلام عليكم ورحمة الله، أريد الاستفسار عن سيارة ${car.brand} ${car.model} موديل ${car.year} المعروضة في موقعكم.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs sm:text-sm font-bold py-3.5 px-4 rounded-md transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] cursor-pointer text-center"
          >
            <MessageCircle className="w-5 h-5 fill-white/10 animate-pulse" />
            <span>تواصل عبر الواتساب للاستفسار</span>
          </a>

          <button
            onClick={onClose}
            className="flex-1 bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20 text-xs sm:text-sm tracking-wider py-3.5 px-4 rounded-md transition-all font-sans cursor-pointer text-center"
          >
            إغلاق التفاصيل
          </button>
        </div>

      </motion.div>
    </div>
  );
}
