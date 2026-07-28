import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EnvironmentalIncidentService } from '../../services/environmental-incident.service';
import { EnvironmentalIncidentResponse } from '../../models/environmental-incident.model';

@Component({
  selector: 'app-incident-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './incident-list.html',
  styleUrl: './incident-list.css'
})
export class IncidentList implements OnInit {
  incidents = signal<EnvironmentalIncidentResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(private incidentService: EnvironmentalIncidentService) {}

  ngOnInit(): void {
    this.loadIncidents();
  }

  loadIncidents(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.incidentService.getAll().subscribe({
      next: (incidents) => {
        this.incidents.set(incidents);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load incidents.');
        this.loading.set(false);
      }
    });
  }

  resolveIncident(id: number): void {
    this.incidentService.resolve(id).subscribe({
      next: () => this.loadIncidents(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to resolve incident.')
    });
  }

  deleteIncident(id: number): void {
    if (!confirm('Delete this incident?')) return;
    this.incidentService.delete(id).subscribe({
      next: () => this.loadIncidents(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete incident.')
    });
  }
}