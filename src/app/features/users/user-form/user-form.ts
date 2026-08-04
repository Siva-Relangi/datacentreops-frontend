import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../services/user.service';
import { ColoCustomerService } from '../../colocation/services/colo-customer.service';
import { CustomerResponse } from '../../colocation/models/colo-customer.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.html',
  styleUrl: './user-form.css'
})
export class UserForm implements OnInit {
  form: FormGroup;
  userId: number | null = null;
  isEditMode = false;

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  customers = signal<CustomerResponse[]>([]);

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private customerService: ColoCustomerService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: [''],
      role: ['', [Validators.required]],
      phone: [''],
      organisationId: [null],
      dataCentreId: [null],
      status: ['ACTIVE'],
      customerId: [null]
    });
  }

  ngOnInit(): void {
    this.customerService.getAll().subscribe({
      next: (customers) => this.customers.set(customers),
      error: () => {} // non-critical; dropdown just stays empty if this fails
    });
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.userId = Number(idParam);
      this.loading.set(true);
      this.userService.getById(this.userId).subscribe({
        next: (user) => {
          this.form.patchValue(user);
          this.loading.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err.error?.message || 'Failed to load user.');
          this.loading.set(false);
        }
      });
    } else {
      // Password is required only on create
      this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.form.get('password')?.updateValueAndValidity();
    }
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    // Don't send an empty password string on edit — leave existing password untouched
    const payload = this.isEditMode && !raw.password
      ? { ...raw, password: undefined }
      : raw;

    const request$ = this.isEditMode && this.userId
      ? this.userService.update(this.userId, payload)
      : this.userService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/users']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to save user. Check the values and try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/users']);
  }
}