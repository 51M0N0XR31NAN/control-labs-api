"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const domain_error_1 = require("../errors/domain.error");
const USER_ROLES = [
    'INSTRUCTOR',
    'GUARDA',
    'ADMIN'
];
class UserService {
    userRepository;
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async createUser(input) {
        this.validateEmail(input.email);
        this.validateName(input.nombre);
        this.validateRole(input.rol);
        if (input.activo !== undefined &&
            typeof input.activo !== 'boolean') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'activo debe ser verdadero o falso.');
        }
        const email = this.normalizeEmail(input.email);
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
            throw new domain_error_1.DomainError('CONFLICT', 'Ya existe un usuario con ese correo.');
        }
        return this.userRepository.create({
            email,
            nombre: this.normalizeName(input.nombre),
            rol: input.rol,
            activo: input.activo ?? true
        });
    }
    async getUsers(filters = {}) {
        if (filters.rol !== undefined &&
            !USER_ROLES.includes(filters.rol)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El rol solicitado no es válido.');
        }
        return this.userRepository.findAll({
            rol: filters.rol,
            activo: filters.activo
        });
    }
    async getUserById(id) {
        if (!this.isUuid(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del usuario debe ser un UUID válido.');
        }
        const user = await this.userRepository.findById(id.toLowerCase());
        if (!user) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
        }
        return user;
    }
    async updateUser(id, input) {
        if (!this.isUuid(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del usuario debe ser un UUID válido.');
        }
        const normalizedId = id.toLowerCase();
        const currentUser = await this.userRepository.findById(normalizedId);
        if (!currentUser) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
        }
        if (input.email !== undefined) {
            this.validateEmail(input.email);
            const email = this.normalizeEmail(input.email);
            const existingUser = await this.userRepository.findByEmail(email);
            if (existingUser &&
                existingUser.id !== normalizedId) {
                throw new domain_error_1.DomainError('CONFLICT', 'Ya existe un usuario con ese correo.');
            }
        }
        if (input.nombre !== undefined) {
            this.validateName(input.nombre);
        }
        if (input.rol !== undefined &&
            !USER_ROLES.includes(input.rol)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El rol no es válido.');
        }
        if (input.activo !== undefined &&
            typeof input.activo !== 'boolean') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'activo debe ser verdadero o falso.');
        }
        if (input.activo === false) {
            const activeLoans = await this.userRepository.countActiveLoans(normalizedId);
            if (activeLoans > 0) {
                throw new domain_error_1.DomainError('CONFLICT', 'No se puede desactivar un usuario con préstamos activos.');
            }
            const activeIncidents = await this.userRepository.countActiveIncidents(normalizedId);
            if (activeIncidents > 0) {
                throw new domain_error_1.DomainError('CONFLICT', 'No se puede desactivar un usuario con incidentes pendientes.');
            }
        }
        const user = await this.userRepository.update(normalizedId, {
            ...(input.email !== undefined
                ? { email: this.normalizeEmail(input.email) }
                : {}),
            ...(input.nombre !== undefined
                ? { nombre: this.normalizeName(input.nombre) }
                : {}),
            ...(input.rol !== undefined
                ? { rol: input.rol }
                : {}),
            ...(input.activo !== undefined
                ? { activo: input.activo }
                : {})
        });
        if (!user) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un usuario con identificador ${id}.`);
        }
        return user;
    }
    validateEmail(value) {
        if (typeof value !== 'string') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'email debe ser texto.');
        }
        const email = value.trim();
        if (email === '') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'email es obligatorio.');
        }
        if (email.length > 255) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'email no puede superar los 255 caracteres.');
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'email no tiene un formato válido.');
        }
    }
    validateName(value) {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'nombre debe ser un texto no vacío.');
        }
        if (value.trim().length > 150) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'nombre no puede superar los 150 caracteres.');
        }
    }
    validateRole(value) {
        if (!USER_ROLES.includes(value)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El rol no es válido.');
        }
    }
    normalizeEmail(value) {
        return value.trim().toLowerCase();
    }
    normalizeName(value) {
        return value.trim().replace(/\s+/g, ' ');
    }
    isUuid(value) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
    }
}
exports.UserService = UserService;
