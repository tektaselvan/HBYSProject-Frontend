export interface Invoice {
  id: string;
  visitId: string;
  totalAmount: number;
  sgkAmount: number;
  patientAmount: number;
  status: InvoiceStatus;
  createdAt: string;
  details: InvoiceDetail[];
}

export interface InvoiceDetail {
  id: string;
  itemType: string;
  itemId: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface CreateInvoiceDto { visitId: string; }

export interface AddInvoiceDetailDto {
  itemType: string;
  itemId: string;
  unitPrice: number;
  quantity: number;
}

export enum InvoiceStatus {
  Draft = 'Draft',
  Sent = 'Sent',
  Paid = 'Paid',
  Cancelled = 'Cancelled'
}

export const InvoiceStatusLabel: Record<string, string> = {
  'Draft': 'Taslak',
  'Sent': 'Gönderildi',
  'Paid': 'Ödendi',
  'Cancelled': 'İptal'
};

export const InvoiceStatusClass: Record<string, string> = {
  'Draft': 'badge bg-secondary',
  'Sent': 'badge bg-primary',
  'Paid': 'badge bg-success',
  'Cancelled': 'badge bg-danger'
};
