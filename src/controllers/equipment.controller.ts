import { NextFunction, Request, Response } from 'express';
import { equipmentService } from '../container';
import {
  ICreateEquipmentDTO,
  IUpdateEquipmentDTO
} from '../dtos/equipment.dto';

export class EquipmentController {
  public static createEquipment = async (
    req: Request<Record<string, string>, unknown, ICreateEquipmentDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const equipment =
        await equipmentService.createEquipment(
          res.locals.createEquipmentDTO as ICreateEquipmentDTO
        );

      res.status(201).json({
        success: true,
        data: equipment
      });
    } catch (error) {
      next(error);
    }
  };

  public static getEquipment = async (
    req: Request<
      Record<string, string>,
      unknown,
      unknown,
      { roomId?: string }
    >,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const equipment = await equipmentService.getEquipment({
        roomId: req.query.roomId
      });

      res.status(200).json({
        success: true,
        data: equipment
      });
    } catch (error) {
      next(error);
    }
  };

  public static getEquipmentById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const equipment =
        await equipmentService.getEquipmentById(req.params.id);

      res.status(200).json({
        success: true,
        data: equipment
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateEquipmentPartially = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const equipment =
        await equipmentService.updateEquipment(
          req.params.id,
          res.locals.updateEquipmentDTO as IUpdateEquipmentDTO
        );

      res.status(200).json({
        success: true,
        data: equipment
      });
    } catch (error) {
      next(error);
    }
  };
}