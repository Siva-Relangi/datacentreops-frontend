import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CapacityReservationResponse, ReservationStatus } from '../models/capacity-reservation.model';

@Injectable({ providedIn: 'root' })
export class CapacityReservationService {
  private readonly baseUrl = `${environment.apiUrl}/capacity/reservations`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CapacityReservationResponse[]> {
    return this.http.get<CapacityReservationResponse[]>(this.baseUrl);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(customerId?: number, hallId?: number, status?: ReservationStatus): Observable<CapacityReservationResponse[]> {
    let params = new HttpParams();
    if (customerId != null) params = params.set('customerId', customerId);
    if (hallId != null) params = params.set('hallId', hallId);
    if (status) params = params.set('status', status);
    return this.http.get<CapacityReservationResponse[]>(`${this.baseUrl}/search`, { params });
  }
}