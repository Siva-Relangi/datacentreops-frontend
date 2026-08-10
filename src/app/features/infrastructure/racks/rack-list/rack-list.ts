import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { RackService } from '../../services/rack.service';
import { RackResponse, RackStatus } from '../../models/rack.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-rack-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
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

  filterForm: FormGroup;

  constructor(
    private rackService: RackService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      hallId: [null],
      status: ['']
    });
  }

  ngOnInit(): void {
    this.isColoCustomer = this.authService.role() === 'COLO_CUSTOMER';
    this.isAdmin = this.authService.role() === 'ADMIN';

    const hallIdParam = this.route.snapshot.queryParamMap.get('hallId');
    this.hallId = hallIdParam ? Number(hallIdParam) : null;

    // Pre-fill the filter bar if we arrived here via "Racks" nav from a Hall row
    if (this.hallId) {
      this.filterForm.patchValue({ hallId: this.hallId });
    }

    this.loadRacks();
  }

  private get myCustomerId(): number | undefined {
    return this.isColoCustomer ? (this.authService.customerId() ?? undefined) : undefined;
  }

  loadRacks(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    if (this.isColoCustomer && !this.myCustomerId) {
      this.errorMessage.set('Your account is not linked to a company yet. Please contact your Admin.');
      this.loading.set(false);
      return;
    }

    const request$ = (this.hallId || this.myCustomerId)
      ? this.rackService.search(this.hallId ?? undefined, this.myCustomerId)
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

  applyFilter(): void {
    const { hallId, status } = this.filterForm.value;

    this.loading.set(true);
    this.errorMessage.set(null);

    this.rackService.search(hallId || undefined, this.myCustomerId, status || undefined).subscribe({
      next: (racks) => {
        this.racks.set(racks);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to filter racks.');
        this.loading.set(false);
      }
    });
  }

  clearFilter(): void {
    this.filterForm.reset({ hallId: null, status: '' });
    this.hallId = null;
    this.loadRacks();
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