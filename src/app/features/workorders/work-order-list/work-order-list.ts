import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { WorkOrderService } from '../services/work-order.service';
import { WorkOrderResponse, WorkOrderStatus } from '../models/work-order.model';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../users/services/user.service';
import { UserResponse } from '../../users/models/user.model';

@Component({
  selector: 'app-work-order-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './work-order-list.html',
  styleUrl: './work-order-list.css'
})
export class WorkOrderList implements OnInit {
  workOrders = signal<WorkOrderResponse[]>([]);
  engineers = signal<UserResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  isColoCustomer = false;

  role!: () => string | null;

  constructor(
    private workOrderService: WorkOrderService,
    private authService: AuthService,
    private userService: UserService
  ) {
    this.role = this.authService.role;
  }

  ngOnInit(): void {
    this.isColoCustomer = this.authService.role() === 'COLO_CUSTOMER';
    this.loadWorkOrders();
    if (this.isAdmin()) {
      this.userService.search('DCOPS_ENGINEER').subscribe({
        next: (users) => this.engineers.set(users),
        error: () => {} // non-critical; assign dropdown just stays empty
      });
    }
  }

  loadWorkOrders(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const myCustomerId = this.isColoCustomer ? this.authService.customerId() : undefined;

    if (this.isColoCustomer && !myCustomerId) {
      this.errorMessage.set('Your account is not linked to a company yet. Please contact your Admin.');
      this.loading.set(false);
      return;
    }

    const request$ = myCustomerId
      ? this.workOrderService.search(myCustomerId)
      : this.workOrderService.getAll();

    request$.subscribe({
      next: (orders) => {
        this.workOrders.set(orders);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load work orders.');
        this.loading.set(false);
      }
    });
  }

  isAdmin(): boolean {
    return this.role() === 'ADMIN';
  }

  canManage(): boolean {
    return this.role() === 'DCOPS_ENGINEER' || this.role() === 'ADMIN';
  }

  onAssign(order: WorkOrderResponse, engineerId: string): void {
    if (!engineerId) return;
    this.workOrderService.assign(order.workOrderId, Number(engineerId)).subscribe({
      next: () => this.loadWorkOrders(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to assign work order.')
    });
  }

  onStatusChange(order: WorkOrderResponse, newStatus: string): void {
    this.workOrderService.changeStatus(order.workOrderId, newStatus as WorkOrderStatus).subscribe({
      next: () => this.loadWorkOrders(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to update status.')
    });
  }

  deleteOrder(id: number): void {
    if (!confirm('Delete this work order?')) return;
    this.workOrderService.delete(id).subscribe({
      next: () => this.loadWorkOrders(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete work order.')
    });
  }
}