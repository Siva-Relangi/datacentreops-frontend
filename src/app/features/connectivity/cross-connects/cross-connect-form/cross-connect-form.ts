import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CrossConnectService } from '../../services/cross-connect.service';
import { CarrierPresenceService } from '../../services/carrier-presence.service';
import { ColoCustomerService } from '../../../colocation/services/colo-customer.service';
import { RackService } from '../../../infrastructure/services/rack.service';
import { InstalledAssetService } from '../../../infrastructure/services/installed-asset.service';
import { CustomerResponse } from '../../../colocation/models/colo-customer.model';
import { RackResponse } from '../../../infrastructure/models/rack.model';
import { InstalledAssetResponse } from '../../../infrastructure/models/installed-asset.model';
import { CarrierPresenceResponse } from '../../models/carrier-presence.model';

function portValidator(group: AbstractControl): ValidationErrors | null {
  const a = group.get('portA')?.value;
  const z = group.get('portZ')?.value;
  return a && z && a === z ? { portsMatch: true } : null;
}

function dateOrderValidator(group: AbstractControl): ValidationErrors | null {
  const order = group.get('orderDate')?.value;
  const provisioned = group.get('provisionedDate')?.value;
  return order && provisioned && provisioned < order ? { dateOrderInvalid: true } : null;
}

@Component({
  selector: 'app-cross-connect-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './cross-connect-form.html',
  styleUrl: './cross-connect-form.css'
})
export class CrossConnectForm implements OnInit {
  form: FormGroup;
  crossConnectId: number | null = null;
  isEditMode = false;

  customers = signal<CustomerResponse[]>([]);
  racks = signal<RackResponse[]>([]);
  assets = signal<InstalledAssetResponse[]>([]);
  carriers = signal<CarrierPresenceResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private crossConnectService: CrossConnectService,
    private customerService: ColoCustomerService,
    private rackService: RackService,
    private assetService: InstalledAssetService,
    private carrierService: CarrierPresenceService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      customerId: [null, [Validators.required]],
      rackId: [null],
      assetId: [null],
      connectionType: ['', [Validators.required]],
      portA: ['', [Validators.required]],
      portZ: ['', [Validators.required]],
      bandwidth: ['', [Validators.required]],
      carrierId: [null],
      orderDate: [''],
      provisionedDate: [''],
      monthlyCost: [null, [Validators.required, Validators.min(0.1)]]
    }, { validators: [portValidator, dateOrderValidator] });
  }

  ngOnInit(): void {
    this.customerService.getAll().subscribe({ next: (c) => this.customers.set(c), error: () => {} });
    this.rackService.getAll().subscribe({ next: (r) => this.racks.set(r), error: () => {} });
    this.assetService.getAll().subscribe({ next: (a) => this.assets.set(a), error: () => {} });
    this.carrierService.getAll().subscribe({ next: (c) => this.carriers.set(c), error: () => {} });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.crossConnectId = Number(idParam);
      this.loading.set(true);
      this.crossConnectService.getById(this.crossConnectId).subscribe({
        next: (item) => {
          this.form.patchValue(item);
          this.loading.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err.error?.message || 'Failed to load cross-connect.');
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

    const request$ = this.isEditMode && this.crossConnectId
      ? this.crossConnectService.update(this.crossConnectId, payload)
      : this.crossConnectService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/connectivity/cross-connects']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to save cross-connect. Check the values and try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/connectivity/cross-connects']);
  }
}