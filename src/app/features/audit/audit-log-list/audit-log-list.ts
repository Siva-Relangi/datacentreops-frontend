import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { AuditLogService } from '../services/audit-log.service';
import { AuditLogResponse, EntityType } from '../models/audit-log.model';

@Component({
  selector: 'app-audit-log-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './audit-log-list.html',
  styleUrl: './audit-log-list.css'
})
export class AuditLogList implements OnInit {
  logs = signal<AuditLogResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  filterForm: FormGroup;

  constructor(private auditLogService: AuditLogService, private fb: FormBuilder) {
    this.filterForm = this.fb.group({
      entityType: [''],
      recordId: [null]
    });
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.auditLogService.getAll().subscribe({
      next: (logs) => {
        this.logs.set(logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load audit logs.');
        this.loading.set(false);
      }
    });
  }

  applyFilter(): void {
    const { entityType, recordId } = this.filterForm.value;

    if (!entityType || !recordId) {
      this.errorMessage.set('Select an Entity Type and enter a Record ID to filter.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.auditLogService.byEntity(entityType as EntityType, recordId).subscribe({
      next: (logs) => {
        this.logs.set(logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp)));
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to filter audit logs.');
        this.loading.set(false);
      }
    });
  }

  clearFilter(): void {
    this.filterForm.reset({ entityType: '', recordId: null });
    this.loadAll();
  }
}