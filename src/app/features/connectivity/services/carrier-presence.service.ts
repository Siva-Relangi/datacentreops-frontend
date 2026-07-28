import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CarrierPresenceRequest, CarrierPresenceResponse, CarrierStatus } from '../models/carrier-presence.model';

@Injectable({ providedIn: 'root' })
export class CarrierPresenceService {
  private readonly baseUrl = `${environment.apiUrl}/connectivity/carrier-presence`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CarrierPresenceResponse[]> {
    return this.http.get<CarrierPresenceResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<CarrierPresenceResponse> {
    return this.http.get<CarrierPresenceResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: CarrierPresenceRequest): Observable<CarrierPresenceResponse> {
    return this.http.post<CarrierPresenceResponse>(this.baseUrl, payload);
  }

  update(id: number, payload: CarrierPresenceRequest): Observable<CarrierPresenceResponse> {
    return this.http.put<CarrierPresenceResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(dataCentreId?: number, status?: CarrierStatus): Observable<CarrierPresenceResponse[]> {
    let params = new HttpParams();
    if (dataCentreId != null) params = params.set('dataCentreId', dataCentreId);
    if (status) params = params.set('status', status);
    return this.http.get<CarrierPresenceResponse[]>(`${this.baseUrl}/search`, { params });
  }
}