"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EquipmentController = void 0;
const container_1 = require("../container");
class EquipmentController {
    static createEquipment = async (req, res, next) => {
        try {
            const equipment = await container_1.equipmentService.createEquipment(res.locals.createEquipmentDTO);
            res.status(201).json({
                success: true,
                data: equipment
            });
        }
        catch (error) {
            next(error);
        }
    };
    static getEquipment = async (req, res, next) => {
        try {
            const equipment = await container_1.equipmentService.getEquipment({
                roomId: req.query.roomId
            });
            res.status(200).json({
                success: true,
                data: equipment
            });
        }
        catch (error) {
            next(error);
        }
    };
    static getEquipmentById = async (req, res, next) => {
        try {
            const equipment = await container_1.equipmentService.getEquipmentById(req.params.id);
            res.status(200).json({
                success: true,
                data: equipment
            });
        }
        catch (error) {
            next(error);
        }
    };
    static updateEquipmentPartially = async (req, res, next) => {
        try {
            const equipment = await container_1.equipmentService.updateEquipment(req.params.id, res.locals.updateEquipmentDTO);
            res.status(200).json({
                success: true,
                data: equipment
            });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.EquipmentController = EquipmentController;
