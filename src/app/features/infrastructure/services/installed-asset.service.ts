import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { InstalledAssetRequest, InstalledAssetResponse, AssetStatus } from '../models/installed-asset.model';

@Injectable({ providedIn: 'root' })
export class InstalledAssetService {
  private readonly baseUrl = `${environment.apiUrl}/infrastructure/assets`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<InstalledAssetResponse[]> {
    return this.http.get<InstalledAssetResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<InstalledAssetResponse> {
    return this.http.get<InstalledAssetResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: InstalledAssetRequest): Observable<InstalledAssetResponse> {
    return this.http.post<InstalledAssetResponse>(this.baseUrl, payload);
  }

  update(id: number, payload: InstalledAssetRequest): Observable<InstalledAssetResponse> {
    return this.http.put<InstalledAssetResponse>(`${this.baseUrl}/${id}`, payload);
  }

  changeStatus(id: number, status: AssetStatus): Observable<InstalledAssetResponse> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<InstalledAssetResponse>(`${this.baseUrl}/${id}/status`, null, { params });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(rackId?: number, customerId?: number, assetType?: string, status?: AssetStatus): Observable<InstalledAssetResponse[]> {
    let params = new HttpParams();
    if (rackId != null) params = params.set('rackId', rackId);
    if (customerId != null) params = params.set('customerId', customerId);
    if (assetType) params = params.set('assetType', assetType);
    if (status) params = params.set('status', status);
    return this.http.get<InstalledAssetResponse[]>(`${this.baseUrl}/search`, { params });
  }
}