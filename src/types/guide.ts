export type LocaleCode = 'zh-TW' | 'en' | 'ja' | 'ko' | 'vi' | 'th' | 'tl';

export type PlaceCategory =
  | 'all'
  | 'food'
  | 'attractions'
  | 'essentials'
  | 'must-visit'
  | 'tours'
  | 'tips';

export type PlaceCategoryItem = Exclude<PlaceCategory, 'all' | 'tips' | 'tours'>;

export type FoodSubcategory =
  | 'all-food'
  | 'local-snacks'
  | 'hotpot-dining'
  | 'cafe-dessert'
  | 'fast-late';

export type FoodSubcategoryItem = Exclude<FoodSubcategory, 'all-food'>;

export type LocalizedText = Record<LocaleCode, string>;

export interface LanguageOption {
  code: LocaleCode;
  flag: string;
  nativeName: string;
  shortLabel: string;
}

export interface HotelPlace {
  id: string;
  category: PlaceCategoryItem;
  /** Optional subcategory used when browsing Food & Dining */
  foodSubcategory?: FoodSubcategoryItem;
  /** Optional photo from generated assets; slots without photos render a styled editorial plate */
  imageUrl?: string;
  /** Accent icon key used when rendering an editorial plate without a photo */
  plateIcon:
    | 'noodles'
    | 'burger'
    | 'temple'
    | 'landmark'
    | 'shopping'
    | 'store'
    | 'pharmacy'
    | 'laundry'
    | 'parking'
    | 'exchange'
    | 'transit'
    | 'mountain'
    | 'nightmarket'
    | 'bag';
  /** Featured highlight renders slightly larger on desktop magazine grid */
  featured?: boolean;
  /** Google Maps search query string (exact Taiwan address or landmark name) */
  mapsQuery: string;
  /** Human-friendly distance in meters/km shown in tabular numerals */
  distanceLabel: string;
  /** Opening hours formatted clearly */
  hours: LocalizedText;
  /** Place display title per language */
  name: LocalizedText;
  /** Travel time / mode (e.g., Walk 5 min / MRT 22 min) */
  travelTime: LocalizedText;
  /** Short local insider tip per language */
  tip: LocalizedText;
  /** Optional MRT/transport directions (used primarily for Taipei Must-Visit spots) */
  transit?: LocalizedText;
  /** Short highlight label e.g. Cash Only, 24H, English Menu */
  highlights: LocalizedText[];
}

export type GuestRole = 'visitor' | 'guest';

export interface GuestProfile {
  role?: GuestRole;
  name: string;
  room: string;
  checkOutDate: string;
  expiresAt: string;
  language: LocaleCode;
  onboarded: boolean;
}

export type TicketStatus = 'pending' | 'resolved' | 'expired_cleared';

export type RequestCategory =
  | 'housekeeping'
  | 'maintenance'
  | 'transport'
  | 'local-info'
  | 'other';

export interface DeskTicket {
  id: string;
  guestName: string;
  roomNumber: string;
  checkOutDate?: string;
  expiresAt?: string;
  category: RequestCategory;
  language: LocaleCode;
  message: string;
  /** Traditional Chinese translation of the guest message (for Front Desk Inbox) */
  messageZh?: string;
  /** True if automatic translation of the guest message failed or was unavailable */
  messageTranslationFailed?: boolean;
  /** Transient client-only flag while background translation is in flight (never persisted) */
  messageTranslating?: boolean;
  createdAt: string;
  updatedAt?: string;
  status: TicketStatus;
  /** Original Traditional Chinese reply written by Front Desk staff */
  reply?: string;
  /** Staff reply automatically translated into the guest's language */
  replyTranslated?: string;
  /** True if automatic translation of the staff reply failed or was unavailable */
  replyTranslationFailed?: boolean;
  /** Transient client-only flag while background reply translation is in flight (never persisted) */
  replyTranslating?: boolean;
  repliedAt?: string;
  /** Optional Firebase Auth UID of the signed-in guest */
  ownerUid?: string;
}

export type SyncMode = 'cloud-admin' | 'cloud-guest' | 'local';

export interface SurvivalTip {
  id: string;
  icon:
    | 'cash'
    | 'train'
    | 'trash'
    | 'plug'
    | 'phone'
    | 'queue'
    | 'store'
    | 'traffic'
    | 'heart'
    | 'receipt'
    | 'water'
    | 'umbrella';
  title: LocalizedText;
  badge: LocalizedText;
  summary: LocalizedText;
  details: LocalizedText;
  structuredPoints?: Array<{
    label: LocalizedText;
    text: LocalizedText;
  }>;
  disclaimer?: LocalizedText;
  contacts?: Array<{
    number: string;
    label: LocalizedText;
  }>;
}

export interface PointShowCard {
  id: string;
  zhText: string;
  pinyin: string;
  meaning: LocalizedText;
  category: 'food' | 'payment' | 'help';
}

export type AnnouncementPriority = 'info' | 'important' | 'urgent';

export type AnnouncementTargetScope = 'all' | 'rooms';

export interface HotelAnnouncement {
  id: string;
  title: string;
  message: string;
  priority: AnnouncementPriority;
  targetScope: AnnouncementTargetScope;
  /** Valid room numbers targeted when targetScope === 'rooms' (empty when 'all') */
  targetRooms: string[];
  active: boolean;
  createdAt: string;
  /** Optional ISO timestamp after which notice auto-hides from guests */
  expiresAt?: string;
  updatedAt?: string;
  authorEmail?: string;
}

