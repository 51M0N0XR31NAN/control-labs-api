import { NextFunction, Request, Response } from 'express';
import { roomService } from '../container';
import {
  ICreateRoomDTO,
  IUpdateRoomDTO
} from '../dtos/room.dto';

export class RoomController {
  public static createRoom = async (
    req: Request<Record<string, string>, unknown, ICreateRoomDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const room = await roomService.createRoom(
        res.locals.createRoomDTO as ICreateRoomDTO
      );

      res.status(201).json({
        success: true,
        data: room
      });
    } catch (error) {
      next(error);
    }
  };

  public static getRooms = async (
    req: Request<
      Record<string, string>,
      unknown,
      unknown,
      { nombre?: string }
    >,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rooms = await roomService.getRooms({
        nombre: req.query.nombre
      });

      res.status(200).json({
        success: true,
        data: rooms
      });
    } catch (error) {
      next(error);
    }
  };

  public static getRoomById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const room =
        await roomService.getRoomById(req.params.id);

      res.status(200).json({
        success: true,
        data: room
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateRoomPartially = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const room = await roomService.updateRoom(
        req.params.id,
        res.locals.updateRoomDTO as IUpdateRoomDTO
      );

      res.status(200).json({
        success: true,
        data: room
      });
    } catch (error) {
      next(error);
    }
  };
}