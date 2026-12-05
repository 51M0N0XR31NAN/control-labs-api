import {
  ICreateIncidentDTO,
  IUpdateIncidentDTO,
  IncidentFilters
} from '../dtos/incident.dto';

export interface Incident {
  id: string;
  equipmentId: string;
  reportedBy: string;
  descripcion: string;
  prioridad: string;
  estado: string;
  createdAt: Date;
  equipment?: {
    id: string;
    placaSena: string;
    codigoActivo: string;
  };
  reporter?: {
    id: string;
    nombre: string;
    email: string;
  };
}

export interface IncidentRepository {
  create(input: ICreateIncidentDTO): Promise<Incident>;
  findAll(filters?: IncidentFilters): Promise<Incident[]>;
  findById(id: bigint): Promise<Incident | null>;
  update(
    id: bigint,
    input: IUpdateIncidentDTO
  ): Promise<Incident | null>;
  equipmentExists(id: string): Promise<boolean>;
  userExists(id: string): Promise<boolean>;
  countOtherPendingIncidents(
    equipmentId: string,
    excludedIncidentId: bigint
  ): Promise<number>;
  countPendingIncidentsForEquipment(
    equipmentId: string
  ): Promise<number>;
}