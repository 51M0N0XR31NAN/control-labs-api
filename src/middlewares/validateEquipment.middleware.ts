import { NextFunction, Request, Response } from 'express';
import {
  EquipmentStatus,
  EquipmentType,
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';

const isRecord = (
  value: unknown
): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  !Array.isArray(value);

const isUuid = (value: unknown): value is string =>
  typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );

const EQUIPMENT_TYPES: EquipmentType[] = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
];

const EQUIPMENT_STATUS: EquipmentStatus[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'FUERA_DE_SERVICIO'
];

export const validateCreateEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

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

  if (
    typeof body.placaSena !== 'string' ||
    body.placaSena.trim() === ''
  ) {
    res.status(400).json({
      success: false,
      error: 'placaSena es obligatoria.'
    });
    return;
  }

  if (
    typeof body.codigoActivo !== 'string' ||
    body.codigoActivo.trim() === ''
  ) {
    res.status(400).json({
      success: false,
      error: 'codigoActivo es obligatorio.'
    });
    return;
  }

  if (
    typeof body.tipo !== 'string' ||
    !EQUIPMENT_TYPES.includes(body.tipo as EquipmentType)
  ) {
    res.status(400).json({
      success: false,
      error: 'El tipo de equipo no es válido.'
    });
    return;
  }

  if (
    body.estado !== undefined &&
    (typeof body.estado !== 'string' ||
      !EQUIPMENT_STATUS.includes(body.estado as EquipmentStatus))
  ) {
    res.status(400).json({
      success: false,
      error: 'El estado técnico no es válido.'
    });
    return;
  }

  const dto: ICreateEquipmentDTO = {
    roomId: body.roomId.toLowerCase(),
    placaSena: body.placaSena.trim(),
    codigoActivo: body.codigoActivo.trim(),
    tipo: body.tipo as EquipmentType,
    ...(typeof body.estado === 'string'
      ? { estado: body.estado as EquipmentStatus }
      : {})
  };

  res.locals.createEquipmentDTO = dto;
  next();
};

export const validateUpdateEquipmentPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isRecord(body) || Object.keys(body).length === 0) {
    res.status(400).json({
      success: false,
      error: 'El cuerpo debe contener al menos un campo.'
    });
    return;
  }

  const allowedFields = ['estado', 'roomId'];
  const invalidFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    res.status(400).json({
      success: false,
      error: `Campos no permitidos: ${invalidFields.join(', ')}.`
    });
    return;
  }

  if (
    body.estado !== undefined &&
    (typeof body.estado !== 'string' ||
      !EQUIPMENT_STATUS.includes(body.estado as EquipmentStatus))
  ) {
    res.status(400).json({
      success: false,
      error: 'El estado técnico no es válido.'
    });
    return;
  }

  if (
    body.roomId !== undefined &&
    !isUuid(body.roomId)
  ) {
    res.status(400).json({
      success: false,
      error: 'roomId debe ser un UUID válido.'
    });
    return;
  }

  const dto: IUpdateEquipmentDTO = {
    ...(typeof body.estado === 'string'
      ? { estado: body.estado as EquipmentStatus }
      : {}),
    ...(typeof body.roomId === 'string'
      ? { roomId: body.roomId.toLowerCase() }
      : {})
  };

  res.locals.updateEquipmentDTO = dto;
  next();
};

export const validateEquipmentIdParameter = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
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

export const validateEquipmentSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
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