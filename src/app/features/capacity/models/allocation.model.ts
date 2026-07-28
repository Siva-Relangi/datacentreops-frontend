export interface AllocationRequest {
  contractId: number;
  hallId: number;
  userId: number;
}

export interface AllocationResponse {
  customerId: number;
  contractId: number;
  allocatedRacks: number;
  allocatedPowerKW: number;
  message: string;
}