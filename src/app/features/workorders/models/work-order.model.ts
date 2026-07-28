export type WorkOrderType = 'REMOTE_HANDS' | 'SMART_HANDS' | 'EQUIPMENT_INSTALL' | 'EQUIPMENT_DECOMMISSION' | 'MEDIA_ESCORT' | 'INSPECTION';
export type WorkOrderPriority = 'STANDARD' | 'URGENT' | 'EMERGENCY';
export type WorkOrderStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface WorkOrderRequest {
  customerId: number;
  rackId?: number | null;
  incidentId?: number | null;
  assetId?: number | null;
  requestType: WorkOrderType;
  description: string;
  priority?: WorkOrderPriority;
  requestedById: number;
}

export interface WorkOrderResponse {
  workOrderId: number;
  customerId: number;
  rackId: number | null;
  assetId: number | null;
  incidentId: number | null;
  requestType: WorkOrderType;
  description: string;
  priority: WorkOrderPriority;
  requestedById: number;
  assignedEngineerId: number | null;
  requestedDate: string;
  completionDate: string | null;
  status: WorkOrderStatus;
}