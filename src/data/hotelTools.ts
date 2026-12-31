import type { LocaleCode, LocalizedText } from '../types/guide';
import type { TargetCurrencyCode } from '../utils/currencyUtils';

/**
 * Editable Hotel Info placeholders for Ferrary Hotel Taipei.
 * Replace Wi-Fi SSID, password, front desk phone, and breakfast hours with your real values.
 */
export const HOTEL_INFO_DETAILS = {
  wifiName: 'Ferrary_Guest_WiFi',
  wifiPassword: 'Ask Front Desk',
  wifiIsPlaceholder: true,
  checkOutTime: '12:00',
  roomPhoneExt: '0 / 9',
  hotelPhone: '+886-2-2381-XXXX',
  breakfastPlaceholder: {
    'zh-TW': '請洽一樓櫃檯確認早餐時段與供應地點（可於 src/data/hotelTools.ts 修改）',
    en: 'Please confirm breakfast hours & floor at 1F Front Desk (editable in src/data/hotelTools.ts)',
    ja: '朝食時間・会場は1階フロントでご確認ください（src/data/hotelTools.tsで編集可）',
    ko: '조식 시간 및 장소는 1층 프런트에 문의하세요 (src/data/hotelTools.ts에서 수정 가능)',
    vi: 'Vui lòng xác nhận giờ và địa điểm ăn sáng tại quầy lễ tân tầng 1',
    th: 'โปรดสอบถามเวลาและสถานที่อาหารเช้าที่เคาน์เตอร์ชั้น 1',
    tl: 'Kumpirmahin ang oras at lugar ng almusal sa 1F Front Desk',
  } satisfies LocalizedText,
};

export interface DeskRequestCard {
  id: string;
  zhText: string;
  pinyin: string;
  meaning: LocalizedText;
}

/**
 * "Show to Front Desk" quick cards — huge Traditional Chinese + guest mother tongue.
 */
