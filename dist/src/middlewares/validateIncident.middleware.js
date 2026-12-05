"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateIncidentSearchQuery = exports.validateIncidentIdParameter = exports.validateUpdateIncidentPayload = exports.validateCreateIncidentPayload = void 0;
const PRIORIDADES = ['BAJA', 'MEDIA', 'ALTA'];
const ESTADOS = [
    'PENDIENTE',
    'EN_PROCESO',
    'RESUELTO'
];
const isRecord = (value) => typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value);
const isUuid = (value) => typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const validateCreateIncidentPayload = (req, res, next) => {
    if (!isRecord(req.body)) {
        res.status(400).json({
            success: false,
            error: 'El cuerpo debe ser un objeto JSON.'
        });
        return;
    }
    const { equipmentId, reportedBy, descripcion, prioridad, estado } = req.body;
    if (!isUuid(equipmentId)) {
        res.status(400).json({
            success: false,
            error: 'equipmentId debe ser un UUID válido.'
        });
        return;
    }
    if (!isUuid(reportedBy)) {
        res.status(400).json({
            success: false,
            error: 'reportedBy debe ser un UUID válido.'
        });
        return;
    }
    if (typeof descripcion !== 'string' ||
        descripcion.trim() === '' ||
        descripcion.trim().length > 5000) {
        res.status(400).json({
            success: false,
            error: 'descripcion debe ser texto no vacío de máximo 5000 caracteres.'
        });
        return;
    }
    if (typeof prioridad !== 'string' ||
        !PRIORIDADES.includes(prioridad)) {
        res.status(400).json({
            success: false,
            error: 'prioridad debe ser BAJA, MEDIA o ALTA.'
        });
        return;
    }
    if (estado !== undefined &&
        (typeof estado !== 'string' ||
            !ESTADOS.includes(estado))) {
        res.status(400).json({
            success: false,
            error: 'estado debe ser PENDIENTE, EN_PROCESO o RESUELTO.'
        });
        return;
    }
    const dto = {
        equipmentId,
        reportedBy,
        descripcion: descripcion.trim(),
        prioridad: prioridad,
        ...(estado !== undefined
            ? {
                estado: estado
            }
            : {})
    };
    res.locals.createIncidentDTO = dto;
    next();
};
exports.validateCreateIncidentPayload = validateCreateIncidentPayload;
const validateUpdateIncidentPayload = (req, res, next) => {
    if (!isRecord(req.body) ||
        Object.keys(req.body).length === 0) {
        res.status(400).json({
            success: false,
            error: 'El cuerpo debe contener al menos un campo.'
        });
        return;
    }
    const allowedFields = [
        'descripcion',
        'prioridad',
        'estado'
    ];
    const invalidFields = Object.keys(req.body).filter((field) => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
        res.status(400).json({
            success: false,
            error: `Campos no permitidos: ${invalidFields.join(', ')}.`
        });
        return;
    }
    if (req.body.descripcion !== undefined &&
        (typeof req.body.descripcion !== 'string' ||
            req.body.descripcion.trim() === '' ||
            req.body.descripcion.trim().length > 5000)) {
        res.status(400).json({
            success: false,
            error: 'descripcion debe ser texto no vacío de máximo 5000 caracteres.'
        });
        return;
    }
    if (req.body.prioridad !== undefined &&
        (typeof req.body.prioridad !== 'string' ||
            !PRIORIDADES.includes(req.body.prioridad))) {
        res.status(400).json({
            success: false,
            error: 'prioridad debe ser BAJA, MEDIA o ALTA.'
        });
        return;
    }
    if (req.body.estado !== undefined &&
        (typeof req.body.estado !== 'string' ||
            !ESTADOS.includes(req.body.estado))) {
        res.status(400).json({
            success: false,
            error: 'estado debe ser PENDIENTE, EN_PROCESO o RESUELTO.'
        });
        return;
    }
    const dto = {
        ...(typeof req.body.descripcion === 'string'
            ? {
                descripcion: req.body.descripcion.trim()
            }
            : {}),
        ...(typeof req.body.prioridad === 'string'
            ? {
                prioridad: req.body.prioridad
            }
            : {}),
        ...(typeof req.body.estado === 'string'
            ? {
                estado: req.body.estado
            }
            : {})
    };
    res.locals.updateIncidentDTO = dto;
    next();
};
exports.validateUpdateIncidentPayload = validateUpdateIncidentPayload;
const validateIncidentIdParameter = (req, res, next) => {
    const incidentIdParam = req.params.id;
    if (typeof incidentIdParam !== 'string' ||
        !/^\d+$/.test(incidentIdParam)) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'El identificador del incidente debe ser numérico.'
        });
        return;
    }
    const incidentId = BigInt(incidentIdParam);
    if (incidentId <= 0n) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'El identificador del incidente debe ser mayor que cero.'
        });
        return;
    }
    next();
};
exports.validateIncidentIdParameter = validateIncidentIdParameter;
const validateIncidentSearchQuery = (req, res, next) => {
    if (req.query.equipmentId !== undefined &&
        !isUuid(req.query.equipmentId)) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'equipmentId debe ser un UUID válido.'
        });
        return;
    }
    if (req.query.reportedBy !== undefined &&
        !isUuid(req.query.reportedBy)) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'reportedBy debe ser un UUID válido.'
        });
        return;
    }
    if (req.query.prioridad !== undefined &&
        (typeof req.query.prioridad !== 'string' ||
            !PRIORIDADES.includes(req.query.prioridad))) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'prioridad debe ser BAJA, MEDIA o ALTA.'
        });
        return;
    }
    if (req.query.estado !== undefined &&
        (typeof req.query.estado !== 'string' ||
            !ESTADOS.includes(req.query.estado))) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'estado debe ser PENDIENTE, EN_PROCESO o RESUELTO.'
        });
        return;
    }
    next();
};
exports.validateIncidentSearchQuery = validateIncidentSearchQuery;
