import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CrossConnectService } from '../../services/cross-connect.service';
import { CrossConnectResponse, CrossConnectStatus } from '../../models/cross-connect.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-cross-connect-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cross-connect-list.html',
  styleUrl: './cross-connect-list.css'
})
export class CrossConnectList implements OnInit {
  crossConnects = signal<CrossConnectResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  isColoCustomer = false;
  isPrivileged = false;

  constructor(private crossConnectService: CrossConnectService, private authService: AuthService) {}

  ngOnInit(): void {  
    this.isColoCustomer = this.authService.role() === 'COLO_CUSTOMER';
    this.isPrivileged = this.authService.hasRole('DCOPS_ENGINEER', 'ADMIN');
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const myCustomerId = this.isColoCustomer ? this.authService.customerId() : undefined;

    if (this.isColoCustomer && !myCustomerId) {
      this.errorMessage.set('Your account is not linked to a company yet. Please contact your Admin.');
      this.loading.set(false);
      return;
    }

    const request$ = myCustomerId
      ? this.crossConnectService.search(myCustomerId)
      : this.crossConnectService.getAll();

    request$.subscribe({
      next: (list) => {
        this.crossConnects.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load cross-connects.');
        this.loading.set(false);
      }
    });
  }

  onStatusChange(item: CrossConnectResponse, newStatus: string): void {
    this.crossConnectService.changeStatus(item.crossConnectId, newStatus as CrossConnectStatus).subscribe({
      next: () => this.loadAll(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to update status.')
    });
  }

  deleteItem(id: number): void {
    if (!confirm('Delete this cross-connect?')) return;
    this.crossConnectService.delete(id).subscribe({
      next: () => this.loadAll(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete cross-connect.')
    });
  }
}