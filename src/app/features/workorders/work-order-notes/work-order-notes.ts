import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { WorkOrderNoteService } from '../services/work-order-note.service';
import { WorkOrderNoteResponse } from '../models/work-order-note.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-work-order-notes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './work-order-notes.html',
  styleUrl: './work-order-notes.css'
})
export class WorkOrderNotes implements OnInit {
  workOrderId!: number;
  notes = signal<WorkOrderNoteResponse[]>([]);
  loading = signal(false);
  errorMessage = signal<string | null>(null);

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private noteService: WorkOrderNoteService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      noteText: ['', [Validators.required]],
      noteType: ['ACTION', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.workOrderId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadNotes();
  }

  loadNotes(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.noteService.byWorkOrder(this.workOrderId).subscribe({
      next: (notes) => {
        this.notes.set(notes);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to load notes.');
        this.loading.set(false);
      }
    });
  }

  addNote(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const currentUser = this.authService.currentUser();
    const payload = {
      workOrderId: this.workOrderId,
      authorId: currentUser?.userId ?? null,
      noteText: this.form.value.noteText,
      noteType: this.form.value.noteType
    };

    this.noteService.create(payload).subscribe({
      next: () => {
        this.form.reset({ noteText: '', noteType: 'ACTION' });
        this.loadNotes();
      },
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to add note.')
    });
  }

  deleteNote(id: number): void {
    if (!confirm('Delete this note?')) return;
    this.noteService.delete(id).subscribe({
      next: () => this.loadNotes(),
      error: (err) => this.errorMessage.set(err.error?.message || 'Failed to delete note.')
    });
  }

  back(): void {
    this.router.navigate(['/work-orders']);
  }
}