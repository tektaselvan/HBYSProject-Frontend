import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Invoice, CreateInvoiceDto, AddInvoiceDetailDto } from '../models/invoice.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/invoice`;

  getByVisit(visitId: string): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.url}/visit/${visitId}`);
  }

  create(dto: CreateInvoiceDto): Observable<Invoice> {
    return this.http.post<Invoice>(this.url, dto);
  }

  addDetail(id: string, dto: AddInvoiceDetailDto): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.url}/${id}/detail`, dto);
  }

  sendToSGK(id: string): Observable<Invoice> {
    return this.http.patch<Invoice>(`${this.url}/${id}/send-sgk`, {});
  }
}
