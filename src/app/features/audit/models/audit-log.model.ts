export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'REGISTER' | 'ASSIGN' | 'ALLOCATE' | 'STATUS_CHANGE';
export type EntityType = 'USER' | 'WORK_ORDER' | 'DATA_HALL' | 'RACK' | 'ASSET' | 'CUSTOMER' | 'NOTIFICATION' | 'ENVIRONMENTAL' | 'CAPACITY' | 'CONNECTIVITY';

export interface AuditLogResponse {
  auditId: number;
  action: AuditAction;
  entityType: EntityType;
  recordId: number;
  timestamp: string;
}