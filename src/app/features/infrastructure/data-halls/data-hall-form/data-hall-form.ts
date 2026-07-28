import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DataHallService } from '../../services/data-hall.service';

@Component({
  selector: 'app-data-hall-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './data-hall-form.html',
  styleUrl: './data-hall-form.css'
})
export class DataHallForm implements OnInit {
  form: FormGroup;
  hallId: number | null = null;
  isEditMode = false;

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private dataHallService: DataHallService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      dataCentreId: [null, [Validators.required]],
      hallName: ['', [Validators.required]],
      totalRacks: [null, [Validators.required, Validators.min(1)]],
      totalPowerKW: [null, [Validators.required, Validators.min(0.1)]],
      coolingCapacityKW: [null, [Validators.required, Validators.min(0.1)]],
      tierLevel: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.hallId = Number(idParam);
      this.loadHall(this.hallId);
    }
  }

  private loadHall(id: number): void {
    this.loading.set(true);
    this.dataHallService.getById(id).subscribe({
      next: (hall) => {
        this.form.patchValue(hall);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load data hall.');
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    const payload = this.form.getRawValue();

    const request$ = this.isEditMode && this.hallId
      ? this.dataHallService.update(this.hallId, payload)
      : this.dataHallService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/infrastructure/data-halls']);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Failed to save data hall. Check the values and try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/infrastructure/data-halls']);
  }
}