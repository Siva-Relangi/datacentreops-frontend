import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ContractRequest, ContractResponse, ContractStatus } from '../models/colo-contract.model';

@Injectable({ providedIn: 'root' })
export class ColoContractService {
  private readonly baseUrl = `${environment.apiUrl}/colocation/contracts`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ContractResponse[]> {
    return this.http.get<ContractResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<ContractResponse> {
    return this.http.get<ContractResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: ContractRequest): Observable<ContractResponse> {
    return this.http.post<ContractResponse>(this.baseUrl, payload);
  }

  update(id: number, payload: ContractRequest): Observable<ContractResponse> {
    return this.http.put<ContractResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(customerId?: number, status?: ContractStatus): Observable<ContractResponse[]> {
    let params = new HttpParams();
    if (customerId != null) params = params.set('customerId', customerId);
    if (status) params = params.set('status', status);
    return this.http.get<ContractResponse[]>(`${this.baseUrl}/search`, { params });
  }
}