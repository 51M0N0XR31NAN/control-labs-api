"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomController = void 0;
const container_1 = require("../container");
class RoomController {
    static createRoom = async (req, res, next) => {
        try {
            const room = await container_1.roomService.createRoom(res.locals.createRoomDTO);
            res.status(201).json({
                success: true,
                data: room
            });
        }
        catch (error) {
            next(error);
        }
    };
    static getRooms = async (req, res, next) => {
        try {
            const rooms = await container_1.roomService.getRooms({
                nombre: req.query.nombre
            });
            res.status(200).json({
                success: true,
                data: rooms
            });
        }
        catch (error) {
            next(error);
        }
    };
    static getRoomById = async (req, res, next) => {
        try {
            const room = await container_1.roomService.getRoomById(req.params.id);
            res.status(200).json({
                success: true,
                data: room
            });
        }
        catch (error) {
            next(error);
        }
    };
    static updateRoomPartially = async (req, res, next) => {
        try {
            const room = await container_1.roomService.updateRoom(req.params.id, res.locals.updateRoomDTO);
            res.status(200).json({
                success: true,
                data: room
            });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.RoomController = RoomController;
