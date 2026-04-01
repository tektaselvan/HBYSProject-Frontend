import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Order, OrderStatusLabel } from '../../../core/models/order.model';

const TEST_CATALOG = [
  { code: 'HGB', name: 'Hemoglobin' },
  { code: 'WBC', name: 'Lökosit' },
  { code: 'PLT', name: 'Trombosit' },
  { code: 'GLU', name: 'Açlık Kan Şekeri' },
  { code: 'CRE', name: 'Kreatinin' },
  { code: 'ALT', name: 'ALT (SGPT)' },
  { code: 'AST', name: 'AST (SGOT)' },
  { code: 'TSH', name: 'TSH' },
  { code: 'CRP', name: 'CRP' },
  { code: 'INR', name: 'INR / PT' },
  { code: 'UREA', name: 'Üre' },
  { code: 'UA', name: 'Ürik Asit' },
];

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="d-flex align-items-center mb-4">
      <a routerLink="/visits" class="btn btn-outline-secondary btn-sm me-3"><i class="bi bi-arrow-left"></i></a>
      <h2 class="mb-0"><i class="bi bi-flask me-2 text-primary"></i>Tetkik Siparişi</h2>
    </div>

    <div class="row g-4">
      <div class="col-md-5">
        <div class="card shadow-sm">
          <div class="card-header fw-semibold">
            <i class="bi bi-list-check me-2"></i>Test Kataloğu
          </div>
          <div class="card-body p-2">
            @for (test of catalog; track test.code) {
              <div class="d-flex justify-content-between align-items-center p-2 border-bottom">
                <div>
                  <div class="fw-semibold">{{ test.name }}</div>
                  <small class="text-muted">{{ test.code }}</small>
                </div>
                <button type="button" class="btn btn-sm btn-outline-primary" (click)="addTest(test.code, test.name)">
                  <i class="bi bi-plus"></i>
                </button>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="col-md-7">
        <div class="card shadow-sm">
          <div class="card-header fw-semibold">
            <i class="bi bi-cart-check me-2"></i>Seçilen Testler
            <span class="badge bg-primary ms-2">{{ details().length }}</span>
          </div>
          <div class="card-body">
            @if (details().length === 0) {
              <div class="text-center text-muted py-4">
                <i class="bi bi-arrow-left-circle fs-3 d-block mb-2"></i>
                Sol taraftan test ekleyiniz.
              </div>
            } @else {
              <div class="list-group list-group-flush mb-3">
                @for (d of details(); track $index) {
                  <div class="list-group-item d-flex justify-content-between align-items-center px-0">
                    <div>
                      <div class="fw-semibold">{{ d.testName }}</div>
                      <small class="text-muted">{{ d.testCode }}</small>
                    </div>
                    <button class="btn btn-sm btn-outline-danger" (click)="removeTest($index)">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                }
              </div>
            }

            <div class="mb-3">
              <label class="form-label">Not</label>
              <textarea [(ngModel)]="notes" class="form-control" rows="2" placeholder="Klinisyen notu..."></textarea>
            </div>

            <button class="btn btn-primary w-100" (click)="submit()" [disabled]="details().length === 0 || saving()">
              @if (saving()) { <span class="spinner-border spinner-border-sm me-1"></span> }
              <i class="bi bi-send me-1"></i> Siparişi Gönder
            </button>
          </div>
        </div>

        @if (existingOrders().length > 0) {
          <div class="card shadow-sm mt-3">
            <div class="card-header fw-semibold">
              <i class="bi bi-clock-history me-2"></i>Mevcut Siparişler
            </div>
            <div class="list-group list-group-flush">
              @for (o of existingOrders(); track o.id) {
                <div class="list-group-item">
                  <div class="d-flex justify-content-between">
                    <small class="text-muted">{{ o.orderDate | date:'dd.MM.yyyy HH:mm' }}</small>
                    <span class="badge bg-secondary">{{ statusLabel(o.status) }}</span>
                  </div>
                  @for (d of o.details; track d.id) {
                    <div class="d-flex justify-content-between align-items-center mt-1">
                      <small>{{ d.testName }}</small>
                      @if (d.result) {
                        <span class="badge" [class]="d.result.isAbnormal ? 'bg-danger' : 'bg-success'">
                          {{ d.result.resultValue }} {{ d.result.unit }}
                        </span>
                      } @else {
                        <span class="badge bg-light text-dark border">Bekliyor</span>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class OrderFormComponent implements OnInit {
  private orderService = inject(OrderService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private notify = inject(NotificationService);

  saving = signal(false);
  visitId = signal('');
  details = signal<{ testCode: string; testName: string }[]>([]);
  notes = '';
  existingOrders = signal<Order[]>([]);
  catalog = TEST_CATALOG;

  ngOnInit() {
    const id = this.route.snapshot.queryParamMap.get('visitId') || '';
    this.visitId.set(id);
    if (id) {
      this.orderService.getByVisit(id).subscribe(orders => this.existingOrders.set(orders));
    }
  }

  addTest(code: string, name: string) {
    if (this.details().some(d => d.testCode === code)) {
      this.notify.warning(`${name} zaten ekli.`); return;
    }
    this.details.update(d => [...d, { testCode: code, testName: name }]);
  }

  removeTest(i: number) {
    this.details.update(d => d.filter((_, idx) => idx !== i));
  }

  statusLabel(s: string) { return OrderStatusLabel[s] ?? s; }

  submit() {
    if (!this.visitId()) { this.notify.error('Vizit ID bulunamadı.'); return; }
    this.saving.set(true);
    this.orderService.create({
      visitId: this.visitId(),
      notes: this.notes,
      details: this.details()
    }).subscribe({
      next: () => { this.notify.success('Tetkik siparişi oluşturuldu.'); this.router.navigate(['/visits']); },
      error: () => this.saving.set(false)
    });
  }
}
