import type { LocaleCode } from '../types/guide';

export interface RoleWelcomeStrings {
  tabs: {
    visitor: string;
    guest: string;
    staff: string;
  };
  visitor: {
    title: string;
    subtitle: string;
    bullets: string[];
    startButton: string;
    guestSwitchHint: string;
    heroGreeting: string;
    menuBadge: string;
    menuDescription: string;
    menuGuestLoginButton: string;
  };
  guest: {
    rememberedBanner: string;
    clearRememberedButton: string;
    quickResumeButton: string;
  };
  visitorGate: {
    chatTitle: string;
    chatBody: string;
    airportOnlineNote: string;
    switchToGuestButton: string;
  };
}

export const ROLE_WELCOME_STRINGS: Record<LocaleCode, RoleWelcomeStrings> = {
  'zh-TW': {
    tabs: {
      visitor: '遊客',
      guest: '住客',
      staff: '櫃檯',
    },
    visitor: {
      title: '歡迎探索華麗大飯店周邊指南',
      subtitle: '不需輸入房號或個資，選擇語言即可立即瀏覽西門町與台北旅遊攻略。',
      bullets: [
        '西門町美食小吃、景點地圖、一日遊與台灣實用攻略',
        '給司機看、點餐問路、匯率換算與機場捷運參考',
        '若已入住本飯店，請切換至「住客」享專屬櫃檯聯絡與房號服務',
      ],
      startButton: '以遊客身分開始瀏覽',
      guestSwitchHint: '已經入住華麗大飯店？點擊上方「住客」填寫房號登入',
      heroGreeting: '歡迎光臨台北華麗大飯店周邊指南 · 遊客瀏覽模式',
      menuBadge: '遊客瀏覽模式',
      menuDescription: '目前免登入瀏覽周邊指南；若為住客，登入房號即可聯繫櫃檯與查詢專屬服務。',
      menuGuestLoginButton: '我是住客・填寫房號登入',
    },
    guest: {
      rememberedBanner: '已為您保留上次輸入的住宿資訊，直接點擊下方按鈕即可快速返回！',
      clearRememberedButton: '清除重填',
      quickResumeButton: '直接返回住客介面',
    },
    visitorGate: {
      chatTitle: '聯繫櫃檯功能僅限住客使用',
      chatBody: '為確保房務與送機需求能正確對應您的房間，請先切換為「住客」填寫訂房大名、房號與退房日期。',
      airportOnlineNote: '線上送出預約單僅限住客使用（遊客仍可直接點擊左側「產生／複製櫃檯預約摘要」）。',
      switchToGuestButton: '切換為住客登入',
    },
  },
  en: {
    tabs: {
      visitor: 'Visitor',
      guest: 'Guest',
      staff: 'Front Desk',
    },
    visitor: {
      title: 'Explore Ximending & Taipei',
      subtitle: 'No room number required. Choose your language and browse our neighborhood guide right away.',
      bullets: [
        'Curated Ximending dining, attractions, 1-day tours & Taiwan tips',
        'Show to Driver, Point & Show cards, currency converter & Airport MRT guide',
        'Staying with us? Switch to "Guest" to unlock Front Desk chat & room services',
      ],
      startButton: 'Browse as Visitor',
      guestSwitchHint: 'Staying at Ferrary Hotel? Tap "Guest" above to sign in with your room number',
      heroGreeting: 'Welcome to Ferrary Hotel Taipei Guide · Visitor Mode',
      menuBadge: 'Visitor Mode',
      menuDescription: 'Browsing without a room number. Staying with us? Sign in as a Guest to chat with Front Desk.',
      menuGuestLoginButton: 'In-House Guest Sign In',
    },
    guest: {
      rememberedBanner: 'Your previous stay details are saved—just tap below to jump right back in!',
      clearRememberedButton: 'Clear & Re-enter',
      quickResumeButton: 'Continue as Guest',
    },
    visitorGate: {
      chatTitle: 'Front Desk Chat is for In-House Guests',
      chatBody: 'So our team can assist your room accurately, please switch to Guest login and enter your name, room number, and check-out date.',
      airportOnlineNote: 'Online desk submission is for in-house guests (Visitors can still use "Generate & Copy Summary" on the left).',
      switchToGuestButton: 'Switch to Guest Sign In',
    },
  },
  ja: {
    tabs: {
      visitor: 'ビジター',
      guest: 'ご宿泊者',
      staff: 'フロント',
    },
    visitor: {
      title: '西門町・台北ガイドをすぐ見る',
      subtitle: '部屋番号の入力は不要です。言語を選ぶだけですぐに周辺ガイドをご覧いただけます。',
      bullets: [
        '西門町グルメ、観光スポット、日帰りモデルコース＆台湾お役立ち情報',
        'ドライバー提示カード、指差し会話、通貨換算、空港MRT案内',
        'ご宿泊のお客様は上の「ご宿泊者」から部屋番号でログインできます',
      ],
      startButton: 'ビジターとして閲覧する',
      guestSwitchHint: 'ご宿泊中の方は上の「ご宿泊者」タブから部屋番号を入力してください',
      heroGreeting: 'フェラリーホテル台北 周辺ガイドへようこそ（ビジター閲覧）',
      menuBadge: 'ビジター閲覧モード',
      menuDescription: '部屋番号なしでガイドを閲覧中です。ご宿泊のお客様はログインするとフロント連絡が使えます。',
      menuGuestLoginButton: 'ご宿泊者ログイン（部屋番号入力）',
    },
    guest: {
      rememberedBanner: '前回の宿泊情報を記憶しています。下のボタンを押すだけですぐに戻れます！',
      clearRememberedButton: 'クリアして入力し直す',
      quickResumeButton: 'このまま宿泊者画面へ戻る',
    },
    visitorGate: {
      chatTitle: 'フロント連絡はご宿泊者様専用です',
      chatBody: 'お部屋を正確に確認するため、「ご宿泊者」からご予約名・部屋番号・チェックアウト日をご入力ください。',
      airportOnlineNote: 'オンライン送信はご宿泊者専用です（左の「予約メモを作成・コピー」はどなたでもご利用いただけます）。',
      switchToGuestButton: 'ご宿泊者ログインへ切替',
    },
  },
  ko: {
    tabs: {
      visitor: '방문자',
      guest: '투숙객',
      staff: '프런트',
    },
    visitor: {
      title: '시먼딩 & 타이베이 가이드 둘러보기',
      subtitle: '객실 번호 입력 없이 언어만 선택하면 바로 주변 맛집과 여행 정보를 볼 수 있습니다.',
      bullets: [
        '시먼딩 맛집, 명소 지도, 당일치기 코스 & 대만 여행 꿀팁',
        '기사님 보여주기, 주문/길묻기 카드, 환율 계산기 & 공항철도 안내',
        '투숙 중이시라면 상단 "투숙객" 탭에서 객실 번호로 로그인해 주세요',
      ],
      startButton: '방문자로 바로 둘러보기',
      guestSwitchHint: '페라리 호텔 투숙객이신가요? 상단 "투숙객" 탭에서 객실 번호를 입력해 주세요',
      heroGreeting: '타이베이 페라리 호텔 주변 가이드에 오신 것을 환영합니다 · 방문자 모드',
      menuBadge: '방문자 모드',
      menuDescription: '로그인 없이 주변 가이드를 보고 있습니다. 투숙객 로그인 시 프런트 채팅을 이용할 수 있습니다.',
      menuGuestLoginButton: '투숙객 로그인 (객실 번호 입력)',
    },
    guest: {
      rememberedBanner: '이전에 입력한 투숙 정보가 저장되어 있습니다. 아래 버튼만 누르면 바로 돌아갈 수 있어요!',
      clearRememberedButton: '지우고 다시 입력',
      quickResumeButton: '투숙객 화면으로 바로 돌아가기',
    },
    visitorGate: {
      chatTitle: '프런트 문의는 투숙객 전용 기능입니다',
      chatBody: '객실 확인을 위해 "투숙객"으로 전환하여 예약자명, 객실 번호, 체크아웃 날짜를 입력해 주세요.',
      airportOnlineNote: '온라인 예약 전송은 투숙객 전용입니다(방문자도 왼쪽 "요약 생성/복사" 버튼은 바로 사용할 수 있습니다).',
      switchToGuestButton: '투숙객 로그인으로 전환',
    },
  },
  vi: {
    tabs: {
      visitor: 'Khách tham quan',
      guest: 'Khách lưu trú',
      staff: 'Lễ tân',
    },
    visitor: {
      title: 'Khám phá Tây Môn Đình & Đài Bắc',
      subtitle: 'Không cần nhập số phòng. Chỉ cần chọn ngôn ngữ để xem ngay cẩm nang quanh khách sạn.',
      bullets: [
        'Ẩm thực Tây Môn Đình, điểm tham quan, lịch trình 1 ngày & mẹo du lịch Đài Loan',
        'Thẻ đưa tài xế, thẻ chỉ món, đổi tiền tệ & hướng dẫn MRT ra sân bay',
        'Đang lưu trú tại khách sạn? Chuyển sang "Khách lưu trú" để nhắn tin với Lễ tân',
      ],
      startButton: 'Xem ngay (Khách tham quan)',
      guestSwitchHint: 'Bạn đang nghỉ tại khách sạn? Chọn mục "Khách lưu trú" ở trên để nhập số phòng',
      heroGreeting: 'Chào mừng đến Cẩm nang Ferrary Hotel Taipei · Chế độ Khách tham quan',
      menuBadge: 'Chế độ Khách tham quan',
      menuDescription: 'Đang xem cẩm nang không cần số phòng. Đăng nhập Khách lưu trú để liên hệ Lễ tân.',
      menuGuestLoginButton: 'Đăng nhập Khách lưu trú',
    },
    guest: {
      rememberedBanner: 'Thông tin lưu trú trước đó của bạn vẫn được giữ nguyên — chỉ cần bấm nút bên dưới để quay lại ngay!',
      clearRememberedButton: 'Xóa & nhập lại',
      quickResumeButton: 'Quay lại chế độ Khách lưu trú',
    },
    visitorGate: {
      chatTitle: 'Nhắn tin Lễ tân chỉ dành cho Khách lưu trú',
      chatBody: 'Để hỗ trợ đúng phòng của bạn, vui lòng chuyển sang đăng nhập Khách lưu trú và nhập tên đặt phòng, số phòng và ngày trả phòng.',
      airportOnlineNote: 'Gửi yêu cầu trực tuyến chỉ dành cho Khách lưu trú (bạn vẫn có thể bấm "Tạo & sao chép tóm tắt" bên trái).',
      switchToGuestButton: 'Chuyển sang Khách lưu trú',
    },
  },
  th: {
    tabs: {
      visitor: 'ผู้เยี่ยมชม',
      guest: 'ผู้เข้าพัก',
      staff: 'แผนกต้อนรับ',
    },
    visitor: {
      title: 'สำรวจย่านซีเหมินติงและไทเป',
      subtitle: 'ไม่ต้องกรอกเลขห้อง เพียงเลือกภาษาก็สามารถดูคู่มือท่องเที่ยวรอบโรงแรมได้ทันที',
      bullets: [
        'ร้านอาหารซีเหมินติง ที่เที่ยว แผนเที่ยว 1 วัน และเคล็ดลับเที่ยวไต้หวัน',
        'การ์ดให้คนขับดู การ์ดสั่งอาหาร แปลงค่าเงิน และข้อมูลรถไฟฟ้าสนามบิน',
        'หากเข้าพักกับโรงแรม กดแท็บ "ผู้เข้าพัก" ด้านบนเพื่อติดต่อแผนกต้อนรับ',
      ],
      startButton: 'เข้าชมในฐานะผู้เยี่ยมชม',
      guestSwitchHint: 'เข้าพักที่โรงแรมอยู่ใช่ไหม? กดแท็บ "ผู้เข้าพัก" ด้านบนเพื่อกรอกเลขห้อง',
      heroGreeting: 'ยินดีต้อนรับสู่คู่มือโรงแรมเฟอร์รารี ไทเป · โหมดผู้เยี่ยมชม',
      menuBadge: 'โหมดผู้เยี่ยมชม',
      menuDescription: 'กำลังดูคู่มือโดยไม่ระบุเลขห้อง หากเป็นผู้เข้าพักสามารถเข้าสู่ระบบเพื่อแชตกับแผนกต้อนรับได้',
      menuGuestLoginButton: 'เข้าสู่ระบบผู้เข้าพัก (กรอกเลขห้อง)',
    },
    guest: {
      rememberedBanner: 'ระบบจำข้อมูลการเข้าพักครั้งล่าสุดไว้ให้แล้ว กดปุ่มด้านล่างเพื่อกลับเข้าใช้งานได้ทันที!',
      clearRememberedButton: 'ล้างและกรอกใหม่',
      quickResumeButton: 'กลับเข้าสู่หน้าผู้เข้าพักทันที',
    },
    visitorGate: {
      chatTitle: 'แชตติดต่อแผนกต้อนรับสำหรับผู้เข้าพักเท่านั้น',
      chatBody: 'เพื่อให้เจ้าหน้าที่ดูแลห้องพักของคุณได้ถูกต้อง กรุณาสลับไปเข้าสู่ระบบผู้เข้าพักพร้อมกรอกชื่อ เลขห้อง และวันเช็กเอาต์',
      airportOnlineNote: 'การส่งคำขอออนไลน์สำหรับผู้เข้าพักเท่านั้น (ผู้เยี่ยมชมยังกด "สร้างและคัดลอกสรุปให้เคาน์เตอร์" ด้านซ้ายได้)',
      switchToGuestButton: 'สลับเป็นเข้าสู่ระบบผู้เข้าพัก',
    },
  },
  tl: {
    tabs: {
      visitor: 'Bisita',
      guest: 'Naka-check in',
      staff: 'Front Desk',
    },
    visitor: {
      title: 'I-explore ang Ximending at Taipei',
      subtitle: 'Hindi kailangan ng room number. Pumili lang ng wika para agad mabasa ang gabay.',
      bullets: [
        'Mga kainan sa Ximending, pasyalan, 1-day tours at Taiwan travel tips',
        'Show to Driver, Point & Show cards, currency converter at Airport MRT guide',
        'Naka-check in sa hotel? Piliin ang "Naka-check in" sa itaas para sa Front Desk chat',
      ],
      startButton: 'Mag-browse bilang Bisita',
      guestSwitchHint: 'Naka-check in sa Ferrary Hotel? Pindutin ang "Naka-check in" sa itaas',
      heroGreeting: 'Maligayang pagdating sa Ferrary Hotel Taipei Guide · Visitor Mode',
      menuBadge: 'Visitor Mode',
      menuDescription: 'Nagba-browse nang walang room number. Mag-sign in bilang guest para makausap ang Front Desk.',
      menuGuestLoginButton: 'Guest Sign In (Ilagay ang Room)',
    },
    guest: {
      rememberedBanner: 'Naka-save pa ang huli mong room details—pindutin lang ang button sa ibaba para bumalik agad!',
      clearRememberedButton: 'I-clear at ulitin',
      quickResumeButton: 'Bumalik agad sa Guest View',
    },
    visitorGate: {
      chatTitle: 'Para sa mga Naka-check in na Guest ang Front Desk Chat',
      chatBody: 'Para matulungan nang tama ang inyong kuwarto, lumipat sa Guest sign in at ilagay ang pangalan, room number, at check-out date.',
      airportOnlineNote: 'Para sa in-house guests ang online submit (maaari pa ring gamitin ang "Generate & Copy Summary" sa kaliwa).',
      switchToGuestButton: 'Lumipat sa Guest Sign In',
    },
  },
};
