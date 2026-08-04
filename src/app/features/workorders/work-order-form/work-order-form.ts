import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { WorkOrderService } from '../services/work-order.service';
import { ColoCustomerService } from '../../colocation/services/colo-customer.service';
import { RackService } from '../../infrastructure/services/rack.service';
import { InstalledAssetService } from '../../infrastructure/services/installed-asset.service';
import { CustomerResponse } from '../../colocation/models/colo-customer.model';
import { RackResponse } from '../../infrastructure/models/rack.model';
import { InstalledAssetResponse } from '../../infrastructure/models/installed-asset.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-work-order-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './work-order-form.html',
  styleUrl: './work-order-form.css',
})
export class WorkOrderForm implements OnInit {
  form: FormGroup;
  workOrderId: number | null = null;
  isEditMode = false;
  isColoCustomer = false;

  customers = signal<CustomerResponse[]>([]);
  racks = signal<RackResponse[]>([]);
  assets = signal<InstalledAssetResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private workOrderService: WorkOrderService,
    private customerService: ColoCustomerService,
    private rackService: RackService,
    private assetService: InstalledAssetService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.form = this.fb.group({
      customerId: [null, [Validators.required]],
      rackId: [null],
      assetId: [null],
      incidentId: [null],
      requestType: ['', [Validators.required]],
      description: ['', [Validators.required]],
      priority: ['STANDARD'],
      requestedById: [null, [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.isColoCustomer = this.authService.role() === 'COLO_CUSTOMER';
    const myCustomerId = this.isColoCustomer ? this.authService.customerId() : undefined;

    // Only fetch the full customer list (and show a dropdown) for roles allowed to see it
    if (!this.isColoCustomer) {
      this.customerService.getAll().subscribe({
        next: (customers) => this.customers.set(customers),
        error: () => this.errorMessage.set('Failed to load customers for selection.'),
      });
    }

    // Scope Rack/Asset dropdowns to this customer's own equipment
    const racks$ = this.isColoCustomer
      ? this.rackService.search(undefined, myCustomerId ?? undefined)
      : this.rackService.getAll();

    const assets$ = this.isColoCustomer
      ? this.assetService.search(undefined, myCustomerId ?? undefined)
      : this.assetService.getAll();

    racks$.subscribe({ next: (racks) => this.racks.set(racks), error: () => {} });
    assets$.subscribe({ next: (assets) => this.assets.set(assets), error: () => {} });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.workOrderId = Number(idParam);
      this.loadWorkOrder(this.workOrderId);
    } else {
      const currentUser = this.authService.currentUser();
      if (currentUser) {
        this.form.patchValue({ requestedById: currentUser.userId });
      }

      if (this.isColoCustomer) {
        if (myCustomerId) {
          this.form.patchValue({ customerId: myCustomerId });
        } else {
          this.errorMessage.set(
            'Your account is not linked to a company yet. Please contact your Admin.',
          );
        }
      }

      const incidentIdParam = this.route.snapshot.queryParamMap.get('incidentId');
      if (incidentIdParam) {
        this.form.patchValue({ incidentId: Number(incidentIdParam) });
      }
    }
  }

  private loadWorkOrder(id: number): void {
    this.loading.set(true);
    this.workOrderService.getById(id).subscribe({
      next: (order) => {
        this.form.patchValue(order);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load work order.');
        this.loading.set(false);
      },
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

    const request$ =
      this.isEditMode && this.workOrderId
        ? this.workOrderService.update(this.workOrderId, payload)
        : this.workOrderService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/work-orders']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(
          err.error?.message || 'Failed to save work order. Check the values and try again.',
        );
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/work-orders']);
  }
}
