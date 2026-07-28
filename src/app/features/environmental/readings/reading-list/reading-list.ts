import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EnvironmentalReadingService } from '../../services/environmental-reading.service';
import { EnvironmentalReadingResponse } from '../../models/environmental-reading.model';

@Component({
  selector: 'app-reading-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './reading-list.html',
  styleUrl: './reading-list.css'
})
export class ReadingList implements OnInit {
  readings = signal<EnvironmentalReadingResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(private readingService: EnvironmentalReadingService) {}

  ngOnInit(): void {
    this.loadReadings();
  }

  loadReadings(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.readingService.getAll().subscribe({
      next: (readings) => {
        this.readings.set(readings);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load readings.');
        this.loading.set(false);
      }
    });
  }

  deleteReading(id: number): void {
    if (!confirm('Delete this reading?')) return;
    this.readingService.delete(id).subscribe({
      next: () => this.loadReadings(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete reading.')
    });
  }
}