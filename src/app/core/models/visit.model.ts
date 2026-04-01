export interface Visit {
  id: string;
  patientId: string;
  patientName: string;
  protocolNo: string;
  visitDate: string;
  departmentId: string;
  departmentName: string;
  doctorId: string;
  doctorName: string;
  status: VisitStatus;
  notes?: string;
}

export interface CreateVisitDto {
  patientId: string;
  departmentId: string;
  departmentName: string;
  doctorId: string;
  doctorName: string;
}

export enum VisitStatus {
  Waiting = 'Waiting',
  InProgress = 'InProgress',
  Completed = 'Completed',
  Cancelled = 'Cancelled'
}

export const VisitStatusLabel: Record<string, string> = {
  'Waiting': 'Bekliyor',
  'InProgress': 'İşlemde',
  'Completed': 'Tamamlandı',
  'Cancelled': 'İptal'
};

export const VisitStatusClass: Record<string, string> = {
  'Waiting': 'badge bg-warning text-dark',
  'InProgress': 'badge bg-primary',
  'Completed': 'badge bg-success',
  'Cancelled': 'badge bg-danger'
};
