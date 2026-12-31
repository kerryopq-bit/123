import type { PointShowCard } from '../types/guide';

/**
 * High-contrast "Point & Show" communication cards for foreign guests.
 * Traditional Chinese text is shown extra-large so staff/locals can read it immediately.
 */
export const POINT_SHOW_CARDS: PointShowCard[] = [
  {
    id: 'no-cilantro',
    zhText: '不要香菜',
    pinyin: 'Bú yào xiāng cài',
    category: 'food',
    meaning: {
      'zh-TW': '不要香菜 (No cilantro)',
      en: 'No cilantro, please',
      ja: 'パクチー抜きでお願いします',
      ko: '고수 빼 주세요',
      vi: 'Không cho rau mùi (ngò rí)',
      th: 'ไม่ใส่ผักชีครับ/ค่ะ',
      tl: 'Walang cilantro / wansoy, salamat',
    },
  },
  {
    id: 'not-spicy',
    zhText: '不要辣',
    pinyin: 'Bú yào là',
    category: 'food',
    meaning: {
      'zh-TW': '不要辣 (Not spicy)',
      en: 'Not spicy, please',
      ja: '辛くしないでください',
      ko: '맵지 않게 해 주세요',
      vi: 'Không cay nhé',
      th: 'ไม่เผ็ดครับ/ค่ะ',
      tl: 'Hindi maanghang, salamat',
    },
  },
  {
    id: 'pay-by-card',
    zhText: '我可以刷卡嗎？',
    pinyin: 'Wǒ kě yǐ shuā kǎ ma?',
    category: 'payment',
    meaning: {
      'zh-TW': '我可以刷卡嗎？ (Can I pay by card?)',
      en: 'Can I pay by card?',
      ja: 'クレジットカードは使えますか？',
      ko: '카드 결제 가능한가요?',
      vi: 'Tôi có thể quẹt thẻ được không?',
      th: 'จ่ายด้วยบัตรเครดิตได้ไหมครับ/ค่ะ?',
      tl: 'Pwede po bang magbayad gamit ang card?',
    },
  },
  {
    id: 'where-restroom',
    zhText: '請問洗手間在哪？',
    pinyin: 'Qǐng wèn xǐ shǒu jiān zài nǎ?',
    category: 'help',
    meaning: {
      'zh-TW': '請問洗手間在哪？ (Where is the restroom?)',
      en: 'Where is the restroom?',
      ja: 'お手洗いはどこですか？',
      ko: '화장실이 어디인가요?',
      vi: 'Xin hỏi nhà vệ sinh ở đâu ạ?',
      th: 'ห้องน้ำอยู่ที่ไหนครับ/ค่ะ?',
      tl: 'Nasaan po ang banyo / restroom?',
    },
  },
  {
    id: 'takeaway',
    zhText: '我要外帶',
    pinyin: 'Wǒ yào wài dài',
    category: 'food',
    meaning: {
      'zh-TW': '我要外帶 (Takeaway please)',
      en: 'Takeaway / to-go, please',
      ja: 'テイクアウト（持ち帰り）でお願いします',
      ko: '포장(테이크아웃) 해 주세요',
      vi: 'Tôi muốn mua mang về',
      th: 'สั่งกลับบ้านครับ/ค่ะ',
      tl: 'Take-out / pabalot na lang po',
    },
  },
  {
    id: 'vegetarian',
    zhText: '我有素食需求',
    pinyin: 'Wǒ yǒu sù shí xū qiú',
    category: 'food',
    meaning: {
      'zh-TW': '我有素食需求 (I am vegetarian)',
      en: 'I am vegetarian (no meat/fish)',
      ja: 'ベジタリアンです（肉・魚なし）',
      ko: '채식주의자입니다 (고기·생선 제외)',
      vi: 'Tôi ăn chay (không thịt cá)',
      th: 'ฉันทานมังสวิรัติ (ไม่ทานเนื้อสัตว์)',
      tl: 'Vegetarian po ako (walang karne o isda)',
    },
  },
];
