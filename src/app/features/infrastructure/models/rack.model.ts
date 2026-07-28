export type RackStatus = 'AVAILABLE' | 'ALLOCATED' | 'RESERVED' | 'MAINTENANCE';

export interface RackRequest {
  hallId: number;
  rackLabel: string;
  totalU: number;
  maxPowerKW: number;
}

export interface RackResponse {
  rackId: number;
  hallId: number;
  rackLabel: string;
  totalU: number;
  usedU: number;
  availableU: number;
  maxPowerKW: number;
  allocatedPowerKW: number;
  customerId: number | null;
  status: RackStatus;
}