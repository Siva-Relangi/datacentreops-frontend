import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InstalledAssetService } from '../../services/installed-asset.service';
import { RackService } from '../../services/rack.service';
import { RackResponse } from '../../models/rack.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-asset-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './asset-form.html',
  styleUrl: './asset-form.css'
})
export class AssetForm implements OnInit {
  form: FormGroup;
  assetId: number | null = null;
  isEditMode = false;
  isColoCustomer = false;

  racks = signal<RackResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private assetService: InstalledAssetService,
    private rackService: RackService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      rackId: [null, [Validators.required]],
      customerId: [null],
      assetType: ['', [Validators.required]],
      make: [''],
      model: [''],
      serialNumber: ['', [Validators.required]],
      unitPosition: [null],
      unitHeight: [null, [Validators.required, Validators.min(1)]],
      powerDrawW: [null, [Validators.required, Validators.min(0.1)]],
      installedDate: ['']
    });
  }

  ngOnInit(): void {
    this.isColoCustomer = this.authService.role() === 'COLO_CUSTOMER';
    const myCustomerId = this.isColoCustomer ? this.authService.customerId() : undefined;

    // Scope the Rack dropdown to only this customer's own racks
    const racks$ = this.isColoCustomer
      ? this.rackService.search(undefined, myCustomerId ?? undefined)
      : this.rackService.getAll();

    racks$.subscribe({
      next: (racks) => this.racks.set(racks),
      error: () => this.errorMessage.set('Failed to load racks for selection.')
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.assetId = Number(idParam);
      this.loading.set(true);
      this.assetService.getById(this.assetId).subscribe({
        next: (asset) => {
          this.form.patchValue(asset);
          this.loading.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err.error?.message || 'Failed to load asset.');
          this.loading.set(false);
        }
      });
    } else if (this.isColoCustomer && myCustomerId) {
      // Auto-fill and lock customerId for a new asset raised by a Colo Customer
      this.form.patchValue({ customerId: myCustomerId });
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

    const request$ = this.isEditMode && this.assetId
      ? this.assetService.update(this.assetId, payload)
      : this.assetService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/infrastructure/assets']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to save asset. Check the values and try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/infrastructure/assets']);
  }
}