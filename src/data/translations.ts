import type { LanguageOption, LocaleCode, PlaceCategory } from '../types/guide';

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', flag: '🇺🇸', nativeName: 'English', shortLabel: 'EN' },
  { code: 'zh-TW', flag: '🇹🇼', nativeName: '繁體中文', shortLabel: '繁中' },
  { code: 'ja', flag: '🇯🇵', nativeName: '日本語', shortLabel: '日本語' },
  { code: 'ko', flag: '🇰🇷', nativeName: '한국어', shortLabel: '한국어' },
  { code: 'vi', flag: '🇻🇳', nativeName: 'Tiếng Việt', shortLabel: 'VI' },
  { code: 'th', flag: '🇹🇭', nativeName: 'ภาษาไทย', shortLabel: 'ไทย' },
  { code: 'tl', flag: '🇵🇭', nativeName: 'Filipino', shortLabel: 'TL' },
];

export interface UIStrings {
  guideSubtitle: string;
  menuLabel: string;
  closeLabel: string;
  languageLabel: string;
  guestFallback: string;
  greetingTemplate: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroAddressLabel: string;
  heroMapsButton: string;
  searchPlaceholder: string;
  clearSearch: string;
  noResultsTitle: string;
  noResultsBody: string;
  resetFilters: string;
  placesCountLabel: string;
  categories: Record<PlaceCategory, string>;
  navGroups: {
    aroundHotel: string;
    aroundHotelHint: string;
    exploreTaipei: string;
    exploreTaipeiHint: string;
    airport: string;
    airportHint: string;
  };
  card: {
    hoursLabel: string;
    hoursDisclaimer: string;
    tipLabel: string;
    transitLabel: string;
    navigateButton: string;
  };
  onboarding: {
    eyebrow: string;
    title: string;
    subtitle: string;
    chooseLanguage: string;
    nameLabel: string;
    namePlaceholder: string;
    roomLabel: string;
    roomPlaceholder: string;
    startButton: string;
    privacyNote: string;
  };
  menu: {
    title: string;
    editProfile: string;
    hotelInfo: string;
    frontDesk: string;
    supportGuide: string;
    openHotelMaps: string;
    hotelPhoneNote: string;
    savedAs: string;
  };
  chat: {
    fabLabel: string;
    title: string;
    subtitle: string;
    emergencyBanner: string;
    externalSwitchLabel: string;
    lineButton: string;
    whatsappButton: string;
    welcomeMessage: string;
    quickPromptLabel: string;
    quickPrompts: string[];
    inputPlaceholder: string;
    sendButton: string;
    sentReceipt: string;
    deskAutoReply: string;
    guestBadgeLabel: string;
  };
  tipJar: {
    sectionTitle: string;
    sectionBody: string;
    ctaButton: string;
    modalTitle: string;
    modalBody: string;
    bmcButton: string;
    kofiButton: string;
    placeholderNotice: string;
    closeButton: string;
  };
  footer: {
    note: string;
    address: string;
    disclaimer: string;
  };
}

