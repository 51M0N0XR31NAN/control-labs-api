"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EquipmentService = void 0;
const domain_error_1 = require("../errors/domain.error");
const EQUIPMENT_TYPES = [
    'COMPUTADOR',
    'MOUSE',
    'TECLADO',
    'CARGADOR',
    'TELEVISOR',
    'CONTROL_TV'
];
const EQUIPMENT_STATUS = [
    'OPERATIVO',
    'MANTENIMIENTO',
    'FUERA_DE_SERVICIO'
];
class EquipmentService {
    equipmentRepository;
    constructor(equipmentRepository) {
        this.equipmentRepository = equipmentRepository;
    }
    async createEquipment(input) {
        if (!this.isUuid(input.roomId)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El roomId debe ser un UUID válido.');
        }
        this.validateText(input.placaSena, 'placaSena');
        this.validateText(input.codigoActivo, 'codigoActivo');
        if (!EQUIPMENT_TYPES.includes(input.tipo)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El tipo de equipo no es válido.');
        }
        if (input.estado !== undefined &&
            !EQUIPMENT_STATUS.includes(input.estado)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El estado técnico no es válido.');
        }
        return this.equipmentRepository.create({
            roomId: input.roomId.toLowerCase(),
            placaSena: input.placaSena.trim(),
            codigoActivo: input.codigoActivo.trim(),
            tipo: input.tipo,
            estado: input.estado ?? 'OPERATIVO'
        });
    }
    async getEquipment(filters = {}) {
        if (filters.roomId !== undefined &&
            !this.isUuid(filters.roomId)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El filtro roomId debe ser un UUID válido.');
        }
        return this.equipmentRepository.findAll({
            roomId: filters.roomId?.toLowerCase()
        });
    }
    async getEquipmentById(id) {
        if (!this.isUuid(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del equipo debe ser un UUID válido.');
        }
        const equipment = await this.equipmentRepository.findById(id.toLowerCase());
        if (!equipment) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
        }
        return equipment;
    }
    async updateEquipment(id, input) {
        if (!this.isUuid(id)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del equipo debe ser un UUID válido.');
        }
        if (input.estado !== undefined &&
            !EQUIPMENT_STATUS.includes(input.estado)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El estado técnico no es válido.');
        }
        if (input.roomId !== undefined &&
            !this.isUuid(input.roomId)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El roomId debe ser un UUID válido.');
        }
        const normalizedInput = {
            ...(input.estado !== undefined
                ? { estado: input.estado }
                : {}),
            ...(input.roomId !== undefined
                ? { roomId: input.roomId.toLowerCase() }
                : {})
        };
        const equipment = await this.equipmentRepository.update(id.toLowerCase(), normalizedInput);
        if (!equipment) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un equipo con identificador ${id}.`);
        }
        return equipment;
    }
    validateText(value, field) {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', `${field} debe ser un texto no vacío.`);
        }
    }
    isUuid(value) {
        return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
    }
}
exports.EquipmentService = EquipmentService;
