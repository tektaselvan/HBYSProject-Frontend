import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, CreateOrderDto, AddOrderResultDto } from '../models/order.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/order`;

  getById(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.url}/${id}`);
  }

  getByVisit(visitId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.url}/visit/${visitId}`);
  }

  create(dto: CreateOrderDto): Observable<Order> {
    return this.http.post<Order>(this.url, dto);
  }

  addResult(dto: AddOrderResultDto): Observable<Order> {
    return this.http.post<Order>(`${this.url}/result`, dto);
  }
}
