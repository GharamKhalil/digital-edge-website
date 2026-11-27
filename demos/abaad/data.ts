// Abaad Real Estate — fictional sample data. Not real properties, prices or offers.
export type L = { ar: string; en: string };
export type Status = 'available' | 'reserved' | 'sold';
export type Kind = 'villa' | 'apartment' | 'duplex';
export type ProjectId = 'oasis' | 'ufuq' | 'gardens';

export type EstateProject = {
  id: ProjectId; name: L; city: L; district: L; status: L; statusKey: 'ready' | 'construction' | 'offplan';
  tagline: L; description: L; architecture: L; kinds: Kind[]; facilities: L[]; delivery: string;
  palette: readonly [string, string, string]; map: { x: number; y: number };
  hotspots: { id: string; label: L; info: L; pos: [number, number, number] }[];
};

export type Unit = {
  id: string; project: ProjectId; kind: Kind; name: L; price: number; area: number; land: number;
  beds: number; baths: number; floors: number; parking: number; garden: boolean; pool: boolean;
  status: Status; plot: [number, number]; orientation: L;
};

const F = (ar: string, en: string): L => ({ ar, en });

export const facilities = {
  park: F('حدائق مركزية', 'Central parks'), walk: F('مسارات مشي', 'Walking trails'), play: F('مناطق ألعاب', 'Playgrounds'),
  gym: F('نادٍ رياضي', 'Fitness club'), pool: F('مسبح مشترك', 'Shared pool'), mosque: F('مسجد', 'Mosque'),
  retail: F('مركز تجاري', 'Retail plaza'), security: F('حراسة 24/7', '24/7 security'), parking: F('مواقف مظللة', 'Shaded parking'),
  courts: F('ملاعب رياضية', 'Sports courts'), lounge: F('صالة سكان', 'Residents’ lounge'), school: F('مدرسة قريبة', 'Nearby school'),
};

