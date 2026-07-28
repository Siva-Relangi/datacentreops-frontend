import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ColoContractService } from '../../services/colo-contract.service';
import { ColoCustomerService } from '../../services/colo-customer.service';
import { CustomerResponse } from '../../models/colo-customer.model';

function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('contractStart')?.value;
  const end = group.get('contractEnd')?.value;
  if (start && end && end < start) {
    return { dateRangeInvalid: true };
  }
  return null;
}

@Component({
  selector: 'app-contract-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contract-form.html',
  styleUrl: './contract-form.css'
})
export class ContractForm implements OnInit {
  form: FormGroup;
  contractId: number | null = null;
  isEditMode = false;

  customers = signal<CustomerResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private contractService: ColoContractService,
    private customerService: ColoCustomerService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      customerId: [null, [Validators.required]],
      contractType: ['', [Validators.required]],
      allocatedRacks: [null, [Validators.required, Validators.min(1)]],
      powerCommittedKW: [null, [Validators.required, Validators.min(0.1)]],
      monthlyCost: [null, [Validators.required, Validators.min(0.1)]],
      contractStart: [''],
      contractEnd: [''],
      slaTier: ['', [Validators.required]]
    }, { validators: dateRangeValidator });
  }

  ngOnInit(): void {
    this.customerService.getAll().subscribe({
      next: (customers) => this.customers.set(customers),
      error: () => this.errorMessage.set('Failed to load customers for selection.')
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.contractId = Number(idParam);
      this.loadContract(this.contractId);
    }
  }

  private loadContract(id: number): void {
    this.loading.set(true);
    this.contractService.getById(id).subscribe({
      next: (contract) => {
        this.form.patchValue(contract);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load contract.');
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

    const request$ = this.isEditMode && this.contractId
      ? this.contractService.update(this.contractId, payload)
      : this.contractService.create(payload);

    request$.subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/colocation/contracts']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to save contract. Check the values and try again.');
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/colocation/contracts']);
  }
}