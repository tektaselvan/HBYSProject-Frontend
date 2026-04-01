import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index:9999">
      @for (n of notify.notifications(); track n.id) {
        <div class="toast show align-items-center text-bg-{{ n.type === 'error' ? 'danger' : n.type === 'warning' ? 'warning' : n.type === 'success' ? 'success' : 'info' }} border-0">
          <div class="d-flex">
            <div class="toast-body">
              <i class="bi bi-{{ n.type === 'error' ? 'x-circle' : n.type === 'warning' ? 'exclamation-triangle' : n.type === 'success' ? 'check-circle' : 'info-circle' }} me-2"></i>
              {{ n.message }}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" (click)="notify.remove(n.id)"></button>
          </div>
        </div>
      }
    </div>
  `
})
export class NotificationComponent {
  notify = inject(NotificationService);
}
