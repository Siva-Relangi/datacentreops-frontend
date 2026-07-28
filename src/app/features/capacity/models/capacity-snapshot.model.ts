export type SnapshotStatus = 'CURRENT' | 'HISTORICAL';

export interface CapacitySnapshotResponse {
  snapshotId: number;
  hallId: number;
  snapshotDate: string;
  totalRacks: number;
  allocatedRacks: number;
  totalPowerKW: number;
  allocatedPowerKW: number;
  coolingUsagePercent: number;
  spaceUtilisationPercent: number;
  powerUtilisationPercent: number;
  status: SnapshotStatus;
}