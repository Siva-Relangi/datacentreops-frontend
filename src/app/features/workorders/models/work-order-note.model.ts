export type NoteType = 'ACTION' | 'OBSERVATION' | 'CUSTOMER_UPDATE' | 'ESCALATION_NOTE';

export interface WorkOrderNoteRequest {
  workOrderId: number;
  authorId?: number | null;
  noteText: string;
  noteType: NoteType;
}

export interface WorkOrderNoteResponse {
  noteId: number;
  workOrderId: number;
  authorId: number | null;
  noteText: string;
  noteType: NoteType;
  createdDate: string;
}