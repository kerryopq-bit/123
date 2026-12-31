import type { AnnouncementPriority, LocaleCode } from '../types/guide';

export interface AnnouncementTemplateItem {
  id: string;
  label: string;
  priority: AnnouncementPriority;
  title: string;
  message: string;
}

export interface AnnouncementUIStrings {
  guest: {
    sectionTitle: string;
    bellLabel: string;
    allRoomsBadge: string;
    roomExclusiveBadge: string; // {room}
    priorityLabel: Record<AnnouncementPriority, string>;
    acknowledgeBtn: string;
    acknowledgedTag: string;
    markAllReadBtn: string;
    viewAllBtn: string; // {count}
    showOriginalBtn: string;
    showTranslatedBtn: string;
    translatingHint: string;
    modalTitle: string;
    modalSubtitle: string; // {room}
    emptyTitle: string;
    emptyBody: string;
    closeBtn: string;
    justArrivedToast: string;
  };
  staff: {
    tabInbox: string;
    tabBroadcast: string;
    panelTitle: string;
    panelSubtitle: string;
    privacyHint: string;
    targetLabel: string;
    scopeAllTitle: string;
    scopeAllDesc: string;
    scopeRoomsTitle: string;
    scopeRoomsDesc: string;
    selectedCount: string; // {count}
    clearSelection: string;
    selectActiveTicketRooms: string; // {count}
    searchRoomPlaceholder: string;
    selectFloor: string;
    unselectFloor: string;
    priorityLabel: string;
    priorityOptions: Record<AnnouncementPriority, string>;
    quickTemplatesLabel: string;
    titleLabel: string;
    titlePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    expiryLabel: string;
    expiryOptions: {
      h24: string;
      h48: string;
      h72: string;
      none: string;
    };
    sendBtn: string;
    sendingBtn: string;
    sentSuccessToast: string;
    errorEmptyMessage: string;
    errorNoRooms: string;
    historyTitle: string;
    historyCount: string; // {active} / {total}
    historyEmpty: string;
    statusActive: string;
    statusInactive: string;
    statusExpired: string;
    targetAllTag: string;
    targetRoomsTag: string; // {count}
    deactivateBtn: string;
    reactivateBtn: string;
    deleteBtn: string;
    confirmDeleteBtn: string;
    cancelBtn: string;
    localDemoNote: string;
  };
}

export const STAFF_QUICK_TEMPLATES: AnnouncementTemplateItem[] = [
  {
    id: 'delivery',
    label: '外送／包裹到達',
    priority: 'important',
    title: '外送／包裹已送達一樓櫃檯',
    message: '您好，您的外送餐點或包裹已送達一樓大廳櫃檯，請於方便時下樓領取，謝謝！',
  },
  {
    id: 'maintenance',
    label: '設備／停水維護',
    priority: 'urgent',
    title: '館內設備例行維護通知',
    message: '本館將於今日下午 14:00–15:30 進行管線與水電例行檢修，期間可能短暫影響供水，造成不便敬請見諒。',
  },
  {
    id: 'housekeeping',
    label: '房務清潔提醒',
    priority: 'info',
    title: '房務整理服務提醒',
    message: '若今日需要房間打掃或更換毛巾，請於中午 12:00 前將「請打掃」掛牌掛於門外，或隨時透過本指南告知櫃檯。',
  },
  {
    id: 'weather',
    label: '天氣／豪雨提醒',
    priority: 'important',
    title: '台北天氣提醒（可向櫃檯借傘）',
    message: '台北今日午後降雨機率高，外出建議攜帶雨具；如需借用愛心雨傘，歡迎向一樓櫃檯免費登記借用。',
  },
];

