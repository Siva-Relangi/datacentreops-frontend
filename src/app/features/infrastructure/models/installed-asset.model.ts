export type AssetStatus = 'ACTIVE' | 'MAINTENANCE' | 'DECOMMISSIONED';

export interface InstalledAssetRequest {
  rackId: number;
  customerId?: number | null;
  assetType: string;
  make?: string;
  model?: string;
  serialNumber: string;
  unitPosition?: number | null;
  unitHeight?: number | null;
  powerDrawW?: number | null;
  installedDate?: string | null; // 'YYYY-MM-DD'
}

export interface InstalledAssetResponse {
  assetId: number;
  rackId: number;
  customerId: number | null;
  assetType: string;
  make: string | null;
  model: string | null;
  serialNumber: string;
  unitPosition: number | null;
  unitHeight: number | null;
  powerDrawW: number | null;
  installedDate: string | null;
  status: AssetStatus;
}