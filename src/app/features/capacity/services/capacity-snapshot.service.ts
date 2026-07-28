import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CapacitySnapshotResponse } from '../models/capacity-snapshot.model';

@Injectable({ providedIn: 'root' })
export class CapacitySnapshotService {
  private readonly baseUrl = `${environment.apiUrl}/capacity/snapshots`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CapacitySnapshotResponse[]> {
    return this.http.get<CapacitySnapshotResponse[]>(this.baseUrl);
  }

  getByHall(hallId: number): Observable<CapacitySnapshotResponse> {
    return this.http.get<CapacitySnapshotResponse>(`${this.baseUrl}/${hallId}`);
  }
}