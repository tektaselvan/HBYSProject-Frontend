import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { VisitService } from '../../../core/services/visit.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Visit, VisitStatusLabel, VisitStatusClass } from '../../../core/models/visit.model';

@Component({
  selector: 'app-visit-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h2 class="mb-0"><i class="bi bi-calendar2-week me-2 text-success"></i>Günlük Vizit Listesi</h2>
      <div class="d-flex gap-2">
        <span class="badge bg-light text-dark fs-6 border">
          {{ today | date:'dd MMMM yyyy':'':'tr' }}
        </span>
        <a routerLink="/visits/new" class="btn btn-success">
          <i class="bi bi-plus-lg me-1"></i> Yeni Vizit
        </a>
      </div>
    </div>

    <div class="row g-3 mb-4">
      <div class="col-md-3">
        <div class="card border-0 bg-primary bg-opacity-10 text-center py-3">
          <div class="fs-2 fw-bold text-primary">{{ visits().length }}</div>
          <small class="text-muted">Toplam</small>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 bg-warning bg-opacity-10 text-center py-3">
          <div class="fs-2 fw-bold text-warning">{{ countByStatus('Waiting') }}</div>
          <small class="text-muted">Bekliyor</small>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 bg-success bg-opacity-10 text-center py-3">
          <div class="fs-2 fw-bold text-success">{{ countByStatus('Completed') }}</div>
          <small class="text-muted">Tamamlandı</small>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card border-0 bg-danger bg-opacity-10 text-center py-3">
          <div class="fs-2 fw-bold text-danger">{{ countByStatus('Cancelled') }}</div>
          <small class="text-muted">İptal</small>
        </div>
      </div>
    </div>

    @if (loading()) {
      <div class="text-center py-5">
        <div class="spinner-border text-success"></div>
      </div>
    } @else {
      <div class="card shadow-sm">
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead class="table-light">
              <tr>
                <th>Protokol No</th>
                <th>Hasta</th>
                <th>Bölüm</th>
                <th>Doktor</th>
                <th>Saat</th>
                <th>Durum</th>
                <th class="text-center">İşlemler</th>
              </tr>
            </thead>
            <tbody>
              @for (v of visits(); track v.id) {
                <tr>
                  <td><code>{{ v.protocolNo }}</code></td>
                  <td class="fw-semibold">{{ v.patientName }}</td>
                  <td>{{ v.departmentName }}</td>
                  <td>{{ v.doctorName }}</td>
                  <td>{{ v.visitDate | date:'HH:mm' }}</td>
                  <td><span [class]="statusClass(v.status)">{{ statusLabel(v.status) }}</span></td>
                  <td class="text-center">
                    <a [routerLink]="['/orders/new']" [queryParams]="{visitId: v.id}" class="btn btn-sm btn-outline-primary me-1" title="Tetkik">
                      <i class="bi bi-flask"></i>
                    </a>
                    <a [routerLink]="['/invoices']" [queryParams]="{visitId: v.id}" class="btn btn-sm btn-outline-warning me-1" title="Fatura">
                      <i class="bi bi-receipt"></i>
                    </a>
                    @if (v.status === 'Waiting' || v.status === 'InProgress') {
                      <button class="btn btn-sm btn-outline-success me-1" (click)="complete(v)" title="Tamamla">
                        <i class="bi bi-check-lg"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-danger" (click)="cancel(v)" title="İptal">
                        <i class="bi bi-x-lg"></i>
                      </button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="text-center py-4 text-muted">
                    <i class="bi bi-calendar-x fs-3 d-block mb-2"></i>
                    Bugün vizit bulunmuyor.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `
})
export class VisitListComponent implements OnInit {
  private visitService = inject(VisitService);
  private notify = inject(NotificationService);

  visits = signal<Visit[]>([]);
  loading = signal(false);
  today = new Date();

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.visitService.getTodays().subscribe({
      next: d => { this.visits.set(d); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  countByStatus(s: string) { return this.visits().filter(v => v.status === s).length; }
  statusLabel(s: string) { return VisitStatusLabel[s] ?? s; }
  statusClass(s: string) { return VisitStatusClass[s] ?? 'badge bg-secondary'; }

  complete(v: Visit) {
    this.visitService.complete(v.id).subscribe(() => {
      this.notify.success(`${v.patientName} viziti tamamlandı.`);
      this.load();
    });
  }

  cancel(v: Visit) {
    if (confirm('Viziti iptal etmek istediğinize emin misiniz?')) {
      this.visitService.cancel(v.id).subscribe(() => {
        this.notify.warning(`${v.patientName} viziti iptal edildi.`);
        this.load();
      });
    }
  }
}
