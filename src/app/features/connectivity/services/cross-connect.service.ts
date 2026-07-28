import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CrossConnectRequest, CrossConnectResponse, CrossConnectStatus } from '../models/cross-connect.model';

@Injectable({ providedIn: 'root' })
export class CrossConnectService {
  private readonly baseUrl = `${environment.apiUrl}/connectivity/cross-connects`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CrossConnectResponse[]> {
    return this.http.get<CrossConnectResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<CrossConnectResponse> {
    return this.http.get<CrossConnectResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: CrossConnectRequest): Observable<CrossConnectResponse> {
    return this.http.post<CrossConnectResponse>(this.baseUrl, payload);
  }

  update(id: number, payload: CrossConnectRequest): Observable<CrossConnectResponse> {
    return this.http.put<CrossConnectResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  changeStatus(id: number, status: CrossConnectStatus): Observable<CrossConnectResponse> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<CrossConnectResponse>(`${this.baseUrl}/${id}/status`, null, { params });
  }

  search(customerId?: number, status?: CrossConnectStatus): Observable<CrossConnectResponse[]> {
    let params = new HttpParams();
    if (customerId != null) params = params.set('customerId', customerId);
    if (status) params = params.set('status', status);
    return this.http.get<CrossConnectResponse[]>(`${this.baseUrl}/search`, { params });
  }
}