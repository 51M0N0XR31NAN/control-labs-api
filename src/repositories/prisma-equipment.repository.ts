import { Equipment as PrismaEquipment, Prisma, PrismaClient } from '@prisma/client';
import {
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';
import { DomainError } from '../errors/domain.error';
import {
  Equipment,
  EquipmentFilters,
  EquipmentRepository
} from './equipment.repository';

export class PrismaEquipmentRepository implements EquipmentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateEquipmentDTO): Promise<Equipment> {
    try {
      const equipment = await this.database.equipment.create({
        data: {
          roomId: input.roomId,
          placaSena: input.placaSena,
          codigoActivo: input.codigoActivo,
          tipo: input.tipo,
          estado: input.estado ?? 'OPERATIVO'
        }
      });

      return this.toDomain(equipment);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'La placa SENA o el código activo ya están registrados.'
        );
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El ambiente indicado no existe.'
        );
      }

      throw error;
    }
  }

  public async findAll(filters: EquipmentFilters = {}): Promise<Equipment[]> {
    const equipment = await this.database.equipment.findMany({
      where: filters.roomId
        ? { roomId: filters.roomId }
        : undefined,
      orderBy: { placaSena: 'asc' }
    });

    return equipment.map((item) => this.toDomain(item));
  }

  public async findById(id: string): Promise<Equipment | null> {
    const equipment = await this.database.equipment.findUnique({
      where: { id }
    });

    return equipment ? this.toDomain(equipment) : null;
  }

  public async update(
    id: string,
    input: IUpdateEquipmentDTO
  ): Promise<Equipment | null> {
    try {
      const equipment = await this.database.equipment.update({
        where: { id },
        data: {
          ...(input.estado !== undefined
            ? { estado: input.estado }
            : {}),
          ...(input.roomId !== undefined
            ? { roomId: input.roomId }
            : {})
        }
      });

      return this.toDomain(equipment);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El ambiente indicado no existe.'
        );
      }

      throw error;
    }
  }

  private toDomain(equipment: PrismaEquipment): Equipment {
    return {
      id: equipment.id,
      roomId: equipment.roomId,
      placaSena: equipment.placaSena,
      codigoActivo: equipment.codigoActivo,
      tipo: equipment.tipo,
      estado: equipment.estado
    };
  }
}