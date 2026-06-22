/** Domain types for the accommodation tracker. */

export const ROOM_TYPES = ['condo', 'apartment', 'flat', 'landed'] as const;
export type RoomType = (typeof ROOM_TYPES)[number];

export const CONTACT_SOURCES = ['whatsapp', 'fb', 'other'] as const;
export type ContactSource = (typeof CONTACT_SOURCES)[number];

export const VIEWING_STATUSES = [
  'not_contacted',
  'contacted',
  'viewing_booked',
  'viewed',
  'shortlisted',
  'rejected',
] as const;
export type ViewingStatus = (typeof VIEWING_STATUSES)[number];

export const VIEWING_STATUS_LABELS: Record<ViewingStatus, string> = {
  not_contacted: 'Not contacted',
  contacted: 'Contacted',
  viewing_booked: 'Viewing booked',
  viewed: 'Viewed',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
};

/** App-facing room shape (booleans as real booleans, enums typed). */
export interface Room {
  id: number;
  title: string;
  type: RoomType | null;
  condoName: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;

  // Cached OSRM travel result + the inputs it was computed from (for invalidation).
  travelDistanceKm: number | null;
  travelTimeMin: number | null;
  travelSrcLat: number | null;
  travelSrcLng: number | null;
  travelWorkLat: number | null;
  travelWorkLng: number | null;

  contactName: string | null;
  contactPhone: string | null;
  contactFb: string | null;
  source: ContactSource | null;

  bedSize: string | null;
  aircond: boolean;
  furniture: string | null;

  numRooms: number | null;
  numToilets: number | null;
  floorLevel: string | null;
  hasLift: boolean;
  facilities: string | null;

  rentalFee: number | null;
  utilityIncluded: boolean;
  utilityNotes: string | null;
  wifi: boolean;

  parkingAvailable: boolean;
  parkingIncluded: boolean;
  parkingFee: number | null;

  numTenants: number | null;
  tenantsInfo: string | null;
  toiletSharePeople: number | null;
  shareLayout: string | null;

  score: number; // 0-100, manual
  viewingStatus: ViewingStatus;
  viewingDate: string | null; // ISO datetime of physical viewing appointment

  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Fields a user can edit. id/timestamps/travel-cache are managed by the repo. */
export type RoomInput = Omit<
  Room,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'travelDistanceKm'
  | 'travelTimeMin'
  | 'travelSrcLat'
  | 'travelSrcLng'
  | 'travelWorkLat'
  | 'travelWorkLng'
>;

/** Raw DB row shape (snake_case, booleans as 0/1). */
export interface RoomRow {
  id: number;
  title: string;
  type: string | null;
  condo_name: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  travel_distance_km: number | null;
  travel_time_min: number | null;
  travel_src_lat: number | null;
  travel_src_lng: number | null;
  travel_work_lat: number | null;
  travel_work_lng: number | null;
  contact_name: string | null;
  contact_phone: string | null;
  contact_fb: string | null;
  source: string | null;
  bed_size: string | null;
  aircond: number;
  furniture: string | null;
  num_rooms: number | null;
  num_toilets: number | null;
  floor_level: string | null;
  has_lift: number;
  facilities: string | null;
  rental_fee: number | null;
  utility_included: number;
  utility_notes: string | null;
  wifi: number;
  parking_available: number;
  parking_included: number;
  parking_fee: number | null;
  num_tenants: number | null;
  tenants_info: string | null;
  toilet_share_people: number | null;
  share_layout: string | null;
  score: number;
  viewing_status: string;
  viewing_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export function roomToInput(r: Room): RoomInput {
  return {
    title: r.title,
    type: r.type,
    condoName: r.condoName,
    address: r.address,
    lat: r.lat,
    lng: r.lng,
    contactName: r.contactName,
    contactPhone: r.contactPhone,
    contactFb: r.contactFb,
    source: r.source,
    bedSize: r.bedSize,
    aircond: r.aircond,
    furniture: r.furniture,
    numRooms: r.numRooms,
    numToilets: r.numToilets,
    floorLevel: r.floorLevel,
    hasLift: r.hasLift,
    facilities: r.facilities,
    rentalFee: r.rentalFee,
    utilityIncluded: r.utilityIncluded,
    utilityNotes: r.utilityNotes,
    wifi: r.wifi,
    parkingAvailable: r.parkingAvailable,
    parkingIncluded: r.parkingIncluded,
    parkingFee: r.parkingFee,
    numTenants: r.numTenants,
    tenantsInfo: r.tenantsInfo,
    toiletSharePeople: r.toiletSharePeople,
    shareLayout: r.shareLayout,
    score: r.score,
    viewingStatus: r.viewingStatus,
    viewingDate: r.viewingDate,
    notes: r.notes,
  };
}

export function emptyRoomInput(): RoomInput {
  return {
    title: '',
    type: null,
    condoName: null,
    address: null,
    lat: null,
    lng: null,
    contactName: null,
    contactPhone: null,
    contactFb: null,
    source: null,
    bedSize: null,
    aircond: false,
    furniture: null,
    numRooms: null,
    numToilets: null,
    floorLevel: null,
    hasLift: false,
    facilities: null,
    rentalFee: null,
    utilityIncluded: false,
    utilityNotes: null,
    wifi: false,
    parkingAvailable: false,
    parkingIncluded: false,
    parkingFee: null,
    numTenants: null,
    tenantsInfo: null,
    toiletSharePeople: null,
    shareLayout: null,
    score: 0,
    viewingStatus: 'not_contacted',
    viewingDate: null,
    notes: null,
  };
}
