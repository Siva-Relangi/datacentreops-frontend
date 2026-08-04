import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EnvironmentalReadingService } from '../../services/environmental-reading.service';
import { DataHallService } from '../../../infrastructure/services/data-hall.service';
import { DataHallResponse } from '../../../infrastructure/models/data-hall.model';

@Component({
  selector: 'app-reading-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reading-form.html',
  styleUrl: './reading-form.css',
})
export class ReadingForm implements OnInit {
  form: FormGroup;
  halls = signal<DataHallResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private readingService: EnvironmentalReadingService,
    private hallService: DataHallService,
    private router: Router,
  ) {
    this.form = this.fb.group({
      hallId: [null, [Validators.required]],
      sensorId: ['', [Validators.required]],
      readingType: ['', [Validators.required]],
      value: [null, [Validators.required, Validators.min(0.01)]],
      unit: ['', [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.hallService.getAll().subscribe({ next: (h) => this.halls.set(h), error: () => {} });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage.set('Please fill in all required fields correctly.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.readingService.create(this.form.getRawValue()).subscribe({
      next: (result) => {
        this.loading.set(false);
        if (result.status === 'CRITICAL') {
          this.successMessage.set(
            'Reading logged — CRITICAL threshold breached, an incident has been created automatically.',
          );
        } else {
          this.successMessage.set('Reading logged successfully.');
        }
        this.form.reset();
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to log reading.');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/environmental/readings']);
  }
}
