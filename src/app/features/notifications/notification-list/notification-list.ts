import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../services/notification.service';
import { NotificationResponse } from '../models/notification.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-notification-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-list.html',
  styleUrl: './notification-list.css'
})
export class NotificationList implements OnInit {
  notifications = signal<NotificationResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private notificationService: NotificationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  private get userId(): number | null {
    return this.authService.currentUser()?.userId ?? null;
  }

  loadNotifications(): void {
    if (!this.userId) return;
    this.loading.set(true);
    this.errorMessage.set(null);
    this.notificationService.byUser(this.userId).subscribe({
      next: (list) => {
        this.notifications.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load notifications.');
        this.loading.set(false);
      }
    });
  }

  markRead(id: number): void {
    this.notificationService.markRead(id).subscribe({
      next: () => {
        this.loadNotifications();
        if (this.userId) this.notificationService.refreshUnreadCount(this.userId);
      },
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to mark as read.')
    });
  }

  dismiss(id: number): void {
    this.notificationService.dismiss(id).subscribe({
      next: () => {
        this.loadNotifications();
        if (this.userId) this.notificationService.refreshUnreadCount(this.userId);
      },
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to dismiss.')
    });
  }

  deleteNotification(id: number): void {
    if (!confirm('Delete this notification?')) return;
    this.notificationService.delete(id).subscribe({
      next: () => {
        this.loadNotifications();
        if (this.userId) this.notificationService.refreshUnreadCount(this.userId);
      },
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete notification.')
    });
  }
}