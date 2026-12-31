import type { LocaleCode } from '../types/guide';

export interface SyncUpgradeStrings {
  sync: {
    cloudActive: string;
    localFallback: string;
    signOutShort: string;
    staffGoogleButton: string;
    staffGoogleHint: string;
    staffGoogleError: string;
    staffOrDivider: string;
    notAdminNotice: string;
    cloudBadge: string;
    localBadge: string;
    syncError: string;
    localModeBanner: string;
    switchGoogleSync: string;
    cloudSaveError: string;
  };
  translation: {
    translating: string;
    autoTranslatedBadge: string;
    showOriginal: string;
    showTranslated: string;
    showZhOriginal: string;
    showMyLanguage: string;
    unavailableNotice: string;
    retryButton: string;
    retryingButton: string;
  };
  notifications: {
    soundOn: string;
    soundOff: string;
    desktopEnable: string;
    desktopEnabled: string;
    desktopBlocked: string;
    newTicketToastTitle: string;
    newTicketToastBody: string;
    openInbox: string;
    webPushNote: string;
  };
  cleanup: {
    sectionTitle: string;
    roomPlaceholder: string;
    clearRoomButton: string;
    clearResolvedButton: string;
    deleteTicket: string;
    confirmDelete: string;
    cancel: string;
    confirmRoomPrefix: string;
    confirmRoomSuffix: string;
    confirmResolvedPrefix: string;
    confirmResolvedSuffix: string;
    noRoomMatches: string;
    cleanedToast: string;
  };
}

