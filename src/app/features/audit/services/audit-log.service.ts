import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuditLogResponse, EntityType } from '../models/audit-log.model';

@Injectable({ providedIn: 'root' })
export class AuditLogService {
  private readonly baseUrl = `${environment.apiUrl}/iam/audit-logs`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<AuditLogResponse[]> {
    return this.http.get<AuditLogResponse[]>(this.baseUrl);
  }

  byEntity(entityType: EntityType, recordId: number): Observable<AuditLogResponse[]> {
    const params = new HttpParams().set('entityType', entityType).set('recordId', recordId);
    return this.http.get<AuditLogResponse[]>(`${this.baseUrl}/by-entity`, { params });
  }
}