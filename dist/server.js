"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./src/app"));
const prisma_1 = require("./src/db/prisma");
const PORT = process.env.PORT || 5000;
const startServer = async () => {
    try {
        await prisma_1.prisma.$connect();
        const server = app_1.default.listen(PORT, () => {
            console.log(`🚀 Servidor ControlLabs corriendo en http://localhost:${PORT}`);
        });
        let shuttingDown = false;
        const shutdown = (signal) => {
            if (shuttingDown)
                return;
            shuttingDown = true;
            console.log(`Recibida señal ${signal}; cerrando el servidor...`);
            server.close((serverError) => {
                void prisma_1.prisma
                    .$disconnect()
                    .then(() => {
                    if (serverError) {
                        console.error('Error al cerrar el servidor HTTP:', serverError);
                        process.exitCode = 1;
                        return;
                    }
                    console.log('Servidor HTTP y conexión Prisma cerrados.');
                })
                    .catch((databaseError) => {
                    console.error('Error al cerrar Prisma:', databaseError);
                    process.exitCode = 1;
                });
            });
        };
        process.once('SIGINT', () => shutdown('SIGINT'));
        process.once('SIGTERM', () => shutdown('SIGTERM'));
    }
    catch (error) {
        console.error('No se pudo conectar a PostgreSQL; el servidor no inició.', error);
        try {
            await prisma_1.prisma.$disconnect();
        }
        catch (disconnectError) {
            console.error('Error al cerrar Prisma:', disconnectError);
        }
        process.exitCode = 1;
    }
};
void startServer();
