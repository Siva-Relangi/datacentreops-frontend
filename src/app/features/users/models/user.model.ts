export type Role = 'COLO_CUSTOMER' | 'DCOPS_ENGINEER' | 'FACILITIES_ENGINEER' | 'SALES_MANAGER' | 'COMPLIANCE_OFFICER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface UserRequest {
  name: string;
  email: string;
  password?: string;
  role: Role;
  phone?: string | null;
  organisationId?: number | null;
  dataCentreId?: number | null;
  status?: UserStatus;
  customerId?: number | null;
}

export interface UserResponse {
  userId: number;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
  phone: string | null;
  organisationId: number | null;
  dataCentreId: number | null;
  customerId: number | null;
}