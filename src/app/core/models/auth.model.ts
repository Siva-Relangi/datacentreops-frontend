export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
  organisationId?: number;
  dataCentreId?: number;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  userId: number;
  email: string;
  role: Role;
  customerId: number | null;
}

export type Role =
  | 'COLO_CUSTOMER'
  | 'DCOPS_ENGINEER'
  | 'FACILITIES_ENGINEER'
  | 'SALES_MANAGER'
  | 'COMPLIANCE_OFFICER'
  | 'ADMIN';