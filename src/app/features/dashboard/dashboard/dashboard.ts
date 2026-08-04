import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { WorkOrderService } from '../../workorders/services/work-order.service';
import { EnvironmentalIncidentService } from '../../environmental/services/environmental-incident.service';
import { ColoCustomerService } from '../../colocation/services/colo-customer.service';
import { ColoContractService } from '../../colocation/services/colo-contract.service';
import { NotificationService } from '../../notifications/services/notification.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  role;
  openWorkOrders = signal<number | null>(null);
  activeIncidents = signal<number | null>(null);
  totalCustomers = signal<number | null>(null);
  activeContracts = signal<number | null>(null);
  unreadNotifications = signal<number | null>(null);

  constructor(
    private authService: AuthService,
    private workOrderService: WorkOrderService,
    private incidentService: EnvironmentalIncidentService,
    private customerService: ColoCustomerService,
    private contractService: ColoContractService,
    private notificationService: NotificationService,
  ) {
    this.role = this.authService.role;
  }

  ngOnInit(): void {
    const role = this.role();
    const userId = this.authService.currentUser()?.userId;

    if (userId) {
      this.notificationService.byUser(userId, true).subscribe({
        next: (list) => this.unreadNotifications.set(list.length),
        error: () => {},
      });
    }

    if (role === 'COLO_CUSTOMER' || role === 'DCOPS_ENGINEER' || role === 'ADMIN') {
      const myCustomerId = role === 'COLO_CUSTOMER' ? this.authService.customerId() : undefined;
      this.workOrderService.search(myCustomerId ?? undefined, undefined, 'OPEN').subscribe({
        next: (list) => this.openWorkOrders.set(list.length),
        error: () => {},
      });
    }

    if (role === 'FACILITIES_ENGINEER' || role === 'DCOPS_ENGINEER' || role === 'ADMIN') {
      this.incidentService.search(undefined, 'ACTIVE').subscribe({
        next: (list) => this.activeIncidents.set(list.length),
        error: () => {},
      });
    }

    if (role === 'SALES_MANAGER' || role === 'ADMIN') {
      this.customerService.getAll().subscribe({
        next: (list) => this.totalCustomers.set(list.length),
        error: () => {},
      });
      this.contractService.search(undefined, 'ACTIVE').subscribe({
        next: (list) => this.activeContracts.set(list.length),
        error: () => {},
      });
    }
  }
}