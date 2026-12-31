import type { LocaleCode } from '../types/guide';

export interface UpgradeUIStrings {
  chat: {
    subtitle: string;
    emergencyBanner: string;
    nameLabel: string;
    namePlaceholder: string;
    roomLabel: string;
    roomPlaceholder: string;
    deliveredReceipt: string;
    mainReminderTag: string;
    staffReplyLabel: string;
    statusPending: string;
    statusResolved: string;
    waitingHint: string;
    emptyNotice: string;
  };
  staff: {
    footerButton: string;
    loginTitle: string;
    loginSubtitle: string;
    usernameLabel: string;
    passwordLabel: string;
    loginButton: string;
    loginError: string;
    demoHint: string;
    inboxTitle: string;
    inboxSubtitle: string;
    signOut: string;
    filterAll: string;
    filterPending: string;
    filterResolved: string;
    markResolved: string;
    markPending: string;
    pendingBadge: string;
    resolvedBadge: string;
    roomPrefix: string;
    replyPlaceholder: string;
    saveReply: string;
    replySaved: string;
    repliedLabel: string;
    emptyInbox: string;
    syncNote: string;
  };
  survival: {
    eyebrow: string;
    title: string;
    subtitle: string;
    countLabel: string;
    callPrefix: string;
  };
  tools: {
    sectionLabel: string;
    driverButton: string;
    pointShowButton: string;
    driverModalTitle: string;
    driverHeadline: string;
    driverEnglishLabel: string;
    copyAddress: string;
    copiedAddress: string;
    driverTip: string;
    pointShowTitle: string;
    pointShowSubtitle: string;
    tapToEnlarge: string;
    backToCards: string;
    prevCard: string;
    nextCard: string;
    pronunciationLabel: string;
    copyPhrase: string;
    copiedPhrase: string;
  };
}

