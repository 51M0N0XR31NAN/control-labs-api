"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const container_1 = require("../container");
class UserController {
    static createUser = async (req, res, next) => {
        try {
            const user = await container_1.userService.createUser(res.locals.createUserDTO);
            res.status(201).json({
                success: true,
                data: user
            });
        }
        catch (error) {
            next(error);
        }
    };
    static getUsers = async (req, res, next) => {
        try {
            const activo = req.query.activo === undefined
                ? undefined
                : req.query.activo === 'true';
            const users = await container_1.userService.getUsers({
                rol: req.query.rol,
                activo
            });
            res.status(200).json({
                success: true,
                data: users
            });
        }
        catch (error) {
            next(error);
        }
    };
    static getUserById = async (req, res, next) => {
        try {
            const user = await container_1.userService.getUserById(req.params.id);
            res.status(200).json({
                success: true,
                data: user
            });
        }
        catch (error) {
            next(error);
        }
    };
    static updateUserPartially = async (req, res, next) => {
        try {
            const user = await container_1.userService.updateUser(req.params.id, res.locals.updateUserDTO);
            res.status(200).json({
                success: true,
                data: user
            });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.UserController = UserController;
