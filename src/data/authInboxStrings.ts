import type { LocaleCode, RequestCategory } from '../types/guide';
import type { GuestValidationErrorKey } from '../utils/checkoutUtils';

export interface AuthInboxStrings {
  auth: {
    guestTab: string;
    staffTab: string;
    staffTabTitle: string;
    staffTabSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    roomLabel: string;
    roomPlaceholder: string;
    checkOutLabel: string;
    checkOutHelper: string;
    requiredBadge: string;
    errors: Record<GuestValidationErrorKey, string>;
    expiredBanner: string;
    greetingWithStay: string;
    privacyAutoClearNote: string;
    cancelEdit: string;
  };
  menu: {
    stayLabel: string;
    roomShort: string;
    checkOutShort: string;
    autoClearShort: string;
    signOutSwitch: string;
    staffPortalActive: string;
  };
  categories: {
    selectorLabel: string;
    filterAll: string;
    labels: Record<RequestCategory, string>;
  };
  chat: {
    stayBadgeLabel: string;
  };
  inbox: {
    searchPlaceholder: string;
    statusAll: string;
    statusPending: string;
    statusResolved: string;
    statusArchived: string;
    archivedBadge: string;
    viewTimeline: string;
    viewByRoom: string;
    checkOutDateLabel: string;
    autoClearAtLabel: string;
    roomRequestsCount: string;
    expandThread: string;
    collapseThread: string;
    pendingBadgeShort: string;
    restorePending: string;
    noSearchResults: string;
    clearFilters: string;
    autoArchiveNote: string;
  };
}

export const CATEGORY_BADGE_STYLES: Record<RequestCategory, string> = {
  housekeeping: 'bg-sky-50 text-sky-800 border-sky-200',
  maintenance: 'bg-rose-50 text-rose-800 border-rose-200',
  transport: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'local-info': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  other: 'bg-stone-100 text-stone-700 border-stone-200',
};

export const CATEGORY_ACTIVE_STYLES: Record<RequestCategory, string> = {
  housekeeping: 'bg-sky-700 text-white border-sky-700',
  maintenance: 'bg-rose-700 text-white border-rose-700',
  transport: 'bg-indigo-700 text-white border-indigo-700',
  'local-info': 'bg-emerald-700 text-white border-emerald-700',
  other: 'bg-[#162A44] text-white border-[#162A44]',
};

