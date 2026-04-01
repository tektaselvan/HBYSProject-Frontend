import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { InvoiceService } from '../../../core/services/invoice.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Invoice, InvoiceStatusLabel, InvoiceStatusClass } from '../../../core/models/invoice.model';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="d-flex align-items-center mb-4">
      <a routerLink="/visits" class="btn btn-outline-secondary btn-sm me-3"><i class="bi bi-arrow-left"></i></a>
      <h2 class="mb-0"><i class="bi bi-receipt me-2 text-warning"></i>Fatura Yönetimi</h2>
    </div>

    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-warning"></div></div>
    } @else if (!invoice()) {
      <div class="card shadow-sm text-center py-5">
        <i class="bi bi-receipt fs-1 text-muted d-block mb-3"></i>
        <p class="text-muted mb-3">Bu vizit için henüz fatura oluşturulmamış.</p>
        <button class="btn btn-warning" (click)="createInvoice()" [disabled]="saving()">
          <i class="bi bi-plus-lg me-1"></i> Fatura Oluştur
        </button>
      </div>
    } @else {
      <div class="row g-4">
        <!-- Fatura Başlık -->
        <div class="col-12">
          <div class="card shadow-sm">
            <div class="card-body">
              <div class="row align-items-center">
                <div class="col-md-8">
                  <div class="row g-3">
                    <div class="col-md-4 text-center">
                      <div class="text-muted small">Toplam Tutar</div>
                      <div class="fs-4 fw-bold text-dark">{{ invoice()!.totalAmount | currency:'TRY':'symbol':'1.2-2':'tr' }}</div>
                    </div>
                    <div class="col-md-4 text-center">
                      <div class="text-muted small">SGK Payı (%70)</div>
                      <div class="fs-4 fw-bold text-success">{{ invoice()!.sgkAmount | currency:'TRY':'symbol':'1.2-2':'tr' }}</div>
                    </div>
                    <div class="col-md-4 text-center">
                      <div class="text-muted small">Hasta Payı (%30)</div>
                      <div class="fs-4 fw-bold text-primary">{{ invoice()!.patientAmount | currency:'TRY':'symbol':'1.2-2':'tr' }}</div>
                    </div>
                  </div>
                </div>
                <div class="col-md-4 text-end">
                  <span [class]="statusClass(invoice()!.status)" style="font-size:1rem">
                    {{ statusLabel(invoice()!.status) }}
                  </span>
                  @if (invoice()!.status === 'Draft') {
                    <div class="mt-2">
                      <button class="btn btn-success" (click)="sendToSGK()" [disabled]="saving()">
                        <i class="bi bi-send me-1"></i> SGK'ya Gönder
                      </button>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Fatura Kalemi Ekle -->
        @if (invoice()!.status === 'Draft') {
          <div class="col-md-5">
            <div class="card shadow-sm">
              <div class="card-header fw-semibold">
                <i class="bi bi-plus-circle me-2"></i>Kalem Ekle
              </div>
              <div class="card-body">
                <div class="mb-3">
                  <label class="form-label">İşlem Tipi</label>
                  <select [(ngModel)]="newDetail.itemType" class="form-select">
                    <option value="Muayene">Muayene</option>
                    <option value="Tetkik">Tetkik</option>
                    <option value="İlaç">İlaç</option>
                    <option value="Ameliyat">Ameliyat</option>
                    <option value="Yatış">Yatış</option>
                  </select>
                </div>
                <div class="mb-3">
                  <label class="form-label">Birim Fiyat (₺)</label>
                  <input type="number" [(ngModel)]="newDetail.unitPrice" class="form-control" min="0" step="0.01">
                </div>
                <div class="mb-3">
                  <label class="form-label">Adet</label>
                  <input type="number" [(ngModel)]="newDetail.quantity" class="form-control" min="1">
                </div>
                <button class="btn btn-primary w-100" (click)="addDetail()" [disabled]="saving()">
                  <i class="bi bi-plus me-1"></i> Kalem Ekle
                </button>
              </div>
            </div>
          </div>
        }

        <!-- Fatura Kalemleri -->
        <div [class]="invoice()!.status === 'Draft' ? 'col-md-7' : 'col-12'">
          <div class="card shadow-sm">
            <div class="card-header fw-semibold">
              <i class="bi bi-list-ul me-2"></i>Fatura Kalemleri
            </div>
            <div class="table-responsive">
              <table class="table mb-0">
                <thead class="table-light">
                  <tr>
                    <th>İşlem Tipi</th>
                    <th class="text-end">Birim Fiyat</th>
                    <th class="text-center">Adet</th>
                    <th class="text-end">Toplam</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of invoice()!.details; track d.id) {
                    <tr>
                      <td>{{ d.itemType }}</td>
                      <td class="text-end">{{ d.unitPrice | currency:'TRY':'symbol':'1.2-2':'tr' }}</td>
                      <td class="text-center">{{ d.quantity }}</td>
                      <td class="text-end fw-semibold">{{ d.totalPrice | currency:'TRY':'symbol':'1.2-2':'tr' }}</td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="text-center text-muted py-3">Henüz kalem eklenmedi.</td></tr>
                  }
                </tbody>
                <tfoot class="table-light">
                  <tr>
                    <td colspan="3" class="text-end fw-bold">TOPLAM:</td>
                    <td class="text-end fw-bold">{{ invoice()!.totalAmount | currency:'TRY':'symbol':'1.2-2':'tr' }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class InvoiceDetailComponent implements OnInit {
  private invoiceService = inject(InvoiceService);
  private route = inject(ActivatedRoute);
  private notify = inject(NotificationService);

  invoice = signal<Invoice | null>(null);
  loading = signal(false);
  saving = signal(false);
  visitId = signal('');

  newDetail = { itemType: 'Muayene', unitPrice: 0, quantity: 1 };

  ngOnInit() {
    const id = this.route.snapshot.queryParamMap.get('visitId') || '';
    this.visitId.set(id);
    if (id) this.loadInvoice(id);
  }

  loadInvoice(visitId: string) {
    this.loading.set(true);
    this.invoiceService.getByVisit(visitId).subscribe({
      next: i => { this.invoice.set(i); this.loading.set(false); },
      error: () => { this.invoice.set(null); this.loading.set(false); }
    });
  }

  createInvoice() {
    this.saving.set(true);
    this.invoiceService.create({ visitId: this.visitId() }).subscribe({
      next: i => { this.invoice.set(i); this.saving.set(false); this.notify.success('Fatura oluşturuldu.'); },
      error: () => this.saving.set(false)
    });
  }

  addDetail() {
    this.saving.set(true);
    this.invoiceService.addDetail(this.invoice()!.id, {
      itemType: this.newDetail.itemType,
      itemId: crypto.randomUUID(),
      unitPrice: this.newDetail.unitPrice,
      quantity: this.newDetail.quantity
    }).subscribe({
      next: i => { this.invoice.set(i); this.saving.set(false); this.notify.success('Kalem eklendi.'); },
      error: () => this.saving.set(false)
    });
  }

  sendToSGK() {
    this.saving.set(true);
    this.invoiceService.sendToSGK(this.invoice()!.id).subscribe({
      next: i => { this.invoice.set(i); this.saving.set(false); this.notify.success('Fatura SGK\'ya gönderildi.'); },
      error: () => this.saving.set(false)
    });
  }

  statusLabel(s: string) { return InvoiceStatusLabel[s] ?? s; }
  statusClass(s: string) { return InvoiceStatusClass[s] ?? 'badge bg-secondary'; }
}
