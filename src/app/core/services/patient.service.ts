import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Patient, CreatePatientDto, UpdatePatientDto } from '../models/patient.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/patient`;

  getAll(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.url);
  }

  getById(id: string): Observable<Patient> {
    return this.http.get<Patient>(`${this.url}/${id}`);
  }

  getByTcNo(tcNo: string): Observable<Patient> {
    return this.http.get<Patient>(`${this.url}/tc/${tcNo}`);
  }

  search(keyword: string): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.url}/search?keyword=${keyword}`);
  }

  create(dto: CreatePatientDto): Observable<Patient> {
    return this.http.post<Patient>(this.url, dto);
  }

  update(id: string, dto: UpdatePatientDto): Observable<Patient> {
    return this.http.put<Patient>(`${this.url}/${id}`, dto);
  }
}