export const TRANSLATIONS: Record<LocaleCode, UIStrings> = {
  en: {
    guideSubtitle: 'Kangding Rd · Ximending, Taipei',
    menuLabel: 'Open menu',
    closeLabel: 'Close',
    languageLabel: 'Language',
    guestFallback: 'Guest',
    greetingTemplate: 'Hi, {name}! Welcome to Ferrary Hotel Taipei',
    heroEyebrow: 'Neighborhood Concierge Edition',
    heroTitle: 'A Warm Walk Through Ximending & Old Taipei',
    heroSubtitle:
      'Hand-picked local eats, historic temples, late-night essentials, and easy MRT routes right outside Kangding Road.',
    heroMapsButton: 'Hotel Location',
    heroAddressLabel: 'No. 41, Kangding Rd., Wanhua District',
    searchPlaceholder: 'Search food, temple, ATM, laundry...',
    clearSearch: 'Clear',
    noResultsTitle: 'No spots match your filter',
    noResultsBody: 'Try a different keyword or switch back to All places.',
    resetFilters: 'Show all places',
    placesCountLabel: 'curated spots',
    categories: {
      all: 'All',
      food: 'Food & Dining',
      attractions: 'Attractions & Malls',
      essentials: 'Essentials',
      'must-visit': 'Taipei Must-Visit',
      tours: '1-Day Tours',
      tips: 'Local Tips',
    },
    navGroups: {
      aroundHotel: 'Around Hotel',
      aroundHotelHint: 'Walking distance',
      exploreTaipei: 'Explore Taipei',
      exploreTaipeiHint: 'MRT, day trips & tips',
      airport: 'Airport Transfer',
      airportHint: 'MRT & drop-off form',
    },
    card: {
      hoursLabel: 'Typical hours',
      hoursDisclaimer: 'Check Google Maps for live hours & closures.',
      tipLabel: 'Local Tips',
      transitLabel: 'Getting there',
      navigateButton: 'Google Maps / Live Hours',
    },
    onboarding: {
      eyebrow: 'Ferrary Hotel Taipei',
      title: 'Welcome to Taipei',
      subtitle:
        'Choose your preferred language and leave your name so we can personalize your neighborhood guide.',
      chooseLanguage: 'Select language',
      nameLabel: 'English name (optional)',
      namePlaceholder: 'e.g. Alex, Mina',
      roomLabel: 'Room number (optional)',
      roomPlaceholder: 'e.g. 602',
      startButton: 'Start Exploring',
      privacyNote: 'Saved only on this device for your stay.',
    },
    menu: {
      title: 'Guest Menu',
      editProfile: 'Edit name / room',
      hotelInfo: 'Hotel Address',
      frontDesk: 'Contact Front Desk',
      supportGuide: 'Buy us a coffee',
      openHotelMaps: 'Open hotel on Google Maps',
      hotelPhoneNote: 'In-room emergency or lockout: Dial 0 or 9',
      savedAs: 'Guest',
    },
    chat: {
      fabLabel: 'Contact Front Desk',
      title: 'Front Desk Concierge',
      subtitle: 'Demo message preview · replies simulated',
      emergencyBanner:
        'Urgent requests (room lockout, feeling unwell, lost items): please dial 0 or 9 from your room phone directly!',
      externalSwitchLabel: 'Prefer messaging apps?',
      lineButton: 'LINE Official',
      whatsappButton: 'WhatsApp',
      welcomeMessage:
        'Hello! How can our front desk help make your stay at Ferrary Hotel more comfortable?',
      quickPromptLabel: 'Quick requests',
      quickPrompts: [
        'Extra 2 bath towels, please',
        'Can I store luggage after checkout?',
        'Please help call a taxi',
        'Where is the nearest MRT exit?',
      ],
      inputPlaceholder: 'Type a request for the front desk...',
      sendButton: 'Send',
      sentReceipt: 'Sent to front desk',
      deskAutoReply:
        'Thank you, {name}! Our front desk team has received your message and will reply shortly.',
      guestBadgeLabel: 'Sending as',
    },
    tipJar: {
      sectionTitle: 'Enjoying this Taipei guide?',
      sectionBody:
        'If these local tips helped make your Taipei trip easier, feel free to treat our neighborhood team to a cup of coffee.',
      ctaButton: 'Buy us a coffee',
      modalTitle: 'Support Our Local Guide Team',
      modalBody:
        'This guide is created with care by our local Ximending team for Ferrary Hotel guests. Tips are completely optional and help us keep opening hours, menus, and MRT tips fresh.',
      bmcButton: 'Buy Me a Coffee',
      kofiButton: 'Support on Ko-fi',
      placeholderNotice:
        'Tip link placeholder: replace URLs in src/data/config.ts when ready.',
      closeButton: 'Maybe later',
    },
    footer: {
      note: 'Curated neighborhood companion for Ferrary Hotel Taipei guests.',
      address: 'No. 41, Kangding Rd., Wanhua District, Taipei 108',
      disclaimer: 'Opening hours and prices may vary on public holidays.',
    },
  },

  'zh-TW': {
    guideSubtitle: '台北西門町 · 康定路',
    menuLabel: '開啟選單',
    closeLabel: '關閉',
    languageLabel: '切換語言',
    guestFallback: '貴賓',
    greetingTemplate: 'Hi, {name}！歡迎入住台北華麗大飯店',
    heroEyebrow: '在地禮賓生活誌',
    heroTitle: '漫步西門町與萬華老城區',
    heroSubtitle:
      '從康定路出發，精選步行可達的在地小吃、百年寺廟、24 小時生活機能與台北必訪捷運攻略。',
    heroMapsButton: '飯店位置',
    heroAddressLabel: '台北市萬華區康定路 41 號',
    searchPlaceholder: '搜尋美食、廟宇、換匯、洗衣店...',
    clearSearch: '清除',
    noResultsTitle: '找不到符合條件的地點',
    noResultsBody: '請嘗試其他關鍵字，或切回「全部」分類瀏覽。',
    resetFilters: '顯示全部地點',
    placesCountLabel: '處精選推薦',
    categories: {
      all: '全部',
      food: '美食小吃',
      attractions: '景點與商場',
      essentials: '生活機能',
      'must-visit': '台北必去攻略',
      tours: '一日遊行程',
      tips: '旅遊撇步',
    },
    navGroups: {
      aroundHotel: '飯店周邊',
      aroundHotelHint: '步行生活圈',
      exploreTaipei: '雙北攻略',
      exploreTaipeiHint: '必去景點・一日遊・撇步',
      airport: '機場送機',
      airportHint: '機捷參考・預約表單',
    },
    card: {
      hoursLabel: '營業參考',
      hoursDisclaimer: '實際營業時間與公休請點擊 Google Maps 確認',
      tipLabel: '在地攻略與小撇步',
      transitLabel: '交通建議',
      navigateButton: '查看 Google Maps / 即時營業狀態',
    },
    onboarding: {
      eyebrow: '華麗大飯店周邊指南',
      title: '歡迎來到台北',
      subtitle: '請選擇您的偏好語言，並留下英文名字或房號，為您打造專屬旅程指南。',
      chooseLanguage: '選擇語言',
      nameLabel: '英文名字（選填）',
      namePlaceholder: '例如：Alex、Mina',
      roomLabel: '房號（選填）',
      roomPlaceholder: '例如：602',
      startButton: '開始探索',
      privacyNote: '資料僅儲存於您的手機瀏覽器中，不會上傳至伺服器。',
    },
    menu: {
      title: '旅客選單',
      editProfile: '修改名字 / 房號',
      hotelInfo: '飯店地址',
      frontDesk: '聯繫櫃檯',
      supportGuide: '贊助支持我們',
      openHotelMaps: '在 Google Maps 開啟飯店',
      hotelPhoneNote: '緊急需求或房門反鎖：請直接撥打房內電話 0 或 9',
      savedAs: '入住貴賓',
    },
    chat: {
      fabLabel: '聯繫櫃檯',
      title: '櫃檯即時訊息',
      subtitle: '前端模擬展示 · 實際串接請見下方按鈕',
      emergencyBanner:
        '緊急需求（如房門反鎖、身體不適、遺失物品）請直接撥打房內電話至櫃檯 (Dial 0 or 9)！',
      externalSwitchLabel: '也可以透過通訊軟體聯繫：',
      lineButton: 'LINE 官方帳號',
      whatsappButton: 'WhatsApp',
      welcomeMessage:
        '您好！歡迎入住華麗大飯店，有任何住宿需求或周邊疑問，歡迎隨時傳訊給我們。',
      quickPromptLabel: '常見快捷問題',
      quickPrompts: [
        '想多要兩條浴巾，謝謝！',
        '退房後可以寄放行李嗎？',
        '請問可以幫忙叫計程車嗎？',
        '最近的捷運出口怎麼走？',
      ],
      inputPlaceholder: '輸入您的需求訊息...',
      sendButton: '發送',
      sentReceipt: '已送出',
      deskAutoReply:
        '謝謝 {name}！櫃檯人員已收到您的訊息，將盡快回覆您。',
      guestBadgeLabel: '發送身分',
    },
    tipJar: {
      sectionTitle: '覺得這份指南對您的台北旅程有幫助嗎？',
      sectionBody: '歡迎請在地團隊喝杯咖啡！您的鼓勵將幫助我們持續更新西門町的最新美食與交通攻略。',
      ctaButton: '贊助支持',
      modalTitle: '請在地團隊喝杯咖啡',
      modalBody:
        '這份指南由台北西門町在地團隊用心整理，提供入住華麗大飯店的旅客免費使用。打賞完全自由不強迫，感謝您的支持！',
      bmcButton: 'Buy Me a Coffee',
      kofiButton: 'Ko-fi 贊助',
      placeholderNotice: '連結為佔位範例，未來可於 src/data/config.ts 替換為正式收款網址。',
      closeButton: '下次再說',
    },
    footer: {
      note: '專為台北華麗大飯店入住旅客整理的周邊散步指南。',
      address: '台北市萬華區康定路 41 號',
      disclaimer: '各店家營業時間與價格可能因國定假日而調整。',
    },
  },

  ja: {
    guideSubtitle: '台北・西門町（康定路）',
    menuLabel: 'メニューを開く',
    closeLabel: '閉じる',
    languageLabel: '言語',
    guestFallback: 'ゲスト',
    greetingTemplate: 'こんにちは、{name}様！華麗大飯店へようこそ',
    heroEyebrow: 'ローカルコンシェルジュ版',
    heroTitle: '西門町と萬華の街を歩く旅ガイド',
    heroSubtitle:
      '康定路から徒歩圏内の名物グルメ、歴史ある寺院、24時間使える生活施設、定番MRTルートを厳選しました。',
    heroMapsButton: 'ホテルの場所',
    heroAddressLabel: '台北市萬華区康定路 41 号',
    searchPlaceholder: 'グルメ、寺院、両替、ランドリーを検索...',
    clearSearch: 'クリア',
    noResultsTitle: '一致するスポットがありません',
    noResultsBody: '別のキーワードを試すか、「すべて」に戻してください。',
    resetFilters: 'すべて表示',
    placesCountLabel: '件の厳選スポット',
    categories: {
      all: 'すべて',
      food: 'グルメ',
      attractions: '観光・ショッピング',
      essentials: '生活・便利',
      'must-visit': '台北定番スポット',
      tours: '日帰りモデルコース',
      tips: '旅のヒント',
    },
    navGroups: {
      aroundHotel: 'ホテル周辺',
      aroundHotelHint: '徒歩圏内',
      exploreTaipei: '台北・新北ガイド',
      exploreTaipeiHint: '定番・日帰り・ヒント',
      airport: '空港送迎',
      airportHint: 'MRT案内・送迎予約',
    },
    card: {
      hoursLabel: '営業目安',
      hoursDisclaimer: '正確な営業時間・定休日は Google Maps でご確認ください',
      tipLabel: '現地スタッフのヒント',
      transitLabel: 'アクセス方法',
      navigateButton: 'Google Maps / 営業状況を確認',
    },
    onboarding: {
      eyebrow: 'Ferrary Hotel Taipei',
      title: '台北へようこそ',
      subtitle: '言語を選択し、お名前または部屋番号をご入力ください（任意）。',
      chooseLanguage: '言語を選択',
      nameLabel: 'お名前（ローマ字・任意）',
      namePlaceholder: '例：Kenji, Yuki',
      roomLabel: '部屋番号（任意）',
      roomPlaceholder: '例：602',
      startButton: 'ガイドを見る',
      privacyNote: '入力内容はこの端末のブラウザ内にのみ保存されます。',
    },
    menu: {
      title: 'ゲストメニュー',
      editProfile: 'お名前・部屋番号を変更',
      hotelInfo: 'ホテル住所',
      frontDesk: 'フロントに連絡',
      supportGuide: 'コーヒーをご馳走する',
      openHotelMaps: 'Google Mapsでホテルを開く',
      hotelPhoneNote: '緊急時やインロックは客室電話で 0 または 9 へ',
      savedAs: 'ご宿泊者様',
    },
    chat: {
      fabLabel: 'フロントに連絡',
      title: 'フロントメッセージ',
      subtitle: 'デモ画面（返信はシミュレーションです）',
      emergencyBanner:
        '緊急のご用件（インロック・体調不良・紛失物）は客室電話から直接フロント（0 または 9）へお電話ください！',
      externalSwitchLabel: '外部アプリでのご連絡：',
      lineButton: 'LINE公式',
      whatsappButton: 'WhatsApp',
      welcomeMessage:
        'こんにちは！ご滞在中のご要望や周辺情報など、お気軽にお尋ねください。',
      quickPromptLabel: 'よくあるご依頼',
      quickPrompts: [
        'バスタオルを2枚追加できますか？',
        'チェックアウト後に荷物を預けられますか？',
        'タクシーを呼んでいただけますか？',
        '最寄りのMRT出口はどこですか？',
      ],
      inputPlaceholder: 'メッセージを入力...',
      sendButton: '送信',
      sentReceipt: '送信済み',
      deskAutoReply:
        '{name}様、ありがとうございます！フロントにてメッセージを確認し、まもなくご返信いたします。',
      guestBadgeLabel: '送信者',
    },
    tipJar: {
      sectionTitle: 'このガイドは旅のお役に立ちましたか？',
      sectionBody:
        '西門町のローカルチームにコーヒー1杯を差し入れて応援していただけると嬉しいです。',
      ctaButton: '応援する',
      modalTitle: 'ローカルガイドチームを応援',
      modalBody:
        '本ガイドは華麗大飯店にご宿泊の皆様向けに無料でご用意しています。チップは完全任意です。',
      bmcButton: 'Buy Me a Coffee',
      kofiButton: 'Ko-fi で支援',
      placeholderNotice: '現在はサンプルURLです。src/data/config.ts で差し替え可能です。',
      closeButton: 'あとにする',
    },
    footer: {
      note: '華麗大飯店（Ferrary Hotel Taipei）ご宿泊者向けローカルガイド。',
      address: '台北市萬華区康定路 41 号',
      disclaimer: '営業時間・料金は祝日等により変更となる場合があります。',
    },
  },

  ko: {
    guideSubtitle: '타이베이 시먼딩 · 캉딩루',
    menuLabel: '메뉴 열기',
    closeLabel: '닫기',
    languageLabel: '언어',
    guestFallback: '고객님',
    greetingTemplate: '안녕하세요, {name}님! 페라리 호텔 타이베이에 오신 것을 환영합니다',
    heroEyebrow: '로컬 컨시어지 에디션',
    heroTitle: '시먼딩과 완화 구시가지 산책 가이드',
    heroSubtitle:
      '호텔 앞 캉딩루에서 걸어가는 로컬 맛집, 유서 깊은 사찰, 24시간 편의시설과 타이베이 필수 MRT 코스를 모았습니다.',
    heroMapsButton: '호텔 위치',
    heroAddressLabel: '타이베이시 완화구 캉딩루 41호',
    searchPlaceholder: '맛집, 사찰, 환전, 세탁소 검색...',
    clearSearch: '지우기',
    noResultsTitle: '일치하는 장소가 없습니다',
    noResultsBody: '다른 검색어를 입력하거나 전체 보기로 전환해 주세요.',
    resetFilters: '전체 장소 보기',
    placesCountLabel: '곳의 엄선 장소',
    categories: {
      all: '전체',
      food: '맛집·먹거리',
      attractions: '명소·쇼핑',
      essentials: '생활 편의',
      'must-visit': '타이베이 필수 코스',
      tours: '1일 추천 코스',
      tips: '여행 꿀팁',
    },
    navGroups: {
      aroundHotel: '호텔 주변',
      aroundHotelHint: '도보 생활권',
      exploreTaipei: '타이베이 공략',
      exploreTaipeiHint: '명소·1일 코스·꿀팁',
      airport: '공항 샌딩',
      airportHint: '공항MRT·예약 양식',
    },
    card: {
      hoursLabel: '영업 참고',
      hoursDisclaimer: '실제 운영 시간·휴무는 Google Maps에서 확인해 주세요',
      tipLabel: '현지 꿀팁',
      transitLabel: '이동 방법',
      navigateButton: 'Google Maps / 실시간 영업 확인',
    },
    onboarding: {
      eyebrow: 'Ferrary Hotel Taipei',
      title: '타이베이에 오신 것을 환영합니다',
      subtitle: '사용할 언어를 선택하고 영문 이름 또는 객실 번호를 입력해 주세요 (선택).',
      chooseLanguage: '언어 선택',
      nameLabel: '영문 이름 (선택)',
      namePlaceholder: '예: Minji, Daniel',
      roomLabel: '객실 번호 (선택)',
      roomPlaceholder: '예: 602',
      startButton: '탐험 시작하기',
      privacyNote: '입력하신 정보는 이 기기의 브라우저에만 저장됩니다.',
    },
    menu: {
      title: '투숙객 메뉴',
      editProfile: '이름 / 객실 수정',
      hotelInfo: '호텔 주소',
      frontDesk: '프런트 문의',
      supportGuide: '커피 한 잔 응원하기',
      openHotelMaps: 'Google Maps에서 호텔 열기',
      hotelPhoneNote: '긴급 상황·방문 잠김: 객실 전화 0번 또는 9번',
      savedAs: '투숙객',
    },
    chat: {
      fabLabel: '프런트 문의',
      title: '프런트 데스크 채팅',
      subtitle: '시뮬레이션 미리보기 모드',
      emergencyBanner:
        '긴급 요청(방문 잠김, 컨디션 난조, 분실물)은 객실 전화기로 프런트(0번 또는 9번)에 바로 연락해 주세요!',
      externalSwitchLabel: '메신저로 문의하기:',
      lineButton: 'LINE 공식',
      whatsappButton: 'WhatsApp',
      welcomeMessage:
        '안녕하세요! 페라리 호텔 타이베이 프런트입니다. 편하게 요청 사항을 남겨 주세요.',
      quickPromptLabel: '자주 묻는 요청',
      quickPrompts: [
        '수건 2장 더 부탁드립니다',
        '체크아웃 후 짐 보관이 가능한가요?',
        '택시 호출을 도와주실 수 있나요?',
        '가장 가까운 MRT 출구가 어디인가요?',
      ],
      inputPlaceholder: '프런트에 보낼 메시지를 입력하세요...',
      sendButton: '전송',
      sentReceipt: '전송 완료',
      deskAutoReply:
        '{name}님 감사합니다! 프런트 직원이 메시지를 확인했으며 곧 답변드리겠습니다.',
      guestBadgeLabel: '보내는 사람',
    },
    tipJar: {
      sectionTitle: '이 가이드가 타이베이 여행에 도움이 되었나요?',
      sectionBody:
        '로컬 팀에게 따뜻한 커피 한 잔을 선물해 주시면 최신 정보 업데이트에 큰 힘이 됩니다.',
      ctaButton: '응원하기',
      modalTitle: '로컬 가이드 팀 응원하기',
      modalBody:
        '이 가이드는 시먼딩 현지 팀이 투숙객을 위해 정성껏 만들었습니다. 후원은 전혀 강제가 아니며 자유롭게 참여하실 수 있습니다.',
      bmcButton: 'Buy Me a Coffee',
      kofiButton: 'Ko-fi 후원',
      placeholderNotice: '예시 링크입니다. src/data/config.ts에서 실제 결제 주소로 변경할 수 있습니다.',
      closeButton: '다음에 할게요',
    },
    footer: {
      note: '페라리 호텔 타이베이 투숙객을 위한 동네 여행 가이드.',
      address: '타이베이시 완화구 캉딩루 41호',
      disclaimer: '운영 시간과 가격은 공휴일에 따라 달라질 수 있습니다.',
    },
  },

  vi: {
    guideSubtitle: 'Ximending · Đường Kangding, Đài Bắc',
    menuLabel: 'Mở menu',
    closeLabel: 'Đóng',
    languageLabel: 'Ngôn ngữ',
    guestFallback: 'Quý khách',
    greetingTemplate: 'Xin chào {name}! Chào mừng đến với Ferrary Hotel Taipei',
    heroEyebrow: 'Cẩm Nang Địa Phương',
    heroTitle: 'Dạo Bước Quanh Ximending & Phố Cổ Đài Bắc',
    heroSubtitle:
      'Tổng hợp quán ăn ngon bản địa, đền chùa cổ kính, tiện ích 24/7 và tuyến MRT đi khắp Đài Bắc ngay từ đường Kangding.',
    heroMapsButton: 'Vị trí khách sạn',
    heroAddressLabel: 'Số 41, đường Kangding, quận Wanhua',
    searchPlaceholder: 'Tìm món ăn, chùa, đổi tiền, giặt ủi...',
    clearSearch: 'Xóa',
    noResultsTitle: 'Không tìm thấy địa điểm phù hợp',
    noResultsBody: 'Hãy thử từ khóa khác hoặc chuyển về mục Tất cả.',
    resetFilters: 'Xem tất cả',
    placesCountLabel: 'địa điểm chọn lọc',
    categories: {
      all: 'Tất cả',
      food: 'Ẩm thực',
      attractions: 'Tham quan & Mua sắm',
      essentials: 'Tiện ích thiết yếu',
      'must-visit': 'Điểm phải đến Đài Bắc',
      tours: 'Lịch trình 1 ngày',
      tips: 'Mẹo du lịch',
    },
    navGroups: {
      aroundHotel: 'Quanh khách sạn',
      aroundHotelHint: 'Đi bộ gần',
      exploreTaipei: 'Khám phá Đài Bắc',
      exploreTaipeiHint: 'Điểm đến · Tour · Mẹo',
      airport: 'Xe sân bay',
      airportHint: 'MRT & đặt xe tiễn',
    },
    card: {
      hoursLabel: 'Giờ tham khảo',
      hoursDisclaimer: 'Kiểm tra giờ mở cửa & ngày nghỉ thực tế trên Google Maps',
      tipLabel: 'Mẹo địa phương',
      transitLabel: 'Hướng dẫn di chuyển',
      navigateButton: 'Google Maps / Giờ mở cửa thực tế',
    },
    onboarding: {
      eyebrow: 'Ferrary Hotel Taipei',
      title: 'Chào mừng đến Đài Bắc',
      subtitle: 'Chọn ngôn ngữ và nhập tên tiếng Anh hoặc số phòng (tùy chọn).',
      chooseLanguage: 'Chọn ngôn ngữ',
      nameLabel: 'Tên tiếng Anh (tùy chọn)',
      namePlaceholder: 'VD: Linh, David',
      roomLabel: 'Số phòng (tùy chọn)',
      roomPlaceholder: 'VD: 602',
      startButton: 'Bắt đầu khám phá',
      privacyNote: 'Chỉ lưu cục bộ trên trình duyệt điện thoại của bạn.',
    },
    menu: {
      title: 'Menu khách lưu trú',
      editProfile: 'Sửa tên / số phòng',
      hotelInfo: 'Địa chỉ khách sạn',
      frontDesk: 'Liên hệ lễ tân',
      supportGuide: 'Mời đội ngũ ly cà phê',
      openHotelMaps: 'Mở khách sạn trên Google Maps',
      hotelPhoneNote: 'Khẩn cấp hoặc khóa cửa: bấm số 0 hoặc 9 trên điện thoại phòng',
      savedAs: 'Khách',
    },
    chat: {
      fabLabel: 'Liên hệ lễ tân',
      title: 'Hỗ trợ lễ tân',
      subtitle: 'Bản mô phỏng giao diện chat',
      emergencyBanner:
        'Trường hợp khẩn cấp (quên chìa khóa trong phòng, không khỏe, thất lạc đồ) vui lòng gọi trực tiếp lễ tân qua điện thoại phòng (Bấm 0 hoặc 9)!',
      externalSwitchLabel: 'Hoặc nhắn qua ứng dụng:',
      lineButton: 'LINE Official',
      whatsappButton: 'WhatsApp',
      welcomeMessage:
        'Xin chào! Lễ tân Ferrary Hotel luôn sẵn sàng hỗ trợ kỳ nghỉ của bạn.',
      quickPromptLabel: 'Yêu cầu nhanh',
      quickPrompts: [
        'Cho tôi xin thêm 2 khăn tắm',
        'Có gửi hành lý sau khi trả phòng không?',
        'Nhờ lễ tân gọi giúp taxi',
        'Lối ra MRT gần nhất ở đâu?',
      ],
      inputPlaceholder: 'Nhập yêu cầu cho lễ tân...',
      sendButton: 'Gửi',
      sentReceipt: 'Đã gửi tới lễ tân',
      deskAutoReply:
        'Cảm ơn {name}! Lễ tân đã nhận được tin nhắn và sẽ phản hồi bạn sớm nhất có thể.',
      guestBadgeLabel: 'Gửi dưới tên',
    },
    tipJar: {
      sectionTitle: 'Cẩm nang này có giúp ích cho chuyến đi Đài Bắc của bạn không?',
      sectionBody:
        'Nếu thấy hữu ích, bạn có thể mời đội ngũ địa phương một ly cà phê nhỏ để chúng tôi cập nhật thêm nhiều mẹo hay!',
      ctaButton: 'Ủng hộ ly cà phê',
      modalTitle: 'Ủng Hộ Đội Ngũ Địa Phương',
      modalBody:
        'Cẩm nang được biên soạn miễn phí cho khách lưu trú tại Ferrary Hotel. Việc ủng hộ hoàn toàn tự nguyện.',
      bmcButton: 'Buy Me a Coffee',
      kofiButton: 'Ủng hộ qua Ko-fi',
      placeholderNotice: 'Liên kết mẫu: bạn có thể thay bằng link thật trong src/data/config.ts.',
      closeButton: 'Để sau nhé',
    },
    footer: {
      note: 'Cẩm nang khu vực dành riêng cho khách của Ferrary Hotel Taipei.',
      address: 'Số 41, đường Kangding, quận Wanhua, Đài Bắc 108',
      disclaimer: 'Giờ mở cửa và giá cả có thể thay đổi vào ngày lễ.',
    },
  },

  th: {
    guideSubtitle: 'ซีเหมินติง · ถนนคังติ้ง ไทเป',
    menuLabel: 'เปิดเมนู',
    closeLabel: 'ปิด',
    languageLabel: 'ภาษา',
    guestFallback: 'ผู้เข้าพัก',
    greetingTemplate: 'สวัสดีครับ/ค่ะ {name}! ยินดีต้อนรับสู่ Ferrary Hotel Taipei',
    heroEyebrow: 'คู่มือคนท้องถิ่น',
    heroTitle: 'เดินเล่นรอบซีเหมินติงและย่านเก่าไทเป',
    heroSubtitle:
      'รวมร้านอร่อยขึ้นชื่อ วัดเก่าแก่ ร้านสะดวกซื้อตลอด 24 ชม. และเส้นทางรถไฟฟ้า MRT จากหน้าถนนคังติ้ง',
    heroMapsButton: 'ที่ตั้งโรงแรม',
    heroAddressLabel: 'เลขที่ 41 ถนนคังติ้ง เขตว่านหัว ไทเป',
    searchPlaceholder: 'ค้นหาร้านอาหาร, วัด, แลกเงิน, ซักผ้า...',
    clearSearch: 'ล้าง',
    noResultsTitle: 'ไม่พบสถานที่ที่ตรงกับคำค้นหา',
    noResultsBody: 'ลองใช้คำค้นหาอื่นหรือกลับไปดูหมวดทั้งหมด',
    resetFilters: 'แสดงทั้งหมด',
    placesCountLabel: 'สถานที่แนะนำ',
    categories: {
      all: 'ทั้งหมด',
      food: 'อาหารและของกิน',
      attractions: 'ที่เที่ยวและช้อปปิ้ง',
      essentials: 'สิ่งจำเป็นใกล้ตัว',
      'must-visit': 'แลนด์มาร์กไทเป',
      tours: 'ทัวร์ 1 วัน',
      tips: 'เคล็ดลับเที่ยว',
    },
    navGroups: {
      aroundHotel: 'รอบโรงแรม',
      aroundHotelHint: 'เดินถึงได้',
      exploreTaipei: 'เที่ยวไทเป–นิวไทเป',
      exploreTaipeiHint: 'แลนด์มาร์ก · ทัวร์ · เคล็ดลับ',
      airport: 'รถส่งสนามบิน',
      airportHint: 'MRT & ฟอร์มจองรถ',
    },
    card: {
      hoursLabel: 'เวลาเปิดโดยประมาณ',
      hoursDisclaimer: 'กรุณาตรวจสอบเวลาเปิดและวันหยุดจริงบน Google Maps',
      tipLabel: 'เคล็ดลับท้องถิ่น',
      transitLabel: 'วิธีเดินทาง',
      navigateButton: 'ดู Google Maps / สถานะเปิด-ปิด',
    },
    onboarding: {
      eyebrow: 'Ferrary Hotel Taipei',
      title: 'ยินดีต้อนรับสู่ไทเป',
      subtitle: 'เลือกภาษาที่คุณต้องการ และระบุชื่อภาษาอังกฤษหรือเลขห้อง (ไม่บังคับ)',
      chooseLanguage: 'เลือกภาษา',
      nameLabel: 'ชื่อภาษาอังกฤษ (ไม่บังคับ)',
      namePlaceholder: 'เช่น Ploy, Somchai',
      roomLabel: 'หมายเลขห้อง (ไม่บังคับ)',
      roomPlaceholder: 'เช่น 602',
      startButton: 'เริ่มสำรวจ',
      privacyNote: 'ข้อมูลจะถูกบันทึกไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น',
    },
    menu: {
      title: 'เมนูผู้เข้าพัก',
      editProfile: 'แก้ไขชื่อ / เลขห้อง',
      hotelInfo: 'ที่อยู่โรงแรม',
      frontDesk: 'ติดต่อแผนกต้อนรับ',
      supportGuide: 'เลี้ยงกาแฟทีมงาน',
      openHotelMaps: 'เปิดตำแหน่งโรงแรมบน Google Maps',
      hotelPhoneNote: 'กรณีฉุกเฉินหรือลืมคีย์การ์ด: กด 0 หรือ 9 จากโทรศัพท์ในห้อง',
      savedAs: 'ผู้เข้าพัก',
    },
    chat: {
      fabLabel: 'ติดต่อเคาน์เตอร์',
      title: 'แชตแผนกต้อนรับ',
      subtitle: 'โหมดตัวอย่างการส่งข้อความ',
      emergencyBanner:
        'กรณีเร่งด่วน (ประตูห้องล็อก, ไม่สบาย, ของหาย) กรุณาโทรติดต่อแผนกต้อนรับจากโทรศัพท์ในห้องโดยตรง (กด 0 หรือ 9)!',
      externalSwitchLabel: 'หรือติดต่อผ่านแอป:',
      lineButton: 'LINE Official',
      whatsappButton: 'WhatsApp',
      welcomeMessage:
        'สวัสดีค่ะ! มีอะไรให้แผนกต้อนรับของ Ferrary Hotel ช่วยเหลือสามารถทักได้เลยนะคะ',
      quickPromptLabel: 'ข้อความด่วน',
      quickPrompts: [
        'ขอผ้าเช็ดตัวเพิ่ม 2 ผืนครับ/ค่ะ',
        'ฝากกระเป๋าหลังเช็กเอาต์ได้ไหม?',
        'ช่วยเรียกแท็กซี่ให้หน่อยได้ไหม?',
        'ทางออก MRT ที่ใกล้ที่สุดอยู่ที่ไหน?',
      ],
      inputPlaceholder: 'พิมพ์ข้อความถึงแผนกต้อนรับ...',
      sendButton: 'ส่ง',
      sentReceipt: 'ส่งถึงแผนกต้อนรับแล้ว',
      deskAutoReply:
        'ขอบคุณค่ะ {name}! เจ้าหน้าที่ได้รับข้อความของคุณแล้ว และจะรีบตอบกลับโดยเร็วที่สุด',
      guestBadgeLabel: 'ส่งในชื่อ',
    },
    tipJar: {
      sectionTitle: 'คู่มือนี้ช่วยให้ทริปไทเปของคุณสะดวกขึ้นไหม?',
      sectionBody:
        'หากชอบข้อมูลเหล่านี้ สามารถเลี้ยงกาแฟเล็ก ๆ ให้ทีมงานท้องถิ่นของเราได้ตามสะดวกเลยค่ะ',
      ctaButton: 'เลี้ยงกาแฟเรา',
      modalTitle: 'สนับสนุนทีมงานท้องถิ่น',
      modalBody:
        'คู่มือนี้จัดทำขึ้นฟรีสำหรับผู้เข้าพักที่ Ferrary Hotel การสนับสนุนเป็นไปด้วยความสมัครใจทั้งหมด',
      bmcButton: 'Buy Me a Coffee',
      kofiButton: 'สนับสนุนผ่าน Ko-fi',
      placeholderNotice: 'ลิงก์ตัวอย่าง: สามารถเปลี่ยนเป็น URL จริงได้ใน src/data/config.ts',
      closeButton: 'ไว้คราวหน้า',
    },
    footer: {
      note: 'คู่มือเที่ยวรอบโรงแรมสำหรับผู้เข้าพัก Ferrary Hotel Taipei',
      address: 'เลขที่ 41 ถนนคังติ้ง เขตว่านหัว ไทเป 108',
      disclaimer: 'เวลาเปิดทำการและราคาอาจเปลี่ยนแปลงในวันหยุดนักขัตฤกษ์',
    },
  },

  tl: {
    guideSubtitle: 'Ximending · Kangding Rd, Taipei',
    menuLabel: 'Buksan ang menu',
    closeLabel: 'Isara',
    languageLabel: 'Wika',
    guestFallback: 'Bisita',
    greetingTemplate: 'Kumusta, {name}! Maligayang pagdating sa Ferrary Hotel Taipei',
    heroEyebrow: 'Gabay ng Lokal',
    heroTitle: 'Malapit na Pasyalan sa Ximending at Lumang Taipei',
    heroSubtitle:
      'Mga sikat na kainan, makasaysayang templo, 24-oras na serbisyo, at madaling biyahe ng MRT mula mismo sa Kangding Road.',
    heroMapsButton: 'Lokasyon ng Hotel',
    heroAddressLabel: 'No. 41, Kangding Rd., Wanhua District',
    searchPlaceholder: 'Maghanap ng pagkain, templo, ATM, laundry...',
    clearSearch: 'I-clear',
    noResultsTitle: 'Walang nahanap na lugar',
    noResultsBody: 'Subukan ang ibang keyword o bumalik sa Lahat.',
    resetFilters: 'Ipakita lahat',
    placesCountLabel: 'napiling lugar',
    categories: {
      all: 'Lahat',
      food: 'Kainan at Pagkain',
      attractions: 'Pasyalan at Malls',
      essentials: 'Mahahalagang Serbisyo',
      'must-visit': 'Dapat Puntahan sa Taipei',
      tours: '1-Day Tours',
      tips: 'Mga Tip',
    },
    navGroups: {
      aroundHotel: 'Paligid ng Hotel',
      aroundHotelHint: 'Walking distance',
      exploreTaipei: 'Explore Taipei',
      exploreTaipeiHint: 'Spots · Tours · Tips',
      airport: 'Airport Transfer',
      airportHint: 'MRT & drop-off form',
    },
    card: {
      hoursLabel: 'Karaniwang oras',
      hoursDisclaimer: 'I-check ang Google Maps para sa aktwal na oras at holiday',
      tipLabel: 'Lokal na Tip',
      transitLabel: 'Paano pumunta',
      navigateButton: 'Google Maps / Live Hours',
    },
    onboarding: {
      eyebrow: 'Ferrary Hotel Taipei',
      title: 'Maligayang Pagdating sa Taipei',
      subtitle: 'Piliin ang iyong wika at ilagay ang pangalan o room number (opsyonal).',
      chooseLanguage: 'Pumili ng wika',
      nameLabel: 'English name (opsyonal)',
      namePlaceholder: 'hal. Miguel, Joy',
      roomLabel: 'Room number (opsyonal)',
      roomPlaceholder: 'hal. 602',
      startButton: 'Simulan ang Paglilibot',
      privacyNote: 'Naka-save lang sa browser ng device na ito.',
    },
    menu: {
      title: 'Menu ng Bisita',
      editProfile: 'Baguhin ang pangalan / room',
      hotelInfo: 'Address ng Hotel',
      frontDesk: 'Kontakin ang Front Desk',
      supportGuide: 'Ililibre kami ng kape',
      openHotelMaps: 'Buksan ang hotel sa Google Maps',
      hotelPhoneNote: 'Emergency o na-lockout: i-dial ang 0 o 9 sa room phone',
      savedAs: 'Bisita',
    },
    chat: {
      fabLabel: 'Kontakin ang Front Desk',
      title: 'Front Desk Chat',
      subtitle: 'Simulation preview ng mensahe',
      emergencyBanner:
        'Para sa emergency (na-lock ang pinto, masama ang pakiramdam, nawalang gamit), mangyaring tumawag agad sa front desk gamit ang telepono sa kwarto (Dial 0 o 9)!',
      externalSwitchLabel: 'O mag-message sa:',
      lineButton: 'LINE Official',
      whatsappButton: 'WhatsApp',
      welcomeMessage:
        'Kumusta! Paano makakatulong ang front desk para maging mas komportable ang iyong stay sa Ferrary Hotel?',
      quickPromptLabel: 'Mabilisang hiling',
      quickPrompts: [
        'Pahingi po ng 2 extra bath towels',
        'Pwede po bang mag-iwan ng luggage pagkatapos mag-checkout?',
        'Pwede po bang magpatawag ng taxi?',
        'Saan ang pinakamalapit na MRT exit?',
      ],
      inputPlaceholder: 'Mag-type ng mensahe para sa front desk...',
      sendButton: 'Ipadala',
      sentReceipt: 'Naipadala na sa front desk',
      deskAutoReply:
        'Salamat, {name}! Natanggap na ng aming front desk ang iyong mensahe at sasagot kami agad.',
      guestBadgeLabel: 'Nagpapadala bilang',
    },
    tipJar: {
      sectionTitle: 'Nakatulong ba ang gabay na ito sa iyong Taipei trip?',
      sectionBody:
        'Kung nakatulong ito, maaari mong ilibre ng isang tasa ng kape ang aming lokal na team!',
      ctaButton: 'Buy us a coffee',
      modalTitle: 'Suportahan ang Lokal na Team',
      modalBody:
        'Ang gabay na ito ay libre para sa mga bisita ng Ferrary Hotel. Ang tip ay boluntaryo lamang.',
      bmcButton: 'Buy Me a Coffee',
      kofiButton: 'Suportahan sa Ko-fi',
      placeholderNotice: 'Placeholder link: palitan sa src/data/config.ts kapag handa na.',
      closeButton: 'Sa susunod na lang',
    },
    footer: {
      note: 'Gabay sa paligid para sa mga bisita ng Ferrary Hotel Taipei.',
      address: 'No. 41, Kangding Rd., Wanhua District, Taipei 108',
      disclaimer: 'Maaaring magbago ang oras at presyo kapag may holiday.',
    },
  },
};
