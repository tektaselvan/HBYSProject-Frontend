import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../../core/services/patient.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Patient, GenderLabel } from '../../../core/models/patient.model';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="mb-0"><i class="bi bi-people me-2 text-primary"></i>Hasta Yönetimi</h2>
      <a routerLink="/patients/new" class="btn btn-primary">
        <i class="bi bi-plus-lg me-1"></i> Yeni Hasta
      </a>
    </div>

    <div class="card shadow-sm mb-4">
      <div class="card-body">
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-search"></i></span>
          <input type="text" class="form-control" placeholder="TC No, Ad veya Soyad ile arayın..."
            [(ngModel)]="searchTerm" (ngModelChange)="onSearch($event)">
          @if (searchTerm()) {
            <button class="btn btn-outline-secondary" (click)="clearSearch()">
              <i class="bi bi-x"></i>
            </button>
          }
        </div>
      </div>
    </div>

    @if (loading()) {
      <div class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2 text-muted">Yükleniyor...</p>
      </div>
    } @else {
      <div class="card shadow-sm">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>TC No</th>
                <th>Ad Soyad</th>
                <th>Yaş</th>
                <th>Cinsiyet</th>
                <th>Telefon</th>
                <th class="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              @for (p of patients(); track p.id) {
                <tr>
                  <td><code>{{ p.tcNo }}</code></td>
                  <td>
                    <div class="fw-semibold">{{ p.fullName }}</div>
                  </td>
                  <td>{{ p.age }}</td>
                  <td>{{ genderLabel(p.gender) }}</td>
                  <td>{{ p.phone || '-' }}</td>
                  <td class="text-center">
                    <a [routerLink]="['/patients', p.id]" class="btn btn-sm btn-outline-info me-1" title="Detay">
                      <i class="bi bi-eye"></i>
                    </a>
                    <a [routerLink]="['/patients', p.id, 'edit']" class="btn btn-sm btn-outline-warning me-1" title="Düzenle">
                      <i class="bi bi-pencil"></i>
                    </a>
                    <a [routerLink]="['/visits/new']" [queryParams]="{patientId: p.id}" class="btn btn-sm btn-outline-success" title="Yeni Vizit">
                      <i class="bi bi-calendar-plus"></i>
                    </a>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="text-center py-4 text-muted">
                    <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                    Hasta bulunamadı.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="card-footer text-muted small">
          Toplam {{ patients().length }} hasta
        </div>
      </div>
    }
  `
})
export class PatientListComponent implements OnInit {
  private patientService = inject(PatientService);
  private notify = inject(NotificationService);

  patients = signal<Patient[]>([]);
  loading = signal(false);
  searchTerm = signal('');
  private searchTimeout: any;

  GenderLabel = GenderLabel;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.patientService.getAll().subscribe({
      next: data => { this.patients.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onSearch(term: string) {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      if (term.length >= 2) {
        this.loading.set(true);
        this.patientService.search(term).subscribe({
          next: data => { this.patients.set(data); this.loading.set(false); },
          error: () => this.loading.set(false)
        });
      } else if (!term) {
        this.load();
      }
    }, 400);
  }

  clearSearch() { this.searchTerm.set(''); this.load(); }

  genderLabel(g: number): string {
    return GenderLabel[g as keyof typeof GenderLabel] ?? '-';
  }
}