export const SYNC_STRINGS: Record<LocaleCode, SyncUpgradeStrings> = {
  en: {
    sync: {
      cloudActive: 'Cloud Sync Active',
      localFallback: 'Same-Device Demo Mode',
      signOutShort: 'Sign out',
      staffGoogleButton: 'Sign in with Google (Cloud Sync)',
      staffGoogleHint: 'Recommended for cross-device live inbox sync.',
      staffGoogleError: 'Google sign-in failed. Please try again.',
      staffOrDivider: 'or use local demo account',
      notAdminNotice: 'This Google account is not authorized as front desk admin.',
      cloudBadge: 'Cloud Live',
      localBadge: 'Local Only',
      syncError: 'Cloud sync encountered an error. Showing cached data.',
      localModeBanner: 'You are using local demo mode (admin / ferrary2026). Messages sent from other devices will NOT appear here. Sign in with an authorized Google account for real-time cross-device sync.',
      switchGoogleSync: 'Switch to Google Cloud Sync',
      cloudSaveError: 'Saved on this device, but cloud delivery failed. Please check your connection or retry.',
    },
    translation: {
      translating: 'Translating...',
      autoTranslatedBadge: 'Auto-translated',
      showOriginal: 'Show original',
      showTranslated: 'Show Chinese',
      showZhOriginal: 'View Chinese original',
      showMyLanguage: 'Show translation',
      unavailableNotice: 'Auto-translation is temporarily unavailable — showing original text.',
      retryButton: 'Retry',
      retryingButton: 'Translating...',
    },
    notifications: {
      soundOn: 'Sound On',
      soundOff: 'Sound Off',
      desktopEnable: 'Enable Alerts',
      desktopEnabled: 'Alerts On',
      desktopBlocked: 'Alerts Blocked',
      newTicketToastTitle: 'New Guest Message',
      newTicketToastBody: 'Room {room} · {name}',
      openInbox: 'Open Inbox',
      webPushNote: 'For closed-tab push alerts, connect a server Web Push / FCM trigger.',
    },
    cleanup: {
      sectionTitle: 'Checkout Cleanup',
      roomPlaceholder: 'Room # (e.g. 602)',
      clearRoomButton: 'Clear Room',
      clearResolvedButton: 'Clear Resolved',
      deleteTicket: 'Delete',
      confirmDelete: 'Confirm',
      cancel: 'Cancel',
      confirmRoomPrefix: 'Delete all',
      confirmRoomSuffix: 'message(s) for this room?',
      confirmResolvedPrefix: 'Delete all',
      confirmResolvedSuffix: 'resolved message(s)?',
      noRoomMatches: 'No messages found for that room.',
      cleanedToast: 'Cleared {count} record(s).',
    },
  },
  'zh-TW': {
    sync: {
      cloudActive: '雲端跨裝置即時同步中',
      localFallback: '目前為同裝置模擬模式',
      signOutShort: '登出',
      staffGoogleButton: '使用 Google 帳號登入（雲端同步）',
      staffGoogleHint: '推薦使用：可跨電腦、平板與手機即時同步所有旅客留言。',
      staffGoogleError: 'Google 登入失敗，請再試一次。',
      staffOrDivider: '或使用本機測試帳號',
      notAdminNotice: '此 Google 帳號尚未授權為櫃檯管理員，已切換為一般同步模式。',
      cloudBadge: '雲端同步',
      localBadge: '本機模式',
      syncError: '雲端連線暫時異常，目前顯示本機快取資料。',
      localModeBanner: '目前為本機測試模式（admin / ferrary2026），不會接收其他裝置傳來的訊息。請切換為已授權的 Google 帳號登入以啟用跨裝置即時同步。',
      switchGoogleSync: '切換 Google 雲端同步',
      cloudSaveError: '已保留於本機畫面，但雲端送出暫時失敗，請確認網路連線。',
    },
    translation: {
      translating: '自動翻譯中...',
      autoTranslatedBadge: '自動翻譯',
      showOriginal: '切換原文',
      showTranslated: '看中文譯文',
      showZhOriginal: '看中文原文',
      showMyLanguage: '看譯文',
      unavailableNotice: '自動翻譯暫時無法使用，已退回顯示原文。',
      retryButton: '重新翻譯',
      retryingButton: '翻譯中...',
    },
    notifications: {
      soundOn: '音效開啟',
      soundOff: '靜音',
      desktopEnable: '開啟桌面通知',
      desktopEnabled: '通知已啟用',
      desktopBlocked: '通知已封鎖',
      newTicketToastTitle: '收到新旅客留言',
      newTicketToastBody: '房號 {room} · {name}',
      openInbox: '前往收件匣',
      webPushNote: '若瀏覽器關閉後仍需接收通知，請於後端/Edge Function 串接 Web Push 或 FCM 推播。',
    },
    cleanup: {
      sectionTitle: '退房資料清理',
      roomPlaceholder: '輸入房號 (如 602)',
      clearRoomButton: '清理該房紀錄',
      clearResolvedButton: '清除所有已處理',
      deleteTicket: '刪除',
      confirmDelete: '確定刪除',
      cancel: '取消',
      confirmRoomPrefix: '確定清除此房號共',
      confirmRoomSuffix: '筆紀錄？',
      confirmResolvedPrefix: '確定清除共',
      confirmResolvedSuffix: '筆已處理紀錄？',
      noRoomMatches: '找不到此房號的留言紀錄。',
      cleanedToast: '已清理 {count} 筆紀錄。',
    },
  },
  ja: {
    sync: {
      cloudActive: 'クラウド同期中',
      localFallback: '同一端末シミュレーション',
      signOutShort: 'ログアウト',
      staffGoogleButton: 'Googleでログイン（クラウド同期）',
      staffGoogleHint: 'PC・タブレット・スマホ間で即時同期できます。',
      staffGoogleError: 'Googleログインに失敗しました。',
      staffOrDivider: 'またはローカルテストアカウント',
      notAdminNotice: 'このアカウントには管理者権限がありません。',
      cloudBadge: 'クラウド',
      localBadge: 'ローカル',
      syncError: 'クラウド同期エラーのためキャッシュを表示しています。',
      localModeBanner: '現在はローカルデモモード（admin / ferrary2026）のため他端末のメッセージは同期されません。権限のあるGoogleアカウントでログインしてください。',
      switchGoogleSync: 'Googleクラウド同期に切替',
      cloudSaveError: 'この端末に保存しましたが、クラウド送信に失敗しました。通信環境をご確認ください。',
    },
    translation: {
      translating: '翻訳中...',
      autoTranslatedBadge: '自動翻訳',
      showOriginal: '原文を表示',
      showTranslated: '中国語を表示',
      showZhOriginal: '中国語原文を見る',
      showMyLanguage: '翻訳を見る',
      unavailableNotice: '自動翻訳が一時的に利用できません。原文を表示しています。',
      retryButton: '再翻訳',
      retryingButton: '翻訳中...',
    },
    notifications: {
      soundOn: '通知音オン',
      soundOff: 'ミュート',
      desktopEnable: 'デスクトップ通知',
      desktopEnabled: '通知オン',
      desktopBlocked: '通知ブロック中',
      newTicketToastTitle: '新しいメッセージ',
      newTicketToastBody: '部屋 {room} · {name}',
      openInbox: '受信トレイを開く',
      webPushNote: 'ブラウザを閉じた状態の通知にはサーバー側Web Pushが必要です。',
    },
    cleanup: {
      sectionTitle: 'チェックアウト後データ整理',
      roomPlaceholder: '部屋番号 (例: 602)',
      clearRoomButton: '部屋履歴を削除',
      clearResolvedButton: '対応済を一括削除',
      deleteTicket: '削除',
      confirmDelete: '削除確定',
      cancel: 'キャンセル',
      confirmRoomPrefix: 'この部屋の',
      confirmRoomSuffix: '件を削除しますか？',
      confirmResolvedPrefix: '対応済の',
      confirmResolvedSuffix: '件を削除しますか？',
      noRoomMatches: '該当する部屋番号の履歴はありません。',
      cleanedToast: '{count}件を削除しました。',
    },
  },
  ko: {
    sync: {
      cloudActive: '클라우드 동기화 중',
      localFallback: '동일 기기 시뮬레이션',
      signOutShort: '로그아웃',
      staffGoogleButton: 'Google 로그인 (클라우드 동기화)',
      staffGoogleHint: 'PC·태블릿·모바일 실시간 동기화를 권장합니다.',
      staffGoogleError: 'Google 로그인에 실패했습니다.',
      staffOrDivider: '또는 로컬 테스트 계정',
      notAdminNotice: '이 계정은 관리자 권한이 없습니다.',
      cloudBadge: '클라우드',
      localBadge: '로컬',
      syncError: '클라우드 오류로 캐시 데이터를 표시 중입니다.',
      localModeBanner: '현재 로컬 데모 모드(admin / ferrary2026)여서 다른 기기의 메시지가 동기화되지 않습니다. 승인된 Google 계정으로 로그인해 주세요.',
      switchGoogleSync: 'Google 클라우드 동기화로 전환',
      cloudSaveError: '이 기기에 표시되었지만 클라우드 전송에 실패했습니다. 네트워크 상태를 확인해 주세요.',
    },
    translation: {
      translating: '번역 중...',
      autoTranslatedBadge: '자동 번역',
      showOriginal: '원문 보기',
      showTranslated: '중국어 보기',
      showZhOriginal: '중국어 원문 보기',
      showMyLanguage: '번역 보기',
      unavailableNotice: '자동 번역을 일시적으로 사용할 수 없어 원문을 표시합니다.',
      retryButton: '다시 번역',
      retryingButton: '번역 중...',
    },
    notifications: {
      soundOn: '알림음 켜짐',
      soundOff: '음소거',
      desktopEnable: '데스크톱 알림',
      desktopEnabled: '알림 켜짐',
      desktopBlocked: '알림 차단됨',
      newTicketToastTitle: '새 투숙객 메시지',
      newTicketToastBody: '객실 {room} · {name}',
      openInbox: '메시지함 열기',
      webPushNote: '브라우저 종료 시 알림은 서버 Web Push 연동이 필요합니다.',
    },
    cleanup: {
      sectionTitle: '체크아웃 기록 정리',
      roomPlaceholder: '객실 번호 (예: 602)',
      clearRoomButton: '객실 기록 삭제',
      clearResolvedButton: '처리 완료 삭제',
      deleteTicket: '삭제',
      confirmDelete: '확인',
      cancel: '취소',
      confirmRoomPrefix: '이 객실의',
      confirmRoomSuffix: '건을 삭제할까요?',
      confirmResolvedPrefix: '처리 완료된',
      confirmResolvedSuffix: '건을 삭제할까요?',
      noRoomMatches: '해당 객실의 기록이 없습니다.',
      cleanedToast: '{count}건을 삭제했습니다.',
    },
  },
  vi: {
    sync: {
      cloudActive: 'Đồng bộ đám mây đang bật',
      localFallback: 'Chế độ mô phỏng cục bộ',
      signOutShort: 'Đăng xuất',
      staffGoogleButton: 'Đăng nhập Google (Đồng bộ đám mây)',
      staffGoogleHint: 'Khuyên dùng để đồng bộ trực tiếp giữa nhiều thiết bị.',
      staffGoogleError: 'Đăng nhập Google thất bại.',
      staffOrDivider: 'hoặc tài khoản thử nghiệm cục bộ',
      notAdminNotice: 'Tài khoản này chưa được cấp quyền quản trị.',
      cloudBadge: 'Đám mây',
      localBadge: 'Cục bộ',
      syncError: 'Lỗi đồng bộ đám mây, đang hiển thị dữ liệu lưu tạm.',
      localModeBanner: 'Bạn đang ở chế độ thử nghiệm cục bộ (admin / ferrary2026), không đồng bộ với thiết bị khác. Hãy đăng nhập tài khoản Google được cấp quyền để nhận tin nhắn trực tiếp.',
      switchGoogleSync: 'Chuyển sang Google Cloud Sync',
      cloudSaveError: 'Đã lưu trên thiết bị này nhưng chưa gửi được lên đám mây. Vui lòng kiểm tra mạng.',
    },
    translation: {
      translating: 'Đang dịch...',
      autoTranslatedBadge: 'Dịch tự động',
      showOriginal: 'Xem bản gốc',
      showTranslated: 'Xem tiếng Trung',
      showZhOriginal: 'Xem bản gốc tiếng Trung',
      showMyLanguage: 'Xem bản dịch',
      unavailableNotice: 'Dịch tự động tạm thời không khả dụng — hiển thị bản gốc.',
      retryButton: 'Thử lại',
      retryingButton: 'Đang dịch...',
    },
    notifications: {
      soundOn: 'Bật âm báo',
      soundOff: 'Tắt tiếng',
      desktopEnable: 'Bật thông báo',
      desktopEnabled: 'Đã bật thông báo',
      desktopBlocked: 'Thông báo bị chặn',
      newTicketToastTitle: 'Tin nhắn mới từ khách',
      newTicketToastBody: 'Phòng {room} · {name}',
      openInbox: 'Mở hộp thư',
      webPushNote: 'Thông báo khi đóng trình duyệt cần tích hợp Web Push phía máy chủ.',
    },
    cleanup: {
      sectionTitle: 'Dọn dẹp sau trả phòng',
      roomPlaceholder: 'Số phòng (VD: 602)',
      clearRoomButton: 'Xóa theo phòng',
      clearResolvedButton: 'Xóa đã xử lý',
      deleteTicket: 'Xóa',
      confirmDelete: 'Xác nhận',
      cancel: 'Hủy',
      confirmRoomPrefix: 'Xóa tất cả',
      confirmRoomSuffix: 'tin nhắn của phòng này?',
      confirmResolvedPrefix: 'Xóa tất cả',
      confirmResolvedSuffix: 'tin nhắn đã xử lý?',
      noRoomMatches: 'Không tìm thấy tin nhắn của phòng này.',
      cleanedToast: 'Đã xóa {count} bản ghi.',
    },
  },
  th: {
    sync: {
      cloudActive: 'ซิงค์คลาวด์แบบเรียลไทม์',
      localFallback: 'โหมดจำลองในเครื่องนี้',
      signOutShort: 'ออกจากระบบ',
      staffGoogleButton: 'เข้าสู่ระบบด้วย Google (คลาวด์)',
      staffGoogleHint: 'แนะนำสำหรับซิงค์กล่องข้อความข้ามทุกอุปกรณ์',
      staffGoogleError: 'เข้าสู่ระบบ Google ไม่สำเร็จ',
      staffOrDivider: 'หรือใช้บัญชีทดสอบในเครื่อง',
      notAdminNotice: 'บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ',
      cloudBadge: 'คลาวด์',
      localBadge: 'ในเครื่อง',
      syncError: 'ซิงค์คลาวด์ขัดข้อง กำลังแสดงข้อมูลที่บันทึกไว้',
      localModeBanner: 'ขณะนี้เป็นโหมดทดสอบในเครื่อง (admin / ferrary2026) จะไม่ซิงค์ข้อความจากอุปกรณ์อื่น กรุณาเข้าสู่ระบบด้วยบัญชี Google ที่ได้รับอนุญาต',
      switchGoogleSync: 'เปลี่ยนเป็น Google Cloud Sync',
      cloudSaveError: 'บันทึกในเครื่องนี้แล้ว แต่ส่งขึ้นคลาวด์ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ต',
    },
    translation: {
      translating: 'กำลังแปล...',
      autoTranslatedBadge: 'แปลอัตโนมัติ',
      showOriginal: 'ดูต้นฉบับ',
      showTranslated: 'ดูภาษาจีน',
      showZhOriginal: 'ดูต้นฉบับภาษาจีน',
      showMyLanguage: 'ดูคำแปล',
      unavailableNotice: 'ระบบแปลอัตโนมัติขัดข้องชั่วคราว — แสดงข้อความต้นฉบับ',
      retryButton: 'ลองอีกครั้ง',
      retryingButton: 'กำลังแปล...',
    },
    notifications: {
      soundOn: 'เปิดเสียงแจ้งเตือน',
      soundOff: 'ปิดเสียง',
      desktopEnable: 'เปิดแจ้งเตือนเดสก์ท็อป',
      desktopEnabled: 'เปิดแจ้งเตือนแล้ว',
      desktopBlocked: 'การแจ้งเตือนถูกบล็อก',
      newTicketToastTitle: 'ข้อความใหม่จากผู้เข้าพัก',
      newTicketToastBody: 'ห้อง {room} · {name}',
      openInbox: 'เปิดกล่องข้อความ',
      webPushNote: 'หากต้องการแจ้งเตือนขณะปิดเบราว์เซอร์ ต้องเชื่อม Web Push ที่ฝั่งเซิร์ฟเวอร์',
    },
    cleanup: {
      sectionTitle: 'ล้างข้อมูลหลังเช็กเอาต์',
      roomPlaceholder: 'เลขห้อง (เช่น 602)',
      clearRoomButton: 'ล้างข้อมูลห้อง',
      clearResolvedButton: 'ล้างที่เสร็จสิ้นแล้ว',
      deleteTicket: 'ลบ',
      confirmDelete: 'ยืนยัน',
      cancel: 'ยกเลิก',
      confirmRoomPrefix: 'ลบทั้งหมด',
      confirmRoomSuffix: 'ข้อความของห้องนี้?',
      confirmResolvedPrefix: 'ลบทั้งหมด',
      confirmResolvedSuffix: 'ข้อความที่เสร็จสิ้นแล้ว?',
      noRoomMatches: 'ไม่พบข้อความของห้องนี้',
      cleanedToast: 'ล้างข้อมูล {count} รายการแล้ว',
    },
  },
  tl: {
    sync: {
      cloudActive: 'Aktibo ang Cloud Sync',
      localFallback: 'Same-Device Demo Mode',
      signOutShort: 'Logout',
      staffGoogleButton: 'Mag-sign in gamit ang Google (Cloud Sync)',
      staffGoogleHint: 'Inirerekomenda para sa real-time sync sa lahat ng device.',
      staffGoogleError: 'Nabigo ang Google sign-in.',
      staffOrDivider: 'o gumamit ng local demo account',
      notAdminNotice: 'Walang admin permission ang Google account na ito.',
      cloudBadge: 'Cloud Live',
      localBadge: 'Local',
      syncError: 'May problema sa cloud sync; naka-cache na data ang ipinapakita.',
      localModeBanner: 'Naka-local demo mode ka (admin / ferrary2026), kaya hindi lilitaw dito ang mensahe mula sa ibang device. Mag-sign in gamit ang authorized Google account.',
      switchGoogleSync: 'Lumipat sa Google Cloud Sync',
      cloudSaveError: 'Na-save sa device na ito pero nabigo ang cloud send. Pakisuri ang connection.',
    },
    translation: {
      translating: 'Isinasalin...',
      autoTranslatedBadge: 'Auto-translated',
      showOriginal: 'Ipakita ang orihinal',
      showTranslated: 'Ipakita ang Chinese',
      showZhOriginal: 'Tingnan ang Chinese na orihinal',
      showMyLanguage: 'Tingnan ang salin',
      unavailableNotice: 'Hindi muna magamit ang auto-translation — orihinal ang ipinapakita.',
      retryButton: 'Subukan ulit',
      retryingButton: 'Isinasalin...',
    },
    notifications: {
      soundOn: 'Tunog: On',
      soundOff: 'Tunog: Off',
      desktopEnable: 'I-on ang Alerts',
      desktopEnabled: 'Alerts: On',
      desktopBlocked: 'Naka-block ang Alerts',
      newTicketToastTitle: 'Bagong Mensahe ng Bisita',
      newTicketToastBody: 'Room {room} · {name}',
      openInbox: 'Buksan ang Inbox',
      webPushNote: 'Para sa notification kahit sarado ang tab, kailangan ng server Web Push.',
    },
    cleanup: {
      sectionTitle: 'Checkout Cleanup',
      roomPlaceholder: 'Room # (hal. 602)',
      clearRoomButton: 'I-clear ang Room',
      clearResolvedButton: 'I-clear ang Resolved',
      deleteTicket: 'Tanggalin',
      confirmDelete: 'Kumpirmahin',
      cancel: 'Kanselahin',
      confirmRoomPrefix: 'Tanggalin ang',
      confirmRoomSuffix: 'mensahe sa room na ito?',
      confirmResolvedPrefix: 'Tanggalin ang',
      confirmResolvedSuffix: 'resolved na mensahe?',
      noRoomMatches: 'Walang nahanap na mensahe para sa room na ito.',
      cleanedToast: 'Na-clear ang {count} record.',
    },
  },
};
