/**
 * Central configuration for Ferrary Hotel Taipei Guide.
 *
 * [修改櫃檯登入帳號密碼 / Staff Login Credentials]
 * 下方 staffAuth 為前端展示用的預設帳號與密碼（目前以 localStorage 模擬）。
 * 若要修改測試帳號密碼，直接更改 username 與 password 欄位即可；
 * 未來正式上線時，建議改為串接 Firebase Authentication 或 Supabase Auth。
 */
export const HOTEL_CONFIG = {
  brandTitle: 'Ferrary Guide',
  hotelNameZh: '華麗大飯店',
  hotelNameEn: 'Ferrary Hotel Taipei',
  addressZh: '台北市萬華區康定路 41 號',
  addressEn: 'No. 41, Kangding Rd., Wanhua District, Taipei 108',
  mapsQuery: 'Ferrary Hotel No. 41 Kangding Rd Wanhua District Taipei',
  frontDeskPhoneHint: 'Dial 0 or 9',
  heroImageUrl: '/src/assets/images/hero_ximending_evening_1797712421038.jpg',
  // Staff Admin Login (frontend local simulation — replace with Firebase/Supabase Auth for production)
  staffAuth: {
    username: 'admin',
    password: 'ferrary2026',
  },
  // Support / Tip Jar placeholders (replace with real Buy Me a Coffee / Ko-fi URLs)
  buyMeACoffeeUrl: 'https://www.buymeacoffee.com/YOUR_HANDLE',
  koFiUrl: 'https://ko-fi.com/YOUR_HANDLE',
} as const;
