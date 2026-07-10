import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import CarsPage from './pages/CarsPage';
import AdminPage from './pages/AdminPage';
import CarDetailsModal from './components/CarDetailsModal';
import { fetchCars, addCar, updateCar, deleteCar } from './lib/carsService';
import { isAdminLoggedIn, watchAdminAuth } from './lib/authService';
import { Car as CarType } from './types';

// ==========================================================================
// AppRoot: يحمل الحالة المشتركة بين كل الصفحات (السيارات، حالة المشرف)
// ويتولّى التوجيه (routing). كل صفحة تستقبل ما تحتاجه كـ props.
// ==========================================================================
export default function AppRoot() {
  const [cars, setCars] = useState<CarType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // السيارة المعروضة في نافذة التفاصيل — مشتركة بين الصفحتين
  const [selectedCar, setSelectedCar] = useState<CarType | null>(null);

  const loadCars = async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      setCars(await fetchCars());
    } catch {
      setLoadError('تعذّر تحميل السيارات. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadCars(); }, []);

  // مراقبة جلسة المشرف (دخول/خروج) لتحديث الواجهة فوراً
  useEffect(() => {
    isAdminLoggedIn().then(setIsAdmin);
    return watchAdminAuth(setIsAdmin);
  }, []);

  const handleAddCar = async (newCar: CarType) => {
    const saved = await addCar(newCar);
    setCars((prev) => [saved, ...prev]);
  };

  const handleDeleteCar = async (id: string) => {
    await deleteCar(id);
    setCars((prev) => prev.filter((c) => c.id !== id));
  };

  const handleUpdateCar = async (updated: CarType) => {
    const saved = await updateCar(updated);
    setCars((prev) => prev.map((c) => (c.id === saved.id ? saved : c)));
  };

  return (
    <BrowserRouter>
      {/* نافذة تفاصيل السيارة — تظهر فوق أي صفحة */}
      <CarDetailsModal car={selectedCar} onClose={() => setSelectedCar(null)} />

      <Routes>
        {/* الصفحة الرئيسية */}
        <Route
          path="/"
          element={
            <App
              cars={cars}
              isLoading={isLoading}
              loadError={loadError}
              onRetry={loadCars}
              isAdmin={isAdmin}
              onSelectCar={setSelectedCar}
              onAddCar={handleAddCar}
              onUpdateCar={handleUpdateCar}
              onDeleteCar={handleDeleteCar}
            />
          }
        />

        {/* صفحة العروض — رابط قابل للمشاركة */}
        <Route
          path="/cars"
          element={
            <CarsPage
              cars={cars}
              isLoading={isLoading}
              loadError={loadError}
              onRetry={loadCars}
              isAdmin={isAdmin}
              onSelectCar={setSelectedCar}
              onDeleteCar={handleDeleteCar}
            />
          }
        />
        {/* لوحة التحكم — صفحة مستقلة */}
        <Route
          path="/admin"
          element={<AdminPage isAdmin={isAdmin} onDataChanged={loadCars} />}
        />
      </Routes>
    </BrowserRouter>
  );
}
