import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'visits', pathMatch: 'full' },
  {
    path: 'patients',
    loadComponent: () => import('./features/patients/list/patient-list.component').then(m => m.PatientListComponent)
  },
  {
    path: 'patients/new',
    loadComponent: () => import('./features/patients/form/patient-form.component').then(m => m.PatientFormComponent)
  },
  {
    path: 'patients/:id/edit',
    loadComponent: () => import('./features/patients/form/patient-form.component').then(m => m.PatientFormComponent)
  },
  {
    path: 'visits',
    loadComponent: () => import('./features/visits/list/visit-list.component').then(m => m.VisitListComponent)
  },
  {
    path: 'visits/new',
    loadComponent: () => import('./features/visits/form/visit-form.component').then(m => m.VisitFormComponent)
  },
  {
    path: 'orders/new',
    loadComponent: () => import('./features/orders/form/order-form.component').then(m => m.OrderFormComponent)
  },
  {
    path: 'invoices',
    loadComponent: () => import('./features/invoices/detail/invoice-detail.component').then(m => m.InvoiceDetailComponent)
  },
  {
    path: 'integration',
    loadComponent: () => import('./features/integration/integration.component').then(m => m.IntegrationComponent)
  }
];
