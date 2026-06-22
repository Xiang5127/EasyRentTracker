import type { SQLiteDatabase } from 'expo-sqlite';

import type {
  ContactSource,
  Room,
  RoomInput,
  RoomRow,
  RoomType,
  ViewingStatus,
} from './types';

const b = (v: number): boolean => v === 1;
const i = (v: boolean): number => (v ? 1 : 0);

export function rowToRoom(r: RoomRow): Room {
  return {
    id: r.id,
    title: r.title,
    type: (r.type as RoomType) ?? null,
    condoName: r.condo_name,
    address: r.address,
    lat: r.lat,
    lng: r.lng,
    travelDistanceKm: r.travel_distance_km,
    travelTimeMin: r.travel_time_min,
    travelSrcLat: r.travel_src_lat,
    travelSrcLng: r.travel_src_lng,
    travelWorkLat: r.travel_work_lat,
    travelWorkLng: r.travel_work_lng,
    contactName: r.contact_name,
    contactPhone: r.contact_phone,
    contactFb: r.contact_fb,
    source: (r.source as ContactSource) ?? null,
    bedSize: r.bed_size,
    aircond: b(r.aircond),
    furniture: r.furniture,
    numRooms: r.num_rooms,
    numToilets: r.num_toilets,
    floorLevel: r.floor_level,
    hasLift: b(r.has_lift),
    facilities: r.facilities,
    rentalFee: r.rental_fee,
    utilityIncluded: b(r.utility_included),
    utilityNotes: r.utility_notes,
    wifi: b(r.wifi),
    parkingAvailable: b(r.parking_available),
    parkingIncluded: b(r.parking_included),
    parkingFee: r.parking_fee,
    numTenants: r.num_tenants,
    tenantsInfo: r.tenants_info,
    toiletSharePeople: r.toilet_share_people,
    shareLayout: r.share_layout,
    score: r.score,
    viewingStatus: r.viewing_status as ViewingStatus,
    viewingDate: r.viewing_date,
    notes: r.notes,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

/** Column order shared by INSERT/UPDATE for the editable fields. */
const EDITABLE_COLUMNS = [
  'title',
  'type',
  'condo_name',
  'address',
  'lat',
  'lng',
  'contact_name',
  'contact_phone',
  'contact_fb',
  'source',
  'bed_size',
  'aircond',
  'furniture',
  'num_rooms',
  'num_toilets',
  'floor_level',
  'has_lift',
  'facilities',
  'rental_fee',
  'utility_included',
  'utility_notes',
  'wifi',
  'parking_available',
  'parking_included',
  'parking_fee',
  'num_tenants',
  'tenants_info',
  'toilet_share_people',
  'share_layout',
  'score',
  'viewing_status',
  'viewing_date',
  'notes',
] as const;

function editableValues(input: RoomInput): (string | number | null)[] {
  return [
    input.title,
    input.type,
    input.condoName,
    input.address,
    input.lat,
    input.lng,
    input.contactName,
    input.contactPhone,
    input.contactFb,
    input.source,
    input.bedSize,
    i(input.aircond),
    input.furniture,
    input.numRooms,
    input.numToilets,
    input.floorLevel,
    i(input.hasLift),
    input.facilities,
    input.rentalFee,
    i(input.utilityIncluded),
    input.utilityNotes,
    i(input.wifi),
    i(input.parkingAvailable),
    i(input.parkingIncluded),
    input.parkingFee,
    input.numTenants,
    input.tenantsInfo,
    input.toiletSharePeople,
    input.shareLayout,
    input.score,
    input.viewingStatus,
    input.viewingDate,
    input.notes,
  ];
}

export interface ListOptions {
  type?: RoomType;
  status?: ViewingStatus;
  maxRent?: number;
  minScore?: number;
  aircond?: boolean;
  parkingAvailable?: boolean;
  search?: string;
  sortBy?: 'score' | 'rental_fee' | 'travel_time_min' | 'created_at';
  sortDir?: 'ASC' | 'DESC';
}

export async function listRooms(db: SQLiteDatabase, opts: ListOptions = {}): Promise<Room[]> {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (opts.type) {
    where.push('type = ?');
    params.push(opts.type);
  }
  if (opts.status) {
    where.push('viewing_status = ?');
    params.push(opts.status);
  }
  if (typeof opts.maxRent === 'number') {
    where.push('rental_fee IS NOT NULL AND rental_fee <= ?');
    params.push(opts.maxRent);
  }
  if (typeof opts.minScore === 'number') {
    where.push('score >= ?');
    params.push(opts.minScore);
  }
  if (opts.aircond) where.push('aircond = 1');
  if (opts.parkingAvailable) where.push('parking_available = 1');
  if (opts.search) {
    where.push('(title LIKE ? OR condo_name LIKE ? OR address LIKE ?)');
    const like = `%${opts.search}%`;
    params.push(like, like, like);
  }

  const sortBy = opts.sortBy ?? 'score';
  const sortDir = opts.sortDir ?? 'DESC';
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sql = `SELECT * FROM rooms ${whereSql} ORDER BY ${sortBy} ${sortDir}, id DESC`;

  const rows = await db.getAllAsync<RoomRow>(sql, params);
  return rows.map(rowToRoom);
}

export async function getTopRooms(db: SQLiteDatabase, limit = 3): Promise<Room[]> {
  const rows = await db.getAllAsync<RoomRow>(
    'SELECT * FROM rooms ORDER BY score DESC, id DESC LIMIT ?',
    [limit]
  );
  return rows.map(rowToRoom);
}

export async function getRoom(db: SQLiteDatabase, id: number): Promise<Room | null> {
  const row = await db.getFirstAsync<RoomRow>('SELECT * FROM rooms WHERE id = ?', [id]);
  return row ? rowToRoom(row) : null;
}

export async function countRooms(db: SQLiteDatabase): Promise<number> {
  const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM rooms');
  return row?.c ?? 0;
}

export async function createRoom(db: SQLiteDatabase, input: RoomInput): Promise<number> {
  const now = new Date().toISOString();
  const cols = [...EDITABLE_COLUMNS, 'created_at', 'updated_at'];
  const placeholders = cols.map(() => '?').join(', ');
  const values = [...editableValues(input), now, now];
  const result = await db.runAsync(
    `INSERT INTO rooms (${cols.join(', ')}) VALUES (${placeholders})`,
    values
  );
  return result.lastInsertRowId;
}

export async function updateRoom(
  db: SQLiteDatabase,
  id: number,
  input: RoomInput
): Promise<void> {
  const now = new Date().toISOString();
  const setSql = [...EDITABLE_COLUMNS.map((c) => `${c} = ?`), 'updated_at = ?'].join(', ');
  const values = [...editableValues(input), now, id];
  await db.runAsync(`UPDATE rooms SET ${setSql} WHERE id = ?`, values);
}

export async function deleteRoom(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM rooms WHERE id = ?', [id]);
}

export interface TravelResult {
  distanceKm: number;
  timeMin: number;
  srcLat: number;
  srcLng: number;
  workLat: number;
  workLng: number;
}

export async function updateRoomTravel(
  db: SQLiteDatabase,
  id: number,
  t: TravelResult
): Promise<void> {
  await db.runAsync(
    `UPDATE rooms SET
       travel_distance_km = ?, travel_time_min = ?,
       travel_src_lat = ?, travel_src_lng = ?,
       travel_work_lat = ?, travel_work_lng = ?
     WHERE id = ?`,
    [t.distanceKm, t.timeMin, t.srcLat, t.srcLng, t.workLat, t.workLng, id]
  );
}
