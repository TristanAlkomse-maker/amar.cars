export interface Car {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  priceNumber: number;
  tagline: string;
  category: string;
  engine: string;
  horsepower: number;
  topSpeed: number; // in mph
  acceleration?: string; // "0-60 mph" time (e.g., "2.8s")
  price: string;
  description: string;
  image: string; // high-quality stock photo or descriptive card visual representation
  images?: string[]; // Multiple images for the car offer
  accentColor: string; // Tailwind hex or class color for theme matching
  features: string[];
  importCountry: string;
  video?: string;
  mileage?: string;
  transmission?: 'أتوماتيك' | 'يدوي';
  fuelType?: 'بنزين' | 'نافطه' | 'كهرباء';
}

export interface Booking {
  id: string;
  carId: string;
  carName: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  licenseNumber: string;
  ticketNumber: string;
  status: 'confirmed' | 'pending' | 'cancelled';
}

export interface Metric {
  id: string;
  label: string;
  value: number;
  suffix: string;
  iconName: string;
  subIconName: string;
}
