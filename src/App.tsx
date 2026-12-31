import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  ArrowLeftRight,
  Bell,
  BellRing,
  CarFront,
  Coffee,
  ExternalLink,
  Inbox,
  Info,
  Languages,
  MapPin,
  Menu,
  MessageSquare,
  PhoneCall,
  PlaneTakeoff,
  Search,
  TrainFront,
  X,
} from 'lucide-react';
import { ANNOUNCEMENT_STRINGS } from './data/announcementStrings';
import { AUTH_INBOX_STRINGS } from './data/authInboxStrings';
import { HOTEL_CONFIG } from './data/config';
import {
  FOOD_SUBCATEGORY_ARIA,
  FOOD_SUBCATEGORY_LABELS,
  FOOD_SUBCATEGORY_ORDER,
} from './data/foodSubcategories';
import { HOTEL_TOOLS_STRINGS } from './data/hotelTools';
import { ONE_DAY_TOURS, TOURS_UI_STRINGS } from './data/oneDayTours';
import { PLACES_DATA } from './data/places';
import { ROLE_WELCOME_STRINGS } from './data/roleWelcomeStrings';
import { SURVIVAL_TIPS } from './data/survivalTips';
import { SYNC_STRINGS } from './data/syncStrings';
import { TRANSLATIONS } from './data/translations';
import { UPGRADE_STRINGS } from './data/upgradeStrings';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  auth,
  db,
  signInWithGooglePopup,
  signOutFirebase,
  testFirestoreConnection,
} from './firebase';
import type {
  DeskTicket,
  FoodSubcategory,
  GuestProfile,
  HotelAnnouncement,
  LocaleCode,
  PlaceCategory,
  RequestCategory,
} from './types/guide';
import {
  ANNOUNCEMENTS_STORAGE_KEY,
  DISMISSED_ANNOUNCEMENTS_KEY,
  countUnreadAnnouncements,
  filterAnnouncementsForRoom,
  loadAnnouncements,
  loadDismissedAnnouncementIds,
  mergeAnnouncementsById,
  saveAnnouncements,
  saveDismissedAnnouncementIds,
} from './utils/announcementStore';
import {
  autoArchiveExpiredTickets,
  computeTaipeiCheckoutExpiresAt,
  formatCheckOutShort,
  getTaipeiTomorrowDateString,
  isExpiredAt,
  isValidRoomNumber,
} from './utils/checkoutUtils';
import {
  DEFAULT_LOCALE,
  GUEST_STORAGE_KEY,
  REMEMBERED_GUEST_KEY,
  buildGoogleMapsUrl,
  countFoodBySubcategory,
  countPlacesByCategory,
  filterPlaces,
  formatDisplayName,
  formatGreeting,
  parseGuestProfile,
  parseRememberedGuest,
  serializeGuestProfile,
  serializeRememberedGuest,
  type RememberedGuestDraft,
} from './utils/guideUtils';
import {
  batchArchiveExpiredCloudTickets,
  batchDeleteCloudTickets,
  createCloudAnnouncement,
  createCloudTicket,
  deleteCloudAnnouncement,
  deleteCloudTicket,
  saveCloudTicketReply,
  setCloudAnnouncementActive,
  subscribeActiveAnnouncementsForGuest,
  subscribeAllAnnouncementsForAdmin,
  subscribeAllTicketsForAdmin,
  subscribeGuestTicketById,
  updateCloudTicketMessageTranslation,
  updateCloudTicketStatus,
} from './utils/firestoreSync';
import {
  GUEST_TICKET_IDS_KEY,
  MESSAGES_STORAGE_KEY,
  STAFF_SESSION_KEY,
  STAFF_SOUND_KEY,
  clearResolvedTickets,
  clearRoomTickets,
  countPendingTickets,
  createDeskTicket,
  deleteDeskTicket,
  findRoomTicketIds,
  generateSecureTicketId,
  loadDeskTickets,
  loadGuestTicketIds,
  mergeTicketsById,
  saveDeskTickets,
  saveGuestTicketId,
  setDeskTicketReply,
  toggleDeskTicketStatus,
  updateTicketMessageTranslation,
} from './utils/messageStore';
import {
  getDesktopNotificationPermission,
  playNotificationChime,
  requestDesktopNotificationPermission,
  showDesktopNotification,
  updateDocumentTitleBadge,
  type DesktopPermissionState,
} from './utils/notifications';
import { getCachedTranslation, translateText } from './utils/translate';
import { ExpiryWatcher } from './components/ExpiryWatcher';
import { LanguageDropdown } from './components/LanguageDropdown';
import { OnboardingModal, type LoginRoleTab } from './components/OnboardingModal';
import { PlacesGrid } from './components/PlacesGrid';
import { MenuDrawer } from './components/MenuDrawer';
import { FrontDeskChatModal } from './components/FrontDeskChatModal';
import { TipJarModal } from './components/TipJarModal';
import { StaffInboxModal } from './components/StaffInboxModal';
import { SurvivalGuideSection } from './components/SurvivalGuideSection';
import { OneDayToursSection } from './components/OneDayToursSection';
import { DriverCardModal } from './components/DriverCardModal';
import { PointAndShowModal } from './components/PointAndShowModal';
import { ShowToDeskModal } from './components/ShowToDeskModal';
import { HotelInfoModal } from './components/HotelInfoModal';
import { AirportTransferSection } from './components/AirportTransferSection';
import { CurrencyModal } from './components/CurrencyModal';
import {
  GuestAnnouncementBanner,
  GuestAnnouncementModal,
  useAnnouncementTranslations,
} from './components/GuestAnnouncementsUI';
import type { ParsedAirportTransfer } from './utils/airportTransferUtils';

type NavGroup = 'around' | 'explore' | 'airport';

const AROUND_CATEGORIES: PlaceCategory[] = [
  'all',
  'food',
  'attractions',
  'essentials',
];

const EXPLORE_CATEGORIES: PlaceCategory[] = ['must-visit', 'tours', 'tips'];

function createEmptyProfile(language: LocaleCode = DEFAULT_LOCALE): GuestProfile {
  return {
    role: 'visitor',
    name: '',
    room: '',
    checkOutDate: '',
    expiresAt: '',
    language,
    onboarded: false,
  };
}

function loadInitialProfileState(): {
  profile: GuestProfile;
  rememberedGuest: RememberedGuestDraft | null;
  expiredOnBoot: boolean;
} {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const tomorrow = getTaipeiTomorrowDateString();
  const autostartExpires = computeTaipeiCheckoutExpiresAt(tomorrow) ?? '';

  if (typeof window === 'undefined') {
    return {
      profile: createEmptyProfile(),
      rememberedGuest: null,
      expiredOnBoot: false,
    };
  }

  let rememberedGuest: RememberedGuestDraft | null = null;
  try {
    const rawRemembered = window.localStorage.getItem(REMEMBERED_GUEST_KEY);
    rememberedGuest = parseRememberedGuest(rawRemembered);
    if (rawRemembered && !rememberedGuest) {
      // Auto-purge expired remembered guest info past 12:00 UTC+8
      window.localStorage.removeItem(REMEMBERED_GUEST_KEY);
    }
  } catch {
    rememberedGuest = null;
  }

  try {
    const saved = parseGuestProfile(window.localStorage.getItem(GUEST_STORAGE_KEY));
    if (saved) {
      if (saved.role !== 'visitor' && saved.expiresAt && isExpiredAt(saved.expiresAt)) {
        // Auto-clear guest session & remembered info past 12:00 UTC+8 check-out time
        window.localStorage.removeItem(GUEST_STORAGE_KEY);
        window.localStorage.removeItem(REMEMBERED_GUEST_KEY);
        window.localStorage.removeItem(GUEST_TICKET_IDS_KEY);
        window.localStorage.removeItem(DISMISSED_ANNOUNCEMENTS_KEY);
        return {
          profile: createEmptyProfile(saved.language),
          rememberedGuest: null,
          expiredOnBoot: true,
        };
      }
      if (saved.role !== 'visitor' && saved.onboarded && !isValidRoomNumber(saved.room)) {
        // Reject any legacy or tampered guest profile whose room is not in the hotel's valid room allowlist
        window.localStorage.removeItem(GUEST_STORAGE_KEY);
        return {
          profile: createEmptyProfile(saved.language),
          rememberedGuest,
          expiredOnBoot: false,
        };
      }
      if (
        !rememberedGuest &&
        saved.role !== 'visitor' &&
        saved.name &&
        isValidRoomNumber(saved.room) &&
        saved.checkOutDate &&
        saved.expiresAt &&
        !isExpiredAt(saved.expiresAt)
      ) {
        rememberedGuest = {
          name: saved.name,
          room: saved.room,
          checkOutDate: saved.checkOutDate,
          expiresAt: saved.expiresAt,
        };
      }
      if (saved.onboarded) {
        return {
          profile:
            saved.role === 'visitor'
              ? saved
              : {
                  ...saved,
                  role: 'guest',
                  checkOutDate: saved.checkOutDate || (autostart ? tomorrow : ''),
                  expiresAt: saved.expiresAt || (autostart ? autostartExpires : ''),
                },
          rememberedGuest,
          expiredOnBoot: false,
        };
      }
      if (autostart) {
        return {
          profile: {
            role: 'guest',
            name: saved.name || 'Guest',
            room: saved.room || '602',
            checkOutDate: saved.checkOutDate || tomorrow,
            expiresAt: saved.expiresAt || autostartExpires,
            language: saved.language,
            onboarded: true,
          },
          rememberedGuest,
          expiredOnBoot: false,
        };
      }
      return { profile: saved, rememberedGuest, expiredOnBoot: false };
    }
  } catch {
    // ignore storage read errors
  }

  if (autostart) {
    return {
      profile: {
        role: 'guest',
        name: 'Guest',
        room: '602',
        checkOutDate: tomorrow,
        expiresAt: autostartExpires,
        language: DEFAULT_LOCALE,
        onboarded: true,
      },
      rememberedGuest,
      expiredOnBoot: false,
    };
  }

  return { profile: createEmptyProfile(), rememberedGuest, expiredOnBoot: false };
}

