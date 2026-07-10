import React, { useState, useMemo, useEffect } from 'react';
import { Plus, ShieldCheck, Cpu, Gauge, Sparkles, AlertCircle, Trash, Calendar, Globe, Award, Car as CarIcon, Upload, Video, X, ChevronLeft, ChevronRight, Eye, EyeOff, Loader2, LogOut } from 'lucide-react';
import { Car } from '../types';
import { uploadMedia } from '../lib/carsService';
import { signInAdmin, signOutAdmin } from '../lib/authService';

interface SearchSectionProps {
  cars: Car[];
  // الدوال أصبحت async لأنها تتحدث مع قاعدة البيانات (تُرجع Promise)
  onAddCar: (car: Car) => Promise<void>;
  onDeleteCar: (id: string) => Promise<void>;
  onUpdateCar: (car: Car) => Promise<void>;
  onSelectCar: (car: Car) => void;
  isAdminOpen?: boolean;
  setIsAdminOpen?: (open: boolean) => void;
  isAdmin?: boolean; // هل المشرف مسجّل دخوله؟ يتحكم بظهور أزرار الحذف والتعديل
}

export default function SearchSection({
  cars,
  onAddCar,
  onDeleteCar,
  onUpdateCar,
  onSelectCar,
  isAdminOpen: externalIsAdminOpen,
  setIsAdminOpen: externalSetIsAdminOpen,
  isAdmin = false,
}: SearchSectionProps) {
  // Filter States
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [selectedModel, setSelectedModel] = useState<string>('all');
  const [yearFrom, setYearFrom] = useState<string>('');
  const [yearTo, setYearTo] = useState<string>('');
  const [priceFrom, setPriceFrom] = useState<string>('');
  const [priceTo, setPriceTo] = useState<string>('');

  // Admin Modal state
  const [localIsAdminOpen, localSetIsAdminOpen] = useState(false);
  const isAdminOpen = externalIsAdminOpen !== undefined ? externalIsAdminOpen : localIsAdminOpen;
  const setIsAdminOpen = externalSetIsAdminOpen !== undefined ? externalSetIsAdminOpen : localSetIsAdminOpen;
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [isPasswordVerified, setIsPasswordVerified] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);   // جاري تسجيل الدخول؟
  const [adminTab, setAdminTab] = useState<'add' | 'edit'>('add');
  const [editingCarId, setEditingCarId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);          // جاري حفظ السيارة؟
  const [isSigningOut, setIsSigningOut] = useState(false);  // جاري تسجيل الخروج؟

  // هل اختار المستخدم "أخرى" في سنة الصنع؟ (لإظهار حقل الكتابة اليدوية)
  const [isCustomYear, setIsCustomYear] = useState(false);

  // السنة الحالية — تُحسب تلقائياً فلا نحتاج تحديث الكود كل عام
  const currentYear = new Date().getFullYear();

  // قائمة السنوات من الأحدث إلى 2000 (تُولّد تلقائياً)
  const yearOptions = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= 2000; y--) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const handleCloseAdmin = () => {
    setIsAdminOpen(false);
  };

  // تسجيل دخول المشرف عبر Supabase Auth (بدل كلمة المرور الثابتة)
  const handleVerifyPassword = async () => {
    if (!adminEmail.trim() || !adminPassword.trim()) {
      setAdminError('يرجى إدخال الإيميل وكلمة المرور.');
      return;
    }
    setIsLoggingIn(true);
    setAdminError('');
    try {
      await signInAdmin(adminEmail.trim(), adminPassword);
      setIsPasswordVerified(true);
      setAdminError('');
    } catch (err: any) {
      setAdminError(err.message || 'فشل تسجيل الدخول، يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // تسجيل خروج المشرف — ينهي الجلسة ويخفي أزرار الإدارة فوراً
  const handleSignOut = async () => {
    if (!confirm('هل تريد تسجيل الخروج من لوحة التحكم؟')) return;
    setIsSigningOut(true);
    try {
      await signOutAdmin();
      setIsPasswordVerified(false);
      setIsAdminOpen(false); // نغلق اللوحة بعد الخروج
    } catch (err) {
      setAdminError('تعذّر تسجيل الخروج، حاول مرة أخرى.');
    } finally {
      setIsSigningOut(false);
    }
  };

  useEffect(() => {
    if (!isAdminOpen) {
      // عند إغلاق اللوحة: ننظّف حقول النموذج فقط
      // ملاحظة: لا نلمس الجلسة نفسها — المشرف يبقى مسجّلاً حتى يضغط "خروج"
      setAdminEmail('');
      setAdminPassword('');
      setShowPassword(false);
      setAdminError('');
    }
  }, [isAdminOpen]);

  // إن كان المشرف مسجّلاً دخوله مسبقاً (جلسة محفوظة)، نتخطى شاشة الدخول
  useEffect(() => {
    if (isAdmin) {
      setIsPasswordVerified(true);
    }
  }, [isAdmin]);

  // Top 30 popular brand lists in Libya + standard ones
  const [brandList, setBrandList] = useState<string[]>([
    'Toyota', 'Hyundai', 'Kia', 'Mercedes-Benz', 'BMW', 'Nissan', 'Mitsubishi',
    'Chevrolet', 'Ford', 'Honda', 'Lexus', 'Audi', 'Volkswagen', 'Mazda',
    'Suzuki', 'Peugeot', 'Fiat', 'Jeep', 'Land Rover', 'Porsche', 'Dodge',
    'GMC', 'Cadillac', 'Renault', 'Subaru', 'Isuzu', 'Infiniti', 'Geely',
    'Chery', 'Haval', 'Ferrari', 'Aston Martin'
  ]);

  const [brandMap, setBrandMap] = useState<Record<string, string>>({
    'Toyota': 'تويوتا (Toyota)',
    'Hyundai': 'هيونداي (Hyundai)',
    'Kia': 'كيا (Kia)',
    'Mercedes-Benz': 'مرسيدس-بنز (Mercedes-Benz)',
    'BMW': 'بي أم دبليو (BMW)',
    'Nissan': 'نيسان (Nissan)',
    'Mitsubishi': 'ميتسوبيشي (Mitsubishi)',
    'Chevrolet': 'شيفروليه (Chevrolet)',
    'Ford': 'فورد (Ford)',
    'Honda': 'هوندا (Honda)',
    'Lexus': 'لكزس (Lexus)',
    'Audi': 'أودي (Audi)',
    'Volkswagen': 'فولكس واجن (Volkswagen)',
    'Mazda': 'مازدا (Mazda)',
    'Suzuki': 'سوزوكي (Suzuki)',
    'Peugeot': 'بيجو (Peugeot)',
    'Fiat': 'فيات (Fiat)',
    'Jeep': 'جيب (Jeep)',
    'Land Rover': 'لاند روفر (Land Rover)',
    'Porsche': 'بورش (Porsche)',
    'Dodge': 'دوج (Dodge)',
    'GMC': 'جي أم سي (GMC)',
    'Cadillac': 'كاديلاك (Cadillac)',
    'Renault': 'رينو (Renault)',
    'Subaru': 'سوبارو (Subaru)',
    'Isuzu': 'إيسوزو (Isuzu)',
    'Infiniti': 'إنفينيتي (Infiniti)',
    'Geely': 'جيلي (Geely)',
    'Chery': 'شيري (Chery)',
    'Haval': 'هافال (Haval)',
    'Ferrari': 'فيراري (Ferrari)',
    'Aston Martin': 'أستون مارتن (Aston Martin)',
  });

  const [modelMap, setModelMap] = useState<Record<string, string[]>>({
    'Toyota': ['Hilux', 'Land Cruiser', 'Camry', 'Corolla', 'RAV4', 'Yaris'],
    'Hyundai': ['Elantra', 'Accent', 'Santa Fe', 'Tucson', 'Sonata', 'Azera'],
    'Kia': ['Sportage', 'Optima', 'Cerato', 'Rio', 'Sorento', 'Picanto'],
    'Mercedes-Benz': ['C-Class', 'E-Class', 'S-Class', 'G-Class', 'GLE', 'CLA'],
    'BMW': ['3 Series', '5 Series', '7 Series', 'X5', 'X6', 'M5'],
    'Nissan': ['Patrol', 'Sunny', 'Altima', 'Pathfinder', 'X-Trail'],
    'Mitsubishi': ['Lancer', 'Pajero', 'L200', 'Outlander'],
    'Chevrolet': ['Tahoe', 'Cruze', 'Malibu', 'Silverado', 'Camaro'],
    'Ford': ['F-150', 'Explorer', 'Mustang', 'Focus', 'Edge'],
    'Honda': ['Civic', 'Accord', 'CR-V', 'Pilot'],
    'Lexus': ['LX570', 'RX', 'LS', 'ES'],
    'Audi': ['A4', 'A6', 'Q7', 'Q8', 'e-tron'],
    'Volkswagen': ['Golf', 'Passat', 'Tiguan', 'Touareg'],
    'Mazda': ['Mazda 3', 'Mazda 6', 'CX-5', 'CX-9'],
    'Suzuki': ['Swift', 'Vitara', 'Jimny', 'Dzire'],
    'Peugeot': ['208', '301', '3008', '5008'],
    'Fiat': ['500', 'Tipo', 'Doblo'],
    'Jeep': ['Grand Cherokee', 'Wrangler', 'Compass'],
    'Land Rover': ['Range Rover', 'Range Rover Sport', 'Defender', 'Evoque'],
    'Porsche': ['Cayenne', 'Macan', 'Panamera', '911 GT3'],
    'Dodge': ['Charger', 'Challenger', 'Durango'],
    'GMC': ['Yukon', 'Sierra', 'Acadia'],
    'Cadillac': ['Escalade', 'CTS', 'XT5'],
    'Renault': ['Symbol', 'Duster', 'Megane'],
    'Subaru': ['Impreza', 'Forester', 'Outback'],
    'Isuzu': ['D-Max', 'KB'],
    'Infiniti': ['QX80', 'Q50', 'QX60'],
    'Geely': ['Coolray', 'Emgrand', 'Tugella'],
    'Chery': ['Tiggo', 'Arrizo'],
    'Haval': ['H6', 'Jolion'],
    'Ferrari': ['SF90 Stradale', '812 Superfast', 'F8 Tributo'],
    'Aston Martin': ['DBS Superleggera', 'Vantage', 'DBX'],
  });

  const [selectedFormBrand, setSelectedFormBrand] = useState<string>('');
  const [customFormBrand, setCustomFormBrand] = useState<string>('');
  const [selectedFormModel, setSelectedFormModel] = useState<string>('');
  const [customFormModel, setCustomFormModel] = useState<string>('');

  const [newCar, setNewCar] = useState({
    brand: '',
    model: '',
    year: String(new Date().getFullYear()),
    priceNumber: '',
    tagline: '',
    category: 'Supercar',
    engine: 'V8 Twin-Turbo',
    horsepower: '600',
    topSpeed: '200',
    description: '',
    image: '',
    images: [] as string[],
    video: '',
    importCountry: 'ألمانيا',
    mileageValue: '',
    mileageUnit: 'كم',
    transmission: '',
    fuelType: '',
  });
  
  const [adminError, setAdminError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isVideoDragging, setIsVideoDragging] = useState(false);

  // حالة تتبع رفع الملفات (لعرض مؤشر "جاري الرفع")
  const [isUploading, setIsUploading] = useState(false);

  // رفع صورة واحدة إلى Supabase Storage والحصول على رابطها
  const handleImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setAdminError('يرجى اختيار ملف صورة صالح (png, jpg, jpeg, webp)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setAdminError('حجم الصورة كبير جداً، يرجى اختيار صورة أقل من 10 ميجابايت');
      return;
    }

    setIsUploading(true);
    setAdminError('');
    try {
      const imageUrl = await uploadMedia(file); // رفع + الحصول على الرابط
      setNewCar(prev => {
        const updatedImages = [...prev.images];
        if (!updatedImages.includes(imageUrl)) {
          updatedImages.unshift(imageUrl); // الصورة الأولى = الرئيسية
        }
        return { ...prev, image: imageUrl, images: updatedImages };
      });
    } catch (err: any) {
      setAdminError(err.message || 'حدث خطأ أثناء رفع الصورة');
    } finally {
      setIsUploading(false);
    }
  };

  // رفع عدة صور معاً إلى Supabase Storage
  const handleMultipleImages = async (files: File[]) => {
    const validFiles = files.filter(file => file.type.startsWith('image/'));
    if (validFiles.length === 0) return;

    const underSizeFiles = validFiles.filter(file => file.size <= 10 * 1024 * 1024);
    if (underSizeFiles.length < validFiles.length) {
      setAdminError('تم استبعاد بعض الصور لأن حجمها يتجاوز 10 ميجابايت');
    }

    setIsUploading(true);
    try {
      // نرفع كل الصور بالتوازي وننتظر انتهاءها جميعاً
      const uploadedUrls = await Promise.all(
        underSizeFiles.map(file => uploadMedia(file))
      );

      setNewCar(prev => {
        const updatedImages = [...prev.images];
        uploadedUrls.forEach(url => {
          if (!updatedImages.includes(url)) {
            updatedImages.push(url);
          }
        });
        const mainImg = prev.image || updatedImages[0] || '';
        return { ...prev, images: updatedImages, image: mainImg };
      });
    } catch (err: any) {
      setAdminError(err.message || 'حدث خطأ أثناء رفع إحدى الصور');
    } finally {
      setIsUploading(false);
    }
  };

  // رفع الفيديو إلى Supabase Storage
  // ملاحظة: بما أننا لم نعد نخزّن الفيديو في المتصفح، يمكن رفع الحد إلى 50 ميجابايت
  const handleVideoFile = async (file: File) => {
    if (!file.type.startsWith('video/')) {
      setAdminError('يرجى اختيار ملف فيديو صالح (mp4, webm, ogg, etc.)');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setAdminError('حجم الفيديو كبير جداً، يرجى اختيار فيديو أقل من 50 ميجابايت');
      return;
    }

    setIsUploading(true);
    setAdminError('');
    try {
      const videoUrl = await uploadMedia(file);
      setNewCar(prev => ({ ...prev, video: videoUrl }));
    } catch (err: any) {
      setAdminError(err.message || 'حدث خطأ أثناء رفع الفيديو');
    } finally {
      setIsUploading(false);
    }
  };

  // Handle cascading model selection: reset model if brand changes
  useEffect(() => {
    setSelectedModel('all');
  }, [selectedBrand]);

  // Extract unique brands dynamically from the active list
  const availableBrands = useMemo(() => {
    return Array.from(new Set(cars.map((car) => car.brand))).filter(Boolean);
  }, [cars]);

  // Extract models dynamically for selected brand
  const availableModels = useMemo(() => {
    const filtered = selectedBrand && selectedBrand !== 'all'
      ? cars.filter((car) => car.brand === selectedBrand)
      : cars;
    return Array.from(new Set(filtered.map((car) => car.model))).filter(Boolean);
  }, [cars, selectedBrand]);

  // Filtered cars list
  const filteredCars = useMemo(() => {
    return cars.filter((car) => {
      // Brand filter
      if (selectedBrand !== 'all' && car.brand !== selectedBrand) return false;
      
      // Model filter
      if (selectedModel !== 'all' && car.model !== selectedModel) return false;

      // Year From filter
      if (yearFrom) {
        const from = parseInt(yearFrom, 10);
        if (!isNaN(from) && car.year < from) return false;
      }

      // Year To filter
      if (yearTo) {
        const to = parseInt(yearTo, 10);
        if (!isNaN(to) && car.year > to) return false;
      }

      // Price From filter
      if (priceFrom) {
        const from = parseFloat(priceFrom);
        if (!isNaN(from) && car.priceNumber < from) return false;
      }

      // Price To filter
      if (priceTo) {
        const to = parseFloat(priceTo);
        if (!isNaN(to) && car.priceNumber > to) return false;
      }

      return true;
    });
  }, [cars, selectedBrand, selectedModel, yearFrom, yearTo, priceFrom, priceTo]);

  // سنوات فلتر البحث: تجمع سنوات السيارات الفعلية + النطاق القياسي (2000 → الحالية)
  // هكذا تظهر حتى السيارات الأقدم من 2000 إن أُضيفت يدوياً
  const availableYears = useMemo(() => {
    const years = Array.from(new Set(cars.map((c) => c.year)));
    return Array.from(new Set([...years, ...yearOptions])).sort((a, b) => b - a);
  }, [cars, yearOptions]);

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedBrand('all');
    setSelectedModel('all');
    setYearFrom('');
    setYearTo('');
    setPriceFrom('');
    setPriceTo('');
  };

  // إضافة أو تعديل سيارة — تحفظ الآن في قاعدة بيانات Supabase
  const handleCreateCar = async (e: React.FormEvent) => {
    e.preventDefault();

    const finalBrand = (selectedFormBrand === 'other' ? customFormBrand.trim() : selectedFormBrand) || 'غير محدد';
    const finalModel = (selectedFormModel === 'other' ? customFormModel.trim() : selectedFormModel) || 'غير محدد';
    const priceNum = parseFloat(newCar.priceNumber) || 0;

    // السنة: إن كانت مُدخلة يدوياً نتحقق من منطقيتها قبل الحفظ
    const yearVal = parseInt(newCar.year, 10) || currentYear;
    if (isCustomYear) {
      if (!newCar.year.trim()) {
        setAdminError('يرجى إدخال سنة الصنع.');
        return;
      }
      if (yearVal < 1900 || yearVal > currentYear) {
        setAdminError(`سنة الصنع يجب أن تكون بين 1900 و ${currentYear}.`);
        return;
      }
    }

    // Default high-quality sport car image presets if empty
    const defaultImages = [
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&q=80&w=800'
    ];
    
    const finalImages = [...newCar.images];
    let chosenImage = newCar.image.trim();
    
    if (chosenImage) {
      if (!finalImages.includes(chosenImage)) {
        finalImages.unshift(chosenImage);
      }
    } else if (finalImages.length > 0) {
      chosenImage = finalImages[0];
    } else {
      chosenImage = defaultImages[Math.floor(Math.random() * defaultImages.length)];
      finalImages.push(chosenImage);
    }

    // Mileage string construction if value is entered
    const mileageStr = newCar.mileageValue.trim() 
      ? `${newCar.mileageValue.trim()} ${newCar.mileageUnit}` 
      : undefined;

    const transmissionVal = newCar.transmission as 'أتوماتيك' | 'يدوي' || undefined;
    const fuelTypeVal = newCar.fuelType as 'بنزين' | 'نافطه' | 'كهرباء' || undefined;

    // نحاول الحفظ في قاعدة البيانات. إذا فشل، نعرض الخطأ ونتوقف
    setIsSaving(true);
    setAdminError('');
    try {
      if (adminTab === 'edit' && editingCarId) {
        const updatedCar: Car = {
          id: editingCarId,
          name: `${finalBrand} ${finalModel}`,
          brand: finalBrand,
          model: finalModel,
          year: yearVal,
          priceNumber: priceNum,
          price: priceNum > 0 ? `${priceNum.toLocaleString()} د.ل` : 'اتصل لمعرفة السعر',
          tagline: newCar.tagline.trim() || 'إصدار فاخر خاص بالمعرض',
          category: newCar.category,
          engine: newCar.engine || 'V8 Bi-Turbo',
          horsepower: parseInt(newCar.horsepower, 10) || 500,
          topSpeed: parseInt(newCar.topSpeed, 10) || 190,
          description: newCar.description.trim() || 'سيارة استثنائية من الطراز الرفيع، متوفرة الآن في المعرض.',
          image: chosenImage,
          images: finalImages,
          video: newCar.video,
          accentColor: '#ef4444',
          features: [], // لم تعد تُستخدم — المميزات تأتي من وصف العرض
          importCountry: newCar.importCountry || 'ألمانيا',
          mileage: mileageStr,
          transmission: transmissionVal,
          fuelType: fuelTypeVal,
          status: cars.find(c => c.id === editingCarId)?.status ?? 'available', // نحافظ على الحالة الحالية
        };

        await onUpdateCar(updatedCar);
      } else {
        const createdCar: Car = {
          // ملاحظة: قاعدة البيانات تولّد id تلقائياً، لكن النوع يتطلب قيمة
          // مؤقتة هنا. الدالة addCar تتجاهل هذا الـ id وتُرجع الـ id الحقيقي.
          id: `temp-${Date.now()}`,
          name: `${finalBrand} ${finalModel}`,
          brand: finalBrand,
          model: finalModel,
          year: yearVal,
          priceNumber: priceNum,
          price: priceNum > 0 ? `${priceNum.toLocaleString()} د.ل` : 'اتصل لمعرفة السعر',
          tagline: newCar.tagline.trim() || 'إصدار فاخر خاص بالمعرض',
          category: newCar.category,
          engine: newCar.engine || 'V8 Bi-Turbo',
          horsepower: parseInt(newCar.horsepower, 10) || 500,
          topSpeed: parseInt(newCar.topSpeed, 10) || 190,
          description: newCar.description.trim() || 'سيارة استثنائية من الطراز الرفيع، متوفرة الآن في المعرض.',
          image: chosenImage,
          images: finalImages,
          video: newCar.video,
          accentColor: '#ef4444',
          features: [], // لم تعد تُستخدم — المميزات تأتي من وصف العرض
          importCountry: newCar.importCountry || 'ألمانيا',
          mileage: mileageStr,
          transmission: transmissionVal,
          fuelType: fuelTypeVal,
          status: 'available',   // العروض الجديدة تُنشر مباشرة
        };

        await onAddCar(createdCar);
      }
    } catch (err: any) {
      setAdminError(err.message || 'تعذّر حفظ العرض في قاعدة البيانات.');
      setIsSaving(false);
      return; // نتوقف هنا حتى لا نغلق النافذة عند الفشل
    }
    setIsSaving(false);

    // If new brand was entered manually, add it to brandList and brandMap
    if (selectedFormBrand === 'other' && finalBrand !== 'غير محدد') {
      setBrandList(prev => {
        if (!prev.includes(finalBrand)) {
          return [...prev, finalBrand].sort();
        }
        return prev;
      });
      setBrandMap(prev => ({
        ...prev,
        [finalBrand]: `${finalBrand} (${finalBrand})`
      }));
    }

    // Add new model to modelMap dynamically
    const targetBrand = selectedFormBrand === 'other' ? finalBrand : selectedFormBrand;
    if (targetBrand && targetBrand !== 'غير محدد' && finalModel !== 'غير محدد') {
      setModelMap(prev => {
        const existingModels = prev[targetBrand] || [];
        if (!existingModels.includes(finalModel)) {
          return {
            ...prev,
            [targetBrand]: [...existingModels, finalModel].sort()
          };
        }
        return prev;
      });
    }
    
    // Reset form
    setIsCustomYear(false); // نعيد حقل السنة للوضع الافتراضي (قائمة منسدلة)
    setNewCar({
      brand: '',
      model: '',
      year: String(new Date().getFullYear()),
      priceNumber: '',
      tagline: '',
      category: 'Supercar',
      engine: 'V8 Twin-Turbo',
      horsepower: '600',
      topSpeed: '200',
      description: '',
      image: '',
      images: [] as string[],
      video: '',
      importCountry: 'ألمانيا',
      mileageValue: '',
      mileageUnit: 'كم',
      transmission: '',
      fuelType: '',
    });
    setSelectedFormBrand('');
    setCustomFormBrand('');
    setSelectedFormModel('');
    setCustomFormModel('');
    setAdminError('');
    setEditingCarId(null);
    setAdminTab('add');
    setIsAdminOpen(false);
  };

  return (
    <section id="search-section" className="w-full max-w-7xl mx-auto px-6 py-12 border-t border-white/5 relative z-10 select-none">
      
      {/* SECTION HEADER */}
      <div className="flex justify-start mb-3 w-full" dir="rtl">
        <h2 className="text-2xl sm:text-3xl font-bold text-white font-amiri tracking-wide text-right">
          البحث في عروضنا المتوفرة
        </h2>
      </div>

      {/* FILTER SEARCH PANEL */}
      <div className="bg-[#101011] border border-white/5 rounded-lg p-6 md:p-8 shadow-xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-right" dir="rtl">
          
          {/* Brand Dropdown (الماركة) */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/50 font-bold uppercase tracking-wider font-amiri" style={{ fontSize: '15px' }}>الماركة</label>
            <div className="relative">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-sm py-3 px-4 outline-none focus:border-amber-500/80 font-sans cursor-pointer text-sm"
                style={{ fontFamily: 'Georgia', fontSize: '16px' }}
              >
                <option className="bg-[#141414]" value="all">كل الماركات</option>
                {availableBrands.map((brand) => (
                  <option key={brand} className="bg-[#141414]" value={brand}>{brand}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Model Dropdown (الموديل) */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/50 font-bold uppercase tracking-wider font-amiri" style={{ fontSize: '15px' }}>الموديل</label>
            <div className="relative">
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-sm py-3 px-4 outline-none focus:border-amber-500/80 font-sans cursor-pointer text-sm"
                disabled={selectedBrand === 'all'}
                style={{ fontFamily: 'Georgia', fontSize: '16px' }}
              >
                <option className="bg-[#141414]" value="all">كل الموديلات</option>
                {availableModels.map((model) => (
                  <option key={model} className="bg-[#141414]" value={model}>{model}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Year Range (سنة الصنع) */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/50 font-bold uppercase tracking-wider font-amiri" style={{ fontSize: '15px' }}>سنة الصنع</label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={yearFrom}
                onChange={(e) => setYearFrom(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-sm py-3 px-2 outline-none focus:border-amber-500/80 text-xs font-sans"
                style={{ fontFamily: 'Georgia', fontSize: '15px' }}
              >
                <option className="bg-[#141414]" value="">من</option>
                {availableYears.map((yr) => (
                  <option key={yr} className="bg-[#141414]" value={yr}>{yr}</option>
                ))}
              </select>
              <select
                value={yearTo}
                onChange={(e) => setYearTo(e.target.value)}
                className="w-full bg-white/5 border border-white/10 text-white rounded-sm py-3 px-2 outline-none focus:border-amber-500/80 text-xs font-sans"
                style={{ fontFamily: 'Georgia', fontSize: '15px' }}
              >
                <option className="bg-[#141414]" value="">إلى</option>
                {availableYears.map((yr) => (
                  <option key={yr} className="bg-[#141414]" value={yr}>{yr}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Price Range (السعر) */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-white/50 font-bold uppercase tracking-wider font-amiri" style={{ fontSize: '15px' }}>السعر</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={priceFrom}
                onChange={(e) => setPriceFrom(e.target.value)}
                placeholder="الحد الأدنى"
                className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 rounded-sm py-3 px-3 outline-none focus:border-amber-500/80 text-xs text-center font-sans"
              />
              <input
                type="number"
                value={priceTo}
                onChange={(e) => setPriceTo(e.target.value)}
                placeholder="الحد الأقصى"
                className="w-full bg-white/5 border border-white/10 text-white placeholder-white/20 rounded-sm py-3 px-3 outline-none focus:border-amber-500/80 text-xs text-center font-sans"
              />
            </div>
          </div>

        </div>

        {/* Action Controls & Clear Filters */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between border-t border-white/5 pt-6 gap-4">
          <div className="text-sm text-white/40 font-amiri font-semibold">
            <span>يتم عرض {filteredCars.length} من أصل {cars.length} سيارات</span>
          </div>

          {(selectedBrand !== 'all' || selectedModel !== 'all' || yearFrom || yearTo || priceFrom || priceTo) && (
            <button
              onClick={handleResetFilters}
              className="text-xs text-amber-500/80 hover:text-amber-500 font-mono tracking-widest uppercase transition-all"
            >
              [ إزالة جميع الفلاتر ]
            </button>
          )}
        </div>
      </div>

      {/* FILTER RESULTS SHOWROOM GRID */}
      <div className="mt-12">
        {filteredCars.length === 0 ? (
          <div className="bg-white/5 border border-white/5 rounded-md p-12 text-center flex flex-col items-center justify-center">
            <AlertCircle className="w-10 h-10 text-red-500/70 mb-3" />
            <span className="text-lg font-amiri text-white/80 font-bold">لا توجد نتائج مطابقة لبحثك</span>
            <p className="text-xs text-white/40 mt-1 max-w-md">يرجى تعديل معايير البحث أو اختيار ماركة أخرى لعرض العروض الحالية المتوفرة بالمعرض.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-right">
            {filteredCars.map((car) => (
              <div
                key={car.id}
                className="bg-[#141414] border border-white/5 hover:border-amber-500/20 rounded-sm overflow-hidden transition-all duration-300 group flex flex-col h-full"
              >
                {/* Photo Header */}
                <div className="relative h-56 sm:h-64 overflow-hidden">
                  <img
                    src={car.image}
                    alt={car.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/40" />
                  
                  {/* Category Tag */}
                  <span className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-white/10 text-white/90 text-[10px] tracking-widest uppercase font-semibold px-2.5 py-1 rounded-sm font-mono">
                    {car.category}
                  </span>

                  {/* Year of Manufacture Tag */}
                  <span className="absolute top-4 right-4 bg-red-600/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-sm">
                    {car.year} م
                  </span>

                  {/* Price Tag */}
                  <span className="absolute bottom-4 right-4 text-amber-500 font-mono font-semibold tracking-wide text-base bg-black/80 backdrop-blur-sm px-4 py-1.5 rounded-sm border border-amber-500/20">
                    {car.price}
                  </span>

                  {/* زر الحذف — يظهر فقط للمشرف المسجّل دخوله */}
                  {isAdmin && (
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (confirm('هل أنت متأكد من حذف هذا العرض من المعرض؟')) {
                          try {
                            await onDeleteCar(car.id);
                          } catch (err: any) {
                            alert(err.message || 'تعذّر حذف العرض. تأكد من تسجيل دخولك كمشرف.');
                          }
                        }
                      }}
                      className="absolute bottom-4 left-4 bg-red-600 hover:bg-red-700 p-2 text-white rounded-full shadow-lg transition-all"
                      title="حذف العرض"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Body details */}
                <div className="p-6 flex flex-col flex-1 space-y-4">
                  <div>
                    <div className="flex items-center justify-between flex-row-reverse mb-1">
                      <h3 className="text-xl font-bold text-white tracking-wide font-sans">
                        {car.name}
                      </h3>
                      <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded text-white/60 font-mono font-semibold">
                        {car.brand}
                      </span>
                    </div>
                    <p className="text-xs text-amber-500/80 font-medium tracking-wide font-amiri mt-1">
                      {car.tagline}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-white/60 leading-relaxed font-sans">
                    {car.description}
                  </p>

                  {(car.mileage || car.transmission || car.fuelType) && (
                    <div className="flex flex-wrap gap-1.5 justify-start pt-1">
                      {car.mileage && (
                        <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-sm font-sans font-medium">
                          المسافة: {car.mileage}
                        </span>
                      )}
                      {car.transmission && (
                        <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-sm font-sans font-medium">
                          الناقل: {car.transmission}
                        </span>
                      )}
                      {car.fuelType && (
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-sm font-sans font-medium">
                          الوقود: {car.fuelType}
                        </span>
                      )}
                    </div>
                  )}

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

                  {/* Actions */}
                  <div className="pt-4 border-t border-white/5 flex gap-3 mt-auto">
                    <button
                      onClick={() => onSelectCar(car)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold font-amiri tracking-wider py-3 px-4 rounded-sm transition-all flex items-center justify-center gap-1.5"
                    >
                      مشاهدة العرض
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADMIN CONTROL PANEL MODAL */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-24 sm:pt-28 md:pt-32 pb-10 overflow-y-auto">
          <div className="absolute inset-0 bg-black/85 backdrop-blur-md fixed" onClick={handleCloseAdmin} />
          
          <div className="relative w-full max-w-xl bg-[#0f0f10] border border-white/10 rounded-lg p-6 sm:p-8 text-right z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6 flex-row-reverse">
              <div className="flex items-center gap-2 text-red-500">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-lg sm:text-xl font-bold font-amiri">
                  {adminTab === 'edit' ? 'لوحة التحكم (تعديل العروض)' : 'لوحة التحكم (إضافة عرض جديد)'}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {/* زر تسجيل الخروج — يظهر فقط عند وجود جلسة مشرف نشطة */}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                    className="text-amber-500/90 hover:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 rounded text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60 transition-all"
                    title="تسجيل الخروج من لوحة التحكم"
                  >
                    {isSigningOut ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <LogOut className="w-3.5 h-3.5" />
                    )}
                    <span>{isSigningOut ? 'جاري الخروج...' : 'خروج'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCloseAdmin}
                  className="text-white/60 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>إغلاق</span>
                </button>
              </div>
            </div>

            {/* مؤشر الحالة — يخبر المشرف أنه مسجّل دخوله حالياً */}
            {isAdmin && (
              <div className="flex items-center justify-end gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-sm py-2 px-3 mb-5" dir="rtl">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-emerald-400 font-bold font-amiri">
                  أنت مسجّل دخولك كمشرف حالياً
                </span>
              </div>
            )}

            {/* الخطوة 1: تسجيل دخول المشرف عبر Supabase */}
            {!isPasswordVerified ? (
              <div className="space-y-4 py-4" dir="rtl">
                <p className="text-sm text-white/70">الرجاء تسجيل الدخول بحساب المشرف للوصول إلى لوحة التحكم:</p>

                {/* حقل الإيميل */}
                <div className="flex flex-col gap-1">
                  <input
                    type="email"
                    placeholder="البريد الإلكتروني للمشرف"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleVerifyPassword(); }}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-sm py-3 px-4 outline-none focus:border-red-500 text-sm text-center font-sans"
                    autoFocus
                    dir="ltr"
                  />
                </div>

                {/* حقل كلمة المرور */}
                <div className="flex flex-col gap-1">
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="كلمة المرور"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleVerifyPassword(); }}
                      className="w-full bg-white/5 border border-white/10 text-white rounded-sm py-3 px-12 outline-none focus:border-red-500 text-sm text-center font-sans"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors p-1"
                      title={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {adminError && <div className="text-red-500 text-xs text-right font-medium">{adminError}</div>}

                <button
                  onClick={handleVerifyPassword}
                  disabled={isLoggingIn}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3 rounded font-bold transition-all text-sm mt-4 font-amiri cursor-pointer flex items-center justify-center gap-2"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري الدخول...</span>
                    </>
                  ) : (
                    'الدخول للوحة التحكم'
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-4" dir="rtl">
                {/* Tabs */}
                <div className="flex border-b border-white/10 mb-6 font-amiri text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminTab('add');
                      setEditingCarId(null);
                      setNewCar({
                        brand: '',
                        model: '',
                        year: String(new Date().getFullYear()),
                        priceNumber: '',
                        tagline: '',
                        category: 'Supercar',
                        engine: 'V8 Twin-Turbo',
                        horsepower: '600',
                        topSpeed: '200',
                        description: '',
                        image: '',
                        images: [] as string[],
                        video: '',
                        importCountry: 'ألمانيا',
                        mileageValue: '',
                        mileageUnit: 'كم',
                        transmission: '',
                        fuelType: '',
                      });
                      setSelectedFormBrand('');
                      setCustomFormBrand('');
                      setSelectedFormModel('');
                      setCustomFormModel('');
                      setAdminError('');
                    }}
                    className={`flex-1 py-2.5 text-center font-bold border-b-2 transition-all ${
                      adminTab === 'add'
                        ? 'border-red-500 text-red-500 bg-red-500/5'
                        : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    إضافة عرض جديد
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminTab('edit');
                      setEditingCarId(null);
                      setNewCar({
                        brand: '',
                        model: '',
                        year: String(new Date().getFullYear()),
                        priceNumber: '',
                        tagline: '',
                        category: 'Supercar',
                        engine: 'V8 Twin-Turbo',
                        horsepower: '600',
                        topSpeed: '200',
                        description: '',
                        image: '',
                        images: [] as string[],
                        video: '',
                        importCountry: 'ألمانيا',
                        mileageValue: '',
                        mileageUnit: 'كم',
                        transmission: '',
                        fuelType: '',
                      });
                      setSelectedFormBrand('');
                      setCustomFormBrand('');
                      setSelectedFormModel('');
                      setCustomFormModel('');
                      setAdminError('');
                    }}
                    className={`flex-1 py-2.5 text-center font-bold border-b-2 transition-all ${
                      adminTab === 'edit'
                        ? 'border-red-500 text-red-500 bg-red-500/5'
                        : 'border-transparent text-white/50 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    تعديل العروض الحالية
                  </button>
                </div>

                {adminTab === 'edit' && (
                  <div className="flex flex-col gap-1.5 mb-6 bg-white/5 p-4 rounded-md border border-white/10">
                    <label className="text-xs text-amber-500 font-bold font-amiri">اختر العرض المراد تعديله *</label>
                    <select
                      value={editingCarId || ''}
                      onChange={(e) => {
                        const id = e.target.value;
                        setEditingCarId(id || null);
                        if (id) {
                          const carToEdit = cars.find(c => c.id === id);
                          if (carToEdit) {
                            // إن كانت سنة السيارة خارج القائمة (أقدم من 2000)،
                            // نفعّل وضع الإدخال اليدوي تلقائياً حتى تظهر السنة الصحيحة
                            setIsCustomYear(!yearOptions.includes(carToEdit.year));

                            let mileageValue = '';
                            let mileageUnit = 'كم';
                            if (carToEdit.mileage) {
                              const parts = carToEdit.mileage.trim().split(' ');
                              if (parts.length > 0) {
                                mileageValue = parts[0];
                              }
                              if (parts.length > 1) {
                                mileageUnit = parts[1];
                              }
                            }

                            setNewCar({
                              brand: carToEdit.brand,
                              model: carToEdit.model,
                              year: String(carToEdit.year),
                              priceNumber: String(carToEdit.priceNumber),
                              tagline: carToEdit.tagline || '',
                              category: carToEdit.category || 'Supercar',
                              engine: carToEdit.engine || 'V8 Twin-Turbo',
                              horsepower: String(carToEdit.horsepower || '600'),
                              topSpeed: String(carToEdit.topSpeed || '200'),
                              description: carToEdit.description || '',
                              image: carToEdit.image || '',
                              images: carToEdit.images || (carToEdit.image ? [carToEdit.image] : []),
                              video: carToEdit.video || '',
                              importCountry: carToEdit.importCountry || 'ألمانيا',
                              mileageValue: mileageValue,
                              mileageUnit: mileageUnit,
                              transmission: carToEdit.transmission || '',
                              fuelType: carToEdit.fuelType || '',
                            });
                            
                            // populate brand
                            if (brandList.includes(carToEdit.brand)) {
                              setSelectedFormBrand(carToEdit.brand);
                            } else {
                              setSelectedFormBrand('other');
                              setCustomFormBrand(carToEdit.brand);
                            }

                            // populate model
                            const stdModels = modelMap[carToEdit.brand] || [];
                            if (stdModels.includes(carToEdit.model)) {
                              setSelectedFormModel(carToEdit.model);
                            } else {
                              setSelectedFormModel('other');
                              setCustomFormModel(carToEdit.model);
                            }
                            setAdminError('');
                          }
                        } else {
                          setNewCar({
                            brand: '',
                            model: '',
                            year: String(new Date().getFullYear()),
                            priceNumber: '',
                            tagline: '',
                            category: 'Supercar',
                            engine: 'V8 Twin-Turbo',
                            horsepower: '600',
                            topSpeed: '200',
                            description: '',
                            image: '',
                            images: [] as string[],
                            video: '',
                            importCountry: 'ألمانيا',
                            mileageValue: '',
                            mileageUnit: 'كم',
                            transmission: '',
                            fuelType: '',
                          });
                          setSelectedFormBrand('');
                          setCustomFormBrand('');
                          setSelectedFormModel('');
                          setCustomFormModel('');
                          setAdminError('');
                        }
                      }}
                      className="bg-[#121213] border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-amber-500 text-sm font-sans cursor-pointer"
                    >
                      <option value="">-- اختر عرض لتعديل بياناته --</option>
                      {cars.map((car) => (
                        <option key={car.id} value={car.id}>
                          {car.brand} {car.model} ({car.year}) - {car.price}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {adminTab === 'edit' && !editingCarId ? (
                  <div className="text-center py-12 text-white/40 text-sm font-amiri bg-white/5 border border-dashed border-white/10 rounded-lg">
                    الرجاء اختيار سيارة من القائمة أعلاه لبدء تعديل بياناتها.
                  </div>
                ) : (
                  <form onSubmit={handleCreateCar} className="space-y-4" dir="rtl">
                    {adminError && (
                      <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-3 rounded text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{adminError}</span>
                      </div>
                    )}

                <div className="grid grid-cols-2 gap-4">
                  {/* Brand Selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">الماركة (اختياري)</label>
                    <select
                      value={selectedFormBrand}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSelectedFormBrand(val);
                        setSelectedFormModel(''); // reset model choice when brand changes
                        setCustomFormModel('');
                      }}
                      className="bg-[#121213] border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans"
                    >
                      <option className="bg-[#101010]" value="">-- اختر الماركة --</option>
                      {brandList.map((brand) => (
                        <option key={brand} className="bg-[#101010]" value={brand}>
                          {brandMap[brand] || brand}
                        </option>
                      ))}
                      <option className="bg-[#101010]" value="other">أخرى (إدخال يدوي)...</option>
                    </select>

                    {selectedFormBrand === 'other' && (
                      <input
                        type="text"
                        placeholder="اكتب الماركة الجديدة هنا..."
                        value={customFormBrand}
                        onChange={(e) => setCustomFormBrand(e.target.value)}
                        className="bg-white/5 border border-white/10 text-white rounded-sm py-2 px-3 outline-none focus:border-red-500 text-xs mt-1.5 font-sans"
                      />
                    )}
                  </div>

                  {/* Model Selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">الموديل (اختياري)</label>
                    {selectedFormBrand === 'other' ? (
                      <input
                        type="text"
                        placeholder="مثال: G-Class, Hilux"
                        value={customFormModel}
                        onChange={(e) => setCustomFormModel(e.target.value)}
                        className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans"
                      />
                    ) : selectedFormBrand ? (
                      <>
                        <select
                          value={selectedFormModel}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedFormModel(val);
                          }}
                          className="bg-[#121213] border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans"
                        >
                          <option className="bg-[#101010]" value="">-- اختر الموديل --</option>
                          {(modelMap[selectedFormBrand] || []).map((model) => (
                            <option key={model} className="bg-[#101010]" value={model}>
                              {model}
                            </option>
                          ))}
                          <option className="bg-[#101010]" value="other">أخرى (إدخال يدوي)...</option>
                        </select>

                        {selectedFormModel === 'other' && (
                          <input
                            type="text"
                            placeholder="اكتب الموديل الجديد هنا..."
                            value={customFormModel}
                            onChange={(e) => setCustomFormModel(e.target.value)}
                            className="bg-white/5 border border-white/10 text-white rounded-sm py-2 px-3 outline-none focus:border-red-500 text-xs mt-1.5 font-sans"
                          />
                        )}
                      </>
                    ) : (
                      <select
                        disabled
                        className="bg-[#121213] border border-white/10 text-white/40 rounded-sm py-2.5 px-3 outline-none text-sm font-sans cursor-not-allowed"
                      >
                        <option className="bg-[#101010]" value="">الرجاء اختيار الماركة أولاً</option>
                      </select>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Year — قائمة من السنة الحالية حتى 2000، مع خيار "أخرى" للسنوات الأقدم */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">سنة الصنع (اختياري)</label>
                    <select
                      value={isCustomYear ? 'other' : newCar.year}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'other') {
                          // أظهر حقل الكتابة اليدوية وأفرغ القيمة ليكتبها المستخدم
                          setIsCustomYear(true);
                          setNewCar({ ...newCar, year: '' });
                        } else {
                          setIsCustomYear(false);
                          setNewCar({ ...newCar, year: val });
                        }
                      }}
                      className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans"
                    >
                      {yearOptions.map((yr) => (
                        <option key={yr} className="bg-[#101010]" value={yr}>{yr}</option>
                      ))}
                      <option className="bg-[#101010]" value="other">أخرى (أدخل السنة يدوياً)</option>
                    </select>

                    {/* حقل الكتابة اليدوية — يظهر فقط عند اختيار "أخرى" */}
                    {isCustomYear && (
                      <input
                        type="number"
                        placeholder="مثال: 1995"
                        min={1900}
                        max={currentYear}
                        value={newCar.year}
                        onChange={(e) => setNewCar({ ...newCar, year: e.target.value })}
                        className="bg-white/5 border border-amber-500/40 text-white rounded-sm py-2.5 px-3 outline-none focus:border-amber-500 text-sm font-sans mt-1"
                        autoFocus
                      />
                    )}
                  </div>

                  {/* Price */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">السعر بالدينار الليبي د.ل (اختياري)</label>
                    <input
                      type="number"
                      placeholder="مثال: 125000"
                      value={newCar.priceNumber}
                      onChange={(e) => setNewCar({ ...newCar, priceNumber: e.target.value })}
                      className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans"
                    />
                  </div>
                </div>

                {/* Tagline */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-white/60 font-bold font-amiri">عنوان ترويجي قصير</label>
                  <input
                    type="text"
                    placeholder="مثال: قمة الهندسة الألمانية والرفاهية المطلقة"
                    value={newCar.tagline}
                    onChange={(e) => setNewCar({ ...newCar, tagline: e.target.value })}
                    className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Engine Type */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">نوع المحرك</label>
                    <input
                      type="text"
                      placeholder="مثال: V8 Twin-Turbo, Electric"
                      value={newCar.engine}
                      onChange={(e) => setNewCar({ ...newCar, engine: e.target.value })}
                      className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm"
                    />
                  </div>

                  {/* Import Country */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">دولة الاستيراد</label>
                    <input
                      type="text"
                      placeholder="مثال: ألمانيا, إيطاليا, أمريكا"
                      value={newCar.importCountry}
                      onChange={(e) => setNewCar({ ...newCar, importCountry: e.target.value })}
                      className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Power */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">القوة الحصانية (حصان)</label>
                    <input
                      type="number"
                      placeholder="مثال: 500"
                      value={newCar.horsepower}
                      onChange={(e) => setNewCar({ ...newCar, horsepower: e.target.value })}
                      className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans"
                    />
                  </div>

                  {/* Top Speed */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">السرعة القصوى (كم/س)</label>
                    <input
                      type="number"
                      placeholder="مثال: 250"
                      value={newCar.topSpeed}
                      onChange={(e) => setNewCar({ ...newCar, topSpeed: e.target.value })}
                      className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Mileage */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">المسافة المقطوعة</label>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        placeholder="مثال: 50000"
                        value={newCar.mileageValue}
                        onChange={(e) => setNewCar({ ...newCar, mileageValue: e.target.value })}
                        className="flex-1 bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans"
                      />
                      <select
                        value={newCar.mileageUnit}
                        onChange={(e) => setNewCar({ ...newCar, mileageUnit: e.target.value })}
                        className="w-20 bg-[#121213] border border-white/10 text-white rounded-sm py-2.5 px-2 outline-none focus:border-red-500 text-sm font-sans cursor-pointer"
                      >
                        <option value="كم">كم</option>
                        <option value="ميل">ميل</option>
                      </select>
                    </div>
                  </div>

                  {/* Transmission */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">ناقل الحركة</label>
                    <select
                      value={newCar.transmission}
                      onChange={(e) => setNewCar({ ...newCar, transmission: e.target.value })}
                      className="bg-[#121213] border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans cursor-pointer"
                    >
                      <option className="bg-[#101010]" value="">-- اختر ناقل الحركة --</option>
                      <option className="bg-[#101010]" value="أتوماتيك">أتوماتيك</option>
                      <option className="bg-[#101010]" value="يدوي">يدوي</option>
                    </select>
                  </div>

                  {/* Fuel Type */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-white/60 font-bold font-amiri">نوع الوقود</label>
                    <select
                      value={newCar.fuelType}
                      onChange={(e) => setNewCar({ ...newCar, fuelType: e.target.value })}
                      className="bg-[#121213] border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm font-sans cursor-pointer"
                    >
                      <option className="bg-[#101010]" value="">-- اختر نوع الوقود --</option>
                      <option className="bg-[#101010]" value="بنزين">بنزين</option>
                      <option className="bg-[#101010]" value="نافطه">نافطه</option>
                      <option className="bg-[#101010]" value="كهرباء">كهرباء</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-white/60 font-bold font-amiri">وصف تفصيلي للسيارة</label>
                  <textarea
                    rows={2}
                    placeholder="اكتب وصفاً جذاباً للسيارة ومميزاتها الحصرية..."
                    value={newCar.description}
                    onChange={(e) => setNewCar({ ...newCar, description: e.target.value })}
                    className="bg-white/5 border border-white/10 text-white rounded-sm py-2.5 px-3 outline-none focus:border-red-500 text-sm"
                  />
                </div>

                {/* Image Upload Zone */}
                <div className="flex flex-col gap-1.5" id="car-image-upload-wrapper">
                  <label className="text-xs text-white/60 font-bold font-amiri">صورة السيارة *</label>
                  
                  {newCar.image ? (
                    <div className="relative w-full h-48 rounded-md overflow-hidden border border-white/10 group" id="car-image-upload-preview-container">
                      <img 
                        src={newCar.image} 
                        alt="Preview" 
                        className="w-full h-full object-cover transition-all duration-300 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button
                          type="button"
                          id="car-image-remove-btn"
                          onClick={() => setNewCar(prev => ({ ...prev, image: '' }))}
                          className="bg-red-600 hover:bg-red-500 text-white rounded-md p-2 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Trash className="w-4 h-4" />
                          <span>حذف الصورة واستبدالها</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      id="car-image-upload-container"
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleImageFile(file);
                      }}
                      onClick={() => document.getElementById('car-image-upload-input')?.click()}
                      className={`w-full h-40 rounded-md border-2 border-dashed flex flex-col items-center justify-center p-4 cursor-pointer transition-all ${
                        isDragging 
                          ? 'border-red-500 bg-red-500/5 shadow-[0_0_15px_rgba(239,68,68,0.1)]' 
                          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <input
                        id="car-image-upload-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFile(file);
                        }}
                      />
                      <Upload className={`w-8 h-8 mb-2 transition-transform duration-300 ${isDragging ? 'text-red-500 scale-110' : 'text-white/40'}`} />
                      <p className="text-xs text-white/80 font-semibold mb-1">اسحب وأسقط صورة السيارة هنا</p>
                      <p className="text-[10px] text-white/40">أو اضغط لتصفح ملفات جهازك</p>
                    </div>
                  )}
                </div>

                {/* Images Management Grid */}
                {newCar.images && newCar.images.length > 0 && (
                  <div className="flex flex-col gap-2 bg-[#121213] p-4 rounded-md border border-white/5" dir="rtl">
                    <label className="text-xs text-white/80 font-bold font-amiri">معرض صور العرض وتحديد الترتيب ({newCar.images.length} صور)</label>
                    <p className="text-[10px] text-white/50 mb-2">الصورة الأولى هي الصورة الرئيسية بشكل تلقائي، أو اضغط على النجمة لتعيين أي صورة كرئيسية. استخدم الأسهم لتغيير الترتيب.</p>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {newCar.images.map((imgUrl, index) => {
                        const isMain = imgUrl === newCar.image;
                        return (
                          <div key={index} className="relative group rounded overflow-hidden border border-white/10 aspect-video bg-black/40">
                            <img src={imgUrl} alt={`صورة ${index + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            
                            {/* Overlay Controls */}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-1.5">
                              {/* Top row: Star and Trash */}
                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setNewCar(prev => ({ ...prev, image: imgUrl }));
                                  }}
                                  className={`p-1 rounded cursor-pointer transition-all ${
                                    isMain ? 'text-amber-500 bg-amber-500/10' : 'text-white/60 hover:text-white bg-black/40'
                                  }`}
                                  title="تعيين كصورة رئيسية"
                                >
                                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                                </button>
                                
                                <button
                                  type="button"
                                  onClick={() => {
                                    setNewCar(prev => {
                                      const updatedImages = prev.images.filter(img => img !== imgUrl);
                                      let updatedMain = prev.image;
                                      if (updatedMain === imgUrl) {
                                        updatedMain = updatedImages[0] || '';
                                      }
                                      return {
                                        ...prev,
                                        images: updatedImages,
                                        image: updatedMain
                                      };
                                    });
                                  }}
                                  className="p-1 rounded text-red-500 hover:text-red-400 bg-black/40 cursor-pointer transition-all"
                                  title="حذف الصورة"
                                >
                                  <Trash className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              
                              {/* Bottom row: Order Controls */}
                              <div className="flex items-center justify-center gap-2 bg-black/40 py-0.5 rounded">
                                <button
                                  type="button"
                                  disabled={index === 0}
                                  onClick={() => {
                                    setNewCar(prev => {
                                      const updated = [...prev.images];
                                      // Swap elements
                                      const temp = updated[index];
                                      updated[index] = updated[index - 1];
                                      updated[index - 1] = temp;
                                      return { ...prev, images: updated };
                                    });
                                  }}
                                  className="text-white/80 hover:text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer p-0.5"
                                  title="تحريك للأمام"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                                <span className="text-[10px] text-white/90 font-mono font-bold">
                                  {index + 1}
                                </span>
                                <button
                                  type="button"
                                  disabled={index === newCar.images.length - 1}
                                  onClick={() => {
                                    setNewCar(prev => {
                                      const updated = [...prev.images];
                                      // Swap elements
                                      const temp = updated[index];
                                      updated[index] = updated[index + 1];
                                      updated[index + 1] = temp;
                                      return { ...prev, images: updated };
                                    });
                                  }}
                                  className="text-white/80 hover:text-white disabled:opacity-30 disabled:pointer-events-none cursor-pointer p-0.5"
                                  title="تحريك للخلف"
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            
                            {/* Main badge */}
                            {isMain && (
                              <span className="absolute bottom-1 right-1 bg-amber-500 text-black text-[9px] font-bold px-1.5 py-0.5 rounded-sm">
                                الرئيسية
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Multi-Image Upload Zone */}
                <div className="flex flex-col gap-1.5" id="car-multiple-images-upload-wrapper">
                  <label className="text-xs text-white/60 font-bold font-amiri">ألبوم صور العرض (يمكنك تحديد عدة صور) *</label>
                  <div
                    onClick={() => document.getElementById('car-multiple-images-input')?.click()}
                    className="w-full py-6 rounded-md border border-dashed border-white/10 bg-white/5 hover:border-amber-500/30 hover:bg-white/10 flex flex-col items-center justify-center p-4 cursor-pointer transition-all text-center"
                  >
                    <input
                      id="car-multiple-images-input"
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []) as File[];
                        handleMultipleImages(files);
                      }}
                    />
                    <Plus className="w-6 h-6 mb-1 text-amber-500" />
                    <p className="text-xs text-white/80 font-semibold mb-1">اضغط هنا لإضافة صور متعددة لسيارتك</p>
                    <p className="text-[10px] text-white/40">يمكنك رفع عدة ملفات معاً (png, jpg, jpeg, webp)</p>
                  </div>
                </div>

                {/* Video Upload Zone */}
                <div className="flex flex-col gap-1.5" id="car-video-upload-wrapper">
                  <label className="text-xs text-white/60 font-bold font-amiri">فيديو السيارة (اختياري)</label>
                  
                  {newCar.video ? (
                    <div className="relative w-full h-48 rounded-md overflow-hidden border border-white/10 group bg-black/60" id="car-video-upload-preview-container">
                      <video 
                        src={newCar.video} 
                        className="w-full h-full object-cover"
                        controls
                        muted
                        playsInline
                      />
                      <div className="absolute top-2 right-2 z-10">
                        <button
                          type="button"
                          id="car-video-remove-btn"
                          onClick={() => setNewCar(prev => ({ ...prev, video: '' }))}
                          className="bg-red-600/90 hover:bg-red-600 text-white rounded-md p-2 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-lg"
                        >
                          <Trash className="w-3.5 h-3.5" />
                          <span>إلغاء الفيديو</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      id="car-video-upload-container"
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsVideoDragging(true);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        setIsVideoDragging(false);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsVideoDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleVideoFile(file);
                      }}
                      onClick={() => document.getElementById('car-video-upload-input')?.click()}
                      className={`w-full h-32 rounded-md border-2 border-dashed flex flex-col items-center justify-center p-4 cursor-pointer transition-all ${
                        isVideoDragging 
                          ? 'border-red-500 bg-red-500/5 shadow-[0_0_15px_rgba(239,68,68,0.1)]' 
                          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                      }`}
                    >
                      <input
                        id="car-video-upload-input"
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleVideoFile(file);
                        }}
                      />
                      <Video className={`w-7 h-7 mb-1.5 transition-transform duration-300 ${isVideoDragging ? 'text-red-500 scale-110' : 'text-white/40'}`} />
                      <p className="text-xs text-white/80 font-semibold mb-0.5">اسحب وأسقط فيديو للسيارة هنا</p>
                      <p className="text-[10px] text-white/40">أو اضغط لتحديد فيديو من جهازك (بحد أقصى 15 ميجابايت)</p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSaving || isUploading}
                  className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3 rounded-md font-bold transition-all text-sm mt-4 font-amiri cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري الحفظ...</span>
                    </>
                  ) : isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>جاري رفع الملفات...</span>
                    </>
                  ) : (
                    adminTab === 'edit' ? 'حفظ التعديلات على العرض' : 'إضافة العرض الجديد للمعرض'
                  )}
                </button>
              </form>
            )}
          </div>
        )}
          </div>
        </div>
      )}

    </section>
  );
}
