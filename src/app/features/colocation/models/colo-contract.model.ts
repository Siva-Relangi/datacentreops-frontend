export type ContractType = 'RACK' | 'POWER' | 'MIXED';
export type ContractStatus = 'ACTIVE' | 'ALLOCATED' | 'SUSPENDED' | 'EXPIRED' | 'TERMINATED';

export interface ContractRequest {
  customerId: number;
  contractType: ContractType;
  allocatedRacks: number;
  powerCommittedKW: number;
  monthlyCost: number;
  contractStart?: string | null; // 'YYYY-MM-DD'
  contractEnd?: string | null;
  slaTier: string;
}

export interface ContractResponse {
  contractId: number;
  customerId: number;
  contractType: ContractType;
  allocatedRacks: number;
  powerCommittedKW: number;
  monthlyCost: number;
  contractStart: string | null;
  contractEnd: string | null;
  slaTier: string;
  status: ContractStatus;
}