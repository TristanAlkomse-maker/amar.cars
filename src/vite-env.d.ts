/// <reference types="vite/client" />

// تعريف أنواع متغيرات البيئة التي نستخدمها في المشروع
// هذا يجعل TypeScript يتعرّف على import.meta.env بشكل صحيح
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
