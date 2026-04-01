import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Visit, CreateVisitDto } from '../models/visit.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class VisitService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/visit`;

  getTodays(): Observable<Visit[]> {
    return this.http.get<Visit[]>(`${this.url}/today`);
  }

  getByPatient(patientId: string): Observable<Visit[]> {
    return this.http.get<Visit[]>(`${this.url}/patient/${patientId}`);
  }

  create(dto: CreateVisitDto): Observable<Visit> {
    return this.http.post<Visit>(this.url, dto);
  }

  complete(id: string): Observable<Visit> {
    return this.http.patch<Visit>(`${this.url}/${id}/complete`, {});
  }

  cancel(id: string): Observable<Visit> {
    return this.http.patch<Visit>(`${this.url}/${id}/cancel`, {});
  }
}