function loadInitialTickets(): DeskTicket[] {
  const loaded = loadDeskTickets();
  const { nextTickets, newlyExpiredIds } = autoArchiveExpiredTickets(loaded);
  if (newlyExpiredIds.length > 0) {
    saveDeskTickets(nextTickets);
  }
  return nextTickets;
}

export default function App() {
  const initialBoot = useMemo(() => loadInitialProfileState(), []);
  const [profile, setProfile] = useState<GuestProfile>(initialBoot.profile);
  const [rememberedGuest, setRememberedGuest] = useState<RememberedGuestDraft | null>(
    initialBoot.rememberedGuest
  );
  const [expiredNotice, setExpiredNotice] = useState<boolean>(initialBoot.expiredOnBoot);
  const [loginInitialTab, setLoginInitialTab] = useState<LoginRoleTab>(() =>
    initialBoot.expiredOnBoot || initialBoot.rememberedGuest ? 'guest' : 'visitor'
  );
  const [editingProfile, setEditingProfile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [tipJarOpen, setTipJarOpen] = useState(false);
  const [driverCardOpen, setDriverCardOpen] = useState(false);
  const [pointShowOpen, setPointShowOpen] = useState(false);
  const [showDeskOpen, setShowDeskOpen] = useState(false);
  const [hotelInfoOpen, setHotelInfoOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [staffInboxOpen, setStaffInboxOpen] = useState(false);

  // Firebase Auth state
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isCloudAdmin, setIsCloudAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authErrorMessage, setAuthErrorMessage] = useState<string | null>(null);

  // Local fallback staff login (admin / ferrary2026)
  const [staffLocalAuthed, setStaffLocalAuthed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(STAFF_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [tickets, setTickets] = useState<DeskTicket[]>(loadInitialTickets);
  const [guestTicketIds, setGuestTicketIds] = useState<string[]>(() =>
    initialBoot.expiredOnBoot ? [] : loadGuestTicketIds()
  );
  const [localAnnouncements, setLocalAnnouncements] =
    useState<HotelAnnouncement[]>(loadAnnouncements);
  const [cloudAdminAnnouncements, setCloudAdminAnnouncements] = useState<
    HotelAnnouncement[]
  >([]);
  const [cloudGuestAnnouncements, setCloudGuestAnnouncements] = useState<
    HotelAnnouncement[]
  >([]);
  const [dismissedAnnouncementIds, setDismissedAnnouncementIds] = useState<
    string[]
  >(() => (initialBoot.expiredOnBoot ? [] : loadDismissedAnnouncementIds()));
  const [noticesModalOpen, setNoticesModalOpen] = useState(false);
  const [announcementClockTick, setAnnouncementClockTick] = useState(0);
  const [cloudWriteError, setCloudWriteError] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const archivedSyncIdsRef = useRef<Set<string>>(new Set());

  // Front Desk notifications (Sound + Desktop Notification + Badge + Toast)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(STAFF_SOUND_KEY) !== '0';
    } catch {
      return true;
    }
  });
  const [desktopPermission, setDesktopPermission] =
    useState<DesktopPermissionState>(getDesktopNotificationPermission);
  const [newTicketToast, setNewTicketToast] = useState<DeskTicket | null>(null);
  const seenPendingIdsRef = useRef<Set<string> | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const confirmedCloudIdsRef = useRef<Set<string>>(new Set());
  const ticketsRef = useRef<DeskTicket[]>(tickets);
  const profileRef = useRef<GuestProfile>(profile);
  const rememberedGuestRef = useRef<RememberedGuestDraft | null>(rememberedGuest);
  const isCloudAdminRef = useRef<boolean>(isCloudAdmin);

  const [activeNavGroup, setActiveNavGroup] = useState<NavGroup>('around');
  const [activeCategory, setActiveCategory] = useState<PlaceCategory>('all');
  const [foodSubcategory, setFoodSubcategory] = useState<FoodSubcategory>('all-food');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    ticketsRef.current = tickets;
  }, [tickets]);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    rememberedGuestRef.current = rememberedGuest;
  }, [rememberedGuest]);

  useEffect(() => {
    isCloudAdminRef.current = isCloudAdmin;
  }, [isCloudAdmin]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const locale: LocaleCode = profile.language;
  const t = TRANSLATIONS[locale];
  const u = UPGRADE_STRINGS[locale];
  const s = SYNC_STRINGS[locale];
  const a = AUTH_INBOX_STRINGS[locale];
  const r = ROLE_WELCOME_STRINGS[locale];
  const toursUi = TOURS_UI_STRINGS[locale];
  const toolsUi = HOTEL_TOOLS_STRINGS[locale];

  const staffAuthed = isCloudAdmin || staffLocalAuthed;
  const pendingCount = useMemo(() => countPendingTickets(tickets), [tickets]);

  // Keep document lang in sync with selected language
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Update browser tab unread badge when staff is signed in
  useEffect(() => {
    updateDocumentTitleBadge(staffAuthed ? pendingCount : 0);
    return () => {
      updateDocumentTitleBadge(0);
    };
  }, [staffAuthed, pendingCount]);

  // Test Firestore connectivity once on startup
  useEffect(() => {
    void testFirestoreConnection();
  }, []);

  // Subscribe to Firebase Auth strictly for Staff Admin cloud session verification.
  // Guests do NOT sign in with Google — they write tickets directly using high-entropy IDs (>= 24 chars).
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setIsCloudAdmin(false);
        setAuthReady(true);
        return;
      }

      // Check Admin privilege via verified email or /admins/{uid} doc
      let adminFlag =
        Boolean(user.emailVerified) &&
        user.email === BOOTSTRAPPED_ADMIN_EMAIL;
      if (!adminFlag && user.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', user.uid));
          adminFlag = adminSnap.exists();
        } catch {
          adminFlag = false;
        }
      }
      setIsCloudAdmin(adminFlag);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Isolated check-out expiry callback invoked by <ExpiryWatcher /> every 60s
  // Uses refs so the watcher interval stays stable and never re-renders the 82 PlaceCard items.
  const handleExpiryTick = useCallback((nowMs: number) => {
    const currProfile = profileRef.current;
    const currRemembered = rememberedGuestRef.current;

    // 1. Auto-clear guest session & remembered info once past 12:00 UTC+8 check-out time
    if (
      currProfile.onboarded &&
      currProfile.role !== 'visitor' &&
      currProfile.expiresAt &&
      isExpiredAt(currProfile.expiresAt, nowMs)
    ) {
      try {
        window.localStorage.removeItem(GUEST_STORAGE_KEY);
        window.localStorage.removeItem(REMEMBERED_GUEST_KEY);
        window.localStorage.removeItem(GUEST_TICKET_IDS_KEY);
        window.localStorage.removeItem(DISMISSED_ANNOUNCEMENTS_KEY);
      } catch {
        // ignore storage errors
      }
      setRememberedGuest(null);
      setGuestTicketIds([]);
      setDismissedAnnouncementIds([]);
      setNoticesModalOpen(false);
      setChatOpen(false);
      setEditingProfile(false);
      setProfile((prev) => createEmptyProfile(prev.language));
      setLoginInitialTab('guest');
      setExpiredNotice(true);
    } else if (currRemembered && isExpiredAt(currRemembered.expiresAt, nowMs)) {
      // Also purge expired remembered guest data in the background
      try {
        window.localStorage.removeItem(REMEMBERED_GUEST_KEY);
        window.localStorage.removeItem(GUEST_TICKET_IDS_KEY);
      } catch {
        // ignore storage errors
      }
      setRememberedGuest(null);
      setGuestTicketIds([]);
    }

    // 2. Auto-archive expired tickets into `expired_cleared`
    setTickets((prev) => {
      const { nextTickets, newlyExpiredIds } = autoArchiveExpiredTickets(prev, nowMs);
      if (newlyExpiredIds.length === 0) return prev;
      saveDeskTickets(nextTickets);
      if (isCloudAdminRef.current) {
        const toSync = newlyExpiredIds.filter((id) => !archivedSyncIdsRef.current.has(id));
        if (toSync.length > 0) {
          toSync.forEach((id) => archivedSyncIdsRef.current.add(id));
          void batchArchiveExpiredCloudTickets(toSync).catch(() => {
            toSync.forEach((id) => archivedSyncIdsRef.current.delete(id));
          });
        }
      }
      return nextTickets;
    });

    // 3. Re-evaluate time-bounded announcement expirations
    setAnnouncementClockTick((n) => n + 1);
  }, []);

  // Alert staff when a NEW pending ticket arrives after initial snapshot load
  useEffect(() => {
    const currentPendingIds = new Set(
      tickets.filter((tk) => tk.status === 'pending').map((tk) => tk.id)
    );

    if (seenPendingIdsRef.current === null) {
      seenPendingIdsRef.current = currentPendingIds;
      return;
    }

    if (staffAuthed) {
      const incoming = tickets.find(
        (tk) =>
          tk.status === 'pending' && !seenPendingIdsRef.current?.has(tk.id)
      );
      if (incoming) {
        if (soundEnabled) {
          playNotificationChime();
        }
        const body = s.notifications.newTicketToastBody
          .replace('{room}', incoming.roomNumber || '—')
          .replace('{name}', incoming.guestName);
        showDesktopNotification(s.notifications.newTicketToastTitle, body);
        setNewTicketToast(incoming);
        if (toastTimerRef.current !== null) {
          window.clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = window.setTimeout(() => {
          setNewTicketToast((curr) => (curr?.id === incoming.id ? null : curr));
          toastTimerRef.current = null;
        }, 6500);
      }
    }

    seenPendingIdsRef.current = currentPendingIds;
  }, [tickets, staffAuthed, soundEnabled, s.notifications.newTicketToastTitle, s.notifications.newTicketToastBody]);

  // Real-time Firestore listener for verified Cloud Admins
  useEffect(() => {
    if (!authReady || !isCloudAdmin) return;
    // Reset baseline so the first cloud snapshot doesn't chime for pre-existing pending tickets
    seenPendingIdsRef.current = null;
    setSyncError(null);
    const unsub = subscribeAllTicketsForAdmin(
      (cloudTickets) => {
        setTickets(cloudTickets);
        saveDeskTickets(cloudTickets);
      },
      () => {
        setSyncError(s.sync.syncError);
      }
    );
    return unsub;
  }, [authReady, isCloudAdmin, s.sync.syncError]);

  // Live single-doc listeners for guest devices (receive staff replies live without Google login!)
  // Security: Firestore `allow list` stays strictly closed to guests (never open public list).
  // Race guard: never delete a freshly created optimistic ticket before Firestore confirms its existence.
  const guestDocKey = guestTicketIds.slice(-15).join('|');
  useEffect(() => {
    if (isCloudAdmin || !guestDocKey) return;
    const ids = guestDocKey.split('|').filter((id) => id.length >= 24);
    const unsubs = ids.map((id) =>
      subscribeGuestTicketById(id, (cloudTicket, meta) => {
        if (cloudTicket) {
          confirmedCloudIdsRef.current.add(id);
          setTickets((prev) => {
            const next = mergeTicketsById(prev, [cloudTicket]);
            saveDeskTickets(next);
            return next;
          });
          return;
        }
        // Only treat null as a real cloud deletion when coming from server (not cache)
        // AND either previously confirmed in cloud or past the 15s creation grace window.
        if (meta.fromCache || meta.hasPendingWrites) return;
        setTickets((prev) => {
          const existing = prev.find((tk) => tk.id === id);
          if (!existing) return prev;
          const ageMs = Date.now() - Date.parse(existing.createdAt);
          const wasConfirmed = confirmedCloudIdsRef.current.has(id);
          if (!wasConfirmed && (Number.isNaN(ageMs) || ageMs < 15_000)) {
            return prev;
          }
          confirmedCloudIdsRef.current.delete(id);
          const next = deleteDeskTicket(prev, id);
          saveDeskTickets(next);
          return next;
        });
      })
    );
    return () => {
      for (const uFn of unsubs) uFn();
    };
  }, [isCloudAdmin, guestDocKey]);

  // Live Firestore announcements subscription:
  // - Cloud Admin listens to all announcements (active & withdrawn)
  // - In-house Guests listen to active announcements (single-field query, zero composite index)
  useEffect(() => {
    if (!authReady || !isCloudAdmin) return;
    const unsubscribe = subscribeAllAnnouncementsForAdmin(
      (cloudItems) => {
        setCloudAdminAnnouncements(cloudItems);
      },
      () => {
        // Softly keep existing announcements on transient error
      }
    );
    return unsubscribe;
  }, [authReady, isCloudAdmin]);

  const isInHouseGuest =
    profile.onboarded &&
    profile.role === 'guest' &&
    isValidRoomNumber(profile.room);

  useEffect(() => {
    if (isCloudAdmin || !isInHouseGuest) {
      setCloudGuestAnnouncements([]);
      return;
    }
    const unsubscribe = subscribeActiveAnnouncementsForGuest((cloudItems) => {
      setCloudGuestAnnouncements(cloudItems);
    });
    return unsubscribe;
  }, [isCloudAdmin, isInHouseGuest]);

  // Same-device cross-tab sync fallback via localStorage storage events
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === MESSAGES_STORAGE_KEY && !isCloudAdmin) {
        setTickets(loadDeskTickets());
      }
      if (event.key === ANNOUNCEMENTS_STORAGE_KEY && !isCloudAdmin) {
        setLocalAnnouncements(loadAnnouncements());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [isCloudAdmin]);

  const staffAnnouncements = isCloudAdmin
    ? cloudAdminAnnouncements
    : localAnnouncements;

  const guestMergedAnnouncements = useMemo(
    () =>
      isCloudAdmin
        ? cloudAdminAnnouncements
        : mergeAnnouncementsById(localAnnouncements, cloudGuestAnnouncements),
    [
      isCloudAdmin,
      cloudAdminAnnouncements,
      localAnnouncements,
      cloudGuestAnnouncements,
    ]
  );

  const guestVisibleAnnouncements = useMemo(() => {
    void announcementClockTick;
    if (!isInHouseGuest) return [];
    return filterAnnouncementsForRoom(guestMergedAnnouncements, profile.room);
  }, [
    isInHouseGuest,
    guestMergedAnnouncements,
    profile.room,
    announcementClockTick,
  ]);

  const guestUnreadAnnouncementCount = useMemo(
    () =>
      countUnreadAnnouncements(
        guestVisibleAnnouncements,
        dismissedAnnouncementIds
      ),
    [guestVisibleAnnouncements, dismissedAnnouncementIds]
  );

  const {
    cache: announcementTranslationCache,
    translatingIds: announcementTranslatingIds,
  } = useAnnouncementTranslations(guestVisibleAnnouncements, locale);

  const handleCreateAnnouncement = useCallback(
    async (announcement: HotelAnnouncement) => {
      if (isCloudAdmin) {
        setCloudAdminAnnouncements((prev) => [announcement, ...prev]);
        await createCloudAnnouncement(announcement);
        return;
      }
      setLocalAnnouncements((prev) => {
        const next = [announcement, ...prev];
        saveAnnouncements(next);
        return next;
      });
    },
    [isCloudAdmin]
  );

  const handleToggleAnnouncementActive = useCallback(
    async (announcementId: string, nextActive: boolean) => {
      if (isCloudAdmin) {
        setCloudAdminAnnouncements((prev) =>
          prev.map((item) =>
            item.id === announcementId ? { ...item, active: nextActive } : item
          )
        );
        await setCloudAnnouncementActive(announcementId, nextActive);
        return;
      }
      setLocalAnnouncements((prev) => {
        const next = prev.map((item) =>
          item.id === announcementId ? { ...item, active: nextActive } : item
        );
        saveAnnouncements(next);
        return next;
      });
    },
    [isCloudAdmin]
  );

  const handleDeleteAnnouncement = useCallback(
    async (announcementId: string) => {
      if (isCloudAdmin) {
        setCloudAdminAnnouncements((prev) =>
          prev.filter((item) => item.id !== announcementId)
        );
        await deleteCloudAnnouncement(announcementId);
        return;
      }
      setLocalAnnouncements((prev) => {
        const next = prev.filter((item) => item.id !== announcementId);
        saveAnnouncements(next);
        return next;
      });
    },
    [isCloudAdmin]
  );

  const handleDismissAnnouncement = useCallback((announcementId: string) => {
    setDismissedAnnouncementIds((prev) => {
      if (prev.includes(announcementId)) return prev;
      const next = [...prev, announcementId];
      saveDismissedAnnouncementIds(next);
      return next;
    });
  }, []);

  const handleDismissAllAnnouncements = useCallback(() => {
    setDismissedAnnouncementIds((prev) => {
      const next = Array.from(
        new Set([...prev, ...guestVisibleAnnouncements.map((item) => item.id)])
      );
      saveDismissedAnnouncementIds(next);
      return next;
    });
  }, [guestVisibleAnnouncements]);

  const updateLocalTickets = useCallback(
    (updater: (prev: DeskTicket[]) => DeskTicket[]) => {
      setTickets((prev) => {
        const next = updater(prev);
        saveDeskTickets(next);
        return next;
      });
    },
    []
  );

  // Persist guest stay details locally (clears automatically at 12:00 UTC+8 on check-out day)
  function saveProfile(next: GuestProfile) {
    setProfile(next);
    try {
      window.localStorage.setItem(
        GUEST_STORAGE_KEY,
        serializeGuestProfile(next)
      );
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  const handleSendGuestMessage = useCallback(
    (payload: { category: RequestCategory; message: string }) => {
      const ticketId = generateSecureTicketId();
      const nowIso = new Date().toISOString();
      const guestName = profile.name.trim() || t.guestFallback;
      const roomNumber = profile.room.trim();
      const checkOutDate = profile.checkOutDate.trim() || undefined;
      const expiresAt = profile.expiresAt.trim() || undefined;
      const optionalOwnerUid = firebaseUser?.isAnonymous ? firebaseUser.uid : undefined;

      // 1. Zero-latency check for built-in 7-language quick prompts or session cache
      const needsTranslation = locale !== 'zh-TW';
      const instantZh = needsTranslation
        ? getCachedTranslation(payload.message, locale, 'zh-TW')
        : null;
      const shouldTranslateAsync = needsTranslation && instantZh === null;

      setCloudWriteError(null);

      // 2. Optimistic UI: render message bubble immediately (<10ms)
      updateLocalTickets((prev) =>
        createDeskTicket(
          prev,
          {
            guestName,
            roomNumber,
            checkOutDate,
            expiresAt,
            language: locale,
            category: payload.category,
            message: payload.message,
            messageZh: instantZh ?? undefined,
            messageTranslating: shouldTranslateAsync,
            ownerUid: optionalOwnerUid,
          },
          nowIso,
          ticketId
        )
      );
      setGuestTicketIds(saveGuestTicketId(ticketId));

      // 3. Immediately persist ticket to Firestore so Front Desk sees it right away
      const cloudCreatePromise = createCloudTicket({
        id: ticketId,
        guestName,
        roomNumber,
        checkOutDate,
        expiresAt,
        language: locale,
        category: payload.category,
        message: payload.message,
        messageZh: instantZh ?? undefined,
        messageTranslationFailed: false,
        ownerUid: optionalOwnerUid,
      }).catch((err) => {
        console.error('Guest cloud ticket write failed:', err);
        setCloudWriteError(s.sync.cloudSaveError);
        return 'failed' as const;
      });

      // 4. Async background translation (5s max timeout); never blocks UI or initial send
      if (shouldTranslateAsync) {
        void (async () => {
          const result = await translateText(payload.message, locale, 'zh-TW');
          const nextTranslation = result.ok && result.translatedText
            ? { messageZh: result.translatedText, messageTranslationFailed: false }
            : { messageZh: '', messageTranslationFailed: true };

          updateLocalTickets((prev) =>
            updateTicketMessageTranslation(prev, ticketId, nextTranslation)
          );

          const createStatus = await cloudCreatePromise;
          if (createStatus !== 'failed') {
            try {
              await updateCloudTicketMessageTranslation(ticketId, nextTranslation);
            } catch (err) {
              console.warn('Background translation cloud sync skipped:', err);
            }
          }
        })();
      }
    },
    [
      profile.name,
      profile.room,
      profile.checkOutDate,
      profile.expiresAt,
      t.guestFallback,
      firebaseUser,
      locale,
      s.sync.cloudSaveError,
      updateLocalTickets,
    ]
  );

  const handleSendAirportTransfer = useCallback(
    (payload: {
      parsed: ParsedAirportTransfer;
      guestMessage: string;
      zhHeaderMessage: string;
      zhNoteSource?: string;
    }) => {
      const ticketId = generateSecureTicketId();
      const nowIso = new Date().toISOString();
      const guestName = profile.name.trim() || t.guestFallback;
      const roomNumber = profile.room.trim();
      const checkOutDate = profile.checkOutDate.trim() || undefined;
      const expiresAt = profile.expiresAt.trim() || undefined;
      const optionalOwnerUid = firebaseUser?.isAnonymous ? firebaseUser.uid : undefined;

      const noteRaw = payload.zhNoteSource?.trim() ?? '';
      const shouldTranslateNote = Boolean(noteRaw && locale !== 'zh-TW');
      const cachedNoteZh = shouldTranslateNote
        ? getCachedTranslation(noteRaw, locale, 'zh-TW')
        : null;
      const needsAsyncNoteTranslation = shouldTranslateNote && cachedNoteZh === null;

      const initialZh = noteRaw
        ? `${payload.zhHeaderMessage}\n• 補充備註：${cachedNoteZh ?? noteRaw}`.slice(0, 1490)
        : payload.zhHeaderMessage;

      setCloudWriteError(null);

      updateLocalTickets((prev) =>
        createDeskTicket(
          prev,
          {
            guestName,
            roomNumber,
            checkOutDate,
            expiresAt,
            language: locale,
            category: 'transport',
            message: payload.guestMessage,
            messageZh: initialZh,
            messageTranslating: needsAsyncNoteTranslation,
            ownerUid: optionalOwnerUid,
          },
          nowIso,
          ticketId
        )
      );
      setGuestTicketIds(saveGuestTicketId(ticketId));

      const cloudCreatePromise = createCloudTicket({
        id: ticketId,
        guestName,
        roomNumber,
        checkOutDate,
        expiresAt,
        language: locale,
        category: 'transport',
        message: payload.guestMessage,
        messageZh: initialZh,
        messageTranslationFailed: false,
        ownerUid: optionalOwnerUid,
      }).catch((err) => {
        console.error('Airport transfer cloud ticket write failed:', err);
        setCloudWriteError(s.sync.cloudSaveError);
        return 'failed' as const;
      });

      if (needsAsyncNoteTranslation) {
        void (async () => {
          const result = await translateText(noteRaw, locale, 'zh-TW');
          const translatedNote = result.ok && result.translatedText
            ? result.translatedText.trim()
            : noteRaw;
          const nextTranslation = {
            messageZh: `${payload.zhHeaderMessage}\n• 補充備註：${translatedNote}`.slice(0, 1490),
            messageTranslationFailed: !result.ok,
          };

          updateLocalTickets((prev) =>
            updateTicketMessageTranslation(prev, ticketId, nextTranslation)
          );

          const createStatus = await cloudCreatePromise;
          if (createStatus !== 'failed') {
            try {
              await updateCloudTicketMessageTranslation(ticketId, nextTranslation);
            } catch (err) {
              console.warn('Airport note translation cloud sync skipped:', err);
            }
          }
        })();
      }
    },
    [
      profile.name,
      profile.room,
      profile.checkOutDate,
      profile.expiresAt,
      t.guestFallback,
      firebaseUser,
      locale,
      s.sync.cloudSaveError,
      updateLocalTickets,
    ]
  );

  async function handleToggleTicketStatus(ticketId: string) {
    const target = tickets.find((tk) => tk.id === ticketId);
    if (!target) return;
    const nextStatus = target.status === 'pending' ? 'resolved' : 'pending';
    updateLocalTickets((prev) => toggleDeskTicketStatus(prev, ticketId));
    if (isCloudAdmin) {
      try {
        await updateCloudTicketStatus(ticketId, nextStatus);
      } catch {
        setSyncError(s.sync.syncError);
      }
    }
  }

  const handleSaveStaffReply = useCallback(
    (ticketId: string, replyText: string) => {
      const target = ticketsRef.current.find((tk) => tk.id === ticketId);
      if (!target) return;

      const needsTranslation = target.language !== 'zh-TW';
      const instantTranslated = needsTranslation
        ? getCachedTranslation(replyText, 'zh-TW', target.language)
        : null;
      const shouldTranslateAsync = needsTranslation && instantTranslated === null;
      const nowIso = new Date().toISOString();

      // 1. Optimistic UI: show reply immediately without blocking on Gemini
      updateLocalTickets((prev) =>
        setDeskTicketReply(prev, ticketId, replyText, nowIso, {
          replyTranslated: instantTranslated ?? undefined,
          replyTranslating: shouldTranslateAsync,
          replyTranslationFailed: false,
        })
      );

      // 2. Write reply to Firestore right away so guest receives it instantly
      const initialWritePromise = isCloudAdminRef.current
        ? saveCloudTicketReply(ticketId, {
            reply: replyText,
            replyTranslated: instantTranslated ?? undefined,
            replyTranslationFailed: false,
          }).catch(() => {
            setSyncError(s.sync.syncError);
            return 'failed' as const;
          })
        : Promise.resolve('local' as const);

      // 3. Background async translation (5s timeout)
      if (shouldTranslateAsync) {
        void (async () => {
          const result = await translateText(replyText, 'zh-TW', target.language);
          const replyTranslated =
            result.ok && result.translatedText ? result.translatedText : undefined;
          const replyTranslationFailed = !replyTranslated;

          updateLocalTickets((prev) =>
            setDeskTicketReply(prev, ticketId, replyText, nowIso, {
              replyTranslated,
              replyTranslationFailed,
            })
          );

          const initialStatus = await initialWritePromise;
          if (isCloudAdminRef.current && initialStatus !== 'failed') {
            try {
              await saveCloudTicketReply(ticketId, {
                reply: replyText,
                replyTranslated,
                replyTranslationFailed,
              });
            } catch {
              setSyncError(s.sync.syncError);
            }
          }
        })();
      }
    },
    [s.sync.syncError, updateLocalTickets]
  );

  async function handleRetryMessageTranslation(ticket: DeskTicket) {
    if (ticket.language === 'zh-TW') return;
    const result = await translateText(ticket.message, ticket.language, 'zh-TW');
    const payload = result.ok
      ? { messageZh: result.translatedText, messageTranslationFailed: false }
      : { messageTranslationFailed: true };

    updateLocalTickets((prev) =>
      updateTicketMessageTranslation(prev, ticket.id, payload)
    );
    if (isCloudAdmin) {
      try {
        await updateCloudTicketMessageTranslation(ticket.id, payload);
      } catch {
        setSyncError(s.sync.syncError);
      }
    }
  }

  async function handleDeleteTicket(ticketId: string) {
    updateLocalTickets((prev) => deleteDeskTicket(prev, ticketId));
    if (isCloudAdmin) {
      try {
        await deleteCloudTicket(ticketId);
      } catch {
        setSyncError(s.sync.syncError);
      }
    }
  }

  async function handleClearRoom(roomNumber: string): Promise<number> {
    const ids = findRoomTicketIds(tickets, roomNumber);
    if (ids.length === 0) return 0;
    updateLocalTickets((prev) => clearRoomTickets(prev, roomNumber));
    if (isCloudAdmin) {
      try {
        await batchDeleteCloudTickets(ids);
      } catch {
        setSyncError(s.sync.syncError);
      }
    }
    return ids.length;
  }

  async function handleClearResolved(): Promise<number> {
    const ids = tickets
      .filter((tk) => tk.status === 'resolved')
      .map((tk) => tk.id);
    if (ids.length === 0) return 0;
    updateLocalTickets((prev) => clearResolvedTickets(prev));
    if (isCloudAdmin) {
      try {
        await batchDeleteCloudTickets(ids);
      } catch {
        setSyncError(s.sync.syncError);
      }
    }
    return ids.length;
  }

  function handleToggleSound() {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STAFF_SOUND_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      if (next) playNotificationChime();
      return next;
    });
  }

  async function handleRequestDesktopAlerts() {
    const perm = await requestDesktopNotificationPermission();
    setDesktopPermission(perm);
  }

  async function handleStaffGoogleLogin() {
    setAuthBusy(true);
    setAuthErrorMessage(null);
    try {
      const cred = await signInWithGooglePopup();
      const user = cred.user;
      let adminFlag =
        Boolean(user.emailVerified) &&
        user.email === BOOTSTRAPPED_ADMIN_EMAIL;
      if (!adminFlag && user.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', user.uid));
          adminFlag = adminSnap.exists();
        } catch {
          adminFlag = false;
        }
      }
      if (!adminFlag) {
        setAuthErrorMessage(s.sync.notAdminNotice);
        return;
      }
      setIsCloudAdmin(true);
      setStaffInboxOpen(true);
    } catch {
      setAuthErrorMessage(s.sync.staffGoogleError);
    } finally {
      setAuthBusy(false);
    }
  }

  function handleStaffLocalSuccess() {
    setStaffLocalAuthed(true);
    try {
      window.sessionStorage.setItem(STAFF_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setStaffInboxOpen(true);
  }

  async function handleStaffSignOut() {
    setStaffLocalAuthed(false);
    try {
      window.sessionStorage.removeItem(STAFF_SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    if (isCloudAdmin) {
      try {
        await signOutFirebase();
      } catch {
        // ignore
      }
      setIsCloudAdmin(false);
    }
    setStaffInboxOpen(false);
    if (!profile.onboarded) {
      setLoginInitialTab('guest');
    }
  }

  async function handleSignOutSwitch() {
    // Remember non-expired in-house guest stay details so an accidental Sign-Out
    // does NOT force the guest to re-enter their name, room, and check-out date.
    // (Data is still auto-cleared at 12:00 PM UTC+8 on check-out day for privacy.)
    let savedDraft: RememberedGuestDraft | null = rememberedGuest;
    if (
      profile.role !== 'visitor' &&
      profile.name.trim() &&
      profile.room.trim() &&
      profile.checkOutDate.trim() &&
      profile.expiresAt.trim() &&
      !isExpiredAt(profile.expiresAt)
    ) {
      savedDraft = {
        name: profile.name.trim(),
        room: profile.room.trim(),
        checkOutDate: profile.checkOutDate.trim(),
        expiresAt: profile.expiresAt.trim(),
      };
      setRememberedGuest(savedDraft);
      try {
        window.localStorage.setItem(
          REMEMBERED_GUEST_KEY,
          serializeRememberedGuest(savedDraft)
        );
      } catch {
        // ignore storage errors
      }
    }

    try {
      window.localStorage.removeItem(GUEST_STORAGE_KEY);
      window.sessionStorage.removeItem(STAFF_SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    if (firebaseUser) {
      try {
        await signOutFirebase();
      } catch {
        // ignore
      }
    }
    setStaffLocalAuthed(false);
    setIsCloudAdmin(false);
    setStaffInboxOpen(false);
    setChatOpen(false);
    setEditingProfile(false);
    setExpiredNotice(false);
    // If a guest just signed out (possibly by accident), open directly on the pre-filled Guest tab!
    setLoginInitialTab(profile.role !== 'visitor' && savedDraft ? 'guest' : 'visitor');
    setProfile((prev) => createEmptyProfile(prev.language));
  }

  function handleSwitchToGuestLogin() {
    setChatOpen(false);
    setMenuOpen(false);
    setEditingProfile(false);
    setLoginInitialTab('guest');
    setProfile((prev) => ({
      ...prev,
      onboarded: false,
    }));
  }

  function handleClearRememberedGuest() {
    setRememberedGuest(null);
    setGuestTicketIds([]);
    try {
      window.localStorage.removeItem(REMEMBERED_GUEST_KEY);
      window.localStorage.removeItem(GUEST_TICKET_IDS_KEY);
    } catch {
      // ignore storage errors
    }
  }

  function handleLanguageChange(nextLocale: LocaleCode) {
    saveProfile({
      ...profile,
      language: nextLocale,
    });
  }

  function handleOnboardingComplete(nextProfile: GuestProfile) {
    setExpiredNotice(false);
    saveProfile(nextProfile);
    if (
      nextProfile.role !== 'visitor' &&
      nextProfile.name.trim() &&
      nextProfile.room.trim() &&
      nextProfile.checkOutDate.trim() &&
      nextProfile.expiresAt.trim()
    ) {
      const draft: RememberedGuestDraft = {
        name: nextProfile.name.trim(),
        room: nextProfile.room.trim(),
        checkOutDate: nextProfile.checkOutDate.trim(),
        expiresAt: nextProfile.expiresAt.trim(),
      };
      setRememberedGuest(draft);
      try {
        window.localStorage.setItem(
          REMEMBERED_GUEST_KEY,
          serializeRememberedGuest(draft)
        );
      } catch {
        // ignore storage errors
      }
    }
    setEditingProfile(false);
  }

  const guestDisplayName = useMemo(
    () => formatDisplayName(profile, t.guestFallback),
    [profile, t.guestFallback]
  );

  const greetingText = useMemo(() => {
    if (profile.role === 'visitor') {
      return r.visitor.heroGreeting;
    }
    const checkOutShort = formatCheckOutShort(profile.checkOutDate);
    if (profile.name && profile.room && checkOutShort) {
      return a.auth.greetingWithStay
        .replace('{name}', profile.name)
        .replace('{room}', profile.room)
        .replace('{date}', checkOutShort);
    }
    return formatGreeting(t.greetingTemplate, guestDisplayName);
  }, [
    profile.role,
    profile.name,
    profile.room,
    profile.checkOutDate,
    r.visitor.heroGreeting,
    a.auth.greetingWithStay,
    t.greetingTemplate,
    guestDisplayName,
  ]);

  // Isolate guest chat thread to their own tickets for privacy
  const guestVisibleTickets = useMemo(() => {
    const ownedSet = new Set(guestTicketIds);
    return tickets.filter(
      (tk) =>
        ownedSet.has(tk.id) ||
        (Boolean(firebaseUser?.uid) && tk.ownerUid === firebaseUser?.uid)
    );
  }, [tickets, guestTicketIds, firebaseUser]);

  const aroundPlaces = useMemo(
    () => PLACES_DATA.filter((place) => place.category !== 'must-visit'),
    []
  );

  const counts = useMemo(
    () => countPlacesByCategory(PLACES_DATA, SURVIVAL_TIPS.length, ONE_DAY_TOURS.length),
    []
  );

  const aroundTotalCount = aroundPlaces.length;
  const exploreTotalCount = counts['must-visit'] + counts.tours + counts.tips;
  const visibleCategories =
    activeNavGroup === 'around' ? AROUND_CATEGORIES : EXPLORE_CATEGORIES;

  const foodCounts = useMemo(() => countFoodBySubcategory(PLACES_DATA), []);

  const filteredPlaces = useMemo(
    () =>
      activeCategory === 'tips' || activeCategory === 'tours'
        ? []
        : filterPlaces(
            activeCategory === 'all' ? aroundPlaces : PLACES_DATA,
            activeCategory,
            searchQuery,
            locale,
            foodSubcategory
          ),
    [activeCategory, aroundPlaces, searchQuery, locale, foodSubcategory]
  );

  const handleSelectNavGroup = (group: NavGroup) => {
    setActiveNavGroup(group);
    if (group === 'around' && !AROUND_CATEGORIES.includes(activeCategory)) {
      setActiveCategory('all');
    } else if (group === 'explore' && !EXPLORE_CATEGORIES.includes(activeCategory)) {
      setActiveCategory('must-visit');
    }
  };

  const filteredTours = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ONE_DAY_TOURS;
    return ONE_DAY_TOURS.filter((tour) => {
      const stopText = tour.stops
        .map((st) => `${st.stopName[locale]} ${st.stopName.en} ${st.stopName['zh-TW']} ${st.description[locale]}`)
        .join(' ');
      const hay = `${tour.title[locale]} ${tour.title.en} ${tour.title['zh-TW']} ${tour.subtitle[locale]} ${stopText}`.toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, locale]);

  const filteredSurvivalTips = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SURVIVAL_TIPS;
    return SURVIVAL_TIPS.filter((tip) => {
      const hay = `${tip.title[locale]} ${tip.summary[locale]} ${tip.details[locale]} ${tip.title.en} ${tip.title['zh-TW']}`.toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, locale]);

  const hotelMapsUrl = buildGoogleMapsUrl(HOTEL_CONFIG.mapsQuery);
  const showOnboarding = (!profile.onboarded && !staffAuthed) || editingProfile;

  return (
    <div className="min-h-[100dvh] bg-[#FAF7F2] text-[#1B2430] flex flex-col">
      {/* Compact Sticky Top Bar (safe-area aware for notched phones) */}
      <header className="sticky top-0 z-30 border-b border-[#C59B4D]/25 bg-[#162A44]/95 backdrop-blur-md pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t.menuLabel}
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B4D]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <a
              href="#top"
              className="font-serif text-base sm:text-xl font-semibold tracking-tight text-[#FAF7F2] whitespace-nowrap truncate"
            >
              {HOTEL_CONFIG.brandTitle}
            </a>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isInHouseGuest && (
              <button
                type="button"
                data-testid="guest-notice-bell"
                onClick={() => setNoticesModalOpen(true)}
                aria-label={ANNOUNCEMENT_STRINGS[locale].guest.bellLabel}
                className={`relative min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  guestUnreadAnnouncementCount > 0
                    ? 'border-[#F59E0B] bg-[#C59B4D]/25 text-[#FAF7F2] hover:bg-[#C59B4D]/35'
                    : 'border-[#E6CFA0]/30 text-[#FAF7F2] hover:bg-[#1F395B]'
                }`}
              >
                <Bell
                  className={`h-4 w-4 ${
                    guestUnreadAnnouncementCount > 0
                      ? 'text-[#FDE68A]'
                      : 'text-[#E6CFA0]'
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">
                  {ANNOUNCEMENT_STRINGS[locale].guest.bellLabel}
                </span>
                {guestUnreadAnnouncementCount > 0 && (
                  <span
                    data-testid="guest-notice-unread-badge"
                    className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white tabular-nums shadow-sm"
                  >
                    {guestUnreadAnnouncementCount}
                  </span>
                )}
              </button>
            )}

            <LanguageDropdown
              value={locale}
              onChange={handleLanguageChange}
              ariaLabel={t.languageLabel}
            />
          </div>
        </div>
      </header>

      {/* Live Floating Toast when new pending ticket arrives for logged-in Staff */}
      {newTicketToast && staffAuthed && (
        <div
          role="status"
          className="fixed top-[calc(env(safe-area-inset-top)+4rem)] right-4 left-4 sm:left-auto sm:w-80 z-50 animate-modal-rise rounded-2xl border border-[#C59B4D] bg-[#162A44] p-4 text-[#FAF7F2] shadow-2xl"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5 min-w-0">
              <Bell className="h-4 w-4 text-[#E6CFA0] mt-0.5 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#E6CFA0]">
                  {s.notifications.newTicketToastTitle}
                </p>
                <p className="mt-0.5 text-xs text-white truncate">
                  {s.notifications.newTicketToastBody
                    .replace('{room}', newTicketToast.roomNumber || '—')
                    .replace('{name}', newTicketToast.guestName)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNewTicketToast(null)}
              aria-label={t.closeLabel}
              className="text-[#D5DFEA] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setNewTicketToast(null);
              setStaffInboxOpen(true);
            }}
            className="mt-3 w-full min-h-[36px] rounded-xl bg-[#C59B4D] px-3 text-xs font-semibold text-[#0F1D30] hover:bg-[#D5AD61] transition-colors cursor-pointer"
          >
            {s.notifications.openInbox}
          </button>
        </div>
      )}

      <main id="top" className="flex-1 pb-24 sm:pb-28">
        {/* Prominent Front Desk Broadcast Banner (shown immediately at top for targeted in-house rooms) */}
        {isInHouseGuest && (
          <GuestAnnouncementBanner
            locale={locale}
            roomNumber={profile.room}
            allVisible={guestVisibleAnnouncements}
            dismissedIds={dismissedAnnouncementIds}
            translationCache={announcementTranslationCache}
            translatingIds={announcementTranslatingIds}
            onDismiss={handleDismissAnnouncement}
            onOpenCenter={() => setNoticesModalOpen(true)}
          />
        )}

        {/* Personalized Editorial Magazine Hero */}
        <section className="relative overflow-hidden bg-[#162A44] text-[#FAF7F2]">
          <div className="mx-auto max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Text Column */}
              <div className="lg:col-span-7 flex flex-col justify-center px-4 py-7 sm:px-6 sm:py-10 lg:py-14 lg:pr-10">
                <p className="text-[11px] sm:text-xs font-semibold tracking-widest text-[#E6CFA0] uppercase">
                  {t.heroEyebrow} · {HOTEL_CONFIG.hotelNameZh}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <p
                    data-testid="guest-greeting"
                    className="text-sm sm:text-base font-medium text-[#E6CFA0]"
                  >
                    {greetingText}
                  </p>
                  <button
                    type="button"
                    data-testid="hero-emergency-chip"
                    onClick={() => setChatOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F87171]/60 bg-[#991B1B]/85 px-2.5 py-1 text-[11px] font-semibold text-[#FEF2F2] hover:bg-[#B91C1C] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <PhoneCall className="h-3 w-3 text-[#FDE68A] shrink-0" aria-hidden="true" />
                    <span>{u.chat.mainReminderTag}</span>
                  </button>
                </div>

                <h1 className="mt-2 font-serif text-[28px] sm:text-4xl lg:text-5xl font-semibold leading-[1.16] tracking-tight text-[#FAF7F2]">
                  {t.heroTitle}
                </h1>

                <p className="mt-3.5 max-w-xl text-sm sm:text-base leading-relaxed text-[#D5DFEA]">
                  {t.heroSubtitle}
                </p>

                {/* Responsive Action Buttons: primary Maps button + 5 quick traveler tools */}
                <div className="mt-6 space-y-2.5">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <a
                      href={hotelMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#C59B4D] px-3 py-2 text-xs sm:text-sm font-semibold text-[#0F1D30] transition-colors hover:bg-[#D5AD61] whitespace-nowrap"
                    >
                      <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{t.heroMapsButton}</span>
                      <ExternalLink className="h-3 w-3 opacity-80 shrink-0" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      data-testid="hero-tool-driver"
                      onClick={() => setDriverCardOpen(true)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#E6CFA0]/50 bg-[#1F395B] px-3 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#274771] whitespace-nowrap cursor-pointer"
                    >
                      <CarFront className="h-4 w-4 text-[#E6CFA0] shrink-0" aria-hidden="true" />
                      <span className="truncate">{u.tools.driverButton}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="hero-tool-point-show"
                      onClick={() => setPointShowOpen(true)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#E6CFA0]/50 bg-[#1F395B] px-3 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#274771] whitespace-nowrap cursor-pointer"
                    >
                      <Languages className="h-4 w-4 text-[#E6CFA0] shrink-0" aria-hidden="true" />
                      <span className="truncate">{u.tools.pointShowButton}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="hero-tool-desk"
                      onClick={() => setShowDeskOpen(true)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#E6CFA0]/50 bg-[#1F395B] px-3 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#274771] whitespace-nowrap cursor-pointer"
                    >
                      <BellRing className="h-4 w-4 text-[#E6CFA0] shrink-0" aria-hidden="true" />
                      <span className="truncate">{toolsUi.deskButton}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="hero-tool-info"
                      onClick={() => setHotelInfoOpen(true)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#E6CFA0]/50 bg-[#1F395B] px-3 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#274771] whitespace-nowrap cursor-pointer"
                    >
                      <Info className="h-4 w-4 text-[#E6CFA0] shrink-0" aria-hidden="true" />
                      <span className="truncate">{toolsUi.hotelInfoButton}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="hero-tool-currency"
                      onClick={() => setCurrencyOpen(true)}
                      className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#E6CFA0]/50 bg-[#1F395B] px-3 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#274771] whitespace-nowrap cursor-pointer"
                    >
                      <ArrowLeftRight className="h-4 w-4 text-[#E6CFA0] shrink-0" aria-hidden="true" />
                      <span className="truncate">{toolsUi.currencyButton}</span>
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-xs sm:text-sm text-[#D5DFEA]">
                  {t.heroAddressLabel}
                </p>
              </div>

              {/* Editorial Hero Photography */}
              <div className="lg:col-span-5 relative min-h-[200px] sm:min-h-[260px] lg:min-h-full bg-[#0F1D30]">
                <img
                  src={HOTEL_CONFIG.heroImageUrl}
                  alt="Ximending evening skyline and Red House near Ferrary Hotel Taipei"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#162A44] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#162A44] lg:via-transparent lg:to-transparent" />
                <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#162A44] to-transparent" />
              </div>
            </div>
          </div>
        </section>

        {/* Controls Strip: Horizontal Scrollable Category Filter Tabs + Search */}
        <section
          aria-label="Guide filters"
          className="border-b border-[#E4DBCB] bg-[#FDFBF7]"
        >
          <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 space-y-3.5">
            {/* Three-Group Main Navigation: Around Hotel | Explore Taipei | Airport Transfer */}
            <div
              role="tablist"
              aria-label="Guide area groups"
              className="grid grid-cols-3 gap-2 sm:gap-2.5"
              data-testid="nav-group-tabs"
            >
              <button
                type="button"
                role="tab"
                data-testid="nav-group-around"
                aria-selected={activeNavGroup === 'around'}
                onClick={() => handleSelectNavGroup('around')}
                className={`flex min-h-[58px] flex-col sm:flex-row items-center justify-center sm:justify-between gap-1 sm:gap-2 rounded-2xl border px-2 sm:px-4 py-2 text-center sm:text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8863B] ${
                  activeNavGroup === 'around'
                    ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2] shadow-sm'
                    : 'border-[#E4DBCB] bg-white text-[#162A44] hover:border-[#C59B4D]'
                }`}
              >
                <div className="min-w-0 w-full">
                  <p className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-1.5 text-[11px] sm:text-base font-bold leading-tight">
                    <MapPin
                      className={`h-4 w-4 shrink-0 ${
                        activeNavGroup === 'around' ? 'text-[#E6CFA0]' : 'text-[#B8863B]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="leading-tight">{t.navGroups.aroundHotel}</span>
                  </p>
                  <p
                    className={`hidden sm:block mt-0.5 text-[11px] truncate ${
                      activeNavGroup === 'around' ? 'text-[#D5DFEA]' : 'text-[#667180]'
                    }`}
                  >
                    {t.navGroups.aroundHotelHint}
                  </p>
                </div>
                <span
                  className={`hidden md:inline-flex shrink-0 rounded-lg px-2 py-0.5 text-xs font-semibold tabular-nums ${
                    activeNavGroup === 'around'
                      ? 'bg-white/10 text-[#E6CFA0]'
                      : 'bg-[#FAF7F2] text-[#667180]'
                  }`}
                >
                  {aroundTotalCount}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                data-testid="nav-group-explore"
                aria-selected={activeNavGroup === 'explore'}
                onClick={() => handleSelectNavGroup('explore')}
                className={`flex min-h-[58px] flex-col sm:flex-row items-center justify-center sm:justify-between gap-1 sm:gap-2 rounded-2xl border px-2 sm:px-4 py-2 text-center sm:text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8863B] ${
                  activeNavGroup === 'explore'
                    ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2] shadow-sm'
                    : 'border-[#E4DBCB] bg-white text-[#162A44] hover:border-[#C59B4D]'
                }`}
              >
                <div className="min-w-0 w-full">
                  <p className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-1.5 text-[11px] sm:text-base font-bold leading-tight">
                    <TrainFront
                      className={`h-4 w-4 shrink-0 ${
                        activeNavGroup === 'explore' ? 'text-[#E6CFA0]' : 'text-[#B8863B]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="leading-tight">{t.navGroups.exploreTaipei}</span>
                  </p>
                  <p
                    className={`hidden sm:block mt-0.5 text-[11px] truncate ${
                      activeNavGroup === 'explore' ? 'text-[#D5DFEA]' : 'text-[#667180]'
                    }`}
                  >
                    {t.navGroups.exploreTaipeiHint}
                  </p>
                </div>
                <span
                  className={`hidden md:inline-flex shrink-0 rounded-lg px-2 py-0.5 text-xs font-semibold tabular-nums ${
                    activeNavGroup === 'explore'
                      ? 'bg-white/10 text-[#E6CFA0]'
                      : 'bg-[#FAF7F2] text-[#667180]'
                  }`}
                >
                  {exploreTotalCount}
                </span>
              </button>

              <button
                type="button"
                role="tab"
                data-testid="nav-group-airport"
                aria-selected={activeNavGroup === 'airport'}
                onClick={() => handleSelectNavGroup('airport')}
                className={`flex min-h-[58px] flex-col sm:flex-row items-center justify-center sm:justify-between gap-1 sm:gap-2 rounded-2xl border px-2 sm:px-4 py-2 text-center sm:text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8863B] ${
                  activeNavGroup === 'airport'
                    ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2] shadow-sm'
                    : 'border-[#C59B4D]/60 bg-[#FFFBF2] text-[#162A44] hover:border-[#B8863B]'
                }`}
              >
                <div className="min-w-0 w-full">
                  <p className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1 sm:gap-1.5 text-[11px] sm:text-base font-bold leading-tight">
                    <PlaneTakeoff
                      className={`h-4 w-4 shrink-0 ${
                        activeNavGroup === 'airport' ? 'text-[#E6CFA0]' : 'text-[#B8863B]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="leading-tight">{t.navGroups.airport}</span>
                  </p>
                  <p
                    className={`hidden sm:block mt-0.5 text-[11px] truncate ${
                      activeNavGroup === 'airport' ? 'text-[#D5DFEA]' : 'text-[#667180]'
                    }`}
                  >
                    {t.navGroups.airportHint}
                  </p>
                </div>
              </button>
            </div>

            {activeNavGroup !== 'airport' && (
              <>
            {/* Category Tabs for Selected Group */}
            <div
              role="tablist"
              aria-label="Place categories"
              className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0"
            >
              {visibleCategories.map((cat) => {
                const isActive = activeCategory === cat;
                const tabCount = cat === 'all' ? aroundTotalCount : counts[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    data-testid={`cat-tab-${cat}`}
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat)}
                    className={`min-h-[42px] inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 sm:px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8863B] ${
                      isActive
                        ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2]'
                        : 'border-[#E4DBCB] bg-white text-[#1B2430] hover:border-[#C59B4D]'
                    }`}
                  >
                    <span>{t.categories[cat]}</span>
                    <span
                      className={`tabular-nums text-xs ${
                        isActive ? 'text-[#E6CFA0]' : 'text-[#667180]'
                      }`}
                    >
                      {tabCount}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeCategory === 'food' && (
              <div
                role="tablist"
                aria-label={FOOD_SUBCATEGORY_ARIA[locale]}
                data-testid="food-subcategory-bar"
                className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-4 px-4 sm:mx-0 sm:px-0 pt-0.5 border-t border-[#EFE8DC]"
              >
                {FOOD_SUBCATEGORY_ORDER.map((sub) => {
                  const isActive = foodSubcategory === sub;
                  return (
                    <button
                      key={sub}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`food-sub-${sub}`}
                      onClick={() => setFoodSubcategory(sub)}
                      className={`mt-2 min-h-[38px] inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8863B] ${
                        isActive
                          ? 'border-[#B8863B] bg-[#B8863B] text-white'
                          : 'border-[#E4DBCB] bg-[#FAF7F2] text-[#162A44] hover:border-[#C59B4D]'
                      }`}
                    >
                      <span>{FOOD_SUBCATEGORY_LABELS[sub][locale]}</span>
                      <span
                        className={`tabular-nums text-[11px] ${
                          isActive ? 'text-white/90' : 'text-[#667180]'
                        }`}
                      >
                        {foodCounts[sub]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="relative flex-1 sm:max-w-md">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667180]"
                  aria-hidden="true"
                />
                <label htmlFor="guide-search" className="sr-only">
                  {t.searchPlaceholder}
                </label>
                <input
                  id="guide-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full min-h-[44px] rounded-xl border border-[#E4DBCB] bg-white pl-10 pr-10 text-base sm:text-sm text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:outline-none focus:ring-2 focus:ring-[#C59B4D]/35"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t.clearSearch}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#667180] hover:bg-[#F2ECE1] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <p
                data-testid="places-count"
                className="text-sm text-[#667180] tabular-nums"
              >
                <span className="font-semibold text-[#162A44]">
                  {activeCategory === 'tips'
                    ? filteredSurvivalTips.length
                    : activeCategory === 'tours'
                      ? filteredTours.length
                      : filteredPlaces.length}
                </span>{' '}
                {activeCategory === 'tips'
                  ? u.survival.countLabel
                  : activeCategory === 'tours'
                    ? toursUi.countLabel
                    : t.placesCountLabel}
              </p>
            </div>
              </>
            )}
          </div>
        </section>

        {/* Airport & Transfer OR Curated Places Grid OR 1-Day Tours OR Foreigner Survival Guide */}
        <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
          {activeNavGroup === 'airport' ? (
            <AirportTransferSection
              locale={locale}
              profile={profile}
              onSubmitTransfer={handleSendAirportTransfer}
              onOpenChat={() => setChatOpen(true)}
              onSwitchToGuest={handleSwitchToGuestLogin}
            />
          ) : activeCategory === 'tours' ? (
            filteredTours.length === 0 ? (
              <div className="rounded-2xl border border-[#E4DBCB] bg-white px-6 py-12 text-center">
                <h2 className="font-serif text-2xl font-semibold text-[#162A44]">
                  {t.noResultsTitle}
                </h2>
                <p className="mt-2 text-sm text-[#667180]">{t.noResultsBody}</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-5 min-h-[46px] inline-flex items-center justify-center rounded-xl bg-[#162A44] px-5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
                >
                  {t.clearSearch}
                </button>
              </div>
            ) : (
              <OneDayToursSection
                tours={filteredTours}
                locale={locale}
                ui={toursUi}
              />
            )
          ) : activeCategory === 'tips' ? (
            filteredSurvivalTips.length === 0 ? (
              <div className="rounded-2xl border border-[#E4DBCB] bg-white px-6 py-12 text-center">
                <h2 className="font-serif text-2xl font-semibold text-[#162A44]">
                  {t.noResultsTitle}
                </h2>
                <p className="mt-2 text-sm text-[#667180]">{t.noResultsBody}</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-5 min-h-[46px] inline-flex items-center justify-center rounded-xl bg-[#162A44] px-5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
                >
                  {t.clearSearch}
                </button>
              </div>
            ) : (
              <SurvivalGuideSection
                tips={filteredSurvivalTips}
                locale={locale}
                u={u}
              />
            )
          ) : filteredPlaces.length === 0 ? (
            <div className="rounded-2xl border border-[#E4DBCB] bg-white px-6 py-12 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[#162A44]">
                {t.noResultsTitle}
              </h2>
              <p className="mt-2 text-sm text-[#667180]">{t.noResultsBody}</p>
              <button
                type="button"
                onClick={() => {
                  setActiveNavGroup('around');
                  setActiveCategory('all');
                  setFoodSubcategory('all-food');
                  setSearchQuery('');
                }}
                className="mt-5 min-h-[46px] inline-flex items-center justify-center rounded-xl bg-[#162A44] px-5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
              >
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <PlacesGrid places={filteredPlaces} locale={locale} t={t} />
          )}
        </section>

        {/* Warm, Non-Pushy Support / Tip Jar Section */}
        <section className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 rounded-3xl border border-[#E4DBCB] bg-[#F3EDE2] px-5 py-7 sm:px-8 sm:py-8">
            <div className="max-w-xl">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#162A44]">
                {t.tipJar.sectionTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#4C5766]">
                {t.tipJar.sectionBody}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTipJarOpen(true)}
              className="w-full md:w-auto min-h-[50px] shrink-0 inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#B8863B] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9F7028] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#162A44]"
            >
              <Coffee className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.tipJar.ctaButton}</span>
            </button>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer with low-profile Staff Login entry */}
      <footer className="border-t border-[#E4DBCB] bg-[#FDFBF7] px-4 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto max-w-6xl flex flex-col gap-4 text-sm text-[#667180]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-serif text-base font-semibold text-[#162A44]">
                {HOTEL_CONFIG.hotelNameZh} · {HOTEL_CONFIG.hotelNameEn}
              </p>
              <p className="mt-1">{t.footer.address}</p>
            </div>
            <div className="sm:text-right text-xs leading-relaxed">
              <p>{t.footer.note}</p>
              <p className="mt-0.5">{t.footer.disclaimer}</p>
            </div>
          </div>

          {/* Role separation: hide any Staff Login entry when a Guest is logged in */}
          {staffAuthed && (
            <div className="border-t border-[#EFE8DC] pt-3 flex items-center justify-between sm:justify-end">
              <button
                type="button"
                onClick={() => setStaffInboxOpen(true)}
                data-testid="staff-inbox-footer-trigger"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#162A44] px-3.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1F395B] transition-colors cursor-pointer"
              >
                <Inbox className="h-3.5 w-3.5 text-[#E6CFA0]" aria-hidden="true" />
                <span>{a.menu.staffPortalActive}</span>
                {pendingCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-[#C2410C] px-1.5 py-0.2 text-[10px] font-bold text-white tabular-nums">
                    {pendingCount}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>
      </footer>

      {/* Floating Bottom-Right Contact Front Desk Button (safe-area aware) */}
      <button
        type="button"
        onClick={() => setChatOpen(true)}
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] sm:right-6 z-40 inline-flex min-h-[52px] items-center gap-2.5 rounded-full bg-[#162A44] px-4 sm:px-5 py-3 text-sm font-semibold text-[#FAF7F2] shadow-lg shadow-[#0F1D30]/30 border border-[#C59B4D]/55 transition-transform duration-150 hover:scale-[1.02] hover:bg-[#1F395B] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C59B4D]"
      >
        <MessageSquare className="h-5 w-5 text-[#E6CFA0]" aria-hidden="true" />
        <span className="whitespace-nowrap">{t.chat.fabLabel}</span>
      </button>

      {/* Modals & Drawers */}
      {showOnboarding && (
        <OnboardingModal
          initialProfile={profile}
          rememberedGuest={rememberedGuest}
          initialTab={loginInitialTab}
          isEditing={editingProfile && profile.onboarded && profile.role !== 'visitor'}
          expiredNotice={expiredNotice}
          authBusy={authBusy}
          authErrorMessage={authErrorMessage}
          onComplete={handleOnboardingComplete}
          onClearRememberedGuest={handleClearRememberedGuest}
          onStaffGoogleLogin={() => void handleStaffGoogleLogin()}
          onStaffLocalSuccess={handleStaffLocalSuccess}
          onLanguagePreview={(nextLocale) => {
            setProfile((prev) => ({ ...prev, language: nextLocale }));
          }}
          onDismissExpiredNotice={() => setExpiredNotice(false)}
          onCancel={() => setEditingProfile(false)}
        />
      )}

      <MenuDrawer
        open={menuOpen}
        profile={profile}
        guestDisplayName={guestDisplayName}
        staffAuthed={staffAuthed}
        pendingCount={pendingCount}
        t={t}
        u={u}
        a={a}
        toolsUi={toolsUi}
        onClose={() => setMenuOpen(false)}
        onEditProfile={() => setEditingProfile(true)}
        onSwitchToGuest={handleSwitchToGuestLogin}
        onSignOutSwitch={() => void handleSignOutSwitch()}
        onOpenStaffInbox={() => setStaffInboxOpen(true)}
        onOpenChat={() => setChatOpen(true)}
        onOpenTipJar={() => setTipJarOpen(true)}
        onOpenDriverCard={() => setDriverCardOpen(true)}
        onOpenPointShow={() => setPointShowOpen(true)}
        onOpenShowDesk={() => setShowDeskOpen(true)}
        onOpenHotelInfo={() => setHotelInfoOpen(true)}
        onOpenCurrency={() => setCurrencyOpen(true)}
      />

      <ExpiryWatcher onTick={handleExpiryTick} />

      <FrontDeskChatModal
        open={chatOpen}
        locale={locale}
        profile={profile}
        tickets={guestVisibleTickets}
        cloudWriteError={cloudWriteError}
        t={t}
        u={u}
        s={s}
        a={a}
        onClose={() => setChatOpen(false)}
        onSwitchToGuest={handleSwitchToGuestLogin}
        onSendMessage={handleSendGuestMessage}
      />

      <TipJarModal
        open={tipJarOpen}
        t={t}
        onClose={() => setTipJarOpen(false)}
      />

      <DriverCardModal
        open={driverCardOpen}
        u={u}
        closeLabel={t.closeLabel}
        onClose={() => setDriverCardOpen(false)}
      />

      <PointAndShowModal
        open={pointShowOpen}
        locale={locale}
        u={u}
        closeLabel={t.closeLabel}
        onClose={() => setPointShowOpen(false)}
      />

      <ShowToDeskModal
        open={showDeskOpen}
        locale={locale}
        toolsUi={toolsUi}
        u={u}
        closeLabel={t.closeLabel}
        onClose={() => setShowDeskOpen(false)}
      />

      <HotelInfoModal
        open={hotelInfoOpen}
        locale={locale}
        profile={profile}
        toolsUi={toolsUi}
        closeLabel={t.closeLabel}
        onClose={() => setHotelInfoOpen(false)}
      />

      <CurrencyModal
        open={currencyOpen}
        toolsUi={toolsUi}
        closeLabel={t.closeLabel}
        onClose={() => setCurrencyOpen(false)}
      />

      <GuestAnnouncementModal
        open={noticesModalOpen}
        locale={locale}
        roomNumber={profile.room}
        allVisible={guestVisibleAnnouncements}
        dismissedIds={dismissedAnnouncementIds}
        translationCache={announcementTranslationCache}
        translatingIds={announcementTranslatingIds}
        onDismiss={handleDismissAnnouncement}
        onDismissAll={handleDismissAllAnnouncements}
        onClose={() => setNoticesModalOpen(false)}
      />

      <StaffInboxModal
        open={staffInboxOpen}
        locale={locale}
        tickets={tickets}
        announcements={staffAnnouncements}
        isCloudAdmin={isCloudAdmin}
        adminEmail={firebaseUser?.email ?? null}
        soundEnabled={soundEnabled}
        desktopPermission={desktopPermission}
        syncError={syncError}
        u={u}
        s={s}
        a={a}
        closeLabel={t.closeLabel}
        onClose={() => setStaffInboxOpen(false)}
        onSignOut={() => void handleStaffSignOut()}
        onToggleSound={handleToggleSound}
        onRequestDesktopAlerts={() => void handleRequestDesktopAlerts()}
        onSwitchToGoogleSync={() => void handleStaffGoogleLogin()}
        onToggleStatus={(id) => void handleToggleTicketStatus(id)}
        onSaveReply={handleSaveStaffReply}
        onRetryMessageTranslation={handleRetryMessageTranslation}
        onDeleteTicket={handleDeleteTicket}
        onClearRoom={handleClearRoom}
        onClearResolved={handleClearResolved}
        onCreateAnnouncement={handleCreateAnnouncement}
        onToggleAnnouncementActive={handleToggleAnnouncementActive}
        onDeleteAnnouncement={handleDeleteAnnouncement}
      />
    </div>
  );
}
