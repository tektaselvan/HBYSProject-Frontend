import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { PatientService } from '../../../core/services/patient.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="d-flex align-items-center mb-4">
      <a routerLink="/patients" class="btn btn-outline-secondary btn-sm me-3">
        <i class="bi bi-arrow-left"></i>
      </a>
      <h2 class="mb-0">
        <i class="bi bi-person-{{ isEdit() ? 'gear' : 'plus' }} me-2 text-primary"></i>
        {{ isEdit() ? 'Hasta Düzenle' : 'Yeni Hasta Kaydı' }}
      </h2>
    </div>

    <div class="card shadow-sm">
      <div class="card-body p-4">
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="row g-3">
            @if (!isEdit()) {
              <div class="col-md-4">
                <label class="form-label fw-semibold">TC Kimlik No <span class="text-danger">*</span></label>
                <input formControlName="tcNo" class="form-control" [class.is-invalid]="invalid('tcNo')" maxlength="11" placeholder="11 haneli TC No">
                @if (invalid('tcNo')) { <div class="invalid-feedback">Geçerli bir TC No giriniz.</div> }
              </div>
            }
            <div class="col-md-4">
              <label class="form-label fw-semibold">Ad <span class="text-danger">*</span></label>
              <input formControlName="firstName" class="form-control" [class.is-invalid]="invalid('firstName')" placeholder="Hasta adı">
              @if (invalid('firstName')) { <div class="invalid-feedback">Ad zorunludur.</div> }
            </div>
            <div class="col-md-4">
              <label class="form-label fw-semibold">Soyad <span class="text-danger">*</span></label>
              <input formControlName="lastName" class="form-control" [class.is-invalid]="invalid('lastName')" placeholder="Hasta soyadı">
              @if (invalid('lastName')) { <div class="invalid-feedback">Soyad zorunludur.</div> }
            </div>
            @if (!isEdit()) {
              <div class="col-md-4">
                <label class="form-label fw-semibold">Doğum Tarihi <span class="text-danger">*</span></label>
                <input type="date" formControlName="birthDate" class="form-control" [class.is-invalid]="invalid('birthDate')">
                @if (invalid('birthDate')) { <div class="invalid-feedback">Doğum tarihi zorunludur.</div> }
              </div>
              <div class="col-md-4">
                <label class="form-label fw-semibold">Cinsiyet <span class="text-danger">*</span></label>
                <select formControlName="gender" class="form-select" [class.is-invalid]="invalid('gender')">
                  <option value="">Seçiniz...</option>
                  <option value="0">Erkek</option>
                  <option value="1">Kadın</option>
                  <option value="2">Diğer</option>
                </select>
                @if (invalid('gender')) { <div class="invalid-feedback">Cinsiyet seçiniz.</div> }
              </div>
            }
            <div class="col-md-4">
              <label class="form-label fw-semibold">Telefon</label>
              <input formControlName="phone" class="form-control" placeholder="05XX XXX XX XX">
            </div>
            <div class="col-md-4">
              <label class="form-label fw-semibold">E-posta</label>
              <input type="email" formControlName="email" class="form-control" placeholder="ornek@mail.com">
            </div>
            <div class="col-12">
              <label class="form-label fw-semibold">Adres</label>
              <textarea formControlName="address" class="form-control" rows="2" placeholder="Açık adres..."></textarea>
            </div>
          </div>

          <div class="d-flex gap-2 mt-4">
            <button type="submit" class="btn btn-primary" [disabled]="saving()">
              @if (saving()) { <span class="spinner-border spinner-border-sm me-1"></span> }
              <i class="bi bi-check-lg me-1"></i> {{ isEdit() ? 'Güncelle' : 'Kaydet' }}
            </button>
            <a routerLink="/patients" class="btn btn-outline-secondary">İptal</a>
          </div>
        </form>
      </div>
    </div>
  `
})
export class PatientFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private patientService = inject(PatientService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notify = inject(NotificationService);

  isEdit = signal(false);
  saving = signal(false);
  patientId = signal<string | null>(null);

  form = this.fb.group({
    tcNo: ['', [Validators.required, Validators.minLength(11), Validators.maxLength(11)]],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    birthDate: ['', Validators.required],
    gender: ['', Validators.required],
    phone: [''],
    email: [''],
    address: ['']
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit.set(true);
      this.patientId.set(id);
      this.form.get('tcNo')?.disable();
      this.form.get('birthDate')?.disable();
      this.form.get('gender')?.disable();
      this.patientService.getById(id).subscribe(p => {
        // gender'ı string'e çeviriyoruz — form string bekliyor
        this.form.patchValue({
          firstName: p.firstName,
          lastName: p.lastName,
          phone: p.phone ?? '',
          email: p.email ?? '',
          address: p.address ?? '',
          gender: String(p.gender),
          birthDate: p.birthDate?.substring(0, 10) ?? ''
        });
      });
    }
  }

  invalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const v = this.form.getRawValue();

    const obs = this.isEdit()
      ? this.patientService.update(this.patientId()!, {
          firstName: v.firstName!,
          lastName: v.lastName!,
          phone: v.phone || undefined,
          email: v.email || undefined,
          address: v.address || undefined
        })
      : this.patientService.create({
          tcNo: v.tcNo!,
          firstName: v.firstName!,
          lastName: v.lastName!,
          birthDate: v.birthDate!,
          gender: Number(v.gender),
          phone: v.phone || undefined,
          email: v.email || undefined
        });

    obs.subscribe({
      next: () => {
        this.notify.success(this.isEdit() ? 'Hasta güncellendi.' : 'Hasta kaydedildi.');
        this.router.navigate(['/patients']);
      },
      error: () => this.saving.set(false)
    });
  }
}
