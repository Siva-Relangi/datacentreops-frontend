import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CapacityReservationService } from '../services/capacity-reservation.service';
import { AllocationService } from '../services/allocation.service';
import { CapacityReservationResponse } from '../models/capacity-reservation.model';
import { DataHallService } from '../../infrastructure/services/data-hall.service';
import { DataHallResponse } from '../../infrastructure/models/data-hall.model';
import { ColoContractService } from '../../colocation/services/colo-contract.service';
import { ContractResponse } from '../../colocation/models/colo-contract.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-capacity-reservations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './capacity-reservations.html',
  styleUrl: './capacity-reservations.css',
})
export class CapacityReservations implements OnInit {
  reservations = signal<CapacityReservationResponse[]>([]);
  halls = signal<DataHallResponse[]>([]);
  contracts = signal<ContractResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  allocationResult = signal<string | null>(null);

  canSeeContractDropdown = false;
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private reservationService: CapacityReservationService,
    private allocationService: AllocationService,
    private hallService: DataHallService,
    private contractService: ColoContractService,
    private authService: AuthService,
  ) {
    this.form = this.fb.group({
      contractId: [null, [Validators.required]],
      hallId: [null, [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.canSeeContractDropdown = this.authService.hasRole('ADMIN', 'DCOPS_ENGINEER');
    this.loadReservations();

    this.hallService.getAll().subscribe({
      next: (halls) => this.halls.set(halls),
      error: () => {},
    });

    if (this.canSeeContractDropdown) {
      this.contractService.search(undefined, 'ACTIVE').subscribe({
        next: (contracts) => this.contracts.set(contracts),
        error: () => {},
      });
    }
  }

  loadReservations(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.reservationService.getAll().subscribe({
      next: (res) => {
        this.reservations.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load reservations.');
        this.loading.set(false);
      },
    });
  }

  deleteReservation(id: number): void {
    this.reservationService.delete(id).subscribe({
      next: () => this.loadReservations(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete reservation.'),
    });
  }

  allocate(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Please select both a contract and a data hall.');
      return;
    }

    const currentUser = this.authService.currentUser();
    if (!currentUser) return;

    this.allocationResult.set(null);
    this.errorMessage.set(null);

    const payload = {
      contractId: this.form.value.contractId,
      hallId: this.form.value.hallId,
      userId: currentUser.userId,
    };

    this.allocationService.allocateRacks(payload).subscribe({
      next: (result) => {
        this.allocationResult.set(result.message);
        this.form.reset();
        this.loadReservations();
      },
      error: (err) => this.errorMessage.set(err.error?.message || 'Allocation failed.'),
    });
  }
}
