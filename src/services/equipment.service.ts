import {
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';
import { DomainError } from '../errors/domain.error';
import {
  Equipment,
  EquipmentFilters,
  EquipmentRepository
} from '../repositories/equipment.repository';

const EQUIPMENT_TYPES = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
] as const;

const EQUIPMENT_STATUS = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'FUERA_DE_SERVICIO'
] as const;

export class EquipmentService {
  constructor(private readonly equipmentRepository: EquipmentRepository) {}

  public async createEquipment(
    input: ICreateEquipmentDTO
  ): Promise<Equipment> {
    if (!this.isUuid(input.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El roomId debe ser un UUID válido.'
      );
    }

    this.validateText(input.placaSena, 'placaSena');
    this.validateText(input.codigoActivo, 'codigoActivo');

    if (!EQUIPMENT_TYPES.includes(input.tipo)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El tipo de equipo no es válido.'
      );
    }

    if (
      input.estado !== undefined &&
      !EQUIPMENT_STATUS.includes(input.estado)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado técnico no es válido.'
      );
    }

    return this.equipmentRepository.create({
      roomId: input.roomId.toLowerCase(),
      placaSena: input.placaSena.trim(),
      codigoActivo: input.codigoActivo.trim(),
      tipo: input.tipo,
      estado: input.estado ?? 'OPERATIVO'
    });
  }

  public async getEquipment(
    filters: EquipmentFilters = {}
  ): Promise<Equipment[]> {
    if (
      filters.roomId !== undefined &&
      !this.isUuid(filters.roomId)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro roomId debe ser un UUID válido.'
      );
    }

    return this.equipmentRepository.findAll({
      roomId: filters.roomId?.toLowerCase()
    });
  }

  public async getEquipmentById(id: string): Promise<Equipment> {
    if (!this.isUuid(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del equipo debe ser un UUID válido.'
      );
    }

    const equipment = await this.equipmentRepository.findById(
      id.toLowerCase()
    );

    if (!equipment) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${id}.`
      );
    }

    return equipment;
  }

  public async updateEquipment(
    id: string,
    input: IUpdateEquipmentDTO
  ): Promise<Equipment> {
    if (!this.isUuid(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del equipo debe ser un UUID válido.'
      );
    }

    if (
      input.estado !== undefined &&
      !EQUIPMENT_STATUS.includes(input.estado)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado técnico no es válido.'
      );
    }

    if (
      input.roomId !== undefined &&
      !this.isUuid(input.roomId)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El roomId debe ser un UUID válido.'
      );
    }

    const normalizedInput: IUpdateEquipmentDTO = {
      ...(input.estado !== undefined
        ? { estado: input.estado }
        : {}),
      ...(input.roomId !== undefined
        ? { roomId: input.roomId.toLowerCase() }
        : {})
    };

    const equipment = await this.equipmentRepository.update(
      id.toLowerCase(),
      normalizedInput
    );

    if (!equipment) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${id}.`
      );
    }

    return equipment;
  }

  private validateText(value: string, field: string): void {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        `${field} debe ser un texto no vacío.`
      );
    }
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    );
  }
}