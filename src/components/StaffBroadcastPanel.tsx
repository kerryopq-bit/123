import { memo, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  DoorClosed,
  Info,
  Megaphone,
  PauseCircle,
  PlayCircle,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  ANNOUNCEMENT_STRINGS,
  STAFF_QUICK_TEMPLATES,
} from '../data/announcementStrings';
import type {
  AnnouncementPriority,
  AnnouncementTargetScope,
  DeskTicket,
  HotelAnnouncement,
  LocaleCode,
} from '../types/guide';
import {
  createAnnouncementRecord,
  groupRoomsByFloor,
  isAnnouncementExpired,
  sanitizeTargetRooms,
  sortAnnouncementsForStaff,
} from '../utils/announcementStore';
import { formatTicketTime } from '../utils/messageStore';

interface StaffBroadcastPanelProps {
  locale: LocaleCode;
  announcements: HotelAnnouncement[];
  tickets: DeskTicket[];
  isCloudAdmin: boolean;
  adminEmail?: string | null;
  onCreateAnnouncement: (announcement: HotelAnnouncement) => Promise<void>;
  onToggleAnnouncementActive: (
    announcementId: string,
    nextActive: boolean
  ) => Promise<void>;
  onDeleteAnnouncement: (announcementId: string) => Promise<void>;
}

const PRIORITY_BUTTON_STYLES: Record<
  AnnouncementPriority,
  { active: string; idle: string }
> = {
  info: {
    active: 'border-[#162A44] bg-[#162A44] text-[#FAF7F2]',
    idle: 'border-[#E4DBCB] bg-white text-[#1B2430] hover:border-[#162A44]/50',
  },
  important: {
    active: 'border-amber-600 bg-amber-600 text-white',
    idle: 'border-[#E4DBCB] bg-white text-amber-900 hover:border-amber-400',
  },
  urgent: {
    active: 'border-red-700 bg-red-700 text-white',
    idle: 'border-[#E4DBCB] bg-white text-red-800 hover:border-red-400',
  },
};

const PRIORITY_BADGE_STYLES: Record<AnnouncementPriority, string> = {
  info: 'bg-[#162A44]/10 text-[#162A44] border-[#162A44]/20',
  important: 'bg-amber-100 text-amber-900 border-amber-300',
  urgent: 'bg-red-100 text-red-800 border-red-300',
};

