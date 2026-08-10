import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { DataHallService } from '../../services/data-hall.service';
import { DataHallResponse, HallStatus } from '../../models/data-hall.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-data-hall-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './data-hall-list.html',
  styleUrl: './data-hall-list.css'
})
export class DataHallList implements OnInit {
  dataHalls = signal<DataHallResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  isAdmin = false;

  filterForm: FormGroup;

  constructor(
    private dataHallService: DataHallService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      dataCentreId: [null],
      status: ['']
    });
  }

  ngOnInit(): void {
    this.isAdmin = this.authService.role() === 'ADMIN';
    this.loadHalls();
  }

  loadHalls(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.dataHallService.getAll().subscribe({
      next: (halls) => {
        this.dataHalls.set(halls);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load data halls.');
        this.loading.set(false);
      }
    });
  }

  applyFilter(): void {
    const { dataCentreId, status } = this.filterForm.value;

    this.loading.set(true);
    this.errorMessage.set(null);

    this.dataHallService.search(dataCentreId || undefined, status || undefined).subscribe({
      next: (halls) => {
        this.dataHalls.set(halls);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to filter data halls.');
        this.loading.set(false);
      }
    });
  }

  clearFilter(): void {
    this.filterForm.reset({ dataCentreId: null, status: '' });
    this.loadHalls();
  }

  onStatusChange(hall: DataHallResponse, newStatus: string): void {
    this.dataHallService.changeStatus(hall.hallId, newStatus as HallStatus).subscribe({
      next: () => this.loadHalls(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to update status.')
    });
  }

  deleteHall(id: number): void {
    if (!confirm('Delete this data hall?')) return;
    this.dataHallService.delete(id).subscribe({
      next: () => this.loadHalls(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete data hall.')
    });
  }
}