export const projects: EstateProject[] = [
  {
    id: 'oasis', name: F('الواحة السكنية', 'Al Waha Residences'), city: F('الرياض', 'Riyadh'), district: F('حي الياسمين (افتراضي)', 'Al Yasmin (fictional)'),
    status: F('قيد الإنشاء', 'Under construction'), statusKey: 'construction', delivery: '2027 Q4',
    tagline: F('فلل بأفنية داخلية تحتضن الظل والضوء.', 'Courtyard villas that embrace shade and light.'),
    description: F('مجمع فلل خاص بمساحات خضراء واسعة وشوارع داخلية هادئة، مستوحى من البيوت النجدية بأفنيتها الداخلية وواجهاتها الحجرية.', 'A private villa community with generous green space and calm internal streets, inspired by Najdi courtyard homes and stone façades.'),
    architecture: F('نجدي معاصر: حجر طبيعي، أفنية، فتحات عميقة.', 'Contemporary Najdi: natural stone, courtyards, deep openings.'),
    kinds: ['villa'], palette: ['#D9C7A7', '#8C6D4A', '#35433D'], map: { x: 62, y: 38 },
    facilities: [facilities.park, facilities.walk, facilities.play, facilities.gym, facilities.mosque, facilities.security, facilities.courts],
    hotspots: [
      { id: 'entrance', label: F('المدخل الرئيسي', 'Main entrance'), info: F('بوابة حجرية مع ممر مظلل وحراسة.', 'A stone gateway with a shaded drive and security.'), pos: [0, 1.2, 4.2] },
      { id: 'garden', label: F('الحديقة', 'Garden'), info: F('حديقة خاصة بمساحة 120 م² وأشجار محلية.', 'A 120 m² private garden with native trees.'), pos: [-3.2, .5, 2.4] },
      { id: 'pool', label: F('المسبح', 'Pool'), info: F('مسبح خارجي 4×9 م مع سطح خشبي.', 'A 4×9 m outdoor pool with timber deck.'), pos: [3.1, .3, 2.3] },
      { id: 'parking', label: F('المواقف', 'Parking'), info: F('موقفان مظللان ومدخل خدمة.', 'Two shaded bays and a service entry.'), pos: [3.6, .6, -1.8] },
    ],
  },
  {
    id: 'ufuq', name: F('أفق ريزيدنس', 'Ufuq Residence'), city: F('جدة', 'Jeddah'), district: F('الكورنيش الشمالي (افتراضي)', 'North Corniche (fictional)'),
    status: F('جاهز للسكن', 'Ready to move in'), statusKey: 'ready', delivery: '2025',
    tagline: F('شقق بإطلالة أفقية على البحر.', 'Apartments with a horizon view of the sea.'),
    description: F('برج سكني بشرفات عميقة وواجهات زجاجية مظللة بمشربيات معدنية، وطابق مرافق علوي.', 'A residential tower with deep balconies, glass façades shaded by metal mashrabiya and a sky-level amenity floor.'),
    architecture: F('حجازي حديث: مشربيات، شرفات، تهوية طبيعية.', 'Modern Hijazi: mashrabiya, balconies, natural ventilation.'),
    kinds: ['apartment', 'duplex'], palette: ['#E9E2D6', '#A78A60', '#1C2522'], map: { x: 18, y: 58 },
    facilities: [facilities.pool, facilities.gym, facilities.lounge, facilities.parking, facilities.security, facilities.retail],
    hotspots: [
      { id: 'entrance', label: F('الردهة', 'Lobby'), info: F('ردهة بارتفاع مزدوج واستقبال.', 'A double-height lobby with concierge.'), pos: [0, .8, 2.3] },
      { id: 'pool', label: F('مسبح السطح', 'Sky pool'), info: F('مسبح لا متناهي في الطابق الأخير.', 'An infinity pool on the top floor.'), pos: [0, 7.6, 0] },
      { id: 'garden', label: F('حديقة المنصة', 'Podium garden'), info: F('حديقة على سطح المنصة للسكان.', 'A residents’ garden on the podium roof.'), pos: [-2.6, 1.6, 1.2] },
      { id: 'parking', label: F('المواقف', 'Parking'), info: F('ثلاثة طوابق مواقف تحت الأرض.', 'Three basement parking levels.'), pos: [2.6, .3, 1.6] },
    ],
  },
  {
    id: 'gardens', name: F('حدائق أبعاد', 'Abaad Gardens'), city: F('الخبر', 'Al Khobar'), district: F('حي العقربية (افتراضي)', 'Al Aqrabiyah (fictional)'),
    status: F('على الخارطة', 'Off-plan'), statusKey: 'offplan', delivery: '2028 Q2',
    tagline: F('دوبلكسات وشقق حول حديقة مركزية.', 'Duplexes and apartments around a central park.'),
    description: F('حي متوسط الكثافة بمبانٍ منخفضة وأسطح خضراء ومسارات مشي متصلة بحديقة مركزية.', 'A mid-density neighbourhood of low-rise buildings, green roofs and walking paths joined to a central park.'),
    architecture: F('سعودي معاصر: كتل بيضاء، أسطح خضراء، ظلال خشبية.', 'Saudi contemporary: white masses, green roofs, timber shading.'),
    kinds: ['duplex', 'apartment'], palette: ['#F5F1E8', '#C8B69E', '#556B4F'], map: { x: 78, y: 70 },
    facilities: [facilities.park, facilities.walk, facilities.play, facilities.school, facilities.retail, facilities.parking],
    hotspots: [
      { id: 'entrance', label: F('المدخل', 'Entrance'), info: F('مدخل مشاة مظلل بأشجار النخيل.', 'A palm-lined pedestrian entrance.'), pos: [0, .6, 3.6] },
      { id: 'garden', label: F('الحديقة المركزية', 'Central park'), info: F('حديقة 6,000 م² بمسارات مشي.', 'A 6,000 m² park with trails.'), pos: [0, .3, 0] },
      { id: 'pool', label: F('النادي العائلي', 'Family club'), info: F('مسبح أطفال ونادٍ عائلي.', 'Kids’ pool and family club.'), pos: [3, .6, -2.4] },
      { id: 'parking', label: F('المواقف', 'Parking'), info: F('مواقف محيطية لإبقاء الداخل للمشاة.', 'Perimeter parking keeps the core pedestrian.'), pos: [-3.4, .3, -2.6] },
    ],
  },
];

