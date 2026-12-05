"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncidentService = void 0;
const domain_error_1 = require("../errors/domain.error");
const PRIORIDADES = ['BAJA', 'MEDIA', 'ALTA'];
const ESTADOS = [
    'PENDIENTE',
    'EN_PROCESO',
    'RESUELTO'
];
class IncidentService {
    incidentRepository;
    constructor(incidentRepository) {
        this.incidentRepository = incidentRepository;
    }
    async createIncident(input) {
        this.validateUuid(input.equipmentId, 'equipos');
        this.validateUuid(input.reportedBy, 'usuarios');
        this.validateDescription(input.descripcion);
        this.validatePriority(input.prioridad);
        if (input.estado !== undefined &&
            !ESTADOS.includes(input.estado)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El estado del incidente no es válido.');
        }
        if (!await this.incidentRepository.equipmentExists(input.equipmentId)) {
            throw new domain_error_1.DomainError('NOT_FOUND', 'El equipo asociado no existe.');
        }
        if (!await this.incidentRepository.userExists(input.reportedBy)) {
            throw new domain_error_1.DomainError('NOT_FOUND', 'El usuario reportante no existe.');
        }
        return this.incidentRepository.create({
            equipmentId: input.equipmentId,
            reportedBy: input.reportedBy,
            descripcion: input.descripcion.trim(),
            prioridad: input.prioridad,
            estado: input.estado ?? 'PENDIENTE'
        });
    }
    async getIncidents(filters = {}) {
        if (filters.equipmentId !== undefined) {
            this.validateUuid(filters.equipmentId, 'equipos');
        }
        if (filters.reportedBy !== undefined) {
            this.validateUuid(filters.reportedBy, 'usuarios');
        }
        if (filters.prioridad !== undefined &&
            !PRIORIDADES.includes(filters.prioridad)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La prioridad no es válida.');
        }
        if (filters.estado !== undefined &&
            !ESTADOS.includes(filters.estado)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El estado no es válido.');
        }
        return this.incidentRepository.findAll(filters);
    }
    async getIncidentById(id) {
        const incidentId = this.parseIncidentId(id);
        const incident = await this.incidentRepository.findById(incidentId);
        if (!incident) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un incidente con identificador ${id}.`);
        }
        return incident;
    }
    async updateIncident(id, input) {
        const incidentId = this.parseIncidentId(id);
        const currentIncident = await this.incidentRepository.findById(incidentId);
        if (!currentIncident) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un incidente con identificador ${id}.`);
        }
        if (input.descripcion !== undefined) {
            this.validateDescription(input.descripcion);
        }
        if (input.prioridad !== undefined &&
            !PRIORIDADES.includes(input.prioridad)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La prioridad no es válida.');
        }
        if (input.estado !== undefined &&
            !ESTADOS.includes(input.estado)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El estado no es válido.');
        }
        if (input.estado === 'RESUELTO') {
            const pendingCount = await this.incidentRepository
                .countOtherPendingIncidents(currentIncident.equipmentId, incidentId);
            if (pendingCount > 0) {
                throw new domain_error_1.DomainError('CONFLICT', 'El equipo tiene otros incidentes pendientes.');
            }
        }
        const incident = await this.incidentRepository.update(incidentId, {
            ...(input.descripcion !== undefined
                ? {
                    descripcion: input.descripcion.trim()
                }
                : {}),
            ...(input.prioridad !== undefined
                ? { prioridad: input.prioridad }
                : {}),
            ...(input.estado !== undefined
                ? { estado: input.estado }
                : {})
        });
        if (!incident) {
            throw new domain_error_1.DomainError('NOT_FOUND', `No existe un incidente con identificador ${id}.`);
        }
        return incident;
    }
    validateDescription(value) {
        if (typeof value !== 'string' ||
            value.trim() === '') {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'descripcion debe ser texto no vacío.');
        }
        if (value.trim().length > 5000) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'descripcion no puede superar los 5000 caracteres.');
        }
    }
    validatePriority(value) {
        if (!PRIORIDADES.includes(value)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'La prioridad no es válida.');
        }
    }
    validateUuid(value, entity) {
        if (typeof value !== 'string' ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', `El identificador de ${entity} debe ser un UUID válido.`);
        }
    }
    parseIncidentId(value) {
        if (!/^\d+$/.test(value)) {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del incidente debe ser numérico.');
        }
        try {
            return BigInt(value);
        }
        catch {
            throw new domain_error_1.DomainError('VALIDATION_ERROR', 'El identificador del incidente no es válido.');
        }
    }
}
exports.IncidentService = IncidentService;
