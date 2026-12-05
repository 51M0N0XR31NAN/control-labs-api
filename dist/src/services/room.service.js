"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomService = void 0;
const domain_error_1 = require("../errors/domain.error");
const ROOM_STATUS = [
    'OPERATIVO',
    'MANTENIMIENTO',
    'INACTIVO'
];
class RoomService {
    roomRepository;
    constructor(roomRepository) {
        this.roomRepository = roomRepository;
    }
    async createRoom(input) {
        this.validateName(input.nombre);
        this.validateText(input.bloque, 'bloque');
        this.validateCapacity(input.capacidadPcs);
        if (input.estado !== undefined &&
            !ROOM_STATUS.includes(input.estado)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El estado del ambiente no es válido.');
        }
        return this.roomRepository.create({
            nombre: this.normalizeName(input.nombre),
            bloque: input.bloque.trim(),
            capacidadPcs: input.capacidadPcs,
            estado: input.estado ?? 'OPERATIVO'
        });
    }
    async getRooms(filters = {}) {
        if (filters.nombre !== undefined) {
            this.validateOptionalName(filters.nombre);
        }
        return this.roomRepository.findAll({
            nombre: filters.nombre?.trim()
        });
    }
    async getRoomById(id) {
        if (!this.isUuid(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del ambiente debe ser un UUID válido.');
        }
        const room = await this.roomRepository.findById(id.toLowerCase());
        if (!room) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
        }
        return room;
    }
    async updateRoom(id, input) {
        if (!this.isUuid(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del ambiente debe ser un UUID válido.');
        }
        const normalizedId = id.toLowerCase();
        const currentRoom = await this.roomRepository.findById(normalizedId);
        if (!currentRoom) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
        }
        if (input.nombre !== undefined) {
            this.validateName(input.nombre);
        }
        if (input.bloque !== undefined) {
            this.validateText(input.bloque, 'bloque');
        }
        if (input.capacidadPcs !== undefined) {
            this.validateCapacity(input.capacidadPcs);
            const equipmentCount = await this.roomRepository.countEquipment(normalizedId);
            if (input.capacidadPcs < equipmentCount) {
                throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La capacidad no puede ser menor que los equipos instalados.');
            }
        }
        if (input.estado !== undefined &&
            !ROOM_STATUS.includes(input.estado)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El estado del ambiente no es válido.');
        }
        if (input.estado === 'INACTIVO') {
            const equipmentCount = await this.roomRepository.countEquipment(normalizedId);
            if (equipmentCount > 0) {
                throw new domain_error_1.DomainError('CONFLICT', 'No se puede inactivar un ambiente que tiene equipos asociados.');
            }
            const activeLoans = await this.roomRepository.countActiveLoans(normalizedId);
            if (activeLoans > 0) {
                throw new domain_error_1.DomainError('CONFLICT', 'No se puede inactivar un ambiente con préstamos activos.');
            }
        }
        const room = await this.roomRepository.update(normalizedId, {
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
        });
        if (!room) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un ambiente con identificador ${id}.`);
        }
        return room;
    }
    validateName(value) {
        this.validateText(value, 'nombre');
        if (value.trim().length > 100) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El nombre no puede superar los 100 caracteres.');
        }
    }
    validateOptionalName(value) {
        if (typeof value !== 'string') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El filtro nombre debe ser texto.');
        }
    }
    validateText(value, field) {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', `${field} debe ser un texto no vacío.`);
        }
        if (field === 'bloque' && value.trim().length > 50) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El bloque no puede superar los 50 caracteres.');
        }
    }
    validateCapacity(value) {
        if (!Number.isInteger(value) || value <= 0) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La capacidad de PCs debe ser un entero positivo.');
        }
    }
    normalizeName(value) {
        return value.trim().replace(/\s+/g, ' ');
    }
    isUuid(value) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
    }
}
exports.RoomService = RoomService;