export const UPGRADE_STRINGS: Record<LocaleCode, UpgradeUIStrings> = {
  en: {
    chat: {
      subtitle: 'In-app direct messaging · Stored on this device',
      emergencyBanner:
        'Important: Online chat is for non-urgent reference only and may be delayed by network or busy hours. For all requests and emergencies (lockout, illness, lost items, check-out confirmation), please primarily dial the in-room phone (0 or 9) or visit the 1F Front Desk!',
      nameLabel: 'Your name',
      namePlaceholder: 'e.g. Alex',
      roomLabel: 'Room',
      roomPlaceholder: 'e.g. 602',
      deliveredReceipt:
        'Saved for reference (online chat may be delayed — for urgent needs, please dial your room phone or visit the 1F Front Desk)',
      mainReminderTag: 'Urgent? Dial room phone / Visit 1F Desk',
      staffReplyLabel: 'Front Desk Reply',
      statusPending: 'Pending',
      statusResolved: 'Resolved',
      waitingHint: 'Reopen anytime to see replies from our front desk.',
      emptyNotice: 'Leave your name, room number, and request below.',
    },
    staff: {
      footerButton: 'Staff Login',
      loginTitle: 'Front Desk Staff Login',
      loginSubtitle: 'Sign in to view and reply to guest messages.',
      usernameLabel: 'Username',
      passwordLabel: 'Password',
      loginButton: 'Sign In',
      loginError: 'Invalid username or password.',
      demoHint: 'Demo account: admin / ferrary2026',
      inboxTitle: 'Front Desk Message Inbox',
      inboxSubtitle: 'Manage guest requests and send replies in-app.',
      signOut: 'Sign Out',
      filterAll: 'All',
      filterPending: 'Pending',
      filterResolved: 'Resolved',
      markResolved: 'Mark Resolved',
      markPending: 'Reopen',
      pendingBadge: 'Pending',
      resolvedBadge: 'Resolved',
      roomPrefix: 'Room',
      replyPlaceholder: 'Type a short reply for this guest...',
      saveReply: 'Send Reply',
      replySaved: 'Reply saved',
      repliedLabel: 'Sent reply',
      emptyInbox: 'No guest messages yet.',
      syncNote: 'Local same-device simulation (localStorage). Swap src/utils/messageStore.ts with Firebase/Supabase for cross-device sync.',
    },
    survival: {
      eyebrow: 'Foreigner Survival Guide',
      title: 'Essential Taipei Tips for Travelers',
      subtitle: 'Quick reminders on cash, MRT rules, trash, outlets, and emergency numbers.',
      countLabel: 'survival guides',
      callPrefix: 'Call',
    },
    tools: {
      sectionLabel: 'Show to locals',
      driverButton: 'Show to Driver',
      pointShowButton: 'Point & Show',
      driverModalTitle: 'Show This Screen to Your Driver',
      driverHeadline: '請載我到：',
      driverEnglishLabel: 'Please take me to Ferrary Hotel Taipei',
      copyAddress: 'Copy Address',
      copiedAddress: 'Copied!',
      driverTip: 'Tap outside or press Close when you arrive.',
      pointShowTitle: 'Point & Show Cards',
      pointShowSubtitle: 'Tap any phrase to display huge Traditional Chinese text for staff.',
      tapToEnlarge: 'Tap to enlarge',
      backToCards: 'All cards',
      prevCard: 'Previous',
      nextCard: 'Next',
      pronunciationLabel: 'Pronunciation',
      copyPhrase: 'Copy phrase',
      copiedPhrase: 'Copied!',
    },
  },
  'zh-TW': {
    chat: {
      subtitle: '站內直接訊息 · 目前於本裝置即時模擬',
      emergencyBanner:
        '重要提醒：線上留言僅供一般非緊急需求參考，系統可能因網路或忙碌延遲。所有需求與緊急事項（如房門反鎖、身體不適、遺失物品、退房確認等），請務必以『直接撥打房內電話至櫃檯』或『親自前往一樓櫃檯』為主！',
      nameLabel: '姓名',
      namePlaceholder: '例如：Alex',
      roomLabel: '房號',
      roomPlaceholder: '例如：602',
      deliveredReceipt:
        '已記錄留言（線上訊息可能延遲；所有需求與緊急事項請以撥打房內電話或親洽一樓櫃檯為主）',
      mainReminderTag: '緊急請撥房內電話 / 親洽一樓櫃檯',
      staffReplyLabel: '櫃檯回覆',
      statusPending: '未處理',
      statusResolved: '已處理',
      waitingHint: '送出後可隨時重開聊天室查看櫃檯回覆。',
      emptyNotice: '請填寫姓名、房號與需求內容送出。',
    },
    staff: {
      footerButton: '櫃檯人員登入',
      loginTitle: '櫃檯人員登入',
      loginSubtitle: '登入後即可查看並回覆旅客站內留言。',
      usernameLabel: '帳號',
      passwordLabel: '密碼',
      loginButton: '登入後台',
      loginError: '帳號或密碼不正確，請再試一次。',
      demoHint: '預設測試帳號：admin / 密碼：ferrary2026',
      inboxTitle: '櫃檯訊息收件匣',
      inboxSubtitle: '查看所有旅客留言、切換處理狀態並回覆。',
      signOut: '登出',
      filterAll: '全部',
      filterPending: '未處理',
      filterResolved: '已處理',
      markResolved: '標記已處理',
      markPending: '改回未處理',
      pendingBadge: '未處理',
      resolvedBadge: '已處理',
      roomPrefix: '房號',
      replyPlaceholder: '輸入給旅客的簡短回覆...',
      saveReply: '發送回覆',
      replySaved: '已送出回覆',
      repliedLabel: '已回覆內容',
      emptyInbox: '目前尚無旅客留言。',
      syncNote: '目前使用 localStorage 進行同裝置模擬；未來可於 src/utils/messageStore.ts 串接 Firebase 或 Supabase 跨裝置同步。',
    },
    survival: {
      eyebrow: '外國旅客生存指南',
      title: '台灣旅遊實用提醒與小撇步',
      subtitle: '整理現金支付、捷運規範、垃圾廁所、插座電壓與緊急聯絡電話。',
      countLabel: '篇實用指南',
      callPrefix: '撥打',
    },
    tools: {
      sectionLabel: '給台灣人看',
      driverButton: '給司機看',
      pointShowButton: '點餐／問路翻譯卡',
      driverModalTitle: '請將此畫面給司機看',
      driverHeadline: '請載我到：',
      driverEnglishLabel: '英文地址參考',
      copyAddress: '一鍵複製地址',
      copiedAddress: '已複製地址！',
      driverTip: '超大字體設計，在昏暗計程車內也能清楚辨識。',
      pointShowTitle: '點餐／問路翻譯卡',
      pointShowSubtitle: '點擊任一張小卡可全螢幕放大，直接指給店員或路人看。',
      tapToEnlarge: '點擊放大',
      backToCards: '返回全部小卡',
      prevCard: '上一張',
      nextCard: '下一張',
      pronunciationLabel: '拼音參考',
      copyPhrase: '複製文字',
      copiedPhrase: '已複製！',
    },
  },
  ja: {
    chat: {
      subtitle: 'サイト内メッセージ（この端末でシミュレーション中）',
      emergencyBanner:
        '重要なお知らせ：オンラインメッセージは緊急外の参考連絡用で、通信状況や混雑により遅れる場合があります。すべての通常・緊急のご用件（インロック・体調不良・紛失物・チェックアウト確認など）は、必ず客室電話（0/9）または1階フロントへ直接ご連絡ください！',
      nameLabel: 'お名前',
      namePlaceholder: '例：Kenji',
      roomLabel: '部屋番号',
      roomPlaceholder: '例：602',
      deliveredReceipt:
        '記録されました（オンライン返信は遅れる場合があります。お急ぎの際は客室電話または1階フロントへ）',
      mainReminderTag: '緊急時は客室電話 / 1Fフロントへ',
      staffReplyLabel: 'フロントからの返信',
      statusPending: '未対応',
      statusResolved: '対応済',
      waitingHint: 'チャットを開き直すとフロントの返信を確認できます。',
      emptyNotice: 'お名前・部屋番号・ご要望を入力して送信してください。',
    },
    staff: {
      footerButton: 'スタッフログイン',
      loginTitle: 'フロントスタッフログイン',
      loginSubtitle: 'ゲストからのメッセージ確認・返信を行います。',
      usernameLabel: 'ID',
      passwordLabel: 'パスワード',
      loginButton: 'ログイン',
      loginError: 'ID またはパスワードが正しくありません。',
      demoHint: 'テストアカウント: admin / ferrary2026',
      inboxTitle: 'フロント受信トレイ',
      inboxSubtitle: 'メッセージの対応状況管理と返信ができます。',
      signOut: 'ログアウト',
      filterAll: 'すべて',
      filterPending: '未対応',
      filterResolved: '対応済',
      markResolved: '対応済にする',
      markPending: '未対応に戻す',
      pendingBadge: '未対応',
      resolvedBadge: '対応済',
      roomPrefix: '部屋',
      replyPlaceholder: 'ゲストへの返信を入力...',
      saveReply: '返信を送信',
      replySaved: '返信を保存しました',
      repliedLabel: '送信済みの返信',
      emptyInbox: 'メッセージはまだありません。',
      syncNote: '現在は localStorage による同一端末シミュレーションです。',
    },
    survival: {
      eyebrow: '台湾サバイバルガイド',
      title: '外国人旅行者向け基本ルール',
      subtitle: '現金、MRTのマナー、ゴミ・トイレ、電源プラグ、緊急連絡先。',
      countLabel: '件のガイド',
      callPrefix: '発信',
    },
    tools: {
      sectionLabel: '現地の人に見せる',
      driverButton: '運転手に見せる',
      pointShowButton: '指さし会話カード',
      driverModalTitle: 'この画面を運転手にお見せください',
      driverHeadline: '請載我到：',
      driverEnglishLabel: 'Please take me to Ferrary Hotel Taipei',
      copyAddress: '住所をコピー',
      copiedAddress: 'コピーしました！',
      driverTip: 'タクシー内でも読みやすい大文字表示です。',
      pointShowTitle: '指さし会話カード',
      pointShowSubtitle: 'カードをタップすると大きな繁体字で全画面表示されます。',
      tapToEnlarge: 'タップして拡大',
      backToCards: '一覧に戻る',
      prevCard: '前へ',
      nextCard: '次へ',
      pronunciationLabel: 'ピンイン',
      copyPhrase: '文字をコピー',
      copiedPhrase: 'コピーしました！',
    },
  },
  ko: {
    chat: {
      subtitle: '웹사이트 내부 메시지 (기기 내 시뮬레이션)',
      emergencyBanner:
        '중요 안내: 온라인 메시지는 비긴급 참고용이며 네트워크나 혼잡으로 지연될 수 있습니다. 모든 요청 및 긴급 사항(방문 잠김, 컨디션 난조, 분실물, 체크아웃 확인 등)은 반드시 객실 전화(0/9) 또는 1층 프런트 방문을 우선해 주세요!',
      nameLabel: '이름',
      namePlaceholder: '예: Minji',
      roomLabel: '객실',
      roomPlaceholder: '예: 602',
      deliveredReceipt:
        '접수됨 (온라인 메시지는 지연될 수 있습니다. 급한 요청은 객실 전화 또는 1층 프런트로 연락해 주세요)',
      mainReminderTag: '긴급 시 객실 전화 / 1층 프런트 방문',
      staffReplyLabel: '프런트 답변',
      statusPending: '대기 중',
      statusResolved: '처리 완료',
      waitingHint: '채팅창을 다시 열면 프런트 답변을 확인할 수 있습니다.',
      emptyNotice: '이름, 객실 번호, 요청 사항을 입력해 주세요.',
    },
    staff: {
      footerButton: '직원 로그인',
      loginTitle: '프런트 직원 로그인',
      loginSubtitle: '투숙객 메시지를 확인하고 답변할 수 있습니다.',
      usernameLabel: '아이디',
      passwordLabel: '비밀번호',
      loginButton: '로그인',
      loginError: '아이디 또는 비밀번호가 올바르지 않습니다.',
      demoHint: '테스트 계정: admin / ferrary2026',
      inboxTitle: '프런트 메시지함',
      inboxSubtitle: '요청 상태를 변경하고 답변을 남겨 주세요.',
      signOut: '로그아웃',
      filterAll: '전체',
      filterPending: '미처리',
      filterResolved: '처리 완료',
      markResolved: '처리 완료로 표시',
      markPending: '미처리로 변경',
      pendingBadge: '미처리',
      resolvedBadge: '완료',
      roomPrefix: '객실',
      replyPlaceholder: '간단한 답변을 입력하세요...',
      saveReply: '답변 전송',
      replySaved: '답변 저장됨',
      repliedLabel: '보낸 답변',
      emptyInbox: '아직 메시지가 없습니다.',
      syncNote: '현재는 localStorage 기반 동일 기기 시뮬레이션입니다.',
    },
    survival: {
      eyebrow: '외국인 여행 필수 가이드',
      title: '대만 여행 기본 에티켓 & 꿀팁',
      subtitle: '현금, MRT 규칙, 쓰레기/화장실, 콘센트, 긴급 연락처.',
      countLabel: '개의 가이드',
      callPrefix: '전화',
    },
    tools: {
      sectionLabel: '현지인에게 보여주기',
      driverButton: '기사님께 보여주기',
      pointShowButton: '주문·길찾기 카드',
      driverModalTitle: '택시 기사님께 이 화면을 보여주세요',
      driverHeadline: '請載我到：',
      driverEnglishLabel: 'Please take me to Ferrary Hotel Taipei',
      copyAddress: '주소 복사',
      copiedAddress: '복사됨!',
      driverTip: '어두운 택시 안에서도 잘 보이도록 크게 표시됩니다.',
      pointShowTitle: '주문·길찾기 번역 카드',
      pointShowSubtitle: '카드를 누르면 큰 번체 중국어로 확대되어 직원에게 보여주기 편합니다.',
      tapToEnlarge: '눌러서 확대',
      backToCards: '전체 카드',
      prevCard: '이전',
      nextCard: '다음',
      pronunciationLabel: '발음',
      copyPhrase: '문구 복사',
      copiedPhrase: '복사됨!',
    },
  },
  vi: {
    chat: {
      subtitle: 'Nhắn tin trực tiếp trong trang (mô phỏng trên thiết bị)',
      emergencyBanner:
        'Lưu ý quan trọng: Tin nhắn trực tuyến chỉ dùng tham khảo cho yêu cầu không khẩn cấp và có thể bị trễ do mạng hoặc giờ cao điểm. Mọi yêu cầu và trường hợp khẩn cấp (khóa cửa, không khỏe, thất lạc đồ, xác nhận trả phòng), vui lòng gọi điện thoại phòng (0/9) hoặc đến trực tiếp quầy lễ tân tầng 1!',
      nameLabel: 'Tên',
      namePlaceholder: 'VD: Linh',
      roomLabel: 'Số phòng',
      roomPlaceholder: 'VD: 602',
      deliveredReceipt:
        'Đã ghi nhận (tin nhắn có thể bị trễ — việc gấp vui lòng gọi điện thoại phòng hoặc xuống quầy tầng 1)',
      mainReminderTag: 'Khẩn cấp: Gọi điện thoại phòng / Quầy T1',
      staffReplyLabel: 'Phản hồi từ lễ tân',
      statusPending: 'Đang chờ',
      statusResolved: 'Đã xử lý',
      waitingHint: 'Mở lại hộp thoại bất cứ lúc nào để xem phản hồi.',
      emptyNotice: 'Điền tên, số phòng và nội dung yêu cầu bên dưới.',
    },
    staff: {
      footerButton: 'Đăng nhập nhân viên',
      loginTitle: 'Đăng nhập lễ tân',
      loginSubtitle: 'Xem và phản hồi tin nhắn của khách.',
      usernameLabel: 'Tài khoản',
      passwordLabel: 'Mật khẩu',
      loginButton: 'Đăng nhập',
      loginError: 'Sai tài khoản hoặc mật khẩu.',
      demoHint: 'Tài khoản thử nghiệm: admin / ferrary2026',
      inboxTitle: 'Hộp thư lễ tân',
      inboxSubtitle: 'Quản lý trạng thái yêu cầu và gửi phản hồi.',
      signOut: 'Đăng xuất',
      filterAll: 'Tất cả',
      filterPending: 'Chưa xử lý',
      filterResolved: 'Đã xử lý',
      markResolved: 'Đánh dấu đã xử lý',
      markPending: 'Chuyển về chờ',
      pendingBadge: 'Chưa xử lý',
      resolvedBadge: 'Đã xử lý',
      roomPrefix: 'Phòng',
      replyPlaceholder: 'Nhập phản hồi ngắn gọn...',
      saveReply: 'Gửi phản hồi',
      replySaved: 'Đã lưu phản hồi',
      repliedLabel: 'Đã trả lời',
      emptyInbox: 'Chưa có tin nhắn nào.',
      syncNote: 'Hiện đang mô phỏng bằng localStorage trên cùng thiết bị.',
    },
    survival: {
      eyebrow: 'Cẩm nang sinh tồn',
      title: 'Lưu ý quan trọng khi du lịch Đài Loan',
      subtitle: 'Tiền mặt, quy định MRT, rác & nhà vệ sinh, ổ cắm, số khẩn cấp.',
      countLabel: 'mẹo hữu ích',
      callPrefix: 'Gọi',
    },
    tools: {
      sectionLabel: 'Đưa người bản địa xem',
      driverButton: 'Cho tài xế xem',
      pointShowButton: 'Thẻ gọi món / hỏi đường',
      driverModalTitle: 'Đưa màn hình này cho tài xế taxi',
      driverHeadline: '請載我到：',
      driverEnglishLabel: 'Please take me to Ferrary Hotel Taipei',
      copyAddress: 'Sao chép địa chỉ',
      copiedAddress: 'Đã sao chép!',
      driverTip: 'Chữ cực lớn dễ đọc trong xe buổi tối.',
      pointShowTitle: 'Thẻ giao tiếp chữ lớn',
      pointShowSubtitle: 'Chạm vào thẻ bất kỳ để phóng to tiếng Trung phồn thể.',
      tapToEnlarge: 'Chạm để phóng to',
      backToCards: 'Tất cả thẻ',
      prevCard: 'Trước',
      nextCard: 'Tiếp',
      pronunciationLabel: 'Phiên âm',
      copyPhrase: 'Sao chép',
      copiedPhrase: 'Đã sao chép!',
    },
  },
  th: {
    chat: {
      subtitle: 'ส่งข้อความภายในเว็บไซต์ (จำลองบนเครื่องนี้)',
      emergencyBanner:
        'ข้อควรทราบสำคัญ: ข้อความออนไลน์ใช้สำหรับเรื่องทั่วไปไม่เร่งด่วนเท่านั้น และอาจล่าช้าจากเครือข่ายหรือช่วงคนพลุกพล่าน สำหรับทุกคำขอและเหตุฉุกเฉิน (ล็อกห้อง ไม่สบาย ของหาย ยืนยันเช็กเอาต์) กรุณาโทรจากโทรศัพท์ในห้อง (0/9) หรือติดต่อเคาน์เตอร์ชั้น 1 โดยตรง!',
      nameLabel: 'ชื่อ',
      namePlaceholder: 'เช่น Ploy',
      roomLabel: 'เลขห้อง',
      roomPlaceholder: 'เช่น 602',
      deliveredReceipt:
        'บันทึกข้อความแล้ว (แชตออนไลน์อาจล่าช้า เรื่องเร่งด่วนกรุณาโทรจากโทรศัพท์ห้องหรือลงมาที่เคาน์เตอร์ชั้น 1)',
      mainReminderTag: 'เร่งด่วน: โทรจากห้อง / เคาน์เตอร์ชั้น 1',
      staffReplyLabel: 'คำตอบจากแผนกต้อนรับ',
      statusPending: 'รอดำเนินการ',
      statusResolved: 'เสร็จสิ้น',
      waitingHint: 'เปิดแชตอีกครั้งเพื่อดูคำตอบจากเจ้าหน้าที่ได้ตลอดเวลา',
      emptyNotice: 'กรอกชื่อ เลขห้อง และรายละเอียดคำขอด้านล่าง',
    },
    staff: {
      footerButton: 'พนักงานเข้าสู่ระบบ',
      loginTitle: 'เข้าสู่ระบบพนักงานต้อนรับ',
      loginSubtitle: 'ดูและตอบกลับข้อความของผู้เข้าพัก',
      usernameLabel: 'ชื่อผู้ใช้',
      passwordLabel: 'รหัสผ่าน',
      loginButton: 'เข้าสู่ระบบ',
      loginError: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
      demoHint: 'บัญชีทดสอบ: admin / ferrary2026',
      inboxTitle: 'กล่องข้อความแผนกต้อนรับ',
      inboxSubtitle: 'สลับสถานะและตอบกลับคำขอของผู้เข้าพัก',
      signOut: 'ออกจากระบบ',
      filterAll: 'ทั้งหมด',
      filterPending: 'รอดำเนินการ',
      filterResolved: 'เสร็จสิ้น',
      markResolved: 'ทำเครื่องหมายเสร็จสิ้น',
      markPending: 'เปลี่ยนเป็นรอดำเนินการ',
      pendingBadge: 'รอดำเนินการ',
      resolvedBadge: 'เสร็จสิ้น',
      roomPrefix: 'ห้อง',
      replyPlaceholder: 'พิมพ์ข้อความตอบกลับสั้น ๆ...',
      saveReply: 'ส่งคำตอบ',
      replySaved: 'บันทึกคำตอบแล้ว',
      repliedLabel: 'ข้อความที่ตอบแล้ว',
      emptyInbox: 'ยังไม่มีข้อความจากผู้เข้าพัก',
      syncNote: 'จำลองการทำงานในเครื่องด้วย localStorage',
    },
    survival: {
      eyebrow: 'คู่มือเอาตัวรอดในไต้หวัน',
      title: 'ข้อควรรู้สำหรับนักท่องเที่ยวต่างชาติ',
      subtitle: 'เงินสด กฎรถไฟฟ้า MRT ถังขยะ/ห้องน้ำ ปลั๊กไฟ และเบอร์ฉุกเฉิน',
      countLabel: 'คำแนะนำสำคัญ',
      callPrefix: 'โทร',
    },
    tools: {
      sectionLabel: 'เปิดให้คนไต้หวันดู',
      driverButton: 'ให้คนขับดู',
      pointShowButton: 'การ์ดสั่งอาหาร/ถามทาง',
      driverModalTitle: 'เปิดหน้านี้ให้คนขับแท็กซี่ดู',
      driverHeadline: '請載我到：',
      driverEnglishLabel: 'Please take me to Ferrary Hotel Taipei',
      copyAddress: 'คัดลอกที่อยู่',
      copiedAddress: 'คัดลอกแล้ว!',
      driverTip: 'ตัวอักษรใหญ่พิเศษ อ่านง่ายแม้ในรถช่วงกลางคืน',
      pointShowTitle: 'การ์ดสื่อสารตัวใหญ่',
      pointShowSubtitle: 'แตะการ์ดเพื่อขยายตัวอักษรจีนตัวเต็มเต็มหน้าจอ',
      tapToEnlarge: 'แตะเพื่อขยาย',
      backToCards: 'ดูการ์ดทั้งหมด',
      prevCard: 'ก่อนหน้า',
      nextCard: 'ถัดไป',
      pronunciationLabel: 'คำอ่าน',
      copyPhrase: 'คัดลอก',
      copiedPhrase: 'คัดลอกแล้ว!',
    },
  },
  tl: {
    chat: {
      subtitle: 'Direktang mensahe sa site (naka-simulate sa device na ito)',
      emergencyBanner:
        'Mahalagang paalala: Ang online chat ay para lamang sa hindi agarang hiling at maaaring maantala. Para sa lahat ng hiling at emergency (na-lock ang pinto, masama ang pakiramdam, nawalang gamit, checkout), mangyaring tumawag sa room phone (0/9) o pumunta mismo sa 1F Front Desk!',
      nameLabel: 'Pangalan',
      namePlaceholder: 'hal. Miguel',
      roomLabel: 'Room',
      roomPlaceholder: 'hal. 602',
      deliveredReceipt:
        'Naitala ang mensahe (maaaring maantala ang online chat — para sa emergency, tumawag sa room phone o bumaba sa 1F Front Desk)',
      mainReminderTag: 'Urgent? Room phone / 1F Front Desk',
      staffReplyLabel: 'Sagot ng Front Desk',
      statusPending: 'Pending',
      statusResolved: 'Resolved',
      waitingHint: 'Buksan muli ang chat para makita ang sagot ng staff.',
      emptyNotice: 'Ilagay ang iyong pangalan, room number, at hiling sa ibaba.',
    },
    staff: {
      footerButton: 'Staff Login',
      loginTitle: 'Front Desk Staff Login',
      loginSubtitle: 'Mag-sign in para tingnan at sagutin ang messages.',
      usernameLabel: 'Username',
      passwordLabel: 'Password',
      loginButton: 'Mag-login',
      loginError: 'Maling username o password.',
      demoHint: 'Demo account: admin / ferrary2026',
      inboxTitle: 'Front Desk Inbox',
      inboxSubtitle: 'I-manage ang status at mag-reply sa guests.',
      signOut: 'Mag-logout',
      filterAll: 'Lahat',
      filterPending: 'Pending',
      filterResolved: 'Resolved',
      markResolved: 'Mark Resolved',
      markPending: 'Ibalik sa Pending',
      pendingBadge: 'Pending',
      resolvedBadge: 'Resolved',
      roomPrefix: 'Room',
      replyPlaceholder: 'Mag-type ng maikling reply...',
      saveReply: 'Ipadala ang Reply',
      replySaved: 'Na-save ang reply',
      repliedLabel: 'Naipadalang reply',
      emptyInbox: 'Wala pang messages.',
      syncNote: 'Local same-device simulation gamit ang localStorage.',
    },
    survival: {
      eyebrow: 'Survival Guide sa Taiwan',
      title: 'Mga Mahahalagang Tip para sa Bisita',
      subtitle: 'Cash, patakaran sa MRT, basurahan/banyo, outlet, at emergency numbers.',
      countLabel: 'survival guides',
      callPrefix: 'Tawagan',
    },
    tools: {
      sectionLabel: 'Ipakita sa lokal',
      driverButton: 'Ipakita sa Driver',
      pointShowButton: 'Point & Show Cards',
      driverModalTitle: 'Ipakita ang Screen na ito sa Driver',
      driverHeadline: '請載我到：',
      driverEnglishLabel: 'Please take me to Ferrary Hotel Taipei',
      copyAddress: 'Kopyahin ang Address',
      copiedAddress: 'Nakopya na!',
      driverTip: 'Malaking text para madaling mabasa kahit gabi.',
      pointShowTitle: 'Point & Show Cards',
      pointShowSubtitle: 'I-tap ang card para palakihin ang Traditional Chinese text.',
      tapToEnlarge: 'I-tap para palakihin',
      backToCards: 'Lahat ng cards',
      prevCard: 'Nakaraan',
      nextCard: 'Susunod',
      pronunciationLabel: 'Pronunciation',
      copyPhrase: 'Kopyahin',
      copiedPhrase: 'Nakopya na!',
    },
  },
};