export const AUTH_INBOX_STRINGS: Record<LocaleCode, AuthInboxStrings> = {
  'zh-TW': {
    auth: {
      guestTab: '旅客登入',
      staffTab: '櫃檯人員登入',
      staffTabTitle: '櫃檯人員工作台',
      staffTabSubtitle: '僅限飯店櫃檯人員使用。登入後即可即時管理旅客需求、雙向自動翻譯與退房封存。',
      nameLabel: '訂房大名',
      namePlaceholder: '例如：Alex Chen',
      roomLabel: '房號',
      roomPlaceholder: '例如：602',
      checkOutLabel: '退房日期',
      checkOutHelper: '系統將於退房當日台灣時間中午 12:00 自動失效並清除您的住宿紀錄。',
      requiredBadge: '必填',
      errors: {
        nameRequired: '請輸入訂房大名。',
        roomRequired: '請輸入房號。',
        roomInvalid: '查無此房號，請輸入本飯店有效房號（301–312、501–1112、1201–1207，無 4 樓）。',
        checkOutRequired: '請選擇退房日期。',
        checkOutPast: '退房日期不可早於今天。',
      },
      expiredBanner: '感謝您的入住！您的住宿資訊已於退房時間自動清除。',
      greetingWithStay: 'Hi, {name} · {room} 房 · 退房：{date}',
      privacyAutoClearNote: '為保護隱私，您的個人住宿資訊將於退房日中午 12:00（台灣時間）自動清除。',
      cancelEdit: '取消',
    },
    menu: {
      stayLabel: '本次住宿資訊',
      roomShort: '房號',
      checkOutShort: '退房日',
      autoClearShort: '自動清除',
      signOutSwitch: '登出／切換身分',
      staffPortalActive: '返回櫃檯收件匣',
    },
    categories: {
      selectorLabel: '需求分類',
      filterAll: '全部分類',
      labels: {
        housekeeping: '房務備品',
        maintenance: '設施報修',
        transport: '交通叫車／送機預約',
        'local-info': '旅遊諮詢',
        other: '其他需求',
      },
    },
    chat: {
      stayBadgeLabel: '自動帶入住宿資訊',
    },
    inbox: {
      searchPlaceholder: '搜尋房號 / 客人姓名',
      statusAll: '全部',
      statusPending: '🔴 未處理',
      statusResolved: '🟢 已處理',
      statusArchived: '📦 已退房封存',
      archivedBadge: '已過期封存',
      viewTimeline: '依時間／需求列表',
      viewByRoom: '依房號分組',
      checkOutDateLabel: '退房日期',
      autoClearAtLabel: '自動清除',
      roomRequestsCount: '則留言',
      expandThread: '展開對話',
      collapseThread: '收合對話',
      pendingBadgeShort: '待處理',
      restorePending: '還原未處理',
      noSearchResults: '找不到符合條件的留言。',
      clearFilters: '清除篩選條件',
      autoArchiveNote: '超過退房日中午 12:00（台灣時間）的紀錄會自動歸入「已退房封存」。',
    },
  },
  en: {
    auth: {
      guestTab: 'Guest Login',
      staffTab: 'Staff Login',
      staffTabTitle: 'Front Desk Staff Portal',
      staffTabSubtitle: 'For authorized hotel staff only. Manage live guest requests, automatic translations, and check-out archives.',
      nameLabel: 'Full Name on Reservation',
      namePlaceholder: 'e.g. Alex Chen',
      roomLabel: 'Room Number',
      roomPlaceholder: 'e.g. 602',
      checkOutLabel: 'Check-out Date',
      checkOutHelper: 'Your stay session expires and clears automatically at 12:00 PM (Taipei time) on your check-out date.',
      requiredBadge: 'Required',
      errors: {
        nameRequired: 'Please enter the full name on your reservation.',
        roomRequired: 'Please enter your room number.',
        roomInvalid: 'Invalid room number. Please enter a valid hotel room (301–312, 501–1112, or 1201–1207; no 4th floor).',
        checkOutRequired: 'Please select your check-out date.',
        checkOutPast: 'Check-out date cannot be earlier than today.',
      },
      expiredBanner: 'Thank you for staying with us! Your stay information was automatically cleared at check-out time.',
      greetingWithStay: 'Hi, {name} · Room {room} · Out: {date}',
      privacyAutoClearNote: 'For your privacy, your stay details clear automatically at 12:00 PM (UTC+8) on check-out day.',
      cancelEdit: 'Cancel',
    },
    menu: {
      stayLabel: 'Current Stay',
      roomShort: 'Room',
      checkOutShort: 'Check-out',
      autoClearShort: 'Auto-clears',
      signOutSwitch: 'Sign out / Switch role',
      staffPortalActive: 'Open Front Desk Inbox',
    },
    categories: {
      selectorLabel: 'Request Category',
      filterAll: 'All Categories',
      labels: {
        housekeeping: 'Housekeeping',
        maintenance: 'Maintenance',
        transport: 'Transport / Airport',
        'local-info': 'Local Info',
        other: 'Other',
      },
    },
    chat: {
      stayBadgeLabel: 'Auto-attached stay details',
    },
    inbox: {
      searchPlaceholder: 'Search room / guest name',
      statusAll: 'All',
      statusPending: '🔴 Pending',
      statusResolved: '🟢 Resolved',
      statusArchived: '📦 Archived / Expired',
      archivedBadge: 'Expired / Archived',
      viewTimeline: 'Timeline List',
      viewByRoom: 'Group by Room',
      checkOutDateLabel: 'Check-out',
      autoClearAtLabel: 'Auto-clear',
      roomRequestsCount: 'messages',
      expandThread: 'Expand thread',
      collapseThread: 'Collapse',
      pendingBadgeShort: 'pending',
      restorePending: 'Restore Pending',
      noSearchResults: 'No messages match your search or filters.',
      clearFilters: 'Clear filters',
      autoArchiveNote: 'Requests past 12:00 PM (UTC+8) on check-out day move automatically to Archived.',
    },
  },
  ja: {
    auth: {
      guestTab: 'ご宿泊者ログイン',
      staffTab: 'スタッフログイン',
      staffTabTitle: 'フロントスタッフ管理画面',
      staffTabSubtitle: 'ホテルスタッフ専用。ゲストからのご要望、自動翻訳、チェックアウト後の記録を管理できます。',
      nameLabel: 'ご予約名（フルネーム）',
      namePlaceholder: '例：Taro Yamada',
      roomLabel: '部屋番号',
      roomPlaceholder: '例：602',
      checkOutLabel: 'チェックアウト日',
      checkOutHelper: 'チェックアウト日の正午12:00（台湾時間）に、ご滞在情報は自動的に消去されます。',
      requiredBadge: '必須',
      errors: {
        nameRequired: 'ご予約名を入力してください。',
        roomRequired: '部屋番号を入力してください。',
        roomInvalid: '該当する部屋番号がありません。有効な部屋番号（301–312、501–1112、1201–1207／4階なし）をご入力ください。',
        checkOutRequired: 'チェックアウト日を選択してください。',
        checkOutPast: '本日より前の日付は選択できません。',
      },
      expiredBanner: 'ご宿泊ありがとうございました。ご滞在情報はチェックアウト時刻に自動消去されました。',
      greetingWithStay: '{name}様 · {room}号室 · 退室：{date}',
      privacyAutoClearNote: 'プライバシー保護のため、滞在情報はチェックアウト日正午12:00に自動消去されます。',
      cancelEdit: 'キャンセル',
    },
    menu: {
      stayLabel: 'ご滞在情報',
      roomShort: '部屋',
      checkOutShort: '退室日',
      autoClearShort: '自動消去',
      signOutSwitch: 'ログアウト／切替',
      staffPortalActive: 'フロント受信箱へ',
    },
    categories: {
      selectorLabel: 'カテゴリ',
      filterAll: 'すべて',
      labels: {
        housekeeping: 'アメニティ・清掃',
        maintenance: '設備修理',
        transport: '送迎・タクシー・空港',
        'local-info': '観光案内',
        other: 'その他',
      },
    },
    chat: {
      stayBadgeLabel: '滞在情報を自動入力',
    },
    inbox: {
      searchPlaceholder: '部屋番号 / お名前で検索',
      statusAll: 'すべて',
      statusPending: '🔴 未対応',
      statusResolved: '🟢 対応済',
      statusArchived: '📦 退室アーカイブ',
      archivedBadge: '期限切れ保管',
      viewTimeline: '時系列リスト',
      viewByRoom: '部屋別グループ',
      checkOutDateLabel: '退室日',
      autoClearAtLabel: '自動消去',
      roomRequestsCount: '件',
      expandThread: '詳細を開く',
      collapseThread: '閉じる',
      pendingBadgeShort: '未対応',
      restorePending: '未対応に戻す',
      noSearchResults: '該当するメッセージがありません。',
      clearFilters: '条件をクリア',
      autoArchiveNote: 'チェックアウト日12:00（台湾時間）を過ぎた記録は自動で退室アーカイブへ移動します。',
    },
  },
  ko: {
    auth: {
      guestTab: '투숙객 로그인',
      staffTab: '직원 로그인',
      staffTabTitle: '프런트 직원 전용 포털',
      staffTabSubtitle: '허가된 호텔 직원 전용입니다. 투숙객 요청, 자동 번역 및 체크아웃 보관함을 관리합니다.',
      nameLabel: '예약자 성명',
      namePlaceholder: '예: Minjun Kim',
      roomLabel: '객실 번호',
      roomPlaceholder: '예: 602',
      checkOutLabel: '체크아웃 날짜',
      checkOutHelper: '체크아웃 당일 낮 12:00(대만 시간)에 투숙 정보가 자동으로 삭제됩니다.',
      requiredBadge: '필수',
      errors: {
        nameRequired: '예약자 성명을 입력해 주세요.',
        roomRequired: '객실 번호를 입력해 주세요.',
        roomInvalid: '존재하지 않는 객실 번호입니다. 유효한 객실 번호(301–312, 501–1112, 1201–1207 / 4층 없음)를 입력해 주세요.',
        checkOutRequired: '체크아웃 날짜를 선택해 주세요.',
        checkOutPast: '오늘 이전 날짜는 선택할 수 없습니다.',
      },
      expiredBanner: '숙박해 주셔서 감사합니다! 투숙 정보가 체크아웃 시간에 맞춰 자동으로 삭제되었습니다.',
      greetingWithStay: '{name}님 · {room}호 · 체크아웃: {date}',
      privacyAutoClearNote: '개인정보 보호를 위해 투숙 정보는 체크아웃 당일 12:00(UTC+8)에 자동 삭제됩니다.',
      cancelEdit: '취소',
    },
    menu: {
      stayLabel: '투숙 정보',
      roomShort: '객실',
      checkOutShort: '체크아웃',
      autoClearShort: '자동 삭제',
      signOutSwitch: '로그아웃 / 전환',
      staffPortalActive: '프런트 받은편지함',
    },
    categories: {
      selectorLabel: '요청 분류',
      filterAll: '전체 분류',
      labels: {
        housekeeping: '객실 비품',
        maintenance: '시설 수리',
        transport: '택시·공항 샌딩',
        'local-info': '여행 문의',
        other: '기타 요청',
      },
    },
    chat: {
      stayBadgeLabel: '투숙 정보 자동 첨부',
    },
    inbox: {
      searchPlaceholder: '객실 번호 / 이름 검색',
      statusAll: '전체',
      statusPending: '🔴 미처리',
      statusResolved: '🟢 처리완료',
      statusArchived: '📦 체크아웃 보관',
      archivedBadge: '만료 보관',
      viewTimeline: '시간순 목록',
      viewByRoom: '객실별 보기',
      checkOutDateLabel: '체크아웃',
      autoClearAtLabel: '자동 삭제',
      roomRequestsCount: '건',
      expandThread: '대화 열기',
      collapseThread: '접기',
      pendingBadgeShort: '대기',
      restorePending: '미처리로 복원',
      noSearchResults: '검색 조건에 맞는 메시지가 없습니다.',
      clearFilters: '필터 초기화',
      autoArchiveNote: '체크아웃 낮 12:00(UTC+8)가 지난 요청은 자동으로 체크아웃 보관함으로 이동합니다.',
    },
  },
  vi: {
    auth: {
      guestTab: 'Khách lưu trú',
      staffTab: 'Nhân viên lễ tân',
      staffTabTitle: 'Cổng quản lý lễ tân',
      staffTabSubtitle: 'Dành riêng cho nhân viên khách sạn. Quản lý yêu cầu, dịch tự động và lưu trữ trả phòng.',
      nameLabel: 'Họ tên đặt phòng',
      namePlaceholder: 'VD: Minh Nguyen',
      roomLabel: 'Số phòng',
      roomPlaceholder: 'VD: 602',
      checkOutLabel: 'Ngày trả phòng',
      checkOutHelper: 'Thông tin lưu trú sẽ tự động hết hạn và xóa lúc 12:00 trưa (giờ Đài Loan) ngày trả phòng.',
      requiredBadge: 'Bắt buộc',
      errors: {
        nameRequired: 'Vui lòng nhập họ tên đặt phòng.',
        roomRequired: 'Vui lòng nhập số phòng.',
        roomInvalid: 'Số phòng không hợp lệ. Vui lòng nhập đúng số phòng khách sạn (301–312, 501–1112, 1201–1207; không có tầng 4).',
        checkOutRequired: 'Vui lòng chọn ngày trả phòng.',
        checkOutPast: 'Ngày trả phòng không thể trước hôm nay.',
      },
      expiredBanner: 'Cảm ơn quý khách đã lưu trú! Thông tin của bạn đã được tự động xóa khi đến giờ trả phòng.',
      greetingWithStay: 'Xin chào {name} · Phòng {room} · Trả phòng: {date}',
      privacyAutoClearNote: 'Để bảo mật, thông tin lưu trú sẽ tự động xóa lúc 12:00 (UTC+8) ngày trả phòng.',
      cancelEdit: 'Hủy',
    },
    menu: {
      stayLabel: 'Thông tin lưu trú',
      roomShort: 'Phòng',
      checkOutShort: 'Trả phòng',
      autoClearShort: 'Tự xóa',
      signOutSwitch: 'Đăng xuất / Đổi vai trò',
      staffPortalActive: 'Mở hộp thư lễ tân',
    },
    categories: {
      selectorLabel: 'Loại yêu cầu',
      filterAll: 'Tất cả',
      labels: {
        housekeeping: 'Buồng phòng',
        maintenance: 'Sửa chữa',
        transport: 'Taxi / Xe sân bay',
        'local-info': 'Tư vấn du lịch',
        other: 'Khác',
      },
    },
    chat: {
      stayBadgeLabel: 'Tự động đính kèm thông tin phòng',
    },
    inbox: {
      searchPlaceholder: 'Tìm số phòng / tên khách',
      statusAll: 'Tất cả',
      statusPending: '🔴 Chờ xử lý',
      statusResolved: '🟢 Đã xử lý',
      statusArchived: '📦 Đã trả phòng',
      archivedBadge: 'Đã lưu trữ',
      viewTimeline: 'Theo thời gian',
      viewByRoom: 'Nhóm theo phòng',
      checkOutDateLabel: 'Trả phòng',
      autoClearAtLabel: 'Tự xóa',
      roomRequestsCount: 'tin nhắn',
      expandThread: 'Xem hội thoại',
      collapseThread: 'Thu gọn',
      pendingBadgeShort: 'chờ',
      restorePending: 'Chuyển chờ xử lý',
      noSearchResults: 'Không tìm thấy tin nhắn phù hợp.',
      clearFilters: 'Xóa bộ lọc',
      autoArchiveNote: 'Yêu cầu quá 12:00 trưa ngày trả phòng (UTC+8) sẽ tự chuyển sang mục Đã trả phòng.',
    },
  },
  th: {
    auth: {
      guestTab: 'ผู้เข้าพัก',
      staffTab: 'พนักงานต้อนรับ',
      staffTabTitle: 'ระบบจัดการพนักงานต้อนรับ',
      staffTabSubtitle: 'สำหรับพนักงานโรงแรมเท่านั้น จัดการคำขอ แปลภาษาอัตโนมัติ และประวัติหลังเช็กเอาต์',
      nameLabel: 'ชื่อ-นามสกุลผู้จอง',
      namePlaceholder: 'เช่น Niran S.',
      roomLabel: 'หมายเลขห้อง',
      roomPlaceholder: 'เช่น 602',
      checkOutLabel: 'วันเช็กเอาต์',
      checkOutHelper: 'ข้อมูลการเข้าพักจะหมดอายุและถูกลบอัตโนมัติเวลา 12:00 น. (เวลาไต้หวัน) ของวันเช็กเอาต์',
      requiredBadge: 'จำเป็น',
      errors: {
        nameRequired: 'กรุณากรอกชื่อ-นามสกุลผู้จอง',
        roomRequired: 'กรุณากรอกหมายเลขห้อง',
        roomInvalid: 'ไม่พบหมายเลขห้องนี้ กรุณากรอกหมายเลขห้องของโรงแรมให้ถูกต้อง (301–312, 501–1112, 1201–1207 ไม่มีชั้น 4)',
        checkOutRequired: 'กรุณาเลือกวันเช็กเอาต์',
        checkOutPast: 'ไม่สามารถเลือกวันที่ก่อนวันนี้ได้',
      },
      expiredBanner: 'ขอบคุณที่เข้าพักกับเรา! ข้อมูลการเข้าพักของคุณถูกลบอัตโนมัติเมื่อถึงเวลาเช็กเอาต์แล้ว',
      greetingWithStay: 'สวัสดี {name} · ห้อง {room} · เช็กเอาต์: {date}',
      privacyAutoClearNote: 'เพื่อความเป็นส่วนตัว ข้อมูลจะถูกลบอัตโนมัติเวลา 12:00 น. (UTC+8) ในวันเช็กเอาต์',
      cancelEdit: 'ยกเลิก',
    },
    menu: {
      stayLabel: 'ข้อมูลการเข้าพัก',
      roomShort: 'ห้อง',
      checkOutShort: 'เช็กเอาต์',
      autoClearShort: 'ลบอัตโนมัติ',
      signOutSwitch: 'ออกจากระบบ / สลับบทบาท',
      staffPortalActive: 'เปิดกล่องข้อความพนักงาน',
    },
    categories: {
      selectorLabel: 'หมวดหมู่คำขอ',
      filterAll: 'ทั้งหมด',
      labels: {
        housekeeping: 'ของใช้ในห้อง',
        maintenance: 'แจ้งซ่อม',
        transport: 'แท็กซี่ / ส่งสนามบิน',
        'local-info': 'แนะนำท่องเที่ยว',
        other: 'อื่น ๆ',
      },
    },
    chat: {
      stayBadgeLabel: 'แนบข้อมูลการเข้าพักอัตโนมัติ',
    },
    inbox: {
      searchPlaceholder: 'ค้นหาห้อง / ชื่อผู้เข้าพัก',
      statusAll: 'ทั้งหมด',
      statusPending: '🔴 รอดำเนินการ',
      statusResolved: '🟢 เสร็จสิ้น',
      statusArchived: '📦 เช็กเอาต์แล้ว',
      archivedBadge: 'เก็บถาวรแล้ว',
      viewTimeline: 'รายการตามเวลา',
      viewByRoom: 'แยกตามห้อง',
      checkOutDateLabel: 'เช็กเอาต์',
      autoClearAtLabel: 'ลบอัตโนมัติ',
      roomRequestsCount: 'ข้อความ',
      expandThread: 'ดูการสนทนา',
      collapseThread: 'ซ่อน',
      pendingBadgeShort: 'รอ',
      restorePending: 'ย้ายเป็นรอดำเนินการ',
      noSearchResults: 'ไม่พบข้อความที่ตรงกับการค้นหา',
      clearFilters: 'ล้างตัวกรอง',
      autoArchiveNote: 'ข้อความที่เกิน 12:00 น. (UTC+8) ของวันเช็กเอาต์จะถูกย้ายไปที่เก็บถาวรอัตโนมัติ',
    },
  },
  tl: {
    auth: {
      guestTab: 'Bisita',
      staffTab: 'Staff Login',
      staffTabTitle: 'Portal ng Front Desk Staff',
      staffTabSubtitle: 'Para lamang sa mga awtorisadong staff ng hotel. Pamahalaan ang mga mensahe, translation, at check-out archives.',
      nameLabel: 'Buong Pangalan sa Booking',
      namePlaceholder: 'hal. Maria Santos',
      roomLabel: 'Numero ng Kwarto',
      roomPlaceholder: 'hal. 602',
      checkOutLabel: 'Petsa ng Check-out',
      checkOutHelper: 'Awtomatikong mag-e-expire at mabubura ang iyong stay info sa 12:00 PM (oras sa Taipei) sa araw ng check-out.',
      requiredBadge: 'Kailangan',
      errors: {
        nameRequired: 'Pakilagay ang buong pangalan sa booking.',
        roomRequired: 'Pakilagay ang numero ng iyong kwarto.',
        roomInvalid: 'Hindi valid ang room number. Ilagay ang tamang room ng hotel (301–312, 501–1112, o 1201–1207; walang 4th floor).',
        checkOutRequired: 'Pakipili ang iyong check-out date.',
        checkOutPast: 'Hindi pwedeng mas maaga sa ngayon ang check-out date.',
      },
      expiredBanner: 'Salamat sa pagtuloy sa amin! Awtomatikong nabura ang iyong impormasyon sa oras ng check-out.',
      greetingWithStay: 'Kumusta, {name} · Room {room} · Out: {date}',
      privacyAutoClearNote: 'Para sa privacy, awtomatikong mabubura ang stay details sa 12:00 PM (UTC+8) sa check-out day.',
      cancelEdit: 'Kanselahin',
    },
    menu: {
      stayLabel: 'Iyong Stay',
      roomShort: 'Kwarto',
      checkOutShort: 'Check-out',
      autoClearShort: 'Auto-clear',
      signOutSwitch: 'Mag-sign out / Magpalit',
      staffPortalActive: 'Buksan ang Staff Inbox',
    },
    categories: {
      selectorLabel: 'Kategorya',
      filterAll: 'Lahat',
      labels: {
        housekeeping: 'Housekeeping',
        maintenance: 'Pagkukumpuni',
        transport: 'Taxi / Airport',
        'local-info': 'Impormasyon',
        other: 'Iba pa',
      },
    },
    chat: {
      stayBadgeLabel: 'Awtomatikong nakalakip ang stay info',
    },
    inbox: {
      searchPlaceholder: 'Maghanap ng kwarto / pangalan',
      statusAll: 'Lahat',
      statusPending: '🔴 Pending',
      statusResolved: '🟢 Resolved',
      statusArchived: '📦 Archived',
      archivedBadge: 'Naka-archive',
      viewTimeline: 'Timeline List',
      viewByRoom: 'Ayos ayon sa Kwarto',
      checkOutDateLabel: 'Check-out',
      autoClearAtLabel: 'Auto-clear',
      roomRequestsCount: 'mensahe',
      expandThread: 'Buksan ang thread',
      collapseThread: 'Isara',
      pendingBadgeShort: 'pending',
      restorePending: 'Ibalik sa Pending',
      noSearchResults: 'Walang mensaheng tumugma sa iyong hinahanap.',
      clearFilters: 'I-clear ang filter',
      autoArchiveNote: 'Ang mga request na lampas 12:00 PM (UTC+8) sa check-out day ay awtomatikong mapupunta sa Archived.',
    },
  },
};
