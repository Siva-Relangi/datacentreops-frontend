import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ColoContractService } from '../../services/colo-contract.service';
import { ContractResponse } from '../../models/colo-contract.model';

@Component({
  selector: 'app-contract-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './contract-list.html',
  styleUrl: './contract-list.css'
})
export class ContractList implements OnInit {
  contracts = signal<ContractResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  customerId: number | null = null;

  constructor(private contractService: ColoContractService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const customerIdParam = this.route.snapshot.queryParamMap.get('customerId');
    this.customerId = customerIdParam ? Number(customerIdParam) : null;
    this.loadContracts();
  }

  loadContracts(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const request$ = this.customerId
      ? this.contractService.search(this.customerId)
      : this.contractService.getAll();

    request$.subscribe({
      next: (contracts) => {
        this.contracts.set(contracts);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load contracts.');
        this.loading.set(false);
      }
    });
  }

  deleteContract(id: number): void {
    if (!confirm('Delete this contract?')) return;
    this.contractService.delete(id).subscribe({
      next: () => this.loadContracts(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete contract.')
    });
  }
}