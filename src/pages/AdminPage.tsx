import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, LogOut, Loader2, AlertCircle, Car as CarIcon,
  TrendingUp, TrendingDown, Package, DollarSign, Plus, Trash,
  Pencil, RotateCcw, ArrowRight, CheckCircle2, Eye, EyeOff, type LucideIcon,
} from 'lucide-react';
import { Car } from '../types';
import { fetchAllCars, markCarSold, markCarActive, deleteCar } from '../lib/carsService';
import { signInAdmin, signOutAdmin } from '../lib/authService';
import { computeStats } from '../lib/dashboardStats';

interface AdminPageProps {
  isAdmin: boolean;
  onDataChanged: () => void; // لإعلام AppRoot بإعادة تحميل السيارات العامة
}

export default function AdminPage({ isAdmin, onDataChanged }: AdminPageProps) {
  const navigate = useNavigate();

  // ===== حالة تسجيل الدخول =====
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState('');

  // ===== بيانات لوحة التحكم (كل السيارات بما فيها المباعة) =====
  const [allCars, setAllCars] = useState<Car[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null); // السيارة قيد المعالجة
  const [tab, setTab] = useState<'available' | 'sold'>('available');

  const stats = useMemo(() => computeStats(allCars), [allCars]);

  const loadData = async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      setAllCars(await fetchAllCars());
    } catch {
      setLoadError('تعذّر تحميل بيانات لوحة التحكم.');
    } finally {
      setIsLoading(false);
    }
  };

  // نحمّل البيانات فور تأكّد أن المشرف مسجّل دخوله
  useEffect(() => {
    if (isAdmin) loadData();
  }, [isAdmin]);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setAuthError('يرجى إدخال الإيميل وكلمة المرور.');
      return;
    }
    setIsLoggingIn(true);
    setAuthError('');
    try {
      await signInAdmin(email.trim(), password);
      // لا نحتاج فعل شيء: watchAdminAuth في AppRoot سيحدّث isAdmin تلقائياً
    } catch (err: any) {
      setAuthError(err.message || 'فشل تسجيل الدخول.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (!confirm('هل تريد تسجيل الخروج من لوحة التحكم؟')) return;
    await signOutAdmin();
    navigate('/');
  };

  // وضع علامة "بيعت" — تُخفى عن الزوار وتُحسب في الإحصائيات
  const handleMarkSold = async (car: Car) => {
    if (!confirm(`تأكيد بيع "${car.name}"؟\nسيُخفى العرض عن الزوار ويُحسب ضمن المبيعات.`)) return;
    setBusyId(car.id);
    try {
      await markCarSold(car.id);
      await loadData();
      onDataChanged();
    } catch (err: any) {
      alert(err.message || 'تعذّر تحديث حالة العرض.');
    } finally {
      setBusyId(null);
    }
  };

  // إرجاع سيارة مباعة إلى المعرض
  const handleRestore = async (car: Car) => {
    setBusyId(car.id);
    try {
      await markCarActive(car.id);
      await loadData();
      onDataChanged();
    } catch (err: any) {
      alert(err.message || 'تعذّر إعادة العرض.');
    } finally {
      setBusyId(null);
    }
  };

  // حذف نهائي — للأخطاء في الإدخال فقط
  const handleDelete = async (car: Car) => {
    if (!confirm(
      `حذف نهائي لـ "${car.name}"؟\n\n` +
      `تحذير: لا يمكن التراجع، ولن يُحسب ضمن المبيعات.\n` +
      `إن كانت السيارة قد بيعت، استخدم زر "بيعت" بدلاً من الحذف.`
    )) return;
    setBusyId(car.id);
    try {
      await deleteCar(car.id);
      await loadData();
      onDataChanged();
    } catch (err: any) {
      alert(err.message || 'تعذّر حذف العرض.');
    } finally {
      setBusyId(null);
    }
  };

  // ===================== شاشة تسجيل الدخول =====================
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0b0b0c] flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-[#101010] border border-white/10 rounded-lg p-8" dir="rtl">
          <div className="flex items-center gap-2 text-red-500 justify-center mb-6">
            <ShieldCheck className="w-6 h-6" />
            <h1 className="text-xl font-bold font-amiri">لوحة تحكم المشرف</h1>
          </div>

          <p className="text-sm text-white/60 text-center mb-6 font-amiri">
            سجّل الدخول للوصول إلى الإحصائيات وإدارة العروض
          </p>

          <div className="space-y-4">
            <input
              type="email"
              placeholder="البريد الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="filter-input text-center"
              dir="ltr"
              autoFocus
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="كلمة المرور"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                className="filter-input text-center px-12"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {authError && (
              <div className="text-red-500 text-xs text-center font-medium">{authError}</div>
            )}

            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white py-3 rounded-sm font-bold font-amiri text-sm transition-all flex items-center justify-center gap-2"
            >
              {isLoggingIn ? (
                <><Loader2 className="w-4 h-4 animate-spin" /><span>جاري الدخول...</span></>
              ) : 'الدخول'}
            </button>

            <Link
              to="/"
              className="block text-center text-xs text-white/40 hover:text-white/70 font-amiri pt-2 transition-colors"
            >
              العودة إلى الموقع
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ===================== لوحة التحكم =====================
  const shown = allCars.filter((c) =>
    tab === 'available' ? c.status === 'available' : c.status === 'sold'
  );

  return (
    <div className="min-h-screen bg-[#0b0b0c] text-[#f2efeb] font-sans">

      {/* الرأس */}
      <header className="border-b border-white/5 bg-[#0d0d0d]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between" dir="rtl">
          <div className="flex items-center gap-2 text-red-500">
            <ShieldCheck className="w-5 h-5" />
            <h1 className="text-lg sm:text-xl font-bold font-amiri">لوحة التحكم</h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-2 rounded-sm text-xs font-amiri transition-all"
            >
              <span>الموقع</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-amber-500/90 hover:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-2 rounded-sm text-xs font-amiri transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8" dir="rtl">

        {isLoading ? (
          <div className="flex flex-col items-center py-24 gap-3 text-white/60">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            <span className="font-amiri text-sm">جاري تحميل البيانات...</span>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <AlertCircle className="w-10 h-10 text-red-500/80" />
            <span className="font-amiri text-white/80">{loadError}</span>
            <button onClick={loadData} className="bg-red-600 hover:bg-red-700 text-white text-sm font-amiri py-2.5 px-6 rounded-sm">
              إعادة المحاولة
            </button>
          </div>
        ) : (
          <>
            {/* ===== بطاقات الإحصائيات ===== */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={CarIcon}
                label="العروض المعروضة"
                value={stats.availableCount}
                hint="متاحة للزوار الآن"
                color="text-amber-500"
              />
              <StatCard
                icon={CheckCircle2}
                label="العروض المباعة"
                value={stats.soldCount}
                hint={`${stats.soldThisMonth} هذا الشهر`}
                color="text-emerald-500"
              />
              <StatCard
                icon={Plus}
                label="أُضيفت هذا الشهر"
                value={stats.addedThisMonth}
                hint={
                  stats.addedChangePct === null
                    ? 'لا توجد بيانات للشهر الفائت'
                    : `${stats.addedLastMonth} الشهر الفائت`
                }
                change={stats.addedChangePct}
                color="text-blue-400"
              />
              <StatCard
                icon={DollarSign}
                label="القيمة الإجمالية"
                value={stats.totalValue}
                hint="مجموع أسعار المعروض (د.ل)"
                isCurrency
                color="text-red-500"
              />
            </div>

            {/* ===== تبويبات العروض ===== */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 border-b border-white/5">
              <div className="flex items-center gap-2">
                <TabButton active={tab === 'available'} onClick={() => setTab('available')}>
                  <Package className="w-4 h-4" />
                  <span>المعروضة ({stats.availableCount})</span>
                </TabButton>
                <TabButton active={tab === 'sold'} onClick={() => setTab('sold')}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>المباعة ({stats.soldCount})</span>
                </TabButton>
              </div>

              {/* الإضافة والتعديل تتمّان من نموذج الصفحة الرئيسية */}
              <Link
                to="/"
                className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold font-amiri py-2 px-4 rounded-sm transition-all mb-2"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة أو تعديل عرض</span>
              </Link>
            </div>

            {/* ===== جدول العروض ===== */}
            {shown.length === 0 ? (
              <div className="text-center py-20 text-white/40 font-amiri text-sm">
                {tab === 'available' ? 'لا توجد عروض معروضة حالياً.' : 'لم تُسجَّل أي مبيعات بعد.'}
              </div>
            ) : (
              <div className="space-y-3">
                {shown.map((car) => (
                  <div
                    key={car.id}
                    className="bg-[#101010] border border-white/5 hover:border-white/10 rounded-sm p-4 flex flex-wrap items-center gap-4 transition-all"
                  >
                    <img
                      src={car.image}
                      alt={car.name}
                      referrerPolicy="no-referrer"
                      className="w-20 h-14 object-cover rounded-sm shrink-0 bg-black"
                    />

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-white font-amiri truncate">{car.name}</h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-[11px] text-white/50">
                        <span>{car.year}</span>
                        <span className="text-red-500 font-bold">{car.price}</span>
                        {car.status === 'sold' && car.soldAt && (
                          <span className="text-emerald-500">
                            بيعت: {new Date(car.soldAt).toLocaleDateString('ar-LY')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* الإجراءات */}
                    <div className="flex items-center gap-2 shrink-0">
                      {busyId === car.id ? (
                        <Loader2 className="w-5 h-5 animate-spin text-amber-500 mx-4" />
                      ) : car.status === 'available' ? (
                        <>
                          <ActionBtn
                            onClick={() => handleMarkSold(car)}
                            title="وضع علامة: بيعت"
                            className="bg-emerald-600/90 hover:bg-emerald-600"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span className="hidden sm:inline">بيعت</span>
                          </ActionBtn>
                          <ActionBtn
                            onClick={() => handleDelete(car)}
                            title="حذف نهائي (خطأ في الإدخال)"
                            className="bg-red-600/90 hover:bg-red-600"
                          >
                            <Trash className="w-4 h-4" />
                          </ActionBtn>
                        </>
                      ) : (
                        <>
                          <ActionBtn
                            onClick={() => handleRestore(car)}
                            title="إرجاع العرض للمعرض"
                            className="bg-white/10 hover:bg-white/20"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span className="hidden sm:inline">إرجاع</span>
                          </ActionBtn>
                          <ActionBtn
                            onClick={() => handleDelete(car)}
                            title="حذف نهائي"
                            className="bg-red-600/90 hover:bg-red-600"
                          >
                            <Trash className="w-4 h-4" />
                          </ActionBtn>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* تنويه عن الفرق بين "بيعت" و"حذف" */}
            <div className="mt-8 bg-white/[0.03] border border-white/5 rounded-sm p-4 text-xs text-white/50 font-amiri leading-relaxed">
              <strong className="text-amber-500">ملاحظة:</strong> زر <strong className="text-emerald-500">"بيعت"</strong> يُخفي
              العرض عن الزوار ويحتفظ به في الإحصائيات كعملية بيع. أما <strong className="text-red-400">"حذف"</strong> فيزيل
              العرض نهائياً ولا يُحسب ضمن المبيعات — استخدمه فقط لتصحيح أخطاء الإدخال.
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ============ مكوّنات مساعدة ============

function StatCard({
  icon: Icon, label, value, hint, change, color, isCurrency,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  hint: string;
  change?: number | null;
  color: string;
  isCurrency?: boolean;
}) {
  return (
    <div className="bg-[#101010] border border-white/5 rounded-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <Icon className={`w-5 h-5 ${color}`} />
        {change !== undefined && change !== null && change !== 0 && (
          <span className={`flex items-center gap-0.5 text-[10px] font-bold ${
            change > 0 ? 'text-emerald-500' : 'text-red-400'
          }`}>
            {change > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(change)}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-white font-sans">
        {isCurrency ? value.toLocaleString() : value}
      </div>
      <div className="text-xs text-white/60 font-amiri mt-1">{label}</div>
      <div className="text-[10px] text-white/30 font-amiri mt-1">{hint}</div>
    </div>
  );
}

function TabButton({ active, onClick, children }: {
  active: boolean; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-3 text-xs font-bold font-amiri border-b-2 transition-all ${
        active
          ? 'text-amber-500 border-amber-500'
          : 'text-white/40 border-transparent hover:text-white/70'
      }`}
    >
      {children}
    </button>
  );
}

function ActionBtn({ onClick, title, className, children }: {
  onClick: () => void; title: string; className: string; children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex items-center gap-1.5 text-white text-xs font-bold font-amiri py-2 px-3 rounded-sm transition-all ${className}`}
    >
      {children}
    </button>
  );
}
