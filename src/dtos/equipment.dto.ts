export type EquipmentStatus =
  | 'OPERATIVO'
  | 'MANTENIMIENTO'
  | 'FUERA_DE_SERVICIO';

export type EquipmentType =
  | 'COMPUTADOR'
  | 'MOUSE'
  | 'TECLADO'
  | 'CARGADOR'
  | 'TELEVISOR'
  | 'CONTROL_TV';

export interface ICreateEquipmentDTO {
  roomId: string;
  placaSena: string;
  codigoActivo: string;
  tipo: EquipmentType;
  estado?: EquipmentStatus;
}

export interface IUpdateEquipmentDTO {
  estado?: EquipmentStatus;
  roomId?: string;
}