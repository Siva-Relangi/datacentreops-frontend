import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CrossConnectService } from '../../services/cross-connect.service';
import { CrossConnectResponse, CrossConnectStatus } from '../../models/cross-connect.model';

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

  constructor(private crossConnectService: CrossConnectService) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.crossConnectService.getAll().subscribe({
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