import {
  ICreateRoomDTO,
  IUpdateRoomDTO
} from '../dtos/room.dto';
import { DomainError } from '../errors/domain.error';
import {
  Room,
  RoomFilters,
  RoomRepository
} from '../repositories/room.repository';

const ROOM_STATUS = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'INACTIVO'
] as const;

export class RoomService {
  constructor(private readonly roomRepository: RoomRepository) {}

  public async createRoom(input: ICreateRoomDTO): Promise<Room> {
    this.validateName(input.nombre);
    this.validateText(input.bloque, 'bloque');
    this.validateCapacity(input.capacidadPcs);

    if (
      input.estado !== undefined &&
      !ROOM_STATUS.includes(input.estado)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado del ambiente no es válido.'
      );
    }

    return this.roomRepository.create({
      nombre: this.normalizeName(input.nombre),
      bloque: input.bloque.trim(),
      capacidadPcs: input.capacidadPcs,
      estado: input.estado ?? 'OPERATIVO'
    });
  }

  public async getRooms(filters: RoomFilters = {}): Promise<Room[]> {
    if (filters.nombre !== undefined) {
      this.validateOptionalName(filters.nombre);
    }

    return this.roomRepository.findAll({
      nombre: filters.nombre?.trim()
    });
  }

  public async getRoomById(id: string): Promise<Room> {
    if (!this.isUuid(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del ambiente debe ser un UUID válido.'
      );
    }

    const room = await this.roomRepository.findById(
      id.toLowerCase()
    );

    if (!room) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${id}.`
      );
    }

    return room;
  }

  public async updateRoom(
    id: string,
    input: IUpdateRoomDTO
  ): Promise<Room> {
    if (!this.isUuid(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del ambiente debe ser un UUID válido.'
      );
    }

    const normalizedId = id.toLowerCase();
    const currentRoom =
      await this.roomRepository.findById(normalizedId);

    if (!currentRoom) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${id}.`
      );
    }

    if (
      input.nombre !== undefined
    ) {
      this.validateName(input.nombre);
    }

    if (
      input.bloque !== undefined
    ) {
      this.validateText(input.bloque, 'bloque');
    }

    if (
      input.capacidadPcs !== undefined
    ) {
      this.validateCapacity(input.capacidadPcs);

      const equipmentCount =
        await this.roomRepository.countEquipment(normalizedId);

      if (input.capacidadPcs < equipmentCount) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'La capacidad no puede ser menor que los equipos instalados.'
        );
      }
    }

    if (
      input.estado !== undefined &&
      !ROOM_STATUS.includes(input.estado)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado del ambiente no es válido.'
      );
    }

    if (input.estado === 'INACTIVO') {
      const equipmentCount =
        await this.roomRepository.countEquipment(normalizedId);

      if (equipmentCount > 0) {
        throw new DomainError(
          'CONFLICT',
          'No se puede inactivar un ambiente que tiene equipos asociados.'
        );
      }

      const activeLoans =
        await this.roomRepository.countActiveLoans(normalizedId);

      if (activeLoans > 0) {
        throw new DomainError(
          'CONFLICT',
          'No se puede inactivar un ambiente con préstamos activos.'
        );
      }
    }

    const room = await this.roomRepository.update(
      normalizedId,
      {
        ...(input.nombre !== undefined
          ? { nombre: this.normalizeName(input.nombre) }
          : {}),
        ...(input.bloque !== undefined
          ? { bloque: input.bloque.trim() }
          : {}),
        ...(input.capacidadPcs !== undefined
          ? { capacidadPcs: input.capacidadPcs }
          : {}),
        ...(input.estado !== undefined
          ? { estado: input.estado }
          : {})
      }
    );

    if (!room) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${id}.`
      );
    }

    return room;
  }

  private validateName(value: string): void {
    this.validateText(value, 'nombre');

    if (value.trim().length > 100) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre no puede superar los 100 caracteres.'
      );
    }
  }

  private validateOptionalName(value: string): void {
    if (typeof value !== 'string') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro nombre debe ser texto.'
      );
    }
  }

  private validateText(value: string, field: string): void {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        `${field} debe ser un texto no vacío.`
      );
    }

    if (field === 'bloque' && value.trim().length > 50) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El bloque no puede superar los 50 caracteres.'
      );
    }
  }

  private validateCapacity(value: number): void {
    if (!Number.isInteger(value) || value <= 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La capacidad de PCs debe ser un entero positivo.'
      );
    }
  }

  private normalizeName(value: string): string {
    return value.trim().replace(/\s+/g, ' ');
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    );
  }
}