export const DESK_REQUEST_CARDS: DeskRequestCard[] = [
  {
    id: 'extra-pillow',
    zhText: '請幫我加一顆枕頭',
    pinyin: 'Qǐng bāng wǒ jiā yī kē zhěntou',
    meaning: {
      'zh-TW': '請幫我加一顆枕頭',
      en: 'Extra Pillow, please',
      ja: '枕を1つ追加してください',
      ko: '베개 하나 더 부탁드립니다',
      vi: 'Cho tôi xin thêm 1 cái gối',
      th: 'ขอหมอนเพิ่ม 1 ใบครับ/ค่ะ',
      tl: 'Pahingi po ng extra pillow',
    },
  },
  {
    id: 'extra-blanket',
    zhText: '請幫我加一條棉被',
    pinyin: 'Qǐng bāng wǒ jiā yī tiáo miánbèi',
    meaning: {
      'zh-TW': '請幫我加一條棉被',
      en: 'Extra Blanket, please',
      ja: '毛布・掛け布団を1枚追加してください',
      ko: '이불 한 채 더 부탁드립니다',
      vi: 'Cho tôi xin thêm 1 cái chăn',
      th: 'ขอผ้าห่มเพิ่ม 1 ผืนครับ/ค่ะ',
      tl: 'Pahingi po ng extra blanket',
    },
  },
  {
    id: 'bottled-water',
    zhText: '請給我幾瓶礦泉水',
    pinyin: 'Qǐng gěi wǒ jǐ píng kuàngquánshuǐ',
    meaning: {
      'zh-TW': '請給我幾瓶礦泉水',
      en: 'Bottled Water, please',
      ja: 'お水（ペットボトル）を数本いただけますか',
      ko: '생수 몇 병 부탁드립니다',
      vi: 'Cho tôi xin vài chai nước suối',
      th: 'ขอน้ำดื่มขวดเพิ่มหน่อยครับ/ค่ะ',
      tl: 'Pahingi po ng bottled water',
    },
  },
  {
    id: 'room-cleaning',
    zhText: '我需要房間打掃',
    pinyin: 'Wǒ xūyào fángjiān dǎsǎo',
    meaning: {
      'zh-TW': '我需要房間打掃',
      en: 'Room Cleaning, please',
      ja: 'お部屋の清掃をお願いします',
      ko: '객실 청소 부탁드립니다',
      vi: 'Tôi cần dọn phòng',
      th: 'ขอทำความสะอาดห้องพักครับ/ค่ะ',
      tl: 'Kailangan po ng room cleaning',
    },
  },
  {
    id: 'extra-towels',
    zhText: '我想要加購/更換毛巾',
    pinyin: 'Wǒ xiǎng yào jiāgòu / gēnghuàn máojīn',
    meaning: {
      'zh-TW': '我想要加購 / 更換毛巾',
      en: 'Extra / Fresh Towels, please',
      ja: 'タオルの交換・追加をお願いします',
      ko: '수건 교체 또는 추가 부탁드립니다',
      vi: 'Tôi muốn đổi / thêm khăn tắm',
      th: 'ขอเปลี่ยน / ขอผ้าเช็ดตัวเพิ่มครับ/ค่ะ',
      tl: 'Gusto ko po ng extra / bagong towels',
    },
  },
  {
    id: 'luggage-storage',
    zhText: '我想寄放行李',
    pinyin: 'Wǒ xiǎng jìfàng xínglǐ',
    meaning: {
      'zh-TW': '我想寄放行李',
      en: 'Luggage Storage, please',
      ja: '荷物を預けたいです',
      ko: '짐을 맡기고 싶습니다',
      vi: 'Tôi muốn gửi hành lý',
      th: 'ขอฝากกระเป๋าเดินทางครับ/ค่ะ',
      tl: 'Gusto ko po mag-iwan ng luggage',
    },
  },
  {
    id: 'call-taxi',
    zhText: '請幫我叫計程車',
    pinyin: 'Qǐng bāng wǒ jiào jìchéngchē',
    meaning: {
      'zh-TW': '請幫我叫計程車',
      en: 'Please call a Taxi',
      ja: 'タクシーを呼んでください',
      ko: '택시를 불러 주세요',
      vi: 'Vui lòng gọi giúp tôi taxi',
      th: 'ช่วยเรียกแท็กซี่ให้หน่อยครับ/ค่ะ',
      tl: 'Pwede po magpatawag ng taxi?',
    },
  },
  {
    id: 'wifi-ac-help',
    zhText: '房間 Wi-Fi / 冷氣有問題',
    pinyin: 'Fángjiān Wi-Fi / lěngqì yǒu wèntí',
    meaning: {
      'zh-TW': '房間 Wi-Fi / 冷氣有問題',
      en: 'Need help with Wi-Fi / AC',
      ja: '部屋のWi-Fi／エアコンに不具合があります',
      ko: '객실 Wi-Fi / 에어컨에 문제가 있습니다',
      vi: 'Wi-Fi / điều hòa trong phòng gặp sự cố',
      th: 'Wi-Fi / แอร์ในห้องมีปัญหาครับ/ค่ะ',
      tl: 'May problema po ang Wi-Fi / AC sa kwarto',
    },
  },
];

export interface HotelToolsStrings {
  deskButton: string;
  deskModalTitle: string;
  deskModalSubtitle: string;
  hotelInfoButton: string;
  hotelInfoTitle: string;
  hotelInfoSubtitle: string;
  wifiLabel: string;
  wifiPasswordLabel: string;
  copyLabel: string;
  copiedLabel: string;
  checkOutLabel: string;
  checkOutValue: string;
  phoneExtLabel: string;
  hotelPhoneLabel: string;
  breakfastLabel: string;
  editPlaceholderNote: string;
  currencyButton: string;
  currencyTitle: string;
  currencySubtitle: string;
  twdInputLabel: string;
  quickAmountsLabel: string;
  currencyDisclaimer: string;
  currencyNames: Record<TargetCurrencyCode, string>;
}