const ZH_STAFF: AnnouncementUIStrings['staff'] = {
  tabInbox: '旅客留言收件匣',
  tabBroadcast: '發送房客通知',
  panelTitle: '發送即時房客通知',
  panelSubtitle: '可選定「所有入住房間」全館廣播，或精準勾選「指定房號」，房客手機頂部將立即醒目顯示並自動翻譯為旅客母語。',
  privacyHint: '資安提醒：通知內容請勿填入旅客真實姓名、電話或護照等個人隱私資料。',
  targetLabel: '選擇發送對象',
  scopeAllTitle: '所有入住房間（全館）',
  scopeAllDesc: '所有已登入房號的住客手機都會看到此通知',
  scopeRoomsTitle: '指定特定房間',
  scopeRoomsDesc: '僅被勾選的房號會收到專屬通知，其他房間看不到',
  selectedCount: '已選 {count} 間',
  clearSelection: '清空已選',
  selectActiveTicketRooms: '帶入有留言的房號 ({count})',
  searchRoomPlaceholder: '快速篩選房號（例如 602 或 10）',
  selectFloor: '全選本層',
  unselectFloor: '取消本層',
  priorityLabel: '通知重要程度',
  priorityOptions: {
    info: '一般通知',
    important: '重要提醒',
    urgent: '緊急公告',
  },
  quickTemplatesLabel: '快速套用常見通知：',
  titleLabel: '通知標題（選填）',
  titlePlaceholder: '例如：包裹已送達櫃檯、館內例行維護通知',
  messageLabel: '通知內容（必填，將自動翻譯給外籍旅客）',
  messagePlaceholder: '請輸入要告知住客的訊息內容...',
  expiryLabel: '自動結束顯示時間',
  expiryOptions: {
    h24: '24 小時後自動結束',
    h48: '48 小時後自動結束',
    h72: '72 小時後自動結束',
    none: '手動下架（不自動過期）',
  },
  sendBtn: '立即發送通知',
  sendingBtn: '發送中...',
  sentSuccessToast: '通知已成功發送！目標房客手機頂部將立即顯示。',
  errorEmptyMessage: '請先輸入通知內容再發送。',
  errorNoRooms: '請至少勾選一間要發送通知的房號。',
  historyTitle: '已發送通知紀錄',
  historyCount: '顯示中 {active} 則 · 共 {total} 則',
  historyEmpty: '尚未發送過任何房客通知。',
  statusActive: '顯示中',
  statusInactive: '已下架',
  statusExpired: '已到期',
  targetAllTag: '全館所有房間',
  targetRoomsTag: '指定 {count} 間房',
  deactivateBtn: '下架',
  reactivateBtn: '重新發佈',
  deleteBtn: '刪除',
  confirmDeleteBtn: '確認刪除',
  cancelBtn: '取消',
  localDemoNote: '目前為本機測試模式，通知僅同步於此瀏覽器；切換 Google 雲端登入即可即時推送至所有房客手機。',
};

const EN_STAFF: AnnouncementUIStrings['staff'] = {
  tabInbox: 'Guest Inbox',
  tabBroadcast: 'Send Room Notice',
  panelTitle: 'Broadcast Front Desk Notice',
  panelSubtitle: 'Send an instant notice to all in-house rooms or selected rooms. Guests see a prominent banner auto-translated into their language.',
  privacyHint: 'Privacy reminder: Do not include guest full names, phone numbers, or personal IDs in notices.',
  targetLabel: 'Target Audience',
  scopeAllTitle: 'All In-House Rooms',
  scopeAllDesc: 'Visible to every logged-in hotel guest room',
  scopeRoomsTitle: 'Selected Rooms Only',
  scopeRoomsDesc: 'Only the checked room numbers will see this notice',
  selectedCount: '{count} selected',
  clearSelection: 'Clear all',
  selectActiveTicketRooms: 'Pick rooms with messages ({count})',
  searchRoomPlaceholder: 'Filter rooms (e.g. 602 or 10)',
  selectFloor: 'Select floor',
  unselectFloor: 'Clear floor',
  priorityLabel: 'Urgency Level',
  priorityOptions: {
    info: 'General Notice',
    important: 'Important',
    urgent: 'Urgent Alert',
  },
  quickTemplatesLabel: 'Quick templates:',
  titleLabel: 'Headline (Optional)',
  titlePlaceholder: 'e.g., Delivery at Front Desk, Maintenance Notice',
  messageLabel: 'Notice Message (Required — auto-translated for foreign guests)',
  messagePlaceholder: 'Enter the message for guests...',
  expiryLabel: 'Auto-expire after',
  expiryOptions: {
    h24: 'Auto-hide after 24 hours',
    h48: 'Auto-hide after 48 hours',
    h72: 'Auto-hide after 72 hours',
    none: 'Keep until manually withdrawn',
  },
  sendBtn: 'Send Notice Now',
  sendingBtn: 'Sending...',
  sentSuccessToast: 'Notice sent! Targeted rooms now see it at the top of their screen.',
  errorEmptyMessage: 'Please enter a notice message before sending.',
  errorNoRooms: 'Please select at least one room number.',
  historyTitle: 'Sent Notices History',
  historyCount: '{active} active · {total} total',
  historyEmpty: 'No room notices sent yet.',
  statusActive: 'Active',
  statusInactive: 'Withdrawn',
  statusExpired: 'Expired',
  targetAllTag: 'All In-House Rooms',
  targetRoomsTag: '{count} Selected Room(s)',
  deactivateBtn: 'Withdraw',
  reactivateBtn: 'Republish',
  deleteBtn: 'Delete',
  confirmDeleteBtn: 'Confirm Delete',
  cancelBtn: 'Cancel',
  localDemoNote: 'Local demo mode: notices sync in this browser only. Sign in with Google Cloud Admin to push live to all guest phones.',
};