export const StaffBroadcastPanel = memo(function StaffBroadcastPanel({
  locale,
  announcements,
  tickets,
  isCloudAdmin,
  adminEmail,
  onCreateAnnouncement,
  onToggleAnnouncementActive,
  onDeleteAnnouncement,
}: StaffBroadcastPanelProps) {
  const copy = ANNOUNCEMENT_STRINGS[locale].staff;
  const floorGroups = useMemo(() => groupRoomsByFloor(), []);

  const [targetScope, setTargetScope] = useState<AnnouncementTargetScope>('all');
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);
  const [roomFilter, setRoomFilter] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('important');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [expiresHours, setExpiresHours] = useState<'24' | '48' | '72' | 'none'>('24');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const selectedRoomSet = useMemo(() => new Set(selectedRooms), [selectedRooms]);

  // Unique valid rooms from active (non-archived) tickets so staff can 1-tap notify guests who messaged
  const activeTicketRooms = useMemo(() => {
    const raw = tickets
      .filter((t) => t.status !== 'expired_cleared')
      .map((t) => t.roomNumber);
    return sanitizeTargetRooms(raw);
  }, [tickets]);

  const filteredFloorGroups = useMemo(() => {
    const q = roomFilter.trim().toLowerCase();
    if (!q) return floorGroups;
    return floorGroups
      .map((group) => ({
        ...group,
        rooms: group.rooms.filter(
          (rm) => rm.includes(q) || group.label.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.rooms.length > 0);
  }, [floorGroups, roomFilter]);

  const sortedAnnouncements = useMemo(
    () => sortAnnouncementsForStaff(announcements),
    [announcements]
  );

  const activeCount = useMemo(
    () =>
      announcements.filter((item) => item.active && !isAnnouncementExpired(item))
        .length,
    [announcements]
  );

  function toggleRoom(room: string) {
    setErrorMsg(null);
    setSelectedRooms((prev) => {
      if (prev.includes(room)) {
        return prev.filter((r) => r !== room);
      }
      return sanitizeTargetRooms([...prev, room]);
    });
  }

  function toggleFloor(roomsInFloor: string[]) {
    setErrorMsg(null);
    const allSelected = roomsInFloor.every((rm) => selectedRoomSet.has(rm));
    setSelectedRooms((prev) => {
      if (allSelected) {
        const floorSet = new Set(roomsInFloor);
        return prev.filter((rm) => !floorSet.has(rm));
      }
      return sanitizeTargetRooms([...prev, ...roomsInFloor]);
    });
  }

  function applyTemplate(templateId: string) {
    const tpl = STAFF_QUICK_TEMPLATES.find((item) => item.id === templateId);
    if (!tpl) return;
    setPriority(tpl.priority);
    setTitle(tpl.title);
    setMessage(tpl.message);
    setErrorMsg(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const hours = expiresHours === 'none' ? null : Number(expiresHours);
    const result = createAnnouncementRecord({
      title,
      message,
      priority,
      targetScope,
      targetRooms: selectedRooms,
      expiresInHours: hours,
      authorEmail: adminEmail ?? undefined,
    });

    if (!result.ok) {
      setErrorMsg(
        result.error === 'no_rooms_selected'
          ? copy.errorNoRooms
          : copy.errorEmptyMessage
      );
      return;
    }

    setSubmitting(true);
    try {
      await onCreateAnnouncement(result.announcement);
      setTitle('');
      setMessage('');
      if (targetScope === 'rooms') {
        setSelectedRooms([]);
      }
      setSuccessMsg(copy.sentSuccessToast);
      window.setTimeout(() => setSuccessMsg(null), 4000);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(item: HotelAnnouncement) {
    setBusyId(item.id);
    try {
      await onToggleAnnouncementActive(item.id, !item.active);
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete(id: string) {
    setBusyId(id);
    try {
      await onDeleteAnnouncement(id);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div
      data-testid="staff-broadcast-panel"
      className="flex-1 overflow-y-auto p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Composer Column */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl border border-[#E4DBCB] bg-white p-4 sm:p-5 shadow-xs space-y-4"
        >
          <div>
            <div className="flex items-center gap-2">
              <Megaphone className="h-4.5 w-4.5 text-[#B8863B]" aria-hidden="true" />
              <h3 className="font-serif text-base sm:text-lg font-semibold text-[#162A44]">
                {copy.panelTitle}
              </h3>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#55606E]">
              {copy.panelSubtitle}
            </p>
          </div>

          {!isCloudAdmin && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] leading-snug text-amber-900">
              <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
              <span>{copy.localDemoNote}</span>
            </div>
          )}

          {/* Target Scope Toggle */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#162A44]">
              {copy.targetLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                data-testid="broadcast-scope-all"
                onClick={() => {
                  setTargetScope('all');
                  setErrorMsg(null);
                }}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  targetScope === 'all'
                    ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2] shadow-xs'
                    : 'border-[#E4DBCB] bg-[#FDFBF7] text-[#1B2430] hover:border-[#C59B4D]'
                }`}
              >
                <Users
                  className={`h-4.5 w-4.5 mt-0.5 shrink-0 ${
                    targetScope === 'all' ? 'text-[#E6CFA0]' : 'text-[#B8863B]'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">{copy.scopeAllTitle}</p>
                  <p
                    className={`mt-0.5 text-[11px] leading-snug ${
                      targetScope === 'all' ? 'text-[#D5DFEA]' : 'text-[#667180]'
                    }`}
                  >
                    {copy.scopeAllDesc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                data-testid="broadcast-scope-rooms"
                onClick={() => {
                  setTargetScope('rooms');
                  setErrorMsg(null);
                }}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  targetScope === 'rooms'
                    ? 'border-[#162A44] bg-[#162A44] text-[#FAF7F2] shadow-xs'
                    : 'border-[#E4DBCB] bg-[#FDFBF7] text-[#1B2430] hover:border-[#C59B4D]'
                }`}
              >
                <DoorClosed
                  className={`h-4.5 w-4.5 mt-0.5 shrink-0 ${
                    targetScope === 'rooms' ? 'text-[#E6CFA0]' : 'text-[#B8863B]'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold">{copy.scopeRoomsTitle}</p>
                  <p
                    className={`mt-0.5 text-[11px] leading-snug ${
                      targetScope === 'rooms' ? 'text-[#D5DFEA]' : 'text-[#667180]'
                    }`}
                  >
                    {copy.scopeRoomsDesc}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Floor-Grouped Room Selector */}
          {targetScope === 'rooms' && (
            <div
              data-testid="broadcast-room-picker"
              className="rounded-xl border border-[#E4DBCB] bg-[#FAF7F2] p-3 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    data-testid="broadcast-selected-count"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#162A44] px-2.5 py-1 text-xs font-bold text-[#E6CFA0] tabular-nums"
                  >
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {copy.selectedCount.replace(
                        '{count}',
                        String(selectedRooms.length)
                      )}
                    </span>
                  </span>

                  {activeTicketRooms.length > 0 && (
                    <button
                      type="button"
                      data-testid="broadcast-pick-active-rooms"
                      onClick={() =>
                        setSelectedRooms((prev) =>
                          sanitizeTargetRooms([...prev, ...activeTicketRooms])
                        )
                      }
                      className="min-h-[30px] rounded-lg border border-[#C59B4D]/60 bg-white px-2.5 text-[11px] font-semibold text-[#162A44] hover:bg-[#F5EFE4] transition-colors cursor-pointer"
                    >
                      {copy.selectActiveTicketRooms.replace(
                        '{count}',
                        String(activeTicketRooms.length)
                      )}
                    </button>
                  )}
                </div>

                {selectedRooms.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedRooms([])}
                    className="text-[11px] font-semibold text-[#667180] hover:text-red-700 underline underline-offset-2 cursor-pointer"
                  >
                    {copy.clearSelection}
                  </button>
                )}
              </div>

              {selectedRooms.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedRooms.map((rm) => (
                    <button
                      key={rm}
                      type="button"
                      onClick={() => toggleRoom(rm)}
                      className="inline-flex items-center gap-1 rounded-md bg-[#162A44]/10 border border-[#162A44]/25 px-2 py-0.5 text-[11px] font-bold text-[#162A44] hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-colors cursor-pointer tabular-nums"
                    >
                      <span>{rm}</span>
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}

              {/* Quick filter */}
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667180]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  data-testid="broadcast-room-search"
                  value={roomFilter}
                  onChange={(e) => setRoomFilter(e.target.value)}
                  placeholder={copy.searchRoomPlaceholder}
                  className="w-full min-h-[36px] rounded-lg border border-[#D8CEBC] bg-white pl-8 pr-3 text-base sm:text-xs text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:outline-none"
                />
              </div>

              {/* Scrollable Floor Rows */}
              <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                {filteredFloorGroups.map((group) => {
                  const allFloorSelected = group.rooms.every((rm) =>
                    selectedRoomSet.has(rm)
                  );
                  return (
                    <div
                      key={group.floor}
                      className="rounded-lg border border-[#E4DBCB] bg-white p-2"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-bold text-[#162A44]">
                          {group.label}
                        </span>
                        <button
                          type="button"
                          data-testid={`broadcast-floor-${group.floor}`}
                          onClick={() => toggleFloor(group.rooms)}
                          className="text-[11px] font-semibold text-[#966C29] hover:text-[#162A44] cursor-pointer"
                        >
                          {allFloorSelected ? copy.unselectFloor : copy.selectFloor}
                        </button>
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                        {group.rooms.map((rm) => {
                          const checked = selectedRoomSet.has(rm);
                          return (
                            <button
                              key={rm}
                              type="button"
                              data-testid={`broadcast-room-${rm}`}
                              onClick={() => toggleRoom(rm)}
                              className={`min-h-[32px] inline-flex items-center justify-center gap-1 rounded-lg border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                                checked
                                  ? 'border-[#162A44] bg-[#162A44] text-[#E6CFA0]'
                                  : 'border-[#E4DBCB] bg-[#FDFBF7] text-[#1B2430] hover:border-[#C59B4D]'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
                              <span>{rm}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Priority + Quick Templates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#162A44]">
                {copy.priorityLabel}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['info', 'important', 'urgent'] as AnnouncementPriority[]).map(
                  (lvl) => {
                    const active = priority === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        data-testid={`broadcast-priority-${lvl}`}
                        onClick={() => setPriority(lvl)}
                        className={`min-h-[36px] rounded-xl border px-2 text-[11px] font-bold transition-colors cursor-pointer ${
                          active
                            ? PRIORITY_BUTTON_STYLES[lvl].active
                            : PRIORITY_BUTTON_STYLES[lvl].idle
                        }`}
                      >
                        {copy.priorityOptions[lvl]}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="broadcast-expiry-select"
                className="block text-xs font-bold text-[#162A44]"
              >
                {copy.expiryLabel}
              </label>
              <select
                id="broadcast-expiry-select"
                value={expiresHours}
                onChange={(e) =>
                  setExpiresHours(e.target.value as '24' | '48' | '72' | 'none')
                }
                className="w-full min-h-[36px] rounded-xl border border-[#D8CEBC] bg-white px-3 text-base sm:text-xs font-medium text-[#1B2430] focus:border-[#162A44] focus:outline-none"
              >
                <option value="24">{copy.expiryOptions.h24}</option>
                <option value="48">{copy.expiryOptions.h48}</option>
                <option value="72">{copy.expiryOptions.h72}</option>
                <option value="none">{copy.expiryOptions.none}</option>
              </select>
            </div>
          </div>

          {/* Quick Templates */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#667180]">
              <Sparkles className="h-3.5 w-3.5 text-[#B8863B]" aria-hidden="true" />
              <span>{copy.quickTemplatesLabel}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STAFF_QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl.id)}
                  className="rounded-lg border border-[#E4DBCB] bg-[#FAF7F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#162A44] hover:border-[#C59B4D] hover:bg-[#F5EFE4] transition-colors cursor-pointer"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title & Message */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="broadcast-title-input"
                className="block text-xs font-bold text-[#162A44] mb-1"
              >
                {copy.titleLabel}
              </label>
              <input
                id="broadcast-title-input"
                data-testid="broadcast-title-input"
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={copy.titlePlaceholder}
                className="w-full min-h-[40px] rounded-xl border border-[#D8CEBC] bg-[#FDFBF7] px-3 text-base sm:text-sm text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="broadcast-message-input"
                className="block text-xs font-bold text-[#162A44] mb-1"
              >
                {copy.messageLabel}
              </label>
              <textarea
                id="broadcast-message-input"
                data-testid="broadcast-message-input"
                rows={3}
                maxLength={600}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder={copy.messagePlaceholder}
                className="w-full rounded-xl border border-[#D8CEBC] bg-[#FDFBF7] p-3 text-base sm:text-sm leading-relaxed text-[#1B2430] placeholder:text-[#8A94A3] focus:border-[#162A44] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <p className="flex items-start gap-1.5 text-[11px] text-[#667180]">
            <ShieldAlert className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#B8863B]" aria-hidden="true" />
            <span>{copy.privacyHint}</span>
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              data-testid="broadcast-sent-toast"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            data-testid="broadcast-send-btn"
            disabled={submitting}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#162A44] px-4 text-sm font-bold text-[#FAF7F2] hover:bg-[#1F395B] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Send className="h-4 w-4 text-[#E6CFA0]" aria-hidden="true" />
            <span>{submitting ? copy.sendingBtn : copy.sendBtn}</span>
          </button>
        </form>

        {/* Sent Notices History Column */}
        <div className="lg:col-span-5 rounded-2xl border border-[#E4DBCB] bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-base font-semibold text-[#162A44]">
              {copy.historyTitle}
            </h3>
            <span className="text-[11px] font-semibold text-[#667180] tabular-nums">
              {copy.historyCount
                .replace('{active}', String(activeCount))
                .replace('{total}', String(announcements.length))}
            </span>
          </div>

          {sortedAnnouncements.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8CEBC] bg-[#FAF7F2] p-6 text-center text-xs text-[#667180]">
              {copy.historyEmpty}
            </div>
          ) : (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {sortedAnnouncements.map((item) => {
                const expired = isAnnouncementExpired(item);
                const isLive = item.active && !expired;
                const isBusy = busyId === item.id;
                const confirmingDelete = confirmDeleteId === item.id;

                return (
                  <article
                    key={item.id}
                    data-testid={`staff-announcement-card-${item.id}`}
                    className={`rounded-xl border p-3.5 space-y-2 transition-opacity ${
                      isLive
                        ? 'border-[#E4DBCB] bg-[#FDFBF7]'
                        : 'border-[#E4DBCB]/70 bg-[#F7F4EE] opacity-75'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                          isLive
                            ? 'bg-emerald-100 text-emerald-800'
                            : expired
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isLive
                          ? copy.statusActive
                          : expired
                            ? copy.statusExpired
                            : copy.statusInactive}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                          PRIORITY_BADGE_STYLES[item.priority]
                        }`}
                      >
                        {item.priority === 'urgent' && (
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        )}
                        {copy.priorityOptions[item.priority]}
                      </span>

                      <span className="inline-flex items-center gap-1 rounded-md bg-[#162A44] px-2 py-0.5 text-[10px] font-semibold text-[#E6CFA0]">
                        {item.targetScope === 'all'
                          ? copy.targetAllTag
                          : copy.targetRoomsTag.replace(
                              '{count}',
                              String(item.targetRooms.length)
                            )}
                      </span>
                    </div>

                    {item.targetScope === 'rooms' && item.targetRooms.length > 0 && (
                      <p className="text-[11px] font-semibold text-[#162A44] tabular-nums break-words">
                        {item.targetRooms.join('、')}
                      </p>
                    )}

                    {item.title && (
                      <p className="text-sm font-bold text-[#162A44] leading-snug">
                        {item.title}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed text-[#364152] whitespace-pre-wrap break-words">
                      {item.message}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#E4DBCB]/70">
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#667180] tabular-nums">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatTicketTime(item.createdAt, locale)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {!confirmingDelete ? (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleActive(item)}
                              className="min-h-[30px] inline-flex items-center gap-1 rounded-lg border border-[#D8CEBC] bg-white px-2.5 text-[11px] font-semibold text-[#162A44] hover:border-[#162A44] disabled:opacity-50 cursor-pointer"
                            >
                              {item.active ? (
                                <>
                                  <PauseCircle className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                                  <span>{copy.deactivateBtn}</span>
                                </>
                              ) : (
                                <>
                                  <PlayCircle className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                                  <span>{copy.reactivateBtn}</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="min-h-[30px] inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2 text-[11px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{copy.deleteBtn}</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleConfirmDelete(item.id)}
                              className="min-h-[30px] rounded-lg bg-red-700 px-2.5 text-[11px] font-bold text-white hover:bg-red-800 cursor-pointer"
                            >
                              {copy.confirmDeleteBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[30px] rounded-lg border border-[#D8CEBC] bg-white px-2.5 text-[11px] font-semibold text-[#4C5766] cursor-pointer"
                            >
                              {copy.cancelBtn}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
