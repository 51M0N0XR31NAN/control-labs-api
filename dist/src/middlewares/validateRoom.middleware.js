"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRoomSearchQuery = exports.validateRoomIdParameter = exports.validateUpdateRoomPayload = exports.validateCreateRoomPayload = void 0;
const isRecord = (value) => typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value);
const isUuid = (value) => typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const ROOM_STATUS = [
    'OPERATIVO',
    'MANTENIMIENTO',
    'INACTIVO'
];
const validateCreateRoomPayload = (req, res, next) => {
    const body = req.body;
    if (!isRecord(body)) {
        res.status(400).json({
            success: false,
            error: 'El cuerpo debe ser un objeto JSON.'
        });
        return;
    }
    if (typeof body.nombre !== 'string' ||
        body.nombre.trim() === '') {
        res.status(400).json({
            success: false,
            error: 'nombre es obligatorio.'
        });
        return;
    }
    if (body.nombre.trim().length > 100) {
        res.status(400).json({
            success: false,
            error: 'nombre no puede superar los 100 caracteres.'
        });
        return;
    }
    if (typeof body.bloque !== 'string' ||
        body.bloque.trim() === '') {
        res.status(400).json({
            success: false,
            error: 'bloque es obligatorio.'
        });
        return;
    }
    if (body.bloque.trim().length > 50) {
        res.status(400).json({
            success: false,
            error: 'bloque no puede superar los 50 caracteres.'
        });
        return;
    }
    if (!Number.isInteger(body.capacidadPcs) ||
        body.capacidadPcs <= 0) {
        res.status(400).json({
            success: false,
            error: 'capacidadPcs debe ser un entero positivo.'
        });
        return;
    }
    if (body.estado !== undefined &&
        (typeof body.estado !== 'string' ||
            !ROOM_STATUS.includes(body.estado))) {
        res.status(400).json({
            success: false,
            error: 'El estado del ambiente no es válido.'
        });
        return;
    }
    const dto = {
        nombre: body.nombre.trim().replace(/\s+/g, ' '),
        bloque: body.bloque.trim(),
        capacidadPcs: body.capacidadPcs,
        ...(typeof body.estado === 'string'
            ? { estado: body.estado }
            : {})
    };
    res.locals.createRoomDTO = dto;
    next();
};
exports.validateCreateRoomPayload = validateCreateRoomPayload;
const validateUpdateRoomPayload = (req, res, next) => {
    const body = req.body;
    if (!isRecord(body) || Object.keys(body).length === 0) {
        res.status(400).json({
            success: false,
            error: 'El cuerpo debe contener al menos un campo.'
        });
        return;
    }
    const allowedFields = [
        'nombre',
        'bloque',
        'capacidadPcs',
        'estado'
    ];
    const invalidFields = Object.keys(body).filter((field) => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
        res.status(400).json({
            success: false,
            error: `Campos no permitidos: ${invalidFields.join(', ')}.`
        });
        return;
    }
    if (body.nombre !== undefined &&
        (typeof body.nombre !== 'string' ||
            body.nombre.trim() === '' ||
            body.nombre.trim().length > 100)) {
        res.status(400).json({
            success: false,
            error: 'nombre debe ser texto no vacío de máximo 100 caracteres.'
        });
        return;
    }
    if (body.bloque !== undefined &&
        (typeof body.bloque !== 'string' ||
            body.bloque.trim() === '' ||
            body.bloque.trim().length > 50)) {
        res.status(400).json({
            success: false,
            error: 'bloque debe ser texto no vacío de máximo 50 caracteres.'
        });
        return;
    }
    if (body.capacidadPcs !== undefined &&
        (!Number.isInteger(body.capacidadPcs) ||
            body.capacidadPcs <= 0)) {
        res.status(400).json({
            success: false,
            error: 'capacidadPcs debe ser un entero positivo.'
        });
        return;
    }
    if (body.estado !== undefined &&
        (typeof body.estado !== 'string' ||
            !ROOM_STATUS.includes(body.estado))) {
        res.status(400).json({
            success: false,
            error: 'El estado del ambiente no es válido.'
        });
        return;
    }
    const dto = {
        ...(typeof body.nombre === 'string'
            ? { nombre: body.nombre.trim().replace(/\s+/g, ' ') }
            : {}),
        ...(typeof body.bloque === 'string'
            ? { bloque: body.bloque.trim() }
            : {}),
        ...(Number.isInteger(body.capacidadPcs)
            ? { capacidadPcs: body.capacidadPcs }
            : {}),
        ...(typeof body.estado === 'string'
            ? { estado: body.estado }
            : {})
    };
    res.locals.updateRoomDTO = dto;
    next();
};
exports.validateUpdateRoomPayload = validateUpdateRoomPayload;
const validateRoomIdParameter = (req, res, next) => {
    if (!isUuid(req.params.id)) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'El identificador del ambiente debe ser un UUID válido.'
        });
        return;
    }
    next();
};
exports.validateRoomIdParameter = validateRoomIdParameter;
const validateRoomSearchQuery = (req, res, next) => {
    const nombre = req.query.nombre;
    if (nombre !== undefined &&
        (typeof nombre !== 'string' ||
            nombre.trim() === '')) {
        res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            error: 'El filtro nombre debe ser texto no vacío.'
        });
        return;
    }
    next();
};
exports.validateRoomSearchQuery = validateRoomSearchQuery;
