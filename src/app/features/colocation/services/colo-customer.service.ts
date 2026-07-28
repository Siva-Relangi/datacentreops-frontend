import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CustomerRequest, CustomerResponse, CustomerStatus } from '../models/colo-customer.model';

@Injectable({ providedIn: 'root' })
export class ColoCustomerService {
  private readonly baseUrl = `${environment.apiUrl}/colocation/customers`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CustomerResponse[]> {
    return this.http.get<CustomerResponse[]>(this.baseUrl);
  }

  getById(id: number): Observable<CustomerResponse> {
    return this.http.get<CustomerResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: CustomerRequest): Observable<CustomerResponse> {
    return this.http.post<CustomerResponse>(this.baseUrl, payload);
  }

  update(id: number, payload: CustomerRequest): Observable<CustomerResponse> {
    return this.http.put<CustomerResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  search(status?: CustomerStatus, accountManagerId?: number): Observable<CustomerResponse[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    if (accountManagerId != null) params = params.set('accountManagerId', accountManagerId);
    return this.http.get<CustomerResponse[]>(`${this.baseUrl}/search`, { params });
  }
}