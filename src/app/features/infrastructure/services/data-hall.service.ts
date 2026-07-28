import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DataHallRequest, DataHallResponse, HallStatus } from '../models/data-hall.model';

@Injectable({ providedIn: 'root' })
export class DataHallService {
  private readonly baseUrl = `${environment.apiUrl}/infrastructure/data-halls`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<DataHallResponse[]> {
    return this.http.get<DataHallResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<DataHallResponse> {
    return this.http.get<DataHallResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: DataHallRequest): Observable<DataHallResponse> {
    return this.http.post<DataHallResponse>(this.baseUrl, payload);
  }

  update(id: number, payload: DataHallRequest): Observable<DataHallResponse> {
    return this.http.put<DataHallResponse>(`${this.baseUrl}/${id}`, payload);
  }

  changeStatus(id: number, status: HallStatus): Observable<DataHallResponse> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<DataHallResponse>(`${this.baseUrl}/${id}/status`, null, { params });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(dataCentreId?: number, status?: HallStatus): Observable<DataHallResponse[]> {
    let params = new HttpParams();
    if (dataCentreId != null) params = params.set('dataCentreId', dataCentreId);
    if (status) params = params.set('status', status);
    return this.http.get<DataHallResponse[]>(`${this.baseUrl}/search`, { params });
  }
}