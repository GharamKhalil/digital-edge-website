import type { NextConfig } from "next";
import { legacyRedirects } from "./content/catalog/legacy";

const nextConfig: NextConfig = {
  // روابط الخدمات القديمة والمشاريع المفاهيمية المؤرشفة تُحوَّل تحويلًا دائمًا (308). المصدر: content/catalog/legacy.ts
  async redirects() {
    return legacyRedirects();
  },
};

export default nextConfig;
