import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary shadow">
      <div class="container-fluid">
        <a class="navbar-brand fw-bold" routerLink="/">
          <i class="bi bi-hospital me-2"></i>HBYS
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navMenu">
          <ul class="navbar-nav me-auto">
            <li class="nav-item">
              <a class="nav-link" routerLink="/patients" routerLinkActive="active">
                <i class="bi bi-people me-1"></i>Hastalar
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/visits" routerLinkActive="active">
                <i class="bi bi-calendar2-week me-1"></i>Vizitler
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/orders/new" routerLinkActive="active">
                <i class="bi bi-flask me-1"></i>Tetkikler
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/invoices" routerLinkActive="active">
                <i class="bi bi-receipt me-1"></i>Fatura
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/integration" routerLinkActive="active">
                <i class="bi bi-diagram-3 me-1"></i>Entegrasyon
              </a>
            </li>
          </ul>
          <span class="navbar-text text-white-50 small">
            <i class="bi bi-circle-fill text-success me-1" style="font-size:.5rem"></i>
            API Bağlı
          </span>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {}
