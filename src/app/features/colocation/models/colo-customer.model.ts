export type KycStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type CustomerStatus = 'ACTIVE' | 'SUSPENDED' | 'EXITING';

export interface CustomerRequest {
  companyName: string;
  industrySegment: string;
  contactPerson: string;
  accountManagerId?: number | null;
  kycStatus?: KycStatus;
}

export interface CustomerResponse {
  customerId: number;
  companyName: string;
  industrySegment: string;
  contactPerson: string;
  accountManagerId: number | null;
  kycStatus: KycStatus;
  status: CustomerStatus;
}