import type { LocaleCode } from '../types/guide';

export interface RoomWifiStrings {
  sectionTitle: string;
  privacyBadge: string;
  helperText: string;
  roomInputLabel: string;
  roomPlaceholder: string;
  nameInputLabel: string;
  namePlaceholder: string;
  lookupButton: string;
  lookingUpButton: string;
  resultHeading: string;
  showPassword: string;
  hidePassword: string;
  privacyNote: string;
  errors: {
    roomRequired: string;
    roomInvalid: string;
    nameRequired: string;
    nameMismatch: string;
    notFound: string;
    rateLimited: string;
    networkError: string;
  };
}

export const ROOM_WIFI_STRINGS: Record<LocaleCode, RoomWifiStrings> = {
  'zh-TW': {
    sectionTitle: '房間 Wi-Fi 專屬查詢',
    privacyBadge: '隱私保護・僅顯示本人房號',
    helperText: '請輸入您的房號與入住登記姓名，系統僅會顯示該房號專屬的 Wi-Fi 帳號與密碼（本飯店無 4 樓）。',
    roomInputLabel: '房號',
    roomPlaceholder: '例如：301、1001',
    nameInputLabel: '入住登記姓名',
    namePlaceholder: '請輸入訂房大名',
    lookupButton: '查詢我的房間 Wi-Fi',
    lookingUpButton: '查詢中…',
    resultHeading: '房號 {room} 專屬 Wi-Fi',
    showPassword: '顯示密碼',
    hidePassword: '隱藏密碼',
    privacyNote: '為保障全體住客網路安全，系統僅於驗證後顯示您查詢的單一房號資訊，不會公開其他房間資料。',
    errors: {
      roomRequired: '請輸入您的房號。',
      roomInvalid: '房號格式不正確，請輸入 3 至 4 位數字（例如 301、1001）。',
      nameRequired: '請輸入入住登記姓名以驗證身分。',
      nameMismatch: '輸入的姓名與您登入的訂房大名不符，請確認後再試。',
      notFound: '查無此房號的 Wi-Fi 資料（本飯店無 4 樓），請確認房號或洽一樓櫃檯。',
      rateLimited: '查詢次數過於頻繁，請稍候再試或直接洽詢一樓櫃檯。',
      networkError: '目前無法連線查詢，請稍後再試或撥打房內分機 0 / 9。',
    },
  },
  en: {
    sectionTitle: 'Private Room Wi-Fi Lookup',
    privacyBadge: 'Privacy Protected · Your Room Only',
    helperText: 'Enter your room number and registered guest name to view your room’s Wi-Fi credentials (no 4th floor).',
    roomInputLabel: 'Room Number',
    roomPlaceholder: 'e.g. 301, 1001',
    nameInputLabel: 'Registered Guest Name',
    namePlaceholder: 'Name on reservation',
    lookupButton: 'Look Up My Room Wi-Fi',
    lookingUpButton: 'Checking…',
    resultHeading: 'Room {room} Private Wi-Fi',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    privacyNote: 'For guest privacy, only your requested room’s Wi-Fi is displayed. Other rooms are never listed.',
    errors: {
      roomRequired: 'Please enter your room number.',
      roomInvalid: 'Please enter a valid 3- or 4-digit room number (e.g. 301, 1001).',
      nameRequired: 'Please enter your registered guest name.',
      nameMismatch: 'Guest name does not match your signed-in reservation name.',
      notFound: 'No Wi-Fi record found for this room (no 4th floor). Please double-check or ask 1F Front Desk.',
      rateLimited: 'Too many lookup attempts. Please wait a moment or contact 1F Front Desk.',
      networkError: 'Unable to look up Wi-Fi right now. Please retry or dial 0 / 9.',
    },
  },
  ja: {
    sectionTitle: '客室専用 Wi-Fi 照会',
    privacyBadge: 'プライバシー保護・ご自身の客室のみ',
    helperText: '部屋番号とご宿泊者様氏名を入力すると、該当客室のみのWi-Fi情報を表示します（4階はございません）。',
    roomInputLabel: '部屋番号',
    roomPlaceholder: '例：301、1001',
    nameInputLabel: 'ご予約者氏名',
    namePlaceholder: '宿泊登録のお名前',
    lookupButton: '客室Wi-Fiを照会する',
    lookingUpButton: '照会中…',
    resultHeading: '{room}号室 専用Wi-Fi',
    showPassword: 'パスワードを表示',
    hidePassword: 'パスワードを隠す',
    privacyNote: 'セキュリティ保護のため、照会された1部屋のみ表示され、他室情報は公開されません。',
    errors: {
      roomRequired: '部屋番号を入力してください。',
      roomInvalid: '3〜4桁の半角数字で入力してください（例：301、1001）。',
      nameRequired: '本人確認のためご予約者氏名を入力してください。',
      nameMismatch: 'ログイン時のご予約者氏名と一致しません。',
      notFound: '該当する部屋番号が見つかりません（4階はありません）。番号をご確認のうえフロントまでお問い合わせください。',
      rateLimited: '照会回数が上限に達しました。しばらくしてから再度お試しください。',
      networkError: '接続できませんでした。時間をおいて再度お試しください。',
    },
  },
  ko: {
    sectionTitle: '객실 전용 Wi-Fi 조회',
    privacyBadge: '개인정보 보호 · 본인 객실만 표시',
    helperText: '객실 번호와 투숙객 성함을 입력하시면 해당 객실의 Wi-Fi 정보만 안전하게 표시됩니다 (4층 없음).',
    roomInputLabel: '객실 번호',
    roomPlaceholder: '예: 301, 1001',
    nameInputLabel: '예약자 성함',
    namePlaceholder: '체크인 등록 성함',
    lookupButton: '내 객실 Wi-Fi 조회',
    lookingUpButton: '조회 중…',
    resultHeading: '{room}호 전용 Wi-Fi',
    showPassword: '비밀번호 보기',
    hidePassword: '비밀번호 숨기기',
    privacyNote: '투숙객 보안을 위해 조회한 단일 객실 정보만 표시되며 다른 객실 정보는 공개되지 않습니다.',
    errors: {
      roomRequired: '객실 번호를 입력해 주세요.',
      roomInvalid: '3~4자리 숫자로 입력해 주세요 (예: 301, 1001).',
      nameRequired: '본인 확인을 위해 예약자 성함을 입력해 주세요.',
      nameMismatch: '로그인하신 예약자 성함과 일치하지 않습니다.',
      notFound: '해당 객실의 Wi-Fi 정보를 찾을 수 없습니다 (4층 없음). 번호 확인 후 1층 프런트에 문의해 주세요.',
      rateLimited: '조회 횟수가 너무 많습니다. 잠시 후 다시 시도해 주세요.',
      networkError: '연결할 수 없습니다. 잠시 후 다시 시도하거나 내선 0 / 9로 문의하세요.',
    },
  },
  vi: {
    sectionTitle: 'Tra cứu Wi-Fi riêng theo phòng',
    privacyBadge: 'Bảo mật · Chỉ hiện phòng của bạn',
    helperText: 'Nhập số phòng và tên đăng ký nhận phòng để xem Wi-Fi riêng của phòng bạn (khách sạn không có tầng 4).',
    roomInputLabel: 'Số phòng',
    roomPlaceholder: 'Ví dụ: 301, 1001',
    nameInputLabel: 'Họ tên đặt phòng',
    namePlaceholder: 'Nhập tên nhận phòng',
    lookupButton: 'Tra cứu Wi-Fi phòng tôi',
    lookingUpButton: 'Đang tra cứu…',
    resultHeading: 'Wi-Fi riêng phòng {room}',
    showPassword: 'Hiện mật khẩu',
    hidePassword: 'Ẩn mật khẩu',
    privacyNote: 'Để bảo mật, hệ thống chỉ hiển thị thông tin của đúng phòng bạn tra cứu.',
    errors: {
      roomRequired: 'Vui lòng nhập số phòng.',
      roomInvalid: 'Vui lòng nhập số phòng hợp lệ gồm 3–4 chữ số (ví dụ 301, 1001).',
      nameRequired: 'Vui lòng nhập họ tên đặt phòng để xác minh.',
      nameMismatch: 'Họ tên không khớp với thông tin bạn đã đăng nhập.',
      notFound: 'Không tìm thấy Wi-Fi cho số phòng này (không có tầng 4). Vui lòng kiểm tra lại hoặc hỏi lễ tân tầng 1.',
      rateLimited: 'Bạn tra cứu quá nhiều lần. Vui lòng thử lại sau ít phút.',
      networkError: 'Không thể kết nối máy chủ. Vui lòng thử lại hoặc gọi máy lẻ 0 / 9.',
    },
  },
  th: {
    sectionTitle: 'ค้นหา Wi-Fi ประจำห้องพัก',
    privacyBadge: 'ความเป็นส่วนตัว · แสดงเฉพาะห้องของคุณ',
    helperText: 'กรอกเลขห้องและชื่อผู้เข้าพักเพื่อดูชื่อและรหัสผ่าน Wi-Fi เฉพาะห้องของคุณ (โรงแรมไม่มีชั้น 4)',
    roomInputLabel: 'เลขห้องพัก',
    roomPlaceholder: 'เช่น 301, 1001',
    nameInputLabel: 'ชื่อผู้จองห้องพัก',
    namePlaceholder: 'กรอกชื่อตามการเช็กอิน',
    lookupButton: 'ดูรหัส Wi-Fi ห้องของฉัน',
    lookingUpButton: 'กำลังตรวจสอบ…',
    resultHeading: 'Wi-Fi ประจำห้อง {room}',
    showPassword: 'แสดงรหัสผ่าน',
    hidePassword: 'ซ่อนรหัสผ่าน',
    privacyNote: 'เพื่อความปลอดภัย ระบบจะแสดงข้อมูลเฉพาะห้องที่คุณค้นหาเท่านั้น ไม่เปิดเผยข้อมูลห้องอื่น',
    errors: {
      roomRequired: 'กรุณากรอกเลขห้องพัก',
      roomInvalid: 'กรุณากรอกเลขห้องเป็นตัวเลข 3–4 หลัก (เช่น 301, 1001)',
      nameRequired: 'กรุณากรอกชื่อผู้จองเพื่อยืนยันตัวตน',
      nameMismatch: 'ชื่อที่กรอกไม่ตรงกับชื่อที่คุณลงชื่อเข้าใช้งาน',
      notFound: 'ไม่พบข้อมูล Wi-Fi สำหรับเลขห้องนี้ (ไม่มีชั้น 4) กรุณาตรวจสอบหรือติดต่อเคาน์เตอร์ชั้น 1',
      rateLimited: 'ค้นหาบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่',
      networkError: 'ไม่สามารถเชื่อมต่อได้ กรุณาลองใหม่หรือกด 0 / 9',
    },
  },
  tl: {
    sectionTitle: 'Private Room Wi-Fi Lookup',
    privacyBadge: 'Protektado · Sariling Kwarto Lang',
    helperText: 'Ilagay ang room number at pangalan sa booking para makita ang Wi-Fi ng kwarto mo (walang 4th floor).',
    roomInputLabel: 'Room Number',
    roomPlaceholder: 'hal. 301, 1001',
    nameInputLabel: 'Pangalan sa Booking',
    namePlaceholder: 'Pangalan ng guest',
    lookupButton: 'Hanapin ang Wi-Fi ng Kwarto Ko',
    lookingUpButton: 'Sinusuri…',
    resultHeading: 'Wi-Fi ng Room {room}',
    showPassword: 'Ipakita ang password',
    hidePassword: 'Itago ang password',
    privacyNote: 'Para sa privacy, ang Wi-Fi lang ng hinanap mong kwarto ang ipapakita.',
    errors: {
      roomRequired: 'Mangyaring ilagay ang iyong room number.',
      roomInvalid: 'Maglagay ng 3 hanggang 4 na digit na room number (hal. 301, 1001).',
      nameRequired: 'Ilagay ang pangalan sa booking para sa beripikasyon.',
      nameMismatch: 'Hindi tugma ang pangalan sa iyong naka-login na booking.',
      notFound: 'Walang nahanap na Wi-Fi para sa kwartong ito (walang 4th floor). Magtanong sa 1F Front Desk.',
      rateLimited: 'Masyadong maraming subok. Maghintay muna bago ulitin.',
      networkError: 'Hindi makakonekta ngayon. Subukan ulit o i-dial ang 0 / 9.',
    },
  },
};
