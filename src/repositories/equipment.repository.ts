import {
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';

export interface Equipment {
  id: string;
  roomId: string;
  placaSena: string;
  codigoActivo: string;
  tipo: string;
  estado: string;
}

export interface EquipmentFilters {
  roomId?: string;
}

export interface EquipmentRepository {
  create(input: ICreateEquipmentDTO): Promise<Equipment>;
  findAll(filters?: EquipmentFilters): Promise<Equipment[]>;
  findById(id: string): Promise<Equipment | null>;
  update(
    id: string,
    input: IUpdateEquipmentDTO
  ): Promise<Equipment | null>;
}