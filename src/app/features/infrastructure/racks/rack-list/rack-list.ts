import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { RackService } from '../../services/rack.service';
import { RackResponse } from '../../models/rack.model';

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

  constructor(private rackService: RackService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const hallIdParam = this.route.snapshot.queryParamMap.get('hallId');
    this.hallId = hallIdParam ? Number(hallIdParam) : null;
    this.loadRacks();
  }

  loadRacks(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const request$ = this.hallId
      ? this.rackService.search(this.hallId)
      : this.rackService.getAll();

    request$.subscribe({
      next: (racks) => {
        this.racks.set(racks);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load racks.');
        this.loading.set(false);
      }
    });
  }

  onStatusChange(rack: RackResponse, newStatus: string): void {
    this.rackService.changeStatus(rack.rackId, newStatus as any).subscribe({
      next: () => this.loadRacks(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to update status.')
    });
  }
  
  deleteRack(id: number): void {
    if (!confirm('Delete this rack?')) return;
    this.rackService.delete(id).subscribe({
      next: () => this.loadRacks(),
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to delete rack.');
      } 
    });
  }
}