export const HOTEL_TOOLS_STRINGS: Record<LocaleCode, HotelToolsStrings> = {
  'zh-TW': {
    deskButton: '給櫃檯看',
    deskModalTitle: '給櫃檯看需求卡',
    deskModalSubtitle: '點擊任一卡片即可全螢幕放大顯示，直接出示給櫃檯人員看。',
    hotelInfoButton: 'Wi-Fi・飯店資訊',
    hotelInfoTitle: '華麗大飯店資訊與房間 Wi-Fi',
    hotelInfoSubtitle: '房間專屬 Wi-Fi 查詢、退房時間、櫃檯分機與早餐資訊',
    wifiLabel: 'Wi-Fi 名稱 (SSID)',
    wifiPasswordLabel: 'Wi-Fi 密碼',
    copyLabel: '複製',
    copiedLabel: '已複製',
    checkOutLabel: '退房時間',
    checkOutValue: '中午 12:00 前',
    phoneExtLabel: '房內直撥櫃檯分機',
    hotelPhoneLabel: '飯店聯絡電話',
    breakfastLabel: '早餐時間',
    editPlaceholderNote: '若連線異常或需要協助，請直接撥打房內分機 0 / 9 或洽詢一樓櫃檯。',
    currencyButton: '匯率換算',
    currencyTitle: '簡易匯率換算',
    currencySubtitle: '輸入台幣 (TWD) 金額，即時換算常見外幣參考值。',
    twdInputLabel: '台幣金額 (TWD)',
    quickAmountsLabel: '常用金額',
    currencyDisclaimer: '此為靜態參考匯率，約略估算僅供參考，實際金額請以刷卡銀行或換匯所公告為準。',
    currencyNames: {
      USD: '美金',
      JPY: '日圓',
      KRW: '韓元',
      THB: '泰銖',
      VND: '越南盾',
      PHP: '菲律賓披索',
    },
  },
  en: {
    deskButton: 'Show to Desk',
    deskModalTitle: 'Show to Front Desk Cards',
    deskModalSubtitle: 'Tap any request card to display huge Traditional Chinese text for staff.',
    hotelInfoButton: 'Wi-Fi & Info',
    hotelInfoTitle: 'Ferrary Hotel Info & Room Wi-Fi',
    hotelInfoSubtitle: 'Private room Wi-Fi lookup, check-out time, front desk extensions, and breakfast note.',
    wifiLabel: 'Wi-Fi Name (SSID)',
    wifiPasswordLabel: 'Wi-Fi Password',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    checkOutLabel: 'Check-out Time',
    checkOutValue: '12:00 Noon',
    phoneExtLabel: 'In-room Front Desk Ext.',
    hotelPhoneLabel: 'Hotel Phone',
    breakfastLabel: 'Breakfast Hours',
    editPlaceholderNote: 'Need help connecting to Wi-Fi? Dial 0 or 9 from your room phone or visit 1F Front Desk.',
    currencyButton: 'Currency',
    currencyTitle: 'Quick Currency Estimator',
    currencySubtitle: 'Enter a TWD amount to see approximate values in 6 currencies.',
    twdInputLabel: 'Amount in TWD',
    quickAmountsLabel: 'Quick presets',
    currencyDisclaimer: 'Static approximate rates for reference only. Actual charges follow your bank or exchange counter.',
    currencyNames: {
      USD: 'US Dollar',
      JPY: 'Japanese Yen',
      KRW: 'Korean Won',
      THB: 'Thai Baht',
      VND: 'Vietnamese Dong',
      PHP: 'Philippine Peso',
    },
  },
  ja: {
    deskButton: 'フロントに見せる',
    deskModalTitle: 'フロント用リクエストカード',
    deskModalSubtitle: 'カードをタップすると大きな繁体字で表示され、そのまま見せて伝えられます。',
    hotelInfoButton: 'Wi-Fi・館内案内',
    hotelInfoTitle: '華麗大飯店 館内案内・客室Wi-Fi',
    hotelInfoSubtitle: '客室専用Wi-Fi照会・チェックアウト・内線番号・朝食のご案内。',
    wifiLabel: 'Wi-Fi 名 (SSID)',
    wifiPasswordLabel: 'Wi-Fi パスワード',
    copyLabel: 'コピー',
    copiedLabel: 'コピー済',
    checkOutLabel: 'チェックアウト',
    checkOutValue: '正午 12:00',
    phoneExtLabel: '客室内線（フロント）',
    hotelPhoneLabel: '代表電話',
    breakfastLabel: '朝食時間',
    editPlaceholderNote: 'Wi-Fiに接続できない場合は、客室内線 0 / 9 または1階フロントまでお知らせください。',
    currencyButton: '両替換算',
    currencyTitle: 'かんたん通貨換算',
    currencySubtitle: '台湾ドル (TWD) を入力すると各通貨の目安を表示します。',
    twdInputLabel: '金額 (TWD)',
    quickAmountsLabel: 'よく使う金額',
    currencyDisclaimer: '固定の参考レートです（目安）。実際のレートはカード会社や両替所でご確認ください。',
    currencyNames: {
      USD: '米ドル',
      JPY: '日本円',
      KRW: '韓国ウォン',
      THB: 'タイバーツ',
      VND: 'ベトナムドン',
      PHP: 'フィリピンペソ',
    },
  },
  ko: {
    deskButton: '프런트에 보여주기',
    deskModalTitle: '프런트 요청 카드',
    deskModalSubtitle: '카드를 누르면 큰 번체 중국어로 확대되어 직원에게 바로 보여줄 수 있습니다.',
    hotelInfoButton: 'Wi-Fi · 호텔정보',
    hotelInfoTitle: '페라리 호텔 정보 & 객실 Wi-Fi',
    hotelInfoSubtitle: '객실 전용 Wi-Fi 조회, 체크아웃 시간, 프런트 내선, 조식 안내입니다.',
    wifiLabel: 'Wi-Fi 이름 (SSID)',
    wifiPasswordLabel: 'Wi-Fi 비밀번호',
    copyLabel: '복사',
    copiedLabel: '복사됨',
    checkOutLabel: '체크아웃',
    checkOutValue: '정오 12:00',
    phoneExtLabel: '객실 내 프런트 내선',
    hotelPhoneLabel: '호텔 전화번호',
    breakfastLabel: '조식 시간',
    editPlaceholderNote: 'Wi-Fi 연결이 원활하지 않다면 객실 내선 0 / 9 또는 1층 프런트로 문의해 주세요.',
    currencyButton: '환율 계산',
    currencyTitle: '간편 환율 계산기',
    currencySubtitle: '대만달러(TWD) 금액을 입력하면 대략적인 환산 금액을 보여줍니다.',
    twdInputLabel: '대만달러 금액 (TWD)',
    quickAmountsLabel: '빠른 금액',
    currencyDisclaimer: '단순 참고용 고정 환율입니다. 실제 결제 금액은 카드사·환전소 기준을 따릅니다.',
    currencyNames: {
      USD: '미국 달러',
      JPY: '일본 엔',
      KRW: '한국 원',
      THB: '태국 바트',
      VND: '베트남 동',
      PHP: '필리핀 페소',
    },
  },
  vi: {
    deskButton: 'Đưa lễ tân xem',
    deskModalTitle: 'Thẻ yêu cầu lễ tân',
    deskModalSubtitle: 'Chạm vào thẻ để phóng to chữ tiếng Trung phồn thể đưa lễ tân xem.',
    hotelInfoButton: 'Wi-Fi & KS',
    hotelInfoTitle: 'Thông tin KS & Wi-Fi phòng',
    hotelInfoSubtitle: 'Tra cứu Wi-Fi riêng theo phòng, giờ trả phòng, số máy lẻ lễ tân và bữa sáng.',
    wifiLabel: 'Tên Wi-Fi (SSID)',
    wifiPasswordLabel: 'Mật khẩu Wi-Fi',
    copyLabel: 'Sao chép',
    copiedLabel: 'Đã chép',
    checkOutLabel: 'Giờ trả phòng',
    checkOutValue: '12:00 trưa',
    phoneExtLabel: 'Máy lẻ lễ tân từ phòng',
    hotelPhoneLabel: 'Điện thoại khách sạn',
    breakfastLabel: 'Giờ ăn sáng',
    editPlaceholderNote: 'Nếu cần hỗ trợ kết nối Wi-Fi, vui lòng gọi máy lẻ 0 / 9 hoặc đến quầy lễ tân tầng 1.',
    currencyButton: 'Đổi tiền',
    currencyTitle: 'Quy đổi tiền tệ nhanh',
    currencySubtitle: 'Nhập số tiền TWD để ước tính nhanh sang 6 loại tiền tệ.',
    twdInputLabel: 'Số tiền TWD',
    quickAmountsLabel: 'Mức nhanh',
    currencyDisclaimer: 'Tỷ giá tĩnh chỉ mang tính tham khảo. Mức thực tế tùy ngân hàng hoặc quầy đổi tiền.',
    currencyNames: {
      USD: 'Đô la Mỹ',
      JPY: 'Yên Nhật',
      KRW: 'Won Hàn',
      THB: 'Baht Thái',
      VND: 'Đồng Việt Nam',
      PHP: 'Peso Philippines',
    },
  },
  th: {
    deskButton: 'ให้เคาน์เตอร์ดู',
    deskModalTitle: 'การ์ดแจ้งความต้องการเคาน์เตอร์',
    deskModalSubtitle: 'แตะการ์ดเพื่อขยายตัวอักษรจีนตัวเต็มสำหรับให้พนักงานดูได้ทันที',
    hotelInfoButton: 'Wi-Fi・โรงแรม',
    hotelInfoTitle: 'ข้อมูลโรงแรมและ Wi-Fi ห้องพัก',
    hotelInfoSubtitle: 'ค้นหา Wi-Fi ประจำห้อง เวลาเช็กเอาต์ เบอร์ติดต่อเคาน์เตอร์ และข้อมูลอาหารเช้า',
    wifiLabel: 'ชื่อ Wi-Fi (SSID)',
    wifiPasswordLabel: 'รหัสผ่าน Wi-Fi',
    copyLabel: 'คัดลอก',
    copiedLabel: 'คัดลอกแล้ว',
    checkOutLabel: 'เวลาเช็กเอาต์',
    checkOutValue: '12:00 น.',
    phoneExtLabel: 'เบอร์ภายในจากห้องพัก',
    hotelPhoneLabel: 'โทรศัพท์โรงแรม',
    breakfastLabel: 'เวลาอาหารเช้า',
    editPlaceholderNote: 'หากเชื่อมต่อ Wi-Fi ไม่ได้ กรุณากด 0 / 9 จากโทรศัพท์ในห้อง หรือติดต่อเคาน์เตอร์ชั้น 1',
    currencyButton: 'คำนวณเงิน',
    currencyTitle: 'เครื่องคำนวณค่าเงินคร่าว ๆ',
    currencySubtitle: 'กรอกจำนวนเงิน TWD เพื่อดูค่าประมาณใน 6 สกุลเงิน',
    twdInputLabel: 'จำนวนเงิน (TWD)',
    quickAmountsLabel: 'จำนวนยอดนิยม',
    currencyDisclaimer: 'เป็นอัตราอ้างอิงคงที่โดยประมาณเท่านั้น อัตราจริงขึ้นอยู่กับธนาคารหรือร้านแลกเงิน',
    currencyNames: {
      USD: 'ดอลลาร์สหรัฐ',
      JPY: 'เยนญี่ปุ่น',
      KRW: 'วอนเกาหลี',
      THB: 'บาทไทย',
      VND: 'ดองเวียดนาม',
      PHP: 'เปโซฟิลิปปินส์',
    },
  },
  tl: {
    deskButton: 'Ipakita sa Desk',
    deskModalTitle: 'Show to Front Desk Cards',
    deskModalSubtitle: 'I-tap ang card para palakihin ang Traditional Chinese text para sa staff.',
    hotelInfoButton: 'Wi-Fi & Info',
    hotelInfoTitle: 'Hotel Info at Room Wi-Fi',
    hotelInfoSubtitle: 'Private room Wi-Fi lookup, check-out time, room extension, at paalala sa almusal.',
    wifiLabel: 'Wi-Fi Name (SSID)',
    wifiPasswordLabel: 'Wi-Fi Password',
    copyLabel: 'Kopyahin',
    copiedLabel: 'Nakopya',
    checkOutLabel: 'Oras ng Check-out',
    checkOutValue: '12:00 Tanghali',
    phoneExtLabel: 'Room Phone Ext.',
    hotelPhoneLabel: 'Telepono ng Hotel',
    breakfastLabel: 'Oras ng Almusal',
    editPlaceholderNote: 'Kung kailangan ng tulong sa Wi-Fi, i-dial ang 0 / 9 sa room phone o bumisita sa 1F Desk.',
    currencyButton: 'Currency',
    currencyTitle: 'Simpleng Currency Converter',
    currencySubtitle: 'Ilagay ang TWD para makita ang tantyang halaga sa 6 na currency.',
    twdInputLabel: 'Halaga sa TWD',
    quickAmountsLabel: 'Mabilisang halaga',
    currencyDisclaimer: 'Reference estimate lamang ito. Ang aktwal na rate ay depende sa iyong bangko o money changer.',
    currencyNames: {
      USD: 'US Dollar',
      JPY: 'Japanese Yen',
      KRW: 'Korean Won',
      THB: 'Thai Baht',
      VND: 'Vietnamese Dong',
      PHP: 'Philippine Peso',
    },
  },
};
