import { Router } from 'express';
import { RoomController } from '../controllers/room.controller';
import {
  validateCreateRoomPayload,
  validateRoomIdParameter,
  validateRoomSearchQuery,
  validateUpdateRoomPayload
} from '../middlewares/validateRoom.middleware';

const router = Router();

router.post(
  '/',
  validateCreateRoomPayload,
  RoomController.createRoom
);

router.get(
  '/',
  validateRoomSearchQuery,
  RoomController.getRooms
);

router.get(
  '/:id',
  validateRoomIdParameter,
  RoomController.getRoomById
);

router.patch(
  '/:id',
  validateRoomIdParameter,
  validateUpdateRoomPayload,
  RoomController.updateRoomPartially
);

export default router;