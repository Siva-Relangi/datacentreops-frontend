import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CapacitySnapshotService } from '../services/capacity-snapshot.service';
import { CapacitySnapshotResponse } from '../models/capacity-snapshot.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-capacity-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './capacity-dashboard.html',
  styleUrl: './capacity-dashboard.css'
})
export class CapacityDashboard implements OnInit {
  snapshots = signal<CapacitySnapshotResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(private snapshotService: CapacitySnapshotService) {}

  ngOnInit(): void {
    this.loadSnapshots();
  }

  loadSnapshots(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.snapshotService.getAll().subscribe({
      next: (snapshots) => {
        this.snapshots.set(snapshots);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load capacity data.');
        this.loading.set(false);
      }
    });
  }

  barClass(percent: number): string {
    if (percent >= 90) return 'bg-danger';
    if (percent >= 70) return 'bg-warning';
    return 'bg-success';
  }
}