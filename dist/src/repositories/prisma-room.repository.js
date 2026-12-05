"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaRoomRepository = void 0;
const client_1 = require("@prisma/client");
const domain_error_1 = require("../errors/domain.error");
class PrismaRoomRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input) {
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
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new domain_error_1.DomainError('CONFLICT', 'Ya existe un ambiente con ese nombre.');
            }
            throw error;
        }
    }
    async findAll(filters = {}) {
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
    async findById(id) {
        const room = await this.database.room.findUnique({
            where: { id }
        });
        return room ? this.toDomain(room) : null;
    }
    async update(id, input) {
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
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025') {
                return null;
            }
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new domain_error_1.DomainError('CONFLICT', 'Ya existe un ambiente con ese nombre.');
            }
            throw error;
        }
    }
    async countEquipment(roomId) {
        return this.database.equipment.count({
            where: { roomId }
        });
    }
    async countActiveLoans(roomId) {
        return this.database.loan.count({
            where: {
                roomId,
                estado: 'PENDIENTE_APROBACION'
            }
        });
    }
    toDomain(room) {
        return {
            id: room.id,
            nombre: room.nombre,
            bloque: room.bloque,
            capacidadPcs: room.capacidadPcs,
            estado: room.estado
        };
    }
}
exports.PrismaRoomRepository = PrismaRoomRepository;
