import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { WorkOrderNoteRequest, WorkOrderNoteResponse } from '../models/work-order-note.model';

@Injectable({ providedIn: 'root' })
export class WorkOrderNoteService {
  private readonly baseUrl = `${environment.apiUrl}/work-order-notes`;

  constructor(private http: HttpClient) {}

  create(payload: WorkOrderNoteRequest): Observable<WorkOrderNoteResponse> {
    return this.http.post<WorkOrderNoteResponse>(this.baseUrl, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  byWorkOrder(workOrderId: number): Observable<WorkOrderNoteResponse[]> {
    return this.http.get<WorkOrderNoteResponse[]>(`${this.baseUrl}/by-work-order/${workOrderId}`);
  }
}