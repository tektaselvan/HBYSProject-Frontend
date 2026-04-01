import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { VisitService } from '../../../core/services/visit.service';
import { PatientService } from '../../../core/services/patient.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Patient } from '../../../core/models/patient.model';

@Component({
  selector: 'app-visit-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="d-flex align-items-center mb-4">
      <a routerLink="/visits" class="btn btn-outline-secondary btn-sm me-3"><i class="bi bi-arrow-left"></i></a>
      <h2 class="mb-0"><i class="bi bi-calendar-plus me-2 text-success"></i>Yeni Vizit Oluştur</h2>
    </div>

    <div class="card shadow-sm">
      <div class="card-body p-4">
        @if (selectedPatient()) {
          <div class="alert alert-info d-flex align-items-center mb-4">
            <i class="bi bi-person-check fs-4 me-3"></i>
            <div>
              <div class="fw-bold">{{ selectedPatient()!.fullName }}</div>
              <small>TC: {{ selectedPatient()!.tcNo }} | Yaş: {{ selectedPatient()!.age }}</small>
            </div>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-semibold">TC No ile Hasta Ara <span class="text-danger">*</span></label>
              <div class="input-group">
                <input formControlName="patientTcNo" class="form-control" placeholder="TC No giriniz..." maxlength="11">
                <button type="button" class="btn btn-outline-primary" (click)="searchPatient()">
                  <i class="bi bi-search"></i>
                </button>
              </div>
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Bölüm <span class="text-danger">*</span></label>
              <select formControlName="departmentName" class="form-select" [class.is-invalid]="invalid('departmentName')">
                <option value="">Seçiniz...</option>
                <option>Dahiliye</option>
                <option>Kardiyoloji</option>
                <option>Nöroloji</option>
                <option>Ortopedi</option>
                <option>Genel Cerrahi</option>
                <option>Kadın Doğum</option>
                <option>Çocuk Sağlığı</option>
                <option>Göz Hastalıkları</option>
                <option>KBB</option>
                <option>Üroloji</option>
                <option>Radyoloji</option>
                <option>Laboratuvar</option>
              </select>
              @if (invalid('departmentName')) { <div class="invalid-feedback">Bölüm seçiniz.</div> }
            </div>
            <div class="col-md-6">
              <label class="form-label fw-semibold">Doktor Adı <span class="text-danger">*</span></label>
              <input formControlName="doctorName" class="form-control" [class.is-invalid]="invalid('doctorName')" placeholder="Dr. Ad Soyad">
              @if (invalid('doctorName')) { <div class="invalid-feedback">Doktor adı zorunludur.</div> }
            </div>
          </div>

          <div class="d-flex gap-2 mt-4">
            <button type="submit" class="btn btn-success" [disabled]="saving() || !selectedPatient()">
              @if (saving()) { <span class="spinner-border spinner-border-sm me-1"></span> }
              <i class="bi bi-check-lg me-1"></i> Vizit Oluştur
            </button>
            <a routerLink="/visits" class="btn btn-outline-secondary">İptal</a>
          </div>
        </form>
      </div>
    </div>
  `
})
export class VisitFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private visitService = inject(VisitService);
  private patientService = inject(PatientService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notify = inject(NotificationService);

  saving = signal(false);
  selectedPatient = signal<Patient | null>(null);

  form = this.fb.group({
    patientTcNo: [''],
    departmentName: ['', Validators.required],
    doctorName: ['', Validators.required],
  });

  ngOnInit() {
    const patientId = this.route.snapshot.queryParamMap.get('patientId');
    if (patientId) {
      this.patientService.getById(patientId).subscribe(p => {
        this.selectedPatient.set(p);
        this.form.patchValue({ patientTcNo: p.tcNo });
      });
    }
  }

  searchPatient() {
    const tc = this.form.value.patientTcNo?.trim();
    if (!tc || tc.length !== 11) { this.notify.warning('Geçerli bir TC No giriniz.'); return; }
    this.patientService.getByTcNo(tc).subscribe({
      next: p => { this.selectedPatient.set(p); this.notify.success(`${p.fullName} bulundu.`); },
      error: () => { this.selectedPatient.set(null); this.notify.error('Hasta bulunamadı.'); }
    });
  }

  invalid(f: string) { const c = this.form.get(f); return !!(c?.invalid && c?.touched); }

  submit() {
    if (!this.selectedPatient()) { this.notify.warning('Lütfen hasta seçiniz.'); return; }
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const v = this.form.getRawValue();
    this.visitService.create({
      patientId: this.selectedPatient()!.id,
      departmentId: crypto.randomUUID(),
      departmentName: v.departmentName!,
      doctorId: crypto.randomUUID(),
      doctorName: v.doctorName!
    }).subscribe({
      next: () => { this.notify.success('Vizit oluşturuldu.'); this.router.navigate(['/visits']); },
      error: () => this.saving.set(false)
    });
  }
}