const ori = [F('شمالية', 'North'), F('جنوبية', 'South'), F('شرقية', 'East'), F('غربية', 'West')];
const st: Status[] = ['available', 'available', 'reserved', 'available', 'sold', 'available', 'reserved', 'available'];

function make(): Unit[] {
  const out: Unit[] = [];
  // Oasis villas: 4 x 3 grid in the masterplan
  for (let i = 0; i < 12; i++) {
    const big = i % 3 === 0; const beds = big ? 6 : i % 2 ? 4 : 5;
    out.push({ id: 'OA-V' + String(i + 1).padStart(2, '0'), project: 'oasis', kind: 'villa', name: F(`فيلا ${big ? 'الواحة الكبرى' : 'الفناء'} ${i + 1}`, `${big ? 'Grand Oasis' : 'Courtyard'} Villa ${i + 1}`),
      price: (big ? 3_450_000 : 2_380_000) + (i * 47_000), area: big ? 540 : 380 + (i % 4) * 22, land: big ? 720 : 500 + (i % 3) * 30,
      beds, baths: beds + 1, floors: big ? 3 : 2, parking: big ? 3 : 2, garden: true, pool: big || i % 4 === 1,
      status: st[i % st.length], plot: [i % 4, Math.floor(i / 4)], orientation: ori[i % 4] });
  }
  // Ufuq apartments & sky duplexes
  for (let i = 0; i < 8; i++) {
    const duplex = i >= 6; const beds = duplex ? 4 : 1 + (i % 3);
    out.push({ id: 'UF-' + (duplex ? 'D' : 'A') + String(i + 1).padStart(2, '0'), project: 'ufuq', kind: duplex ? 'duplex' : 'apartment',
      name: duplex ? F(`دوبلكس السماء ${i - 5}`, `Sky Duplex ${i - 5}`) : F(`شقة الأفق ${i + 1}`, `Horizon Apartment ${i + 1}`),
      price: duplex ? 2_950_000 + i * 30_000 : 690_000 + beds * 260_000 + i * 18_000, area: duplex ? 320 : 85 + beds * 42, land: 0,
      beds, baths: duplex ? 5 : beds + (beds > 1 ? 1 : 0), floors: duplex ? 2 : 1, parking: duplex ? 2 : 1, garden: false, pool: duplex,
      status: st[(i + 3) % st.length], plot: [i % 4, 4], orientation: ori[(i + 1) % 4] });
  }
  // Gardens duplexes & apartments
  for (let i = 0; i < 8; i++) {
    const duplex = i % 2 === 0; const beds = duplex ? 3 + (i % 3 === 0 ? 1 : 0) : 2 + (i % 3 === 1 ? 1 : 0);
    out.push({ id: 'GA-' + (duplex ? 'D' : 'A') + String(i + 1).padStart(2, '0'), project: 'gardens', kind: duplex ? 'duplex' : 'apartment',
      name: duplex ? F(`دوبلكس الحديقة ${i + 1}`, `Garden Duplex ${i + 1}`) : F(`شقة البستان ${i + 1}`, `Orchard Apartment ${i + 1}`),
      price: duplex ? 1_540_000 + i * 36_000 : 820_000 + i * 24_000, area: duplex ? 245 + i * 6 : 135 + i * 5, land: duplex ? 210 : 0,
      beds, baths: beds + 1, floors: duplex ? 2 : 1, parking: duplex ? 2 : 1, garden: duplex, pool: false,
      status: st[(i + 5) % st.length], plot: [i % 4, 5 + Math.floor(i / 4)], orientation: ori[(i + 2) % 4] });
  }
  return out;
}
export const units: Unit[] = make();
export const unitById = (id: string) => units.find(u => u.id === id);
export const projectById = (id: string) => projects.find(p => p.id === id);

export const kindLabel: Record<Kind, L> = { villa: F('فيلا', 'Villa'), apartment: F('شقة', 'Apartment'), duplex: F('دوبلكس', 'Duplex') };
export const statusLabel: Record<Status, L> = { available: F('متاح', 'Available'), reserved: F('محجوز', 'Reserved'), sold: F('غير متاح', 'Unavailable') };
export const statusColor: Record<Status, string> = { available: '#3E9B5F', reserved: '#E08A2E', sold: '#8E9491' };

