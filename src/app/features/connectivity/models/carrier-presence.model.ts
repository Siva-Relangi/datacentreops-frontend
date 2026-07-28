export type ServiceType = 'INTERNET' | 'MPLS' | 'DIA' | 'CLOUD_ON_RAMP' | 'WDM';
export type CarrierStatus = 'ACTIVE' | 'INACTIVE';

export interface CarrierPresenceRequest {
  carrierName: string;
  serviceType: ServiceType;
  dataCentreId: number;
  mmrCabinetId?: string | null;
}

export interface CarrierPresenceResponse {
  carrierId: number;
  carrierName: string;
  serviceType: ServiceType;
  dataCentreId: number;
  mmrCabinetId: string | null;
  status: CarrierStatus;
}