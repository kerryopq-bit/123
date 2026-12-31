import type { FoodSubcategory, LocaleCode, LocalizedText } from '../types/guide';

export const FOOD_SUBCATEGORY_ORDER: FoodSubcategory[] = [
  'all-food',
  'local-snacks',
  'hotpot-dining',
  'cafe-dessert',
  'fast-late',
];

export const FOOD_SUBCATEGORY_LABELS: Record<FoodSubcategory, LocalizedText> = {
  'all-food': {
    'zh-TW': '全部美食',
    en: 'All Food',
    ja: 'すべて',
    ko: '전체 음식',
    vi: 'Tất cả món',
    th: 'อาหารทั้งหมด',
    tl: 'Lahat',
  },
  'local-snacks': {
    'zh-TW': '台灣在地小吃 / 麵食',
    en: 'Local Snacks & Noodles',
    ja: '屋台・麺類・ローカル',
    ko: '로컬 간식·면 요리',
    vi: 'Ăn vặt & Mì bản địa',
    th: 'สตรีทฟู้ดและบะหมี่',
    tl: 'Lokal na Meryenda & Noodles',
  },
  'hotpot-dining': {
    'zh-TW': '火鍋 / 燒肉 / 正餐',
    en: 'Hotpot, BBQ & Dining',
    ja: '火鍋・焼肉・定食',
    ko: '훠궈·고기구이·식사',
    vi: 'Lẩu, Nướng & Nhà hàng',
    th: 'หม้อไฟ ปิ้งย่าง & ร้านอาหาร',
    tl: 'Hotpot, BBQ & Kainan',
  },
  'cafe-dessert': {
    'zh-TW': '咖啡廳 / 飲料 / 甜點',
    en: 'Café, Tea & Desserts',
    ja: 'カフェ・ドリンク・甘味',
    ko: '카페·버블티·디저트',
    vi: 'Cà phê, Trà sữa & Tráng miệng',
    th: 'คาเฟ่ ชานม & ของหวาน',
    tl: 'Café, Milk Tea & Dessert',
  },
  'fast-late': {
    'zh-TW': '速食 / 宵夜 / 24小時',
    en: 'Fast Food & Late Night',
    ja: 'ファストフード・深夜・24H',
    ko: '패스트푸드·야식·24시간',
    vi: 'Đồ nhanh & Ăn đêm 24/7',
    th: 'ฟาสต์ฟู้ด & มื้อดึก 24 ชม.',
    tl: 'Fast Food & Late Night',
  },
};

export const FOOD_SUBCATEGORY_ARIA: Record<LocaleCode, string> = {
  'zh-TW': '美食細項分類',
  en: 'Food subcategories',
  ja: 'グルメ詳細カテゴリ',
  ko: '음식 세부 카테고리',
  vi: 'Phân loại ẩm thực',
  th: 'หมวดย่อยอาหาร',
  tl: 'Mga kategorya ng pagkain',
};
