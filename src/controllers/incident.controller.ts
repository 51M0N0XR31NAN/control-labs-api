import {
  NextFunction,
  Request,
  Response
} from 'express';

import { incidentService } from '../container';

import {
  ICreateIncidentDTO,
  IUpdateIncidentDTO
} from '../dtos/incident.dto';

export class IncidentController {
  public static createIncident = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const incident =
        await incidentService.createIncident(
          res.locals.createIncidentDTO as ICreateIncidentDTO
        );

      res.status(201).json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  };

  public static getIncidents = async (
    req: Request<
      Record<string, string>,
      unknown,
      unknown,
      {
        equipmentId?: string;
        reportedBy?: string;
        prioridad?: string;
        estado?: string;
      }
    >,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const incidents =
        await incidentService.getIncidents({
          equipmentId:
            req.query.equipmentId,
          reportedBy:
            req.query.reportedBy,
          prioridad:
            req.query.prioridad as
              ICreateIncidentDTO['prioridad'] |
              undefined,
          estado:
            req.query.estado as
              ICreateIncidentDTO['estado'] |
              undefined
        });

      res.status(200).json({
        success: true,
        data: incidents
      });
    } catch (error) {
      next(error);
    }
  };

  public static getIncidentById = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const incident =
        await incidentService.getIncidentById(
          req.params.id
        );

      res.status(200).json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  };

  public static updateIncidentPartially = async (
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const incident =
        await incidentService.updateIncident(
          req.params.id,
          res.locals.updateIncidentDTO as
            IUpdateIncidentDTO
        );

      res.status(200).json({
        success: true,
        data: incident
      });
    } catch (error) {
      next(error);
    }
  };
}