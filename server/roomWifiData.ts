/**
 * Server-side ONLY room Wi-Fi directory for Ferrary Hotel Taipei (華麗大飯店).
 *
 * SECURITY & PRIVACY:
 * - Kept strictly outside `src/` so the full room Wi-Fi table is NEVER shipped
 *   to the browser bundle.
 * - Lookups via `POST /api/room-wifi` return ONLY the single requested room's
 *   credentials after validating room number + registered guest name.
 * - Valid rooms: 301-312, 501-512, 601-612, 701-712, 801-812, 901-912,
 *   1001-1012, 1101-1112, 1201-1207 (no 4th floor; 1001 uses SSID "711").
 */

export interface RoomWifiCredential {
  ssid: string;
  password: string;
}

const ROOM_WIFI_TABLE: Readonly<Record<string, RoomWifiCredential>> = Object.freeze({
  '301': { ssid: 'TP-Link_7D60', password: '65108192' },
  '302': { ssid: '302', password: '123456789' },
  '303': { ssid: '303', password: '123456789' },
  '304': { ssid: '304', password: '123456789' },
  '305': { ssid: '305', password: '123456789' },
  '306': { ssid: 'FH-R0306-5G', password: '123456789' },
  '307': { ssid: '307', password: '123456789' },
  '308': { ssid: '308', password: '123456789' },
  '309': { ssid: 'TP-Link_7D66', password: '79897822' },
  '310': { ssid: '310', password: '123456789' },
  '311': { ssid: '311', password: '123456789' },
  '312': { ssid: '312', password: '123456789' },
  '501': { ssid: 'TP-LINK_BE3C', password: '12017119' },
  '502': { ssid: 'TPLlink7C3A', password: '64837918' },
  '503': { ssid: '503', password: '123456789' },
  '504': { ssid: '504', password: '123456789' },
  '505': { ssid: 'R04-ABEC', password: 'fxvjh66638' },
  '506': { ssid: 'TPLINKBE12', password: '34995341' },
  '507': { ssid: 'TPLINK7CF2', password: '28098645' },
  '508': { ssid: '508', password: '123456789' },
  '509': { ssid: '509', password: '123456789' },
  '510': { ssid: '510', password: '123456789' },
  '511': { ssid: '511', password: '123456789' },
  '512': { ssid: '512', password: '123456789' },
  '601': { ssid: '601', password: '123456789' },
  '602': { ssid: '602', password: '123456789' },
  '603': { ssid: 'TP-Link-BE10', password: '54715097' },
  '604': { ssid: '604', password: '123456789' },
  '605': { ssid: '605', password: '123456789' },
  '606': { ssid: '606', password: '123456789' },
  '607': { ssid: '607', password: '123456789' },
  '608': { ssid: '608', password: '123456789' },
  '609': { ssid: '609', password: '123456789' },
  '610': { ssid: '610', password: '123456789' },
  '611': { ssid: 'TP-Link_E9E8_5G', password: '30501072' },
  '612': { ssid: 'TP-Link_BDD0', password: '65628621' },
  '701': { ssid: 'TP-Link_E9E8_5G', password: '30501072' },
  '702': { ssid: '702', password: '123456789' },
  '703': { ssid: '703', password: '123456789' },
  '704': { ssid: '704', password: '123456789' },
  '705': { ssid: 'R04-ABDA', password: 'wqbrw67636' },
  '706': { ssid: '706', password: '123456789' },
  '707': { ssid: '707', password: '123456789' },
  '708': { ssid: '708', password: '123456789' },
  '709': { ssid: 'TPLINKBD26', password: '58387436' },
  '710': { ssid: '710', password: '123456789' },
  '711': { ssid: '711', password: '123456789' },
  '712': { ssid: '712', password: '123456789' },
  '801': { ssid: 'TPLINK_BBF2', password: '15207555' },
  '802': { ssid: '802', password: '123456789' },
  '803': { ssid: 'TPLink7D90', password: '50103577' },
  '804': { ssid: '804', password: '123456789' },
  '805': { ssid: '805', password: '123456789' },
  '806': { ssid: '806', password: '123456789' },
  '807': { ssid: 'R04-ABD4', password: 'pjndt89868' },
  '808': { ssid: '808', password: '123456789' },
  '809': { ssid: '809', password: '123456789' },
  '810': { ssid: '810', password: '123456789' },
  '811': { ssid: '811', password: '123456789' },
  '812': { ssid: 'TPLinkBD8C', password: '84784384' },
  '901': { ssid: '901', password: '123456789' },
  '902': { ssid: 'TPLinkBE18', password: '54674448' },
  '903': { ssid: '903', password: '123456789' },
  '904': { ssid: '904', password: '123456789' },
  '905': { ssid: '905', password: '123456789' },
  '906': { ssid: '906', password: '123456789' },
  '907': { ssid: '907', password: '123456789' },
  '908': { ssid: '908', password: '123456789' },
  '909': { ssid: '909', password: '123456789' },
  '910': { ssid: '910', password: '123456789' },
  '911': { ssid: 'TPLINKBDE0', password: '82850852' },
  '912': { ssid: '912', password: '123456789' },
  '1001': { ssid: '711', password: '123456789' },
  '1002': { ssid: '1002', password: '123456789' },
  '1003': { ssid: 'TP-Link_7DAC', password: '18502268' },
  '1004': { ssid: '1004', password: '123456789' },
  '1005': { ssid: '1005', password: '123456789' },
  '1006': { ssid: 'Tplink E865-5G', password: '71978000' },
  '1007': { ssid: '1007', password: '123456789' },
  '1008': { ssid: '1008', password: '123456789' },
  '1009': { ssid: 'TP-LINK_E1D8_5G', password: '50326419' },
  '1010': { ssid: '1010', password: '123456789' },
  '1011': { ssid: '1011', password: '123456789' },
  '1012': { ssid: '1012', password: '123456789' },
  '1101': { ssid: 'TPLINK7DD2', password: '98406586' },
  '1102': { ssid: '1102', password: '123456789' },
  '1103': { ssid: 'TP-Link_7F30', password: '51712754' },
  '1104': { ssid: '1104', password: '123456789' },
  '1105': { ssid: '1105', password: '123456789' },
  '1106': { ssid: '1106', password: '123456789' },
  '1107': { ssid: '1107', password: '123456789' },
  '1108': { ssid: 'TP-Link_7C42', password: '37495312' },
  '1109': { ssid: '1109', password: '123456789' },
  '1110': { ssid: '1110', password: '123456789' },
  '1111': { ssid: '1111', password: '123456789' },
  '1112': { ssid: '1112', password: '123456789' },
  '1201': { ssid: '1201', password: '123456789' },
  '1202': { ssid: 'TP-Link_ED1E_5G', password: '15543929' },
  '1203': { ssid: '1203', password: '123456789' },
  '1204': { ssid: '1204', password: '123456789' },
  '1205': { ssid: '1205', password: '123456789' },
  '1206': { ssid: '1206', password: '123456789' },
  '1207': { ssid: '1207', password: '123456789' },
});

