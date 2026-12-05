"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaIncidentRepository = void 0;
const client_1 = require("@prisma/client");
const domain_error_1 = require("../errors/domain.error");
class PrismaIncidentRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input) {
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
            return this.toDomain(incident);
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2003') {
                throw new domain_error_1.DomainError('CONFLICT', 'El equipo o usuario reportante no existe.');
            }
            throw error;
        }
    }
    async findAll(filters = {}) {
        const incidents = await this.database.incident.findMany({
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
        return incidents.map((incident) => this.toDomain(incident));
    }
    async findById(id) {
        const incident = await this.database.incident.findUnique({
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
            ? this.toDomain(incident)
            : null;
    }
    async update(id, input) {
        try {
            const incident = await this.database.incident.update({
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
            return this.toDomain(incident);
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025') {
                return null;
            }
            throw error;
        }
    }
    async equipmentExists(id) {
        const equipment = await this.database.equipment.findUnique({
            where: { id },
            select: { id: true }
        });
        return equipment !== null;
    }
    async userExists(id) {
        const user = await this.database.user.findUnique({
            where: { id },
            select: { id: true }
        });
        return user !== null;
    }
    async countOtherPendingIncidents(equipmentId, excludedIncidentId) {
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
    async countPendingIncidentsForEquipment(equipmentId) {
        return this.database.incident.count({
            where: {
                equipmentId,
                estado: 'PENDIENTE'
            }
        });
    }
    toDomain(incident) {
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
exports.PrismaIncidentRepository = PrismaIncidentRepository;
