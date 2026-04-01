import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface HL7Log { time: string; type: string; patientId: string; orderId: string; status: string; }

@Component({
  selector: 'app-integration',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2 class="mb-4"><i class="bi bi-diagram-3 me-2 text-info"></i>Entegrasyon Paneli</h2>

    <div class="row g-4 mb-4">
      <!-- HL7 Listener -->
      <div class="col-md-4">
        <div class="card shadow-sm h-100">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span class="fw-semibold"><i class="bi bi-broadcast me-2"></i>HL7 Listener</span>
            <span class="badge" [class]="hl7Active() ? 'bg-success' : 'bg-danger'">
              {{ hl7Active() ? 'Aktif' : 'Pasif' }}
            </span>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <div class="text-muted small">Port</div>
              <div class="fw-semibold">TCP :2575 (MLLP)</div>
            </div>
            <div class="mb-3">
              <div class="text-muted small">Alınan Mesaj</div>
              <div class="fw-semibold fs-5">{{ hl7MessageCount() }}</div>
            </div>
            <div class="mb-3">
              <div class="text-muted small">Kuyruk</div>
              <div class="fw-semibold">{{ queueSize() }} mesaj bekliyor</div>
            </div>
            <button class="btn w-100" [class]="hl7Active() ? 'btn-outline-danger' : 'btn-outline-success'"
              (click)="toggleHL7()">
              <i class="bi" [class]="hl7Active() ? 'bi-stop-circle' : 'bi-play-circle'"></i>
              {{ hl7Active() ? ' Durdur' : ' Başlat' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Medula -->
      <div class="col-md-4">
        <div class="card shadow-sm h-100">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span class="fw-semibold"><i class="bi bi-hospital me-2"></i>Medula / SGK</span>
            <span class="badge" [class]="medulaStatus() === 'connected' ? 'bg-success' : 'bg-warning text-dark'">
              {{ medulaStatus() === 'connected' ? 'Bağlı' : 'Test Modu' }}
            </span>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <div class="text-muted small">Son Gönderim</div>
              <div class="fw-semibold">{{ medulaLastSent() }}</div>
            </div>
            <div class="mb-3">
              <div class="text-muted small">Gönderilen Fatura</div>
              <div class="fw-semibold fs-5">{{ medulaSentCount() }}</div>
            </div>
            <div class="mb-3">
              <div class="text-muted small">Hatalı</div>
              <div class="fw-semibold text-danger">{{ medulaErrorCount() }}</div>
            </div>
            <button class="btn btn-outline-primary w-100" (click)="testMedula()">
              <i class="bi bi-arrow-repeat me-1"></i> Bağlantı Test
            </button>
          </div>
        </div>
      </div>

      <!-- eNabız -->
      <div class="col-md-4">
        <div class="card shadow-sm h-100">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span class="fw-semibold"><i class="bi bi-heart-pulse me-2"></i>e-Nabız</span>
            <span class="badge" [class]="enabizStatus() === 'connected' ? 'bg-success' : 'bg-warning text-dark'">
              {{ enabizStatus() === 'connected' ? 'Bağlı' : 'Test Modu' }}
            </span>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <div class="text-muted small">Son Gönderim</div>
              <div class="fw-semibold">{{ enabizLastSent() }}</div>
            </div>
            <div class="mb-3">
              <div class="text-muted small">Gönderilen Kayıt</div>
              <div class="fw-semibold fs-5">{{ enabizSentCount() }}</div>
            </div>
            <div class="mb-3">
              <div class="text-muted small">Hatalı</div>
              <div class="fw-semibold text-danger">{{ enabizErrorCount() }}</div>
            </div>
            <button class="btn btn-outline-primary w-100" (click)="testENabiz()">
              <i class="bi bi-arrow-repeat me-1"></i> Bağlantı Test
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- HL7 Mesaj Logu -->
    <div class="card shadow-sm">
      <div class="card-header d-flex justify-content-between align-items-center">
        <span class="fw-semibold"><i class="bi bi-journal-text me-2"></i>HL7 Mesaj Logu</span>
        <button class="btn btn-sm btn-outline-secondary" (click)="clearLogs()">
          <i class="bi bi-trash me-1"></i>Temizle
        </button>
      </div>
      <div class="table-responsive">
        <table class="table table-sm mb-0">
          <thead class="table-light">
            <tr>
              <th>Zaman</th>
              <th>Tip</th>
              <th>Hasta ID</th>
              <th>Sipariş ID</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody>
            @for (log of hl7Logs(); track $index) {
              <tr>
                <td><small class="text-muted">{{ log.time }}</small></td>
                <td><span class="badge bg-info text-dark">{{ log.type }}</span></td>
                <td><code>{{ log.patientId }}</code></td>
                <td><code>{{ log.orderId }}</code></td>
                <td>
                  <span class="badge" [class]="log.status === 'AA' ? 'bg-success' : 'bg-danger'">
                    {{ log.status }}
                  </span>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="5" class="text-center text-muted py-3">
                  <i class="bi bi-inbox me-2"></i>Henüz mesaj alınmadı.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class IntegrationComponent {
  hl7Active = signal(true);
  hl7MessageCount = signal(142);
  queueSize = signal(3);
  hl7Logs = signal<HL7Log[]>([
    { time: '14:32:11', type: 'ORU^R01', patientId: '12345678901', orderId: 'ORD-20240101-001', status: 'AA' },
    { time: '14:28:05', type: 'ORM^O01', patientId: '98765432109', orderId: 'ORD-20240101-002', status: 'AA' },
    { time: '14:15:33', type: 'ORU^R01', patientId: '11111111111', orderId: 'ORD-20240101-003', status: 'AE' },
  ]);

  medulaStatus = signal('test');
  medulaLastSent = signal('10:45:22');
  medulaSentCount = signal(37);
  medulaErrorCount = signal(2);

  enabizStatus = signal('test');
  enabizLastSent = signal('11:02:14');
  enabizSentCount = signal(89);
  enabizErrorCount = signal(0);

  toggleHL7() { this.hl7Active.update(v => !v); }
  clearLogs() { this.hl7Logs.set([]); }

  testMedula() {
    this.medulaStatus.set('connected');
    setTimeout(() => this.medulaStatus.set('test'), 3000);
  }

  testENabiz() {
    this.enabizStatus.set('connected');
    setTimeout(() => this.enabizStatus.set('test'), 3000);
  }
}
