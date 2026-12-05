"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaUserRepository = void 0;
const client_1 = require("@prisma/client");
const domain_error_1 = require("../errors/domain.error");
class PrismaUserRepository {
    database;
    constructor(database) {
        this.database = database;
    }
    async create(input) {
        try {
            const user = await this.database.user.create({
                data: {
                    email: input.email,
                    nombre: input.nombre,
                    rol: input.rol,
                    activo: input.activo ?? true
                }
            });
            return this.toDomain(user);
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new domain_error_1.DomainError('CONFLICT', 'Ya existe un usuario con ese correo.');
            }
            throw error;
        }
    }
    async findAll(filters = {}) {
        const users = await this.database.user.findMany({
            where: {
                ...(filters.rol !== undefined
                    ? { rol: filters.rol }
                    : {}),
                ...(filters.activo !== undefined
                    ? { activo: filters.activo }
                    : {})
            },
            orderBy: [
                { nombre: 'asc' },
                { email: 'asc' }
            ]
        });
        return users.map((user) => this.toDomain(user));
    }
    async findById(id) {
        const user = await this.database.user.findUnique({
            where: { id }
        });
        return user ? this.toDomain(user) : null;
    }
    async findByEmail(email) {
        const user = await this.database.user.findUnique({
            where: { email }
        });
        return user ? this.toDomain(user) : null;
    }
    async update(id, input) {
        try {
            const user = await this.database.user.update({
                where: { id },
                data: {
                    ...(input.email !== undefined
                        ? { email: input.email }
                        : {}),
                    ...(input.nombre !== undefined
                        ? { nombre: input.nombre }
                        : {}),
                    ...(input.rol !== undefined
                        ? { rol: input.rol }
                        : {}),
                    ...(input.activo !== undefined
                        ? { activo: input.activo }
                        : {})
                }
            });
            return this.toDomain(user);
        }
        catch (error) {
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2025') {
                return null;
            }
            if (error instanceof client_1.Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002') {
                throw new domain_error_1.DomainError('CONFLICT', 'Ya existe un usuario con ese correo.');
            }
            throw error;
        }
    }
    async countActiveLoans(userId) {
        return this.database.loan.count({
            where: {
                OR: [
                    { instructorId: userId },
                    { guardaId: userId }
                ],
                estado: 'PENDIENTE_APROBACION'
            }
        });
    }
    async countActiveIncidents(userId) {
        return this.database.incident.count({
            where: {
                reportedBy: userId,
                estado: 'PENDIENTE'
            }
        });
    }
    toDomain(user) {
        return {
            id: user.id,
            email: user.email,
            nombre: user.nombre,
            rol: user.rol,
            activo: user.activo,
            createdAt: user.createdAt
        };
    }
}
exports.PrismaUserRepository = PrismaUserRepository;
