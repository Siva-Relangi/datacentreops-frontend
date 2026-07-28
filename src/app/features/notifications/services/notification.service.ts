import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { NotificationResponse } from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly baseUrl = `${environment.apiUrl}/notifications`;

  readonly unreadCount = signal(0);

  constructor(private http: HttpClient) {}

  byUser(userId: number, unreadOnly = false): Observable<NotificationResponse[]> {
    const params = new HttpParams().set('unreadOnly', unreadOnly);
    return this.http.get<NotificationResponse[]>(`${this.baseUrl}/by-user/${userId}`, { params });
  }

  refreshUnreadCount(userId: number): void {
    this.byUser(userId, true).subscribe({
      next: (unread) => this.unreadCount.set(unread.length),
      error: () => {}
    });
  }

  markRead(id: number): Observable<NotificationResponse> {
    return this.http.patch<NotificationResponse>(`${this.baseUrl}/${id}/read`, null);
  }

  dismiss(id: number): Observable<NotificationResponse> {
    return this.http.patch<NotificationResponse>(`${this.baseUrl}/${id}/dismiss`, null);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}