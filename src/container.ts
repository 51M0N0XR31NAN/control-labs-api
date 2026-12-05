import { prisma } from './db/prisma';

import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { LoanService } from './services/loan.service';

import { PrismaEquipmentRepository } from './repositories/prisma-equipment.repository';
import { EquipmentService } from './services/equipment.service';

import { PrismaRoomRepository } from './repositories/prisma-room.repository';
import { RoomService } from './services/room.service';

import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { UserService } from './services/user.service';

import { PrismaIncidentRepository } from './repositories/prisma-incident.repository';
import { IncidentService } from './services/incident.service';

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

const userRepository =
  new PrismaUserRepository(prisma);

export const userService =
  new UserService(userRepository);

const incidentRepository =
  new PrismaIncidentRepository(prisma);

export const incidentService =
  new IncidentService(incidentRepository);