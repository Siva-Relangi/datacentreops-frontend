import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { RackService } from '../../services/rack.service';
import { RackResponse, RackStatus } from '../../models/rack.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-rack-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './rack-list.html',
  styleUrl: './rack-list.css'
})
export class RackList implements OnInit {
  racks = signal<RackResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  hallId: number | null = null;
  isColoCustomer = false;
  isAdmin = false;

  constructor(
    private rackService: RackService,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.isColoCustomer = this.authService.role() === 'COLO_CUSTOMER';
    this.isAdmin = this.authService.role() === 'ADMIN';
    const hallIdParam = this.route.snapshot.queryParamMap.get('hallId');
    this.hallId = hallIdParam ? Number(hallIdParam) : null;
    this.loadRacks();
  }

  loadRacks(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const myCustomerId = this.isColoCustomer ? this.authService.customerId() : undefined;

    if (this.isColoCustomer && !myCustomerId) {
      this.errorMessage.set('Your account is not linked to a company yet. Please contact your Admin.');
      this.loading.set(false);
      return;
    }

    const request$ = (this.hallId || myCustomerId)
      ? this.rackService.search(this.hallId ?? undefined, myCustomerId ?? undefined)
      : this.rackService.getAll();

    request$.subscribe({
      next: (racks) => {
        this.racks.set(racks);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load racks.');
        this.loading.set(false);
      }
    });
  }

  onStatusChange(rack: RackResponse, newStatus: string): void {
    this.rackService.changeStatus(rack.rackId, newStatus as RackStatus).subscribe({
      next: () => this.loadRacks(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to update status.')
    });
  }

  deleteRack(id: number): void {
    if (!confirm('Delete this rack?')) return;
    this.rackService.delete(id).subscribe({
      next: () => this.loadRacks(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete rack.')
    });
  }
}