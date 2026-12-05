import { prisma } from './db/prisma';

import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { LoanService } from './services/loan.service';

import { PrismaEquipmentRepository } from './repositories/prisma-equipment.repository';
import { EquipmentService } from './services/equipment.service';

import { PrismaRoomRepository } from './repositories/prisma-room.repository';
import { RoomService } from './services/room.service';

const loanRepository =
  new PrismaLoanRepository(prisma);

export const loanService =
  new LoanService(loanRepository);

const equipmentRepository =
  new PrismaEquipmentRepository(prisma);

export const equipmentService =
  new EquipmentService(equipmentRepository);

const roomRepository =
  new PrismaRoomRepository(prisma);

export const roomService =
  new RoomService(roomRepository);