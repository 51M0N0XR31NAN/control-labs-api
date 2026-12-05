"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEquipmentSearchQuery = exports.validateEquipmentIdParameter = exports.validateUpdateEquipmentPayload = exports.validateCreateEquipmentPayload = void 0;
const isRecord = (value) => typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value);
const isUuid = (value) => typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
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
const validateCreateEquipmentPayload = (req, res, next) => {
    const body = req.body;
    if (!isRecord(body)) {
        res.status(400).json({
            success: false,
            error: 'El cuerpo debe ser un objeto JSON.'
        });
        return;
    }
    if (!isUuid(body.roomId)) {
        res.status(400).json({
            success: false,
            error: 'roomId es obligatorio y debe ser un UUID válido.'
        });
        return;
    }
    if (typeof body.placaSena !== 'string' ||
        body.placaSena.trim() === '') {
        res.status(400).json({
            success: false,
            error: 'placaSena es obligatoria.'
        });
        return;
    }
    if (typeof body.codigoActivo !== 'string' ||
        body.codigoActivo.trim() === '') {
        res.status(400).json({
            success: false,
            error: 'codigoActivo es obligatorio.'
        });
        return;
    }
    if (typeof body.tipo !== 'string' ||
        !EQUIPMENT_TYPES.includes(body.tipo)) {
        res.status(400).json({
            success: false,
            error: 'El tipo de equipo no es válido.'
        });
        return;
    }
    if (body.estado !== undefined &&
        (typeof body.estado !== 'string' ||
            !EQUIPMENT_STATUS.includes(body.estado))) {
        res.status(400).json({
            success: false,
            error: 'El estado técnico no es válido.'
        });
        return;
    }
    const dto = {
        roomId: body.roomId.toLowerCase(),
        placaSena: body.placaSena.trim(),
        codigoActivo: body.codigoActivo.trim(),
        tipo: body.tipo,
        ...(typeof body.estado === 'string'
            ? { estado: body.estado }
            : {})
    };
    res.locals.createEquipmentDTO = dto;
    next();
};
exports.validateCreateEquipmentPayload = validateCreateEquipmentPayload;
const validateUpdateEquipmentPayload = (req, res, next) => {
    const body = req.body;
    if (!isRecord(body) || Object.keys(body).length === 0) {
        res.status(400).json({
            success: false,
            error: 'El cuerpo debe contener al menos un campo.'
        });
        return;
    }
    const allowedFields = ['estado', 'roomId'];
    const invalidFields = Object.keys(body).filter((field) => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
        res.status(400).json({
            success: false,
            error: `Campos no permitidos: ${invalidFields.join(', ')}.`
        });
        return;
    }
    if (body.estado !== undefined &&
        (typeof body.estado !== 'string' ||
            !EQUIPMENT_STATUS.includes(body.estado))) {
        res.status(400).json({
            success: false,
            error: 'El estado técnico no es válido.'
        });
        return;
    }
    if (body.roomId !== undefined &&
        !isUuid(body.roomId)) {
        res.status(400).json({
            success: false,
            error: 'roomId debe ser un UUID válido.'
        });
        return;
    }
    const dto = {
        ...(typeof body.estado === 'string'
            ? { estado: body.estado }
            : {}),
        ...(typeof body.roomId === 'string'
            ? { roomId: body.roomId.toLowerCase() }
            : {})
    };
    res.locals.updateEquipmentDTO = dto;
    next();
};
exports.validateUpdateEquipmentPayload = validateUpdateEquipmentPayload;
const validateEquipmentIdParameter = (req, res, next) => {
    if (!isUuid(req.params.id)) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'El identificador del equipo debe ser un UUID válido.'
        });
        return;
    }
    next();
};
exports.validateEquipmentIdParameter = validateEquipmentIdParameter;
const validateEquipmentSearchQuery = (req, res, next) => {
    const roomId = req.query.roomId;
    if (roomId !== undefined && !isUuid(roomId)) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'El filtro roomId debe ser un UUID válido.'
        });
        return;
    }
    next();
};
exports.validateEquipmentSearchQuery = validateEquipmentSearchQuery;
