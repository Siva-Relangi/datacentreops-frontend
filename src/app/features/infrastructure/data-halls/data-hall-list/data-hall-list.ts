import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DataHallService } from '../../services/data-hall.service';
import { DataHallResponse } from '../../models/data-hall.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-data-hall-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './data-hall-list.html',
  styleUrl: './data-hall-list.css'
})
export class DataHallList implements OnInit {
  dataHalls = signal<DataHallResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  isAdmin = false;

  constructor(private dataHallService: DataHallService, private authService: AuthService) {}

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

  onStatusChange(hall: DataHallResponse, newStatus: string): void {
    this.dataHallService.changeStatus(hall.hallId, newStatus as any).subscribe({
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