"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncidentController = void 0;
const container_1 = require("../container");
class IncidentController {
    static createIncident = async (req, res, next) => {
        try {
            const incident = await container_1.incidentService.createIncident(res.locals.createIncidentDTO);
            res.status(201).json({
                success: true,
                data: incident
            });
        }
        catch (error) {
            next(error);
        }
    };
    static getIncidents = async (req, res, next) => {
        try {
            const incidents = await container_1.incidentService.getIncidents({
                equipmentId: req.query.equipmentId,
                reportedBy: req.query.reportedBy,
                prioridad: req.query.prioridad,
                estado: req.query.estado
            });
            res.status(200).json({
                success: true,
                data: incidents
            });
        }
        catch (error) {
            next(error);
        }
    };
    static getIncidentById = async (req, res, next) => {
        try {
            const incident = await container_1.incidentService.getIncidentById(req.params.id);
            res.status(200).json({
                success: true,
                data: incident
            });
        }
        catch (error) {
            next(error);
        }
    };
    static updateIncidentPartially = async (req, res, next) => {
        try {
            const incident = await container_1.incidentService.updateIncident(req.params.id, res.locals.updateIncidentDTO);
            res.status(200).json({
                success: true,
                data: incident
            });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.IncidentController = IncidentController;
