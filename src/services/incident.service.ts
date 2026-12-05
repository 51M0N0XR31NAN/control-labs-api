import {
  ICreateIncidentDTO,
  IUpdateIncidentDTO,
  IncidentFilters
} from '../dtos/incident.dto';

import { DomainError } from '../errors/domain.error';

import {
  Incident,
  IncidentRepository
} from '../repositories/incident.repository';

const PRIORIDADES = ['BAJA', 'MEDIA', 'ALTA'] as const;
const ESTADOS = [
  'PENDIENTE',
  'EN_PROCESO',
  'RESUELTO'
] as const;

export class IncidentService {
  constructor(
    private readonly incidentRepository:
      IncidentRepository
  ) {}

  public async createIncident(
    input: ICreateIncidentDTO
  ): Promise<Incident> {
    this.validateUuid(
      input.equipmentId,
      'equipos'
    );

    this.validateUuid(
      input.reportedBy,
      'usuarios'
    );

    this.validateDescription(input.descripcion);
    this.validatePriority(input.prioridad);

    if (
      input.estado !== undefined &&
      !ESTADOS.includes(input.estado)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado del incidente no es válido.'
      );
    }

    if (
      !await this.incidentRepository.equipmentExists(
        input.equipmentId
      )
    ) {
      throw new DomainError(
        'NOT_FOUND',
        'El equipo asociado no existe.'
      );
    }

    if (
      !await this.incidentRepository.userExists(
        input.reportedBy
      )
    ) {
      throw new DomainError(
        'NOT_FOUND',
        'El usuario reportante no existe.'
      );
    }

    return this.incidentRepository.create({
      equipmentId: input.equipmentId,
      reportedBy: input.reportedBy,
      descripcion:
        input.descripcion.trim(),
      prioridad: input.prioridad,
      estado: input.estado ?? 'PENDIENTE'
    });
  }

  public async getIncidents(
    filters: IncidentFilters = {}
  ): Promise<Incident[]> {
    if (
      filters.equipmentId !== undefined
    ) {
      this.validateUuid(
        filters.equipmentId,
        'equipos'
      );
    }

    if (
      filters.reportedBy !== undefined
    ) {
      this.validateUuid(
        filters.reportedBy,
        'usuarios'
      );
    }

    if (
      filters.prioridad !== undefined &&
      !PRIORIDADES.includes(filters.prioridad)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La prioridad no es válida.'
      );
    }

    if (
      filters.estado !== undefined &&
      !ESTADOS.includes(filters.estado)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado no es válido.'
      );
    }

    return this.incidentRepository.findAll(filters);
  }

  public async getIncidentById(
    id: string
  ): Promise<Incident> {
    const incidentId =
      this.parseIncidentId(id);

    const incident =
      await this.incidentRepository.findById(
        incidentId
      );

    if (!incident) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un incidente con identificador ${id}.`
      );
    }

    return incident;
  }

  public async updateIncident(
    id: string,
    input: IUpdateIncidentDTO
  ): Promise<Incident> {
    const incidentId =
      this.parseIncidentId(id);

    const currentIncident =
      await this.incidentRepository.findById(
        incidentId
      );

    if (!currentIncident) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un incidente con identificador ${id}.`
      );
    }

    if (
      input.descripcion !== undefined
    ) {
      this.validateDescription(
        input.descripcion
      );
    }

    if (
      input.prioridad !== undefined &&
      !PRIORIDADES.includes(input.prioridad)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La prioridad no es válida.'
      );
    }

    if (
      input.estado !== undefined &&
      !ESTADOS.includes(input.estado)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado no es válido.'
      );
    }

    if (
      input.estado === 'RESUELTO'
    ) {
      const pendingCount =
        await this.incidentRepository
          .countOtherPendingIncidents(
            currentIncident.equipmentId,
            incidentId
          );

      if (pendingCount > 0) {
        throw new DomainError(
          'CONFLICT',
          'El equipo tiene otros incidentes pendientes.'
        );
      }
    }

    const incident =
      await this.incidentRepository.update(
        incidentId,
        {
          ...(input.descripcion !== undefined
            ? {
                descripcion:
                  input.descripcion.trim()
              }
            : {}),
          ...(input.prioridad !== undefined
            ? { prioridad: input.prioridad }
            : {}),
          ...(input.estado !== undefined
            ? { estado: input.estado }
            : {})
        }
      );

    if (!incident) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un incidente con identificador ${id}.`
      );
    }

    return incident;
  }

  private validateDescription(
    value: string
  ): void {
    if (
      typeof value !== 'string' ||
      value.trim() === ''
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'descripcion debe ser texto no vacío.'
      );
    }

    if (value.trim().length > 5000) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'descripcion no puede superar los 5000 caracteres.'
      );
    }
  }

  private validatePriority(
    value: string
  ): void {
    if (
      !PRIORIDADES.includes(
        value as typeof PRIORIDADES[number]
      )
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La prioridad no es válida.'
      );
    }
  }

    private validateUuid(value: string, entity: string): void {
    if (
        typeof value !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
    ) {
        throw new DomainError(
        'VALIDATION_ERROR',
        `El identificador de ${entity} debe ser un UUID válido.`
        );
    }
    }

  private parseIncidentId(
    value: string
  ): bigint {
    if (
      !/^\d+$/.test(value)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del incidente debe ser numérico.'
      );
    }

    try {
      return BigInt(value);
    } catch {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del incidente no es válido.'
      );
    }
  }
}