export const ANNOUNCEMENT_STRINGS: Record<LocaleCode, AnnouncementUIStrings> = {
  'zh-TW': {
    guest: {
      sectionTitle: '來自華麗大飯店櫃檯的通知',
      bellLabel: '櫃檯通知',
      allRoomsBadge: '全館住客通知',
      roomExclusiveBadge: '專屬 {room} 房通知',
      priorityLabel: {
        info: '櫃檯通知',
        important: '重要提醒',
        urgent: '緊急公告',
      },
      acknowledgeBtn: '我知道了',
      acknowledgedTag: '已讀',
      markAllReadBtn: '全部標記已讀',
      viewAllBtn: '查看全部通知 ({count})',
      showOriginalBtn: '查看原文',
      showTranslatedBtn: '顯示翻譯',
      translatingHint: '翻譯中...',
      modalTitle: '櫃檯通知中心',
      modalSubtitle: '目前顯示給 {room} 房與全館住客的最新通知',
      emptyTitle: '目前沒有新的櫃檯通知',
      emptyBody: '當櫃檯有包裹到達、維護提醒或專屬訊息時，會立即在這裡醒目顯示。',
      closeBtn: '關閉',
      justArrivedToast: '收到來自飯店櫃檯的新通知！',
    },
    staff: ZH_STAFF,
  },
  en: {
    guest: {
      sectionTitle: 'Notice from Ferrary Hotel Front Desk',
      bellLabel: 'Hotel Notices',
      allRoomsBadge: 'All Guests Notice',
      roomExclusiveBadge: 'Room {room} Notice',
      priorityLabel: {
        info: 'Front Desk Notice',
        important: 'Important Reminder',
        urgent: 'Urgent Alert',
      },
      acknowledgeBtn: 'Got it',
      acknowledgedTag: 'Read',
      markAllReadBtn: 'Mark all as read',
      viewAllBtn: 'View all notices ({count})',
      showOriginalBtn: 'Original (中文)',
      showTranslatedBtn: 'Show English',
      translatingHint: 'Translating...',
      modalTitle: 'Front Desk Notices',
      modalSubtitle: 'Active notices for Room {room} and all in-house guests',
      emptyTitle: 'No active notices right now',
      emptyBody: 'Deliveries, maintenance updates, or personal room messages from the Front Desk will appear prominently here.',
      closeBtn: 'Close',
      justArrivedToast: 'New notice from the Front Desk!',
    },
    staff: EN_STAFF,
  },
  ja: {
    guest: {
      sectionTitle: '華麗大飯店フロントからのお知らせ',
      bellLabel: 'フロント通知',
      allRoomsBadge: '全館のお知らせ',
      roomExclusiveBadge: '{room}号室専用のお知らせ',
      priorityLabel: {
        info: 'フロント通知',
        important: '重要なお知らせ',
        urgent: '緊急のお知らせ',
      },
      acknowledgeBtn: '確認しました',
      acknowledgedTag: '既読',
      markAllReadBtn: 'すべて既読にする',
      viewAllBtn: 'すべての通知を見る ({count})',
      showOriginalBtn: '原文（中国語）',
      showTranslatedBtn: '日本語で表示',
      translatingHint: '翻訳中...',
      modalTitle: 'フロント通知センター',
      modalSubtitle: '{room}号室および全館向けの最新のお知らせ',
      emptyTitle: '現在新しいお知らせはありません',
      emptyBody: '荷物のお届けや設備メンテナンスなど、フロントからの重要なご連絡がここに表示されます。',
      closeBtn: '閉じる',
      justArrivedToast: 'フロントから新しいお知らせが届きました！',
    },
    staff: EN_STAFF,
  },
  ko: {
    guest: {
      sectionTitle: '페라리 호텔 프런트 공지사항',
      bellLabel: '프런트 알림',
      allRoomsBadge: '전 객실 공지',
      roomExclusiveBadge: '{room}호 전용 알림',
      priorityLabel: {
        info: '프런트 알림',
        important: '중요 안내',
        urgent: '긴급 공지',
      },
      acknowledgeBtn: '확인했습니다',
      acknowledgedTag: '읽음',
      markAllReadBtn: '모두 읽음으로 표시',
      viewAllBtn: '전체 알림 보기 ({count})',
      showOriginalBtn: '원문 보기 (중국어)',
      showTranslatedBtn: '한국어 번역 보기',
      translatingHint: '번역 중...',
      modalTitle: '프런트 알림함',
      modalSubtitle: '{room}호 및 전 객실 투숙객 대상 최신 알림',
      emptyTitle: '현재 새로운 알림이 없습니다',
      emptyBody: '배달 도착, 시설 점검 또는 객실 전용 안내가 있을 때 이곳에 바로 표시됩니다.',
      closeBtn: '닫기',
      justArrivedToast: '호텔 프런트에서 새 알림이 도착했습니다!',
    },
    staff: EN_STAFF,
  },
  vi: {
    guest: {
      sectionTitle: 'Thông báo từ Lễ tân Khách sạn Ferrary',
      bellLabel: 'Thông báo',
      allRoomsBadge: 'Thông báo toàn khách sạn',
      roomExclusiveBadge: 'Thông báo riêng Phòng {room}',
      priorityLabel: {
        info: 'Thông báo lễ tân',
        important: 'Lưu ý quan trọng',
        urgent: 'Thông báo khẩn',
      },
      acknowledgeBtn: 'Đã hiểu',
      acknowledgedTag: 'Đã đọc',
      markAllReadBtn: 'Đánh dấu tất cả đã đọc',
      viewAllBtn: 'Xem tất cả thông báo ({count})',
      showOriginalBtn: 'Xem bản gốc (Tiếng Trung)',
      showTranslatedBtn: 'Xem bản dịch tiếng Việt',
      translatingHint: 'Đang dịch...',
      modalTitle: 'Trung tâm thông báo lễ tân',
      modalSubtitle: 'Thông báo hiện hành cho Phòng {room} và khách lưu trú',
      emptyTitle: 'Hiện chưa có thông báo mới',
      emptyBody: 'Khi có đồ giao tới, lịch bảo trì hoặc tin nhắn riêng từ lễ tân, thông báo sẽ hiển thị nổi bật tại đây.',
      closeBtn: 'Đóng',
      justArrivedToast: 'Bạn có thông báo mới từ lễ tân!',
    },
    staff: EN_STAFF,
  },
  th: {
    guest: {
      sectionTitle: 'ประกาศจากแผนกต้อนรับ โรงแรมเฟอร์รารี',
      bellLabel: 'ประกาศโรงแรม',
      allRoomsBadge: 'ประกาศสำหรับทุกห้อง',
      roomExclusiveBadge: 'ประกาศเฉพาะห้อง {room}',
      priorityLabel: {
        info: 'ประกาศจากฟรอนต์',
        important: 'ข้อความสำคัญ',
        urgent: 'ประกาศด่วน',
      },
      acknowledgeBtn: 'รับทราบแล้ว',
      acknowledgedTag: 'อ่านแล้ว',
      markAllReadBtn: 'ทำเครื่องหมายว่าอ่านทั้งหมด',
      viewAllBtn: 'ดูประกาศทั้งหมด ({count})',
      showOriginalBtn: 'ดูต้นฉบับ (ภาษาจีน)',
      showTranslatedBtn: 'แสดงคำแปลภาษาไทย',
      translatingHint: 'กำลังแปล...',
      modalTitle: 'ศูนย์ประกาศจากแผนกต้อนรับ',
      modalSubtitle: 'ประกาศล่าสุดสำหรับห้อง {room} และผู้เข้าพักทุกท่าน',
      emptyTitle: 'ยังไม่มีประกาศใหม่ในขณะนี้',
      emptyBody: 'หากมีพัสดุมาส่ง การซ่อมบำรุง หรือข้อความถึงห้องของคุณ จะแสดงเด่นชัดที่นี่ทันที',
      closeBtn: 'ปิด',
      justArrivedToast: 'มีประกาศใหม่จากแผนกต้อนรับ!',
    },
    staff: EN_STAFF,
  },
  tl: {
    guest: {
      sectionTitle: 'Abiso mula sa Ferrary Hotel Front Desk',
      bellLabel: 'Mga Abiso',
      allRoomsBadge: 'Para sa Lahat ng Kuwarto',
      roomExclusiveBadge: 'Para sa Room {room}',
      priorityLabel: {
        info: 'Abiso ng Front Desk',
        important: 'Mahalagang Paalala',
        urgent: 'Apurahang Abiso',
      },
      acknowledgeBtn: 'Naintindihan ko',
      acknowledgedTag: 'Nabasa na',
      markAllReadBtn: 'Markahan lahat bilang nabasa',
      viewAllBtn: 'Tingnan lahat ng abiso ({count})',
      showOriginalBtn: 'Orihinal (Chinese)',
      showTranslatedBtn: 'Ipakita ang salin',
      translatingHint: 'Isinasalin...',
      modalTitle: 'Mga Abiso ng Front Desk',
      modalSubtitle: 'Mga aktibong abiso para sa Room {room} at lahat ng guest',
      emptyTitle: 'Walang bagong abiso sa ngayon',
      emptyBody: 'Lilitaw dito ang mga delivery, maintenance notice, o mensahe mula sa Front Desk.',
      closeBtn: 'Isara',
      justArrivedToast: 'May bagong abiso mula sa Front Desk!',
    },
    staff: EN_STAFF,
  },
};
