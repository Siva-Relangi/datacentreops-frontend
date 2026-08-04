import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ColoCustomerService } from '../../services/colo-customer.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer-form.html',
  styleUrl: './customer-form.css'
})
export class CustomerForm implements OnInit {
  form: FormGroup;
  customerId: number | null = null;
  isEditMode = false;

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private customerService: ColoCustomerService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      companyName: ['', [Validators.required]],
      industrySegment: ['', [Validators.required]],
      contactPerson: ['', [Validators.required]],
      accountManagerId: [null],
      kycStatus: ['PENDING'],
      status: ['ACTIVE']
    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.customerId = Number(idParam);
      this.loadCustomer(this.customerId);
    } else {
      // Auto-fill Account Manager ID with the logged-in user's own ID on create
      const currentUser = this.authService.currentUser();
      if (currentUser) {
        this.form.patchValue({ accountManagerId: currentUser.userId });
      }
    }
  }

  private loadCustomer(id: number): void {
    this.loading.set(true);
    this.customerService.getById(id).subscribe({
      next: (customer) => {
        this.form.patchValue(customer);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load customer.');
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

    const raw = this.form.getRawValue();
    const payload = this.isEditMode ? raw : { ...raw, status: undefined };

    const request$ = this.isEditMode && this.customerId
      ? this.customerService.update(this.customerId, payload)
      : this.customerService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/colocation/customers']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to save customer. Check the values and try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/colocation/customers']);
  }
}