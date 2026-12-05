import { NextFunction, Request, Response } from 'express';
import { userService } from '../container';
import {
  ICreateUserDTO,
  IUpdateUserDTO
} from '../dtos/user.dto';

export class UserController {
  public static createUser = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await userService.createUser(
        res.locals.createUserDTO as ICreateUserDTO
      );

      res.status(201).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  };

  public static getUsers = async (
    req: Request<
      Record<string, string>,
      unknown,
      unknown,
      { rol?: string; activo?: string }
    >,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const activo =
        req.query.activo === undefined
          ? undefined
          : req.query.activo === 'true';

      const users = await userService.getUsers({
        rol: req.query.rol,
        activo
      });

      res.status(200).json({
        success: true,
        data: users
      });
    } catch (error) {
      next(error);
    }
  };

  public static getUserById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user =
        await userService.getUserById(req.params.id);

      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateUserPartially = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await userService.updateUser(
        req.params.id,
        res.locals.updateUserDTO as IUpdateUserDTO
      );

      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  };
}