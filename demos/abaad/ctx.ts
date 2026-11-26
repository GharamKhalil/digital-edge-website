'use client';
import { createContext, useContext, type RefObject } from 'react';
import type { DemoLang } from '../../features/portfolio/demoKit';
import type { L } from './data';
import type { Design } from './scenes';

export type UnitFilter = { project: string; kind: string; maxPrice: number; minArea: number; beds: number; baths: number; floors: number; garden: boolean; pool: boolean; available: boolean };
export const defaultUnitFilter: UnitFilter = { project: 'all', kind: 'all', maxPrice: 4_000_000, minArea: 0, beds: 0, baths: 0, floors: 0, garden: false, pool: false, available: false };

export type Booking = { id: string; project: string; unit: string; type: 'site' | 'virtual' | 'consult'; date: string; time: string; name: string; phone: string; email: string; notes: string; design?: Design | null; created: string; status: 'confirmed' | 'cancelled' };

export type AbaadCtx = {
  lang: DemoLang; t: (ar: string, en: string) => string; l: (x: L) => string; slug: string;
  route: string[]; query: URLSearchParams; go: (path: string) => void;
  fav: string[]; toggleFav: (id: string) => void;
  compare: string[]; toggleCompare: (id: string) => void; setCompare: (ids: string[]) => void;
  bookings: Booking[]; setBookings: (fn: (b: Booking[]) => Booking[]) => void;
  design: Design | null; setDesign: (d: Design | null) => void;
  unitPreset: Partial<UnitFilter> | null; setUnitPreset: (f: Partial<UnitFilter> | null) => void;
  scroller: RefObject<HTMLDivElement | null>;
  notify: (msg: string) => void;
  openDar: () => void;
};
export const Ctx = createContext<AbaadCtx | null>(null);
export const useAbaad = () => useContext(Ctx)!;
