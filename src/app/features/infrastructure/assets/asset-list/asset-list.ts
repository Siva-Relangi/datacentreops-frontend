import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { InstalledAssetService } from '../../services/installed-asset.service';
import { InstalledAssetResponse, AssetStatus } from '../../models/installed-asset.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-asset-list',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './asset-list.html',
  styleUrl: './asset-list.css'
})
export class AssetList implements OnInit {
  assets = signal<InstalledAssetResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  rackId: number | null = null;
  isColoCustomer = false;
  isPrivileged = false;

  filterForm: FormGroup;

  constructor(
    private assetService: InstalledAssetService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      rackId: [null],
      assetType: [''],
      status: ['']
    });
  }

  ngOnInit(): void {
    this.isColoCustomer = this.authService.role() === 'COLO_CUSTOMER';
    this.isPrivileged = this.authService.hasRole('DCOPS_ENGINEER', 'ADMIN');

    const rackIdParam = this.route.snapshot.queryParamMap.get('rackId');
    this.rackId = rackIdParam ? Number(rackIdParam) : null;

    if (this.rackId) {
      this.filterForm.patchValue({ rackId: this.rackId });
    }

    this.loadAssets();
  }

  private get myCustomerId(): number | undefined {
    return this.isColoCustomer ? (this.authService.customerId() ?? undefined) : undefined;
  }

  loadAssets(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    if (this.isColoCustomer && !this.myCustomerId) {
      this.errorMessage.set('Your account is not linked to a company yet. Please contact your Admin.');
      this.loading.set(false);
      return;
    }

    const request$ = (this.rackId || this.myCustomerId)
      ? this.assetService.search(this.rackId ?? undefined, this.myCustomerId)
      : this.assetService.getAll();

    request$.subscribe({
      next: (assets) => {
        this.assets.set(assets);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load assets.');
        this.loading.set(false);
      }
    });
  }

  applyFilter(): void {
    const { rackId, assetType, status } = this.filterForm.value;

    this.loading.set(true);
    this.errorMessage.set(null);

    this.assetService.search(rackId || undefined, this.myCustomerId, assetType || undefined, status || undefined).subscribe({
      next: (assets) => {
        this.assets.set(assets);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to filter assets.');
        this.loading.set(false);
      }
    });
  }

  clearFilter(): void {
    this.filterForm.reset({ rackId: null, assetType: '', status: '' });
    this.rackId = null;
    this.loadAssets();
  }

  onStatusChange(asset: InstalledAssetResponse, newStatus: string): void {
    this.assetService.changeStatus(asset.assetId, newStatus as AssetStatus).subscribe({
      next: () => this.loadAssets(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to update status.')
    });
  }

  deleteAsset(id: number): void {
    if (!confirm('Delete this asset?')) return;
    this.assetService.delete(id).subscribe({
      next: () => this.loadAssets(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete asset.')
    });
  }
}