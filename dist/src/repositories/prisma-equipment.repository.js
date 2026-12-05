"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaEquipmentRepository = void 0;
const client_1 = require("@prisma/client");
const domain_error_1 = require("../errors/domain.error");
class PrismaEquipmentRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input) {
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
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new domain_error_1.DomainError('CONFLICT', 'La placa SENA o el código activo ya están registrados.');
            }
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2003') {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El ambiente indicado no existe.');
            }
            throw error;
        }
    }
    async findAll(filters = {}) {
        const equipment = await this.database.equipment.findMany({
            where: filters.roomId
                ? { roomId: filters.roomId }
                : undefined,
            orderBy: { placaSena: 'asc' }
        });
        return equipment.map((item) => this.toDomain(item));
    }
    async findById(id) {
        const equipment = await this.database.equipment.findUnique({
            where: { id }
        });
        return equipment ? this.toDomain(equipment) : null;
    }
    async update(id, input) {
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
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025') {
                return null;
            }
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2003') {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El ambiente indicado no existe.');
            }
            throw error;
        }
    }
    toDomain(equipment) {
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
exports.PrismaEquipmentRepository = PrismaEquipmentRepository;
