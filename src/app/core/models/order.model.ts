export interface Order {
  id: string;
  visitId: string;
  orderDate: string;
  status: OrderStatus;
  notes?: string;
  details: OrderDetail[];
}

export interface OrderDetail {
  id: string;
  testCode: string;
  testName: string;
  status: OrderStatus;
  result?: OrderResult;
}

export interface OrderResult {
  id: string;
  resultValue: string;
  unit: string;
  referenceRange: string;
  isAbnormal: boolean;
  resultDate: string;
}

export interface CreateOrderDto {
  visitId: string;
  notes?: string;
  details: { testCode: string; testName: string }[];
}

export interface AddOrderResultDto {
  orderDetailId: string;
  resultValue: string;
  unit: string;
  referenceRange: string;
  isAbnormal: boolean;
}

export enum OrderStatus {
  Pending = 'Pending',
  Sent = 'Sent',
  Completed = 'Completed',
  Cancelled = 'Cancelled'
}

export const OrderStatusLabel: Record<string, string> = {
  'Pending': 'Bekliyor',
  'Sent': 'Gönderildi',
  'Completed': 'Tamamlandı',
  'Cancelled': 'İptal'
};
