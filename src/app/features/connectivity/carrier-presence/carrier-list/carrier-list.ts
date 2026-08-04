import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CarrierPresenceService } from '../../services/carrier-presence.service';
import { CarrierPresenceResponse } from '../../models/carrier-presence.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-carrier-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './carrier-list.html',
  styleUrl: './carrier-list.css'
})
export class CarrierList implements OnInit {
  carriers = signal<CarrierPresenceResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  isPrivileged = false;

  constructor(private carrierService: CarrierPresenceService, private authService: AuthService) {}

  ngOnInit(): void {
    this.isPrivileged = this.authService.hasRole('DCOPS_ENGINEER', 'ADMIN');
    this.loadCarriers();
  }

  loadCarriers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.carrierService.getAll().subscribe({
      next: (carriers) => {
        this.carriers.set(carriers);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load carriers.');
        this.loading.set(false);
      }
    });
  }

  deleteCarrier(id: number): void {
    if (!confirm('Delete this carrier presence?')) return;
    this.carrierService.delete(id).subscribe({
      next: () => this.loadCarriers(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete carrier.')
    });
  }
}