import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { WorkOrderRequest, WorkOrderResponse, WorkOrderStatus } from '../models/work-order.model';

@Injectable({ providedIn: 'root' })
export class WorkOrderService {
  private readonly baseUrl = `${environment.apiUrl}/work-orders`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<WorkOrderResponse[]> {
    return this.http.get<WorkOrderResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<WorkOrderResponse> {
    return this.http.get<WorkOrderResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: WorkOrderRequest): Observable<WorkOrderResponse> {
    return this.http.post<WorkOrderResponse>(this.baseUrl, payload);
  }

  update(id: number, payload: WorkOrderRequest): Observable<WorkOrderResponse> {
    return this.http.put<WorkOrderResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(customerId?: number, engineerId?: number, status?: WorkOrderStatus): Observable<WorkOrderResponse[]> {
    let params = new HttpParams();
    if (customerId != null) params = params.set('customerId', customerId);
    if (engineerId != null) params = params.set('engineerId', engineerId);
    if (status) params = params.set('status', status);
    return this.http.get<WorkOrderResponse[]>(`${this.baseUrl}/search`, { params });
  }

  assign(id: number, engineerId: number): Observable<WorkOrderResponse> {
    const params = new HttpParams().set('engineerId', engineerId);
    return this.http.patch<WorkOrderResponse>(`${this.baseUrl}/${id}/assign`, null, { params });
  }

  changeStatus(id: number, status: WorkOrderStatus): Observable<WorkOrderResponse> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<WorkOrderResponse>(`${this.baseUrl}/${id}/status`, null, { params });
  }
}