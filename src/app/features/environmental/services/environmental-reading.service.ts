import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { EnvironmentalReadingRequest, EnvironmentalReadingResponse, ReadingType, ReadingStatus } from '../models/environmental-reading.model';

@Injectable({ providedIn: 'root' })
export class EnvironmentalReadingService {
  private readonly baseUrl = `${environment.apiUrl}/environmental/readings`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<EnvironmentalReadingResponse[]> {
    return this.http.get<EnvironmentalReadingResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<EnvironmentalReadingResponse> {
    return this.http.get<EnvironmentalReadingResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: EnvironmentalReadingRequest): Observable<EnvironmentalReadingResponse> {
    return this.http.post<EnvironmentalReadingResponse>(this.baseUrl, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(hallId?: number, readingType?: ReadingType, status?: ReadingStatus): Observable<EnvironmentalReadingResponse[]> {
    let params = new HttpParams();
    if (hallId != null) params = params.set('hallId', hallId);
    if (readingType) params = params.set('readingType', readingType);
    if (status) params = params.set('status', status);
    return this.http.get<EnvironmentalReadingResponse[]>(`${this.baseUrl}/search`, { params });
  }
}