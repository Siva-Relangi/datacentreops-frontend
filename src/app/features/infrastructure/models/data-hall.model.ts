export type HallStatus = 'OPERATIONAL' | 'MAINTENANCE' | 'DECOMMISSIONED';

export interface DataHallRequest {
  dataCentreId: number;
  hallName: string;
  totalRacks: number;
  totalPowerKW: number;
  coolingCapacityKW: number;
  tierLevel: string;
}

export interface DataHallResponse {
  hallId: number;
  dataCentreId: number;
  hallName: string;
  totalRacks: number;
  totalPowerKW: number;
  coolingCapacityKW: number;
  tierLevel: string;
  status: HallStatus;
}