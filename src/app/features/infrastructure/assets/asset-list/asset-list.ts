import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { InstalledAssetService } from '../../services/installed-asset.service';
import { InstalledAssetResponse } from '../../models/installed-asset.model';

@Component({
  selector: 'app-asset-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './asset-list.html',
  styleUrl: './asset-list.css'
})
export class AssetList implements OnInit {
  assets = signal<InstalledAssetResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);
  rackId: number | null = null;

  constructor(private assetService: InstalledAssetService, private route: ActivatedRoute) {}

  ngOnInit(): void {
    const rackIdParam = this.route.snapshot.queryParamMap.get('rackId');
    this.rackId = rackIdParam ? Number(rackIdParam) : null;
    this.loadAssets();
  }

  loadAssets(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const request$ = this.rackId
      ? this.assetService.search(this.rackId)
      : this.assetService.getAll();

    request$.subscribe({
      next: (assets) => {
        this.assets.set(assets);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load assets.');
        this.loading.set(false);
      }
    });
  }

  onStatusChange(asset: InstalledAssetResponse, newStatus: string): void {
    this.assetService.changeStatus(asset.assetId, newStatus as any).subscribe({
      next: () => this.loadAssets(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to update status.')
    });
  }

  deleteAsset(id: number): void {
    if (!confirm('Delete this asset?')) return;
    this.assetService.delete(id).subscribe({
      next: () => this.loadAssets(),
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to delete asset.');
      } 
    });
  }
}