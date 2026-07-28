import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { RackRequest, RackResponse, RackStatus } from '../models/rack.model';

@Injectable({ providedIn: 'root' })
export class RackService {
  private readonly baseUrl = `${environment.apiUrl}/infrastructure/racks`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<RackResponse[]> {
    return this.http.get<RackResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<RackResponse> {
    return this.http.get<RackResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: RackRequest): Observable<RackResponse> {
    return this.http.post<RackResponse>(this.baseUrl, payload);
  }

  update(id: number, payload: RackRequest): Observable<RackResponse> {
    return this.http.put<RackResponse>(`${this.baseUrl}/${id}`, payload);
  }

  changeStatus(id: number, status: RackStatus): Observable<RackResponse> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<RackResponse>(`${this.baseUrl}/${id}/status`, null, { params });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(hallId?: number, customerId?: number, status?: RackStatus): Observable<RackResponse[]> {
    let params = new HttpParams();
    if (hallId != null) params = params.set('hallId', hallId);
    if (customerId != null) params = params.set('customerId', customerId);
    if (status) params = params.set('status', status);
    return this.http.get<RackResponse[]>(`${this.baseUrl}/search`, { params });
  }
}