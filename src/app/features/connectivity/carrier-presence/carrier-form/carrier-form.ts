import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CarrierPresenceService } from '../../services/carrier-presence.service';

@Component({
  selector: 'app-carrier-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './carrier-form.html',
  styleUrl: './carrier-form.css'
})
export class CarrierForm implements OnInit {
  form: FormGroup;
  carrierId: number | null = null;
  isEditMode = false;

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private carrierService: CarrierPresenceService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      carrierName: ['', [Validators.required]],
      serviceType: ['', [Validators.required]],
      dataCentreId: [null, [Validators.required]],
      mmrCabinetId: ['']
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.carrierId = Number(idParam);
      this.loading.set(true);
      this.carrierService.getById(this.carrierId).subscribe({
        next: (carrier) => {
          this.form.patchValue(carrier);
          this.loading.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err.error?.message || 'Failed to load carrier.');
          this.loading.set(false);
        }
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    const payload = this.form.getRawValue();

    const request$ = this.isEditMode && this.carrierId
      ? this.carrierService.update(this.carrierId, payload)
      : this.carrierService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/connectivity/carriers']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to save carrier. Check the values and try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/connectivity/carriers']);
  }
}