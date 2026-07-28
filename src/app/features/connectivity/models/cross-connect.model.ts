export type ConnectionType = 'FIBRE' | 'COPPER' | 'COAXIAL' | 'DARK';
export type CrossConnectStatus = 'ORDERED' | 'PROVISIONED' | 'ACTIVE' | 'DECOMMISSIONED';

export interface CrossConnectRequest {
  customerId: number;
  rackId?: number | null;
  assetId?: number | null;
  connectionType: ConnectionType;
  portA: string;
  portZ: string;
  bandwidth: string;
  carrierId?: number | null;
  orderDate?: string | null;
  provisionedDate?: string | null;
  monthlyCost: number;
}

export interface CrossConnectResponse {
  crossConnectId: number;
  customerId: number;
  rackId: number | null;
  assetId: number | null;
  connectionType: ConnectionType;
  portA: string;
  portZ: string;
  bandwidth: string;
  carrierId: number | null;
  orderDate: string | null;
  provisionedDate: string | null;
  monthlyCost: number;
  status: CrossConnectStatus;
}