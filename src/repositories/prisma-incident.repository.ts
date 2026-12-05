import {
  Incident as PrismaIncident,
  Prisma,
  PrismaClient
} from '@prisma/client';

import {
  ICreateIncidentDTO,
  IUpdateIncidentDTO,
  IncidentFilters
} from '../dtos/incident.dto';

import { DomainError } from '../errors/domain.error';

import {
  Incident,
  IncidentRepository
} from './incident.repository';

type IncidentWithRelations = PrismaIncident & {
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
};

export class PrismaIncidentRepository implements IncidentRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateIncidentDTO): Promise<Incident> {
    try {
      const incident = await this.database.incident.create({
        data: {
          equipmentId: input.equipmentId,
          reportedBy: input.reportedBy,
          descripcion: input.descripcion,
          prioridad: input.prioridad,
          estado: input.estado ?? 'PENDIENTE'
        },
        include: {
          equipment: {
            select: {
              id: true,
              placaSena: true,
              codigoActivo: true
            }
          },
          reporter: {
            select: {
              id: true,
              nombre: true,
              email: true
            }
          }
        }
      });

      return this.toDomain(
        incident as IncidentWithRelations
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new DomainError(
          'CONFLICT',
          'El equipo o usuario reportante no existe.'
        );
      }

      throw error;
    }
  }

  public async findAll(
    filters: IncidentFilters = {}
  ): Promise<Incident[]> {
    const incidents =
      await this.database.incident.findMany({
        where: {
          ...(filters.equipmentId !== undefined
            ? { equipmentId: filters.equipmentId }
            : {}),
          ...(filters.reportedBy !== undefined
            ? { reportedBy: filters.reportedBy }
            : {}),
          ...(filters.estado !== undefined
            ? { estado: filters.estado }
            : {}),
          ...(filters.prioridad !== undefined
            ? { prioridad: filters.prioridad }
            : {})
        },
        include: {
          equipment: {
            select: {
              id: true,
              placaSena: true,
              codigoActivo: true
            }
          },
          reporter: {
            select: {
              id: true,
              nombre: true,
              email: true
            }
          }
        },
        orderBy: [
          { createdAt: 'desc' },
          { id: 'desc' }
        ]
      });

    return incidents.map((incident) =>
      this.toDomain(incident as IncidentWithRelations)
    );
  }

  public async findById(
    id: bigint
  ): Promise<Incident | null> {
    const incident =
      await this.database.incident.findUnique({
        where: { id },
        include: {
          equipment: {
            select: {
              id: true,
              placaSena: true,
              codigoActivo: true
            }
          },
          reporter: {
            select: {
              id: true,
              nombre: true,
              email: true
            }
          }
        }
      });

    return incident
      ? this.toDomain(incident as IncidentWithRelations)
      : null;
  }

  public async update(
    id: bigint,
    input: IUpdateIncidentDTO
  ): Promise<Incident | null> {
    try {
      const incident =
        await this.database.incident.update({
          where: { id },
          data: {
            ...(input.descripcion !== undefined
              ? { descripcion: input.descripcion }
              : {}),
            ...(input.prioridad !== undefined
              ? { prioridad: input.prioridad }
              : {}),
            ...(input.estado !== undefined
              ? { estado: input.estado }
              : {})
          },
          include: {
            equipment: {
              select: {
                id: true,
                placaSena: true,
                codigoActivo: true
              }
            },
            reporter: {
              select: {
                id: true,
                nombre: true,
                email: true
              }
            }
          }
        });

      return this.toDomain(
        incident as IncidentWithRelations
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      throw error;
    }
  }

  public async equipmentExists(id: string): Promise<boolean> {
    const equipment =
      await this.database.equipment.findUnique({
        where: { id },
        select: { id: true }
      });

    return equipment !== null;
  }

  public async userExists(id: string): Promise<boolean> {
    const user = await this.database.user.findUnique({
      where: { id },
      select: { id: true }
    });

    return user !== null;
  }

  public async countOtherPendingIncidents(
    equipmentId: string,
    excludedIncidentId: bigint
  ): Promise<number> {
    return this.database.incident.count({
      where: {
        equipmentId,
        estado: 'PENDIENTE',
        id: {
          not: excludedIncidentId
        }
      }
    });
  }

  public async countPendingIncidentsForEquipment(
    equipmentId: string
  ): Promise<number> {
    return this.database.incident.count({
      where: {
        equipmentId,
        estado: 'PENDIENTE'
      }
    });
  }

  private toDomain(
    incident: IncidentWithRelations
  ): Incident {
    return {
      id: incident.id.toString(),
      equipmentId: incident.equipmentId,
      reportedBy: incident.reportedBy,
      descripcion: incident.descripcion,
      prioridad: incident.prioridad,
      estado: incident.estado,
      createdAt: incident.createdAt,
      equipment: incident.equipment,
      reporter: incident.reporter
    };
  }
}