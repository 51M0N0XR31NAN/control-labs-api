import { Prisma, PrismaClient, Room as PrismaRoom } from '@prisma/client';
import {
  ICreateRoomDTO,
  IUpdateRoomDTO
} from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import {
  Room,
  RoomFilters,
  RoomRepository
} from './room.repository';

export class PrismaRoomRepository implements RoomRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateRoomDTO): Promise<Room> {
    try {
      const room = await this.database.room.create({
        data: {
          nombre: input.nombre,
          bloque: input.bloque,
          capacidadPcs: input.capacidadPcs,
          estado: input.estado ?? 'OPERATIVO'
        }
      });

      return this.toDomain(room);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un ambiente con ese nombre.'
        );
      }

      throw error;
    }
  }

  public async findAll(filters: RoomFilters = {}): Promise<Room[]> {
    const rooms = await this.database.room.findMany({
      where: filters.nombre
        ? {
            nombre: {
              contains: filters.nombre,
              mode: 'insensitive'
            }
          }
        : undefined,
      orderBy: [
        { bloque: 'asc' },
        { nombre: 'asc' }
      ]
    });

    return rooms.map((room) => this.toDomain(room));
  }

  public async findById(id: string): Promise<Room | null> {
    const room = await this.database.room.findUnique({
      where: { id }
    });

    return room ? this.toDomain(room) : null;
  }

  public async update(
    id: string,
    input: IUpdateRoomDTO
  ): Promise<Room | null> {
    try {
      const room = await this.database.room.update({
        where: { id },
        data: {
          ...(input.nombre !== undefined
            ? { nombre: input.nombre }
            : {}),
          ...(input.bloque !== undefined
            ? { bloque: input.bloque }
            : {}),
          ...(input.capacidadPcs !== undefined
            ? { capacidadPcs: input.capacidadPcs }
            : {}),
          ...(input.estado !== undefined
            ? { estado: input.estado }
            : {})
        }
      });

      return this.toDomain(room);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un ambiente con ese nombre.'
        );
      }

      throw error;
    }
  }

  public async countEquipment(roomId: string): Promise<number> {
    return this.database.equipment.count({
      where: { roomId }
    });
  }

  public async countActiveLoans(roomId: string): Promise<number> {
    return this.database.loan.count({
      where: {
        roomId,
        estado: 'PENDIENTE_APROBACION'
      }
    });
  }

  private toDomain(room: PrismaRoom): Room {
    return {
      id: room.id,
      nombre: room.nombre,
      bloque: room.bloque,
      capacidadPcs: room.capacidadPcs,
      estado: room.estado
    };
  }
}