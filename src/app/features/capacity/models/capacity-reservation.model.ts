export type ReservationStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

export interface CapacityReservationResponse {
  reservationId: number;
  customerId: number;
  hallId: number;
  reservedU: number;
  reservedPowerKW: number;
  reservationDate: string | null;
  expiryDate: string | null;
  status: ReservationStatus;
}