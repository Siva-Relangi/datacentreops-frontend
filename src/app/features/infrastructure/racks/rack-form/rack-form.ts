import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RackService } from '../../services/rack.service';
import { DataHallService } from '../../services/data-hall.service';
import { DataHallResponse } from '../../models/data-hall.model';

@Component({
  selector: 'app-rack-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './rack-form.html',
  styleUrl: './rack-form.css'
})
export class RackForm implements OnInit {
  form: FormGroup;
  rackId: number | null = null;
  isEditMode = false;

  dataHalls = signal<DataHallResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private rackService: RackService,
    private dataHallService: DataHallService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      hallId: [null, [Validators.required]],
      rackLabel: ['', [Validators.required]],
      totalU: [null, [Validators.required, Validators.min(1)]],
      maxPowerKW: [null, [Validators.required, Validators.min(0.1)]]
    });
  }

  ngOnInit(): void {
    this.dataHallService.getAll().subscribe({
      next: (halls) => this.dataHalls.set(halls),
      error: () => this.errorMessage.set('Failed to load data halls for selection.')
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.rackId = Number(idParam);
      this.loadRack(this.rackId);
    }
  }

  private loadRack(id: number): void {
    this.loading.set(true);
    this.rackService.getById(id).subscribe({
      next: (rack) => {
        this.form.patchValue(rack);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load rack.');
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

    const request$ = this.isEditMode && this.rackId
      ? this.rackService.update(this.rackId, payload)
      : this.rackService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/infrastructure/racks']);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Failed to save rack. Check the values and try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/infrastructure/racks']);
  }
}