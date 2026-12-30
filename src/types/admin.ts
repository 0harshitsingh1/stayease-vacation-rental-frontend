export interface HotelReport {
  bookingCount: number;
  /** Note: backend names total revenue `totalCount`. */
  totalCount: number;
  avgRevenue: number;
}

export interface RoomInventoryItem {
  id: number;
  date: string;
  bookedCount: number;
  reservedCount: number;
  totalCount: number;
  surgeFactor: number;
  price: number;
  closed: boolean;
}

export interface UpdateRoomInventoryRequest {
  startDate: string;
  endDate: string;
  surgeFactor: number;
  closed: boolean;
}
