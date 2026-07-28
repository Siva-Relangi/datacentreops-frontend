import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AllocationRequest, AllocationResponse } from '../models/allocation.model';

@Injectable({ providedIn: 'root' })
export class AllocationService {
  private readonly baseUrl = `${environment.apiUrl}/allocation`;

  constructor(private http: HttpClient) {}

  allocateRacks(payload: AllocationRequest): Observable<AllocationResponse> {
    return this.http.post<AllocationResponse>(`${this.baseUrl}/racks`, payload);
  }
}