const ROOM_NUMBER_RE = /^\d{3,4}$/;

export type RoomWifiLookupResult =
  | {
      ok: true;
      roomNumber: string;
      ssid: string;
      password: string;
    }
  | {
      ok: false;
      error: 'MISSING_NAME' | 'INVALID_ROOM' | 'NOT_FOUND';
    };

/**
 * Looks up a single room's Wi-Fi credentials.
 * Never returns multiple rooms or exposes which other rooms exist.
 */
export function lookupRoomWifi(
  rawRoom: unknown,
  rawGuestName: unknown
): RoomWifiLookupResult {
  const guestName = typeof rawGuestName === 'string' ? rawGuestName.trim() : '';
  if (!guestName || guestName.length > 60) {
    return { ok: false, error: 'MISSING_NAME' };
  }

  const roomNumber = typeof rawRoom === 'string' ? rawRoom.trim() : '';
  if (!ROOM_NUMBER_RE.test(roomNumber)) {
    return { ok: false, error: 'INVALID_ROOM' };
  }

  if (!Object.prototype.hasOwnProperty.call(ROOM_WIFI_TABLE, roomNumber)) {
    return { ok: false, error: 'NOT_FOUND' };
  }

  const entry = ROOM_WIFI_TABLE[roomNumber];
  return {
    ok: true,
    roomNumber,
    ssid: entry.ssid,
    password: entry.password,
  };
}

export function getRoomWifiTableCount(): number {
  return Object.keys(ROOM_WIFI_TABLE).length;
}

/**
 * Simple in-memory sliding-window rate limiter to prevent room enumeration.
 */
export function createSlidingWindowRateLimiter(
  maxRequests: number,
  windowMs: number
) {
  const buckets = new Map<string, number[]>();

  return {
    check(key: string, nowMs: number = Date.now()): { allowed: boolean; retryAfterSec: number } {
      const cutoff = nowMs - windowMs;
      const existing = buckets.get(key) ?? [];
      const recent = existing.filter((ts) => ts > cutoff);

      if (recent.length >= maxRequests) {
        buckets.set(key, recent);
        const oldest = recent[0] ?? nowMs;
        const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
        return { allowed: false, retryAfterSec };
      }

      recent.push(nowMs);
      buckets.set(key, recent);

      // Keep memory bounded if many distinct IPs appear over long uptime
      if (buckets.size > 1000) {
        for (const [bucketKey, timestamps] of buckets.entries()) {
          if (timestamps.every((ts) => ts <= cutoff)) {
            buckets.delete(bucketKey);
          }
        }
      }

      return { allowed: true, retryAfterSec: 0 };
    },
  };
}
