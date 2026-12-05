import app from './src/app';
import { prisma } from './src/db/prisma';

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    await prisma.$connect();

    const server = app.listen(PORT, () => {
      console.log(
        `🚀 Servidor ControlLabs corriendo en http://localhost:${PORT}`
      );
    });

    let shuttingDown = false;

    const shutdown = (signal: string): void => {
      if (shuttingDown) return;
      shuttingDown = true;

      console.log(`Recibida señal ${signal}; cerrando el servidor...`);

      server.close((serverError) => {
        void prisma
          .$disconnect()
          .then(() => {
            if (serverError) {
              console.error('Error al cerrar el servidor HTTP:', serverError);
              process.exitCode = 1;
              return;
            }

            console.log('Servidor HTTP y conexión Prisma cerrados.');
          })
          .catch((databaseError: unknown) => {
            console.error('Error al cerrar Prisma:', databaseError);
            process.exitCode = 1;
          });
      });
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error(
      'No se pudo conectar a PostgreSQL; el servidor no inició.',
      error
    );

    try {
      await prisma.$disconnect();
    } catch (disconnectError) {
      console.error('Error al cerrar Prisma:', disconnectError);
    }

    process.exitCode = 1;
  }
};

void startServer();