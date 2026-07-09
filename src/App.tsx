import React, { useState, useEffect } from 'react';
import { 
  Shield, Award, Building, Car, Users, Sparkles, 
  Menu, X, ExternalLink, Compass, ShieldCheck, Search,
  SlidersHorizontal, Phone, MapPin, Loader2, AlertCircle
} from 'lucide-react';
import CountUpMetric from './components/CountUpMetric';
import VideoModal from './components/VideoModal';
import InventoryDrawer from './components/InventoryDrawer';
import CarDetailsModal from './components/CarDetailsModal';
import SearchSection from './components/SearchSection';
import { fetchCars, addCar, updateCar, deleteCar } from './lib/carsService';
import { isAdminLoggedIn, watchAdminAuth } from './lib/authService';
import { Car as CarType } from './types';

export default function App() {
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // السيارة المعروضة في نافذة التفاصيل (null = النافذة مغلقة)
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);

  // حالة السيارات — تأتي الآن من قاعدة بيانات Supabase
  const [cars, setCars] = useState<CarType[]>([]);
  const [isLoading, setIsLoading] = useState(true);   // هل ما زلنا نحمّل البيانات؟
  const [loadError, setLoadError] = useState('');      // رسالة خطأ إن فشل التحميل

  // هل المشرف مسجّل دخوله؟ نستخدمها لإظهار/إخفاء أزرار الإدارة (حذف/تعديل)
  const [isAdmin, setIsAdmin] = useState(false);

  // عند فتح الموقع: نتحقق من وجود جلسة مشرف، ونراقب أي تغيّر لاحق (دخول/خروج)
  useEffect(() => {
    isAdminLoggedIn().then(setIsAdmin);
    const unsubscribe = watchAdminAuth(setIsAdmin);
    return unsubscribe; // إلغاء المراقبة عند إغلاق المكوّن
  }, []);

  // نحمّل السيارات من قاعدة البيانات مرة واحدة عند فتح الموقع
  const loadCars = async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await fetchCars();
      setCars(data);
    } catch (err) {
      setLoadError('تعذّر تحميل السيارات. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCars();
  }, []);

  // إضافة سيارة: نحفظها في قاعدة البيانات ثم نحدّث الشاشة
  const handleAddCar = async (newCar: CarType) => {
    const savedCar = await addCar(newCar); // قد يرمي خطأ يُعالَج في SearchSection
    setCars((prev) => [savedCar, ...prev]);
  };

  // حذف سيارة من قاعدة البيانات ثم من الشاشة
  const handleDeleteCar = async (id: string) => {
    await deleteCar(id);
    setCars((prev) => prev.filter((car) => car.id !== id));
  };

  // تعديل سيارة في قاعدة البيانات ثم في الشاشة
  const handleUpdateCar = async (updatedCar: CarType) => {
    const savedCar = await updateCar(updatedCar);
    setCars((prev) => prev.map((car) => (car.id === savedCar.id ? savedCar : car)));
  };

  const handleScrollToSearch = () => {
    const el = document.getElementById('search-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Triggered when a car is selected in the showcase list
  // عند الضغط على "مشاهدة العرض": نفتح نافذة تفاصيل هذه السيارة تحديداً
  const handleSelectCar = (car: CarType) => {
    setIsInventoryOpen(false); // نغلق قائمة العروض إن كانت مفتوحة
    setSelectedCar(car);       // ونفتح تفاصيل السيارة المختارة
  };

  const navLinks = [
    { name: 'من نحن', href: '#about' },
    { name: 'الرئيسية', href: '#home', active: true },
    { name: 'العروض', href: '#inventory', onClick: () => setIsInventoryOpen(true) },
    { name: 'اتصل بنا', href: '#contact' },
  ];

  return (
    <div id="home" className="relative min-h-screen bg-[#0b0b0c] text-[#f2efeb] flex flex-col justify-between overflow-x-hidden font-sans select-none">

      {/* شارة عائمة: تذكّر المشرف بأنه مسجّل دخوله (تظهر في كل الصفحة) */}
      {isAdmin && (
        <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 bg-emerald-600/90 backdrop-blur-sm text-white py-2 px-3 rounded-full shadow-lg border border-emerald-400/30" dir="rtl">
          <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
          <span className="text-[11px] font-bold font-amiri">وضع المشرف</span>
        </div>
      )}
      
      {/* 2. RECTILINEAR EXECUTIVE HEADER */}
      <header className="relative z-20 w-full max-w-none mx-auto px-8 md:px-16 py-6 md:py-8 flex items-center justify-between">
        
        {/* Brand Logo & Motto */}
        <div className="flex items-center gap-3.5 group cursor-pointer" onClick={() => window.location.reload()}>
          <div className="w-16 h-16 flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
            <svg viewBox="0 0 160 110" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="gray-left" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#555555" />
                  <stop offset="100%" stopColor="#222222" />
                </linearGradient>
                <linearGradient id="gray-mid-left" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#777777" />
                  <stop offset="100%" stopColor="#444444" />
                </linearGradient>
                <linearGradient id="gray-mid-right" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#888888" />
                  <stop offset="100%" stopColor="#555555" />
                </linearGradient>
                <linearGradient id="gray-right" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#444444" />
                  <stop offset="100%" stopColor="#111111" />
                </linearGradient>
                <linearGradient id="red-grad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#991b1b" />
                </linearGradient>
              </defs>

              {/* M Leg 1 (Under) */}
              <path d="M 15,80 L 35,25 L 50,25 L 30,80 Z" fill="url(#gray-left)" />

              {/* M Leg 3 (Under) */}
              <path d="M 53,70 L 65,70 L 80,25 L 68,25 Z" fill="url(#gray-mid-right)" />

              {/* Red Ribbon */}
              <path d="M 10,54 L 140,54 L 140,42 L 10,42 Z" fill="url(#red-grad)" />

              {/* M Leg 2 (Over) */}
              <path d="M 35,25 L 50,25 L 65,70 L 53,70 Z" fill="url(#gray-mid-left)" />

              {/* M Leg 4 (Over) */}
              <path d="M 68,25 L 80,25 L 100,80 L 85,80 Z" fill="url(#gray-right)" />

              {/* Red R with Counter-cutout and Leg (Over) */}
              <path 
                d="M 100,25 L 132,25 C 145,25 145,52 132,52 L 115,52 L 115,80 L 100,80 Z M 115,34 L 124,34 L 124,43 L 115,43 Z M 115,52 L 134,80 L 148,80 L 126,52 Z" 
                fill="url(#red-grad)" 
                fillRule="evenodd" 
              />

              {/* FOR CAR Text */}
              <text 
                x="84" 
                y="50.5" 
                fill="#ffffff" 
                fontSize="7.5" 
                fontWeight="900" 
                fontFamily="sans-serif" 
                textAnchor="middle" 
                letterSpacing="0.1"
              >
                FOR CAR
              </text>
            </svg>
          </div>
          <div className="flex flex-col text-right" dir="rtl">
            <span className="text-lg sm:text-xl font-extrabold text-[#f2efeb] leading-tight font-amiri tracking-tight">
              عمار للسيارات
            </span>
            <span className="text-[9px] font-bold tracking-[0.25em] text-red-500 leading-none mt-1 uppercase font-mono">
              AMAR CARS
            </span>
          </div>
        </div>

        {/* Elegant Centered Navigation Links (Desktop) */}
        <nav dir="rtl" className="hidden lg:flex flex-1 mx-8 xl:mx-16 items-center justify-around bg-white/5 backdrop-blur-xl py-3 rounded-full border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.2)]">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => {
                if (link.onClick) {
                  e.preventDefault();
                  link.onClick();
                }
              }}
              className={`text-[16px] font-amiri font-bold transition-all duration-300 relative py-1 ${
                link.active 
                  ? 'text-amber-500 opacity-100' 
                  : 'text-[#f2efeb] opacity-70 hover:opacity-100 hover:text-amber-400'
              }`}
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* CTA & Mobile Toggles */}
        <div className="flex items-center gap-4 relative">

          {/* Hamburger Menu (Mobile & Desktop Sidebar Toggle) */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#f2efeb]/80 hover:text-white bg-white/5 hover:bg-white/10 rounded-sm transition-all"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* 3. MOBILE MENU COLLAPSIBLE BAR */}
      {mobileMenuOpen && (
        <div className="relative z-30 bg-[#0a0a0a]/95 border-b border-white/5 backdrop-blur-md px-6 py-6 space-y-4 animate-fade-in">
          <nav dir="rtl" className="flex flex-col gap-4" style={{ lineHeight: '38px', fontSize: '18px' }}>
            {navLinks.map((link, index) => {
              const linkStyle: React.CSSProperties = {
                fontFamily: 'Georgia',
                fontSize: '15px',
                ...(index === 3 ? { lineHeight: '16px' } : {})
              };
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    if (link.onClick) {
                      e.preventDefault();
                      link.onClick();
                    }
                  }}
                  className={`tracking-widest font-semibold py-2 border-b border-white/5 ${
                    link.active ? 'text-amber-500' : 'text-[#f2efeb]/70 hover:text-white'
                  }`}
                  style={linkStyle}
                >
                  {link.name}
                </a>
              );
            })}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setIsAdminOpen(true);
              }}
              className="text-right text-xs tracking-widest font-semibold py-2 border-b border-white/5 text-red-400 hover:text-red-300 transition-all flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span style={{ fontFamily: 'Georgia', fontSize: '15px' }}>لوحة التحكم (إضافة أو تعديل العروض)</span>
            </button>
          </nav>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setIsInventoryOpen(true);
            }}
            className="w-full bg-red-500 hover:bg-red-600 text-white text-xs font-bold tracking-widest py-3.5 rounded-sm transition-all text-center uppercase"
          >
            مشاهدة العروض
          </button>
        </div>
      )}

      {/* 4. MAIN HERO SECTION */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 flex-1 flex flex-col justify-center items-center text-center py-16 md:py-24 select-none overflow-hidden rounded-2xl border border-white/5 bg-[#101011]/40 shadow-2xl my-4">
        
        {/* CINEMATIC HERO BACKGROUND */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <video
            src="https://res.cloudinary.com/j2erioi5/video/upload/v1783080821/0702_cj0es5.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover scale-[1.01] opacity-45 brightness-[0.85] contrast-[1.15]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/50" />
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center">
          {/* Banner Line */}
          <div 
            className="font-amiri leading-[42px] text-[#f2efeb]/80 mb-6 font-bold tracking-wide"
            style={{ color: '#fffaf6', fontSize: '31px' }}
          >
            معرض عمار درمان لتجارة السيارات
          </div>

          {/* Interactivity Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            
            {/* Primary Action */}
            <button
              onClick={() => setIsInventoryOpen(true)}
              className="bg-transparent border border-white/20 hover:border-white text-white hover:bg-white/10 text-sm sm:text-base font-bold font-mono tracking-[0.2em] py-4 px-8 sm:px-12 transition-all duration-300 uppercase rounded-[4px] cursor-pointer hover:-translate-y-0.5"
              style={{ fontSize: '16px' }}
            >
              مشاهدة العروض
            </button>

            {/* Secondary Action */}
            <button
              onClick={handleScrollToSearch}
              className="bg-white/5 border border-white/10 hover:border-white/30 text-white hover:text-amber-400 text-xs sm:text-sm font-bold font-mono tracking-[0.2em] py-4 px-8 sm:px-12 transition-all duration-300 flex items-center justify-center gap-2 uppercase rounded-[4px] cursor-pointer hover:-translate-y-0.5"
              style={{ fontSize: '14px' }}
            >
              <Search className="w-3.5 h-3.5" />
              البحث في العروض
            </button>

          </div>
        </div>

      </main>

      {/* حالة التحميل: تظهر أثناء جلب السيارات من قاعدة البيانات */}
      {isLoading && (
        <div className="w-full max-w-7xl mx-auto px-6 py-16 flex flex-col items-center justify-center gap-3 text-white/60">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
          <span className="font-amiri text-sm">جاري تحميل السيارات...</span>
        </div>
      )}

      {/* حالة الخطأ: تظهر إذا فشل التحميل، مع زر إعادة المحاولة */}
      {!isLoading && loadError && (
        <div className="w-full max-w-7xl mx-auto px-6 py-16 flex flex-col items-center justify-center gap-4 text-center" dir="rtl">
          <AlertCircle className="w-10 h-10 text-red-500/80" />
          <span className="font-amiri text-white/80 font-bold">{loadError}</span>
          <button
            onClick={loadCars}
            className="bg-red-600 hover:bg-red-700 text-white text-sm font-bold font-amiri py-2.5 px-6 rounded-sm transition-all"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* SEARCH SECTION MODULE - يظهر فقط بعد نجاح التحميل */}
      {!isLoading && !loadError && (
        <SearchSection 
          cars={cars} 
          onAddCar={handleAddCar} 
          onDeleteCar={handleDeleteCar} 
          onUpdateCar={handleUpdateCar}
          onSelectCar={handleSelectCar} 
          isAdminOpen={isAdminOpen}
          setIsAdminOpen={setIsAdminOpen}
          isAdmin={isAdmin}
        />
      )}

      {/* ABOUT & CONTACT SECTION */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-6 py-12 md:py-16 grid grid-cols-1 md:grid-cols-2 gap-8" dir="rtl">
        {/* About Card */}
        <div id="about" className="bg-[#101011]/60 border border-white/5 rounded-2xl p-8 flex flex-col justify-between backdrop-blur-md relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-all duration-500" />
          <div className="space-y-4 text-right">
            <div className="inline-flex items-center gap-2 text-amber-500 font-amiri text-sm font-semibold">
              <Compass className="w-4 h-4" />
              <span>من نحن</span>
            </div>
            <h3 className="text-2xl font-bold text-white font-amiri tracking-wide leading-tight">
              معرض عمار للسيارات
            </h3>
            <p className="text-sm text-white/70 leading-relaxed font-sans">
              معرض عمار درمان لتجارة السيارات وقطع الغيار هو وجهتكم الموثوقة لاقتناء أفضل العروض والأكثر تميزا في المنطقة. نحن ملتزمون بتقديم أفضل معاملة وأفضل الاسعار مقارنة بالجودة.
            </p>
            <p className="text-xs text-white/50 leading-relaxed font-sans">
              نهتم بأدق التفاصيل لضمان أعلي مستويات الرضا والجودة لزبائننا، من لحظة البحث وإختيار السيارة الي لحظة استلامها، لنقدم خدمة تليق بثقة زبائننا.
            </p>
          </div>
          <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-widest text-red-500 uppercase">Est. 2012</span>
            <div className="flex items-center gap-1.5 text-white/40 text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>جودة مضمونة ومعتمدة</span>
            </div>
          </div>
        </div>

        {/* Contact Card */}
        <div id="contact" className="bg-[#101011]/60 border border-white/5 rounded-2xl p-8 flex flex-col justify-between backdrop-blur-md relative overflow-hidden group">
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl group-hover:bg-red-500/10 transition-all duration-500" />
          <div className="space-y-6 text-right">
            <div className="inline-flex items-center gap-2 text-red-500 font-amiri text-sm font-semibold">
              <Phone className="w-4 h-4" />
              <span>اتصل بنا</span>
            </div>
            <h3 className="text-2xl font-bold text-white font-amiri tracking-wide leading-tight">
              تواصل معنا مباشرة
            </h3>
            <p className="text-sm text-white/70 leading-relaxed font-sans">
              يسعدنا دائماً استقبال استفساراتكم وتوفير كافة التفاصيل حول السيارات المتوفرة أو حجز موعد لمعاينة العروض الحصرية بصالة العرض.
            </p>

            {/* Numbers & Address List */}
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-4 flex-row-reverse text-right">
                <div className="p-2.5 bg-white/5 rounded-lg text-amber-500 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="space-y-2 w-full">
                  <span className="text-xs text-white/40 font-bold font-amiri block">أرقام الهواتف المحمولة</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <a 
                      href="tel:0921925050" 
                      className="bg-white/5 hover:bg-white/10 hover:text-amber-500 px-3 py-2 rounded text-sm text-center font-mono tracking-wider text-white border border-white/5 transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>0921925050</span>
                    </a>
                    <a 
                      href="tel:0911038989" 
                      className="bg-white/5 hover:bg-white/10 hover:text-amber-500 px-3 py-2 rounded text-sm text-center font-mono tracking-wider text-white border border-white/5 transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>0911038989</span>
                    </a>
                    <a 
                      href="tel:0924023030" 
                      className="bg-white/5 hover:bg-white/10 hover:text-amber-500 px-3 py-2 rounded text-sm text-center font-mono tracking-wider text-white border border-white/5 transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>0924023030</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4 flex-row-reverse text-right">
                <div className="p-2.5 bg-white/5 rounded-lg text-amber-500 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="space-y-1 w-full">
                  <span className="text-xs text-white/40 font-bold font-amiri block">المقر والعنوان</span>
                  <a 
                    href="https://maps.google.com/?q=R2PP%2BJQQ%2C+Janzur%2C+Libya"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-white font-semibold flex items-center gap-2 flex-row-reverse hover:text-amber-500 transition-colors duration-300"
                  >
                    <span>ليبيا، طرابلس، جنزور / الطريق الساحلي بالقرب من كوبري المعاقين</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60 hover:opacity-100" />
                  </a>
                </div>
              </div>
            </div>

            {/* Embedded interactive Google Map */}
            <div className="mt-4 rounded-xl overflow-hidden border border-white/10 h-44 relative group/map shadow-2xl">
              <iframe
                title="Google Maps Location"
                src="https://maps.google.com/maps?q=R2PP%2BJQQ%2C+Janzur%2C+Libya&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full grayscale invert opacity-70 hover:grayscale-0 hover:invert-0 hover:opacity-100 transition-all duration-700"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer"
              ></iframe>
              <a 
                href="https://maps.google.com/?q=R2PP%2BJQQ%2C+Janzur%2C+Libya"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-2 right-2 bg-[#0a0a0a]/90 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-md text-[10px] text-amber-500 hover:text-amber-400 font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <MapPin className="w-3 h-3" />
                <span>خريطة تفاعلية</span>
              </a>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs text-white/40">ساعات العمل: 10:00 ص - 9:00 م</span>
            <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded font-mono uppercase tracking-widest font-semibold">نشط</span>
          </div>
        </div>
      </section>

      {/* 5. BOTTOM HUD AND AMBIENCE CONTROLS */}
      <footer className="relative z-20 w-full max-w-7xl mx-auto px-6 pb-6 sm:pb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-6 md:gap-4 select-none">
        
        {/* CountUp Metrics Section (Left) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-6 divide-x divide-white/10 -ml-2">
          
          <div className="pr-2 sm:pr-6">
            <CountUpMetric
              label="ماركات عالمية"
              target={50}
              suffix="+"
              Icon={Award}
              SubIcon={Building}
            />
          </div>
          
          <div className="pl-2 sm:pl-6">
            <CountUpMetric
              label="سيارات فارهة"
              target={100}
              suffix="+"
              Icon={Car}
              SubIcon={Shield}
            />
          </div>
          
          <div className="pl-2 sm:pl-6">
            <CountUpMetric
              label="عملائنا"
              target={10000}
              suffix="K+"
              Icon={Users}
              SubIcon={Sparkles}
            />
          </div>

        </div>

      </footer>

      {/* 6. MODAL & SHOWROOM LAYOVER MODULES */}
      
      {/* Showroom list */}
      <InventoryDrawer
        isOpen={isInventoryOpen}
        onClose={() => setIsInventoryOpen(false)}
        onSelectCar={handleSelectCar}
        cars={cars}
      />

      {/* نافذة تفاصيل السيارة المختارة */}
      <CarDetailsModal
        car={selectedCar}
        onClose={() => setSelectedCar(null)}
      />

      {/* Cinematic stream */}
      <VideoModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
      />

    </div>
  );
}

