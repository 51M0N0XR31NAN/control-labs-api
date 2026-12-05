import { NextFunction, Request, Response } from 'express';
import {
  ICreateUserDTO,
  IUpdateUserDTO,
  UserRole
} from '../dtos/user.dto';

const USER_ROLES: UserRole[] = [
  'INSTRUCTOR',
  'GUARDA',
  'ADMIN'
];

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

const isEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const validateCreateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isRecord(req.body)) {
    res.status(400).json({
      success: false,
      error: 'El cuerpo debe ser un objeto JSON.'
    });
    return;
  }

  const { email, nombre, rol, activo } = req.body;

  if (
    typeof email !== 'string' ||
    email.trim() === '' ||
    !isEmail(email.trim()) ||
    email.trim().length > 255
  ) {
    res.status(400).json({
      success: false,
      error: 'email es obligatorio y debe tener un formato válido.'
    });
    return;
  }

  if (
    typeof nombre !== 'string' ||
    nombre.trim() === '' ||
    nombre.trim().length > 150
  ) {
    res.status(400).json({
      success: false,
      error: 'nombre debe ser texto no vacío de máximo 150 caracteres.'
    });
    return;
  }

  if (
    typeof rol !== 'string' ||
    !USER_ROLES.includes(rol as UserRole)
  ) {
    res.status(400).json({
      success: false,
      error: 'rol debe ser INSTRUCTOR, GUARDA o ADMIN.'
    });
    return;
  }

  if (activo !== undefined && typeof activo !== 'boolean') {
    res.status(400).json({
      success: false,
      error: 'activo debe ser verdadero o falso.'
    });
    return;
  }

  const dto: ICreateUserDTO = {
    email: email.trim().toLowerCase(),
    nombre: nombre.trim().replace(/\s+/g, ' '),
    rol: rol as UserRole,
    activo: activo as boolean | undefined
  };

  res.locals.createUserDTO = dto;
  next();
};

export const validateUpdateUserPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isRecord(req.body) || Object.keys(req.body).length === 0) {
    res.status(400).json({
      success: false,
      error: 'El cuerpo debe contener al menos un campo.'
    });
    return;
  }

  const allowedFields = ['email', 'nombre', 'rol', 'activo'];

  const invalidFields = Object.keys(req.body).filter(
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
    req.body.email !== undefined &&
    (
      typeof req.body.email !== 'string' ||
      req.body.email.trim() === '' ||
      !isEmail(req.body.email.trim()) ||
      req.body.email.trim().length > 255
    )
  ) {
    res.status(400).json({
      success: false,
      error: 'email debe tener un formato válido.'
    });
    return;
  }

  if (
    req.body.nombre !== undefined &&
    (
      typeof req.body.nombre !== 'string' ||
      req.body.nombre.trim() === '' ||
      req.body.nombre.trim().length > 150
    )
  ) {
    res.status(400).json({
      success: false,
      error: 'nombre debe ser texto no vacío de máximo 150 caracteres.'
    });
    return;
  }

  if (
    req.body.rol !== undefined &&
    (
      typeof req.body.rol !== 'string' ||
      !USER_ROLES.includes(req.body.rol as UserRole)
    )
  ) {
    res.status(400).json({
      success: false,
      error: 'rol debe ser INSTRUCTOR, GUARDA o ADMIN.'
    });
    return;
  }

  if (
    req.body.activo !== undefined &&
    typeof req.body.activo !== 'boolean'
  ) {
    res.status(400).json({
      success: false,
      error: 'activo debe ser verdadero o falso.'
    });
    return;
  }

  const dto: IUpdateUserDTO = {
    ...(typeof req.body.email === 'string'
      ? { email: req.body.email.trim().toLowerCase() }
      : {}),
    ...(typeof req.body.nombre === 'string'
      ? { nombre: req.body.nombre.trim().replace(/\s+/g, ' ') }
      : {}),
    ...(typeof req.body.rol === 'string'
      ? { rol: req.body.rol as UserRole }
      : {}),
    ...(typeof req.body.activo === 'boolean'
      ? { activo: req.body.activo }
      : {})
  };

  res.locals.updateUserDTO = dto;
  next();
};

export const validateUserIdParameter = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isUuid(req.params.id)) {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'El identificador del usuario debe ser un UUID válido.'
    });
    return;
  }

  next();
};

export const validateUserSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (
    req.query.rol !== undefined &&
    (
      typeof req.query.rol !== 'string' ||
      !USER_ROLES.includes(req.query.rol as UserRole)
    )
  ) {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'rol debe ser INSTRUCTOR, GUARDA o ADMIN.'
    });
    return;
  }

  if (
    req.query.activo !== undefined &&
    req.query.activo !== 'true' &&
    req.query.activo !== 'false'
  ) {
    res.status(400).json({
      success: false,
      code: 'VALIDATION_ERROR',
      error: 'activo debe ser true o false.'
    });
    return;
  }

  next();
};