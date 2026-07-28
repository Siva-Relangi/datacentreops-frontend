export type Role = 'COLO_CUSTOMER' | 'DCOPS_ENGINEER' | 'FACILITIES_ENGINEER' | 'SALES_MANAGER' | 'COMPLIANCE_OFFICER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface UserRequest {
  name: string;
  email: string;
  password?: string; // required on create, optional on edit (leave blank to keep existing)
  role: Role;
  phone?: string | null;
  organisationId?: number | null;
  dataCentreId?: number | null;
  status?: UserStatus; // only applied if present (edit mode)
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
}