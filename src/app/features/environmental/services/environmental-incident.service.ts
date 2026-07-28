import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { EnvironmentalIncidentResponse, IncidentStatus } from '../models/environmental-incident.model';

@Injectable({ providedIn: 'root' })
export class EnvironmentalIncidentService {
  private readonly baseUrl = `${environment.apiUrl}/environmental/incidents`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<EnvironmentalIncidentResponse[]> {
    return this.http.get<EnvironmentalIncidentResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<EnvironmentalIncidentResponse> {
    return this.http.get<EnvironmentalIncidentResponse>(`${this.baseUrl}/${id}`);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  resolve(id: number): Observable<EnvironmentalIncidentResponse> {
    return this.http.patch<EnvironmentalIncidentResponse>(`${this.baseUrl}/${id}/resolve`, null);
  }

  search(hallId?: number, status?: IncidentStatus): Observable<EnvironmentalIncidentResponse[]> {
    let params = new HttpParams();
    if (hallId != null) params = params.set('hallId', hallId);
    if (status) params = params.set('status', status);
    return this.http.get<EnvironmentalIncidentResponse[]>(`${this.baseUrl}/search`, { params });
  }
}