/** Villa room programme used by the exploded model, plans and tour. Coordinates in metres, origin centre. */
export type Room = { id: string; name: L; floor: number; x: number; z: number; w: number; d: number; color: string };
export const villaRooms: Room[] = [
  { id: 'majlis', name: F('المجلس', 'Majlis'), floor: 0, x: -3.5, z: 2, w: 5, d: 4, color: '#D9C7A7' },
  { id: 'living', name: F('المعيشة', 'Living room'), floor: 0, x: 2, z: 2, w: 6, d: 4, color: '#E7DCC8' },
  { id: 'kitchen', name: F('المطبخ', 'Kitchen'), floor: 0, x: 2.5, z: -2.2, w: 5, d: 4.4, color: '#CFC2AE' },
  { id: 'dining', name: F('الطعام', 'Dining'), floor: 0, x: -2.5, z: -2.2, w: 5, d: 4.4, color: '#E2D3BA' },
  { id: 'master', name: F('غرفة النوم الرئيسية', 'Master bedroom'), floor: 1, x: -2.5, z: 1.8, w: 5.6, d: 4.4, color: '#D7CDBF' },
  { id: 'kids1', name: F('غرفة الأطفال 1', 'Kids room 1'), floor: 1, x: 2.8, z: 1.8, w: 4.8, d: 4.4, color: '#CBD5C8' },
  { id: 'kids2', name: F('غرفة الأطفال 2', 'Kids room 2'), floor: 1, x: 2.8, z: -2.2, w: 4.8, d: 3.6, color: '#D5D9C9' },
  { id: 'bath', name: F('الحمام', 'Bathroom'), floor: 1, x: -3.6, z: -2.2, w: 3.4, d: 3.6, color: '#D9E2E3' },
  { id: 'family', name: F('صالة العائلة', 'Family lounge'), floor: 1, x: -.3, z: -2.2, w: 3.4, d: 3.6, color: '#E3D9C6' },
  { id: 'terrace', name: F('الشرفة', 'Terrace'), floor: 2, x: -1.5, z: 0, w: 7, d: 6, color: '#C8B69E' },
  { id: 'laundry', name: F('غرفة الغسيل', 'Laundry'), floor: 2, x: 3.5, z: 0, w: 3, d: 4, color: '#D0D0CC' },
];

export const tourRooms: { id: string; name: L; pos: [number, number]; links: string[]; color: string }[] = [
  { id: 'entrance', name: F('المدخل', 'Entrance'), pos: [0, 8], links: ['living', 'garden'], color: '#D9C7A7' },
  { id: 'living', name: F('غرفة المعيشة', 'Living room'), pos: [0, 0], links: ['entrance', 'kitchen', 'dining', 'master', 'balcony'], color: '#E7DCC8' },
  { id: 'kitchen', name: F('المطبخ', 'Kitchen'), pos: [8, 0], links: ['living', 'dining'], color: '#CFC2AE' },
  { id: 'dining', name: F('غرفة الطعام', 'Dining room'), pos: [8, -8], links: ['kitchen', 'living'], color: '#E2D3BA' },
  { id: 'master', name: F('غرفة النوم الرئيسية', 'Master bedroom'), pos: [-8, 0], links: ['living', 'bath', 'kids'], color: '#D7CDBF' },
  { id: 'kids', name: F('غرفة الأطفال', 'Kids room'), pos: [-8, -8], links: ['master', 'bath'], color: '#CBD5C8' },
  { id: 'bath', name: F('الحمام', 'Bathroom'), pos: [-16, 0], links: ['master', 'kids'], color: '#D9E2E3' },
  { id: 'garden', name: F('الحديقة', 'Garden'), pos: [8, 8], links: ['entrance', 'balcony'], color: '#9DB08A' },
  { id: 'balcony', name: F('الشرفة', 'Balcony'), pos: [0, -8], links: ['living', 'garden'], color: '#C8B69E' },
];
