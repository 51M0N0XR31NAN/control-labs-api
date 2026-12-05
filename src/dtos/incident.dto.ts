export interface ICreateIncidentDTO {
  equipmentId: string;
  reportedBy: string;
  descripcion: string;
  prioridad: 'BAJA' | 'MEDIA' | 'ALTA';
  estado?: 'PENDIENTE' | 'EN_PROCESO' | 'RESUELTO';
}

export interface IUpdateIncidentDTO {
  descripcion?: string;
  prioridad?: 'BAJA' | 'MEDIA' | 'ALTA';
  estado?: 'PENDIENTE' | 'EN_PROCESO' | 'RESUELTO';
}

export interface IncidentFilters {
  equipmentId?: string;
  reportedBy?: string;
  estado?: 'PENDIENTE' | 'EN_PROCESO' | 'RESUELTO';
  prioridad?: 'BAJA' | 'MEDIA' | 'ALTA';
}