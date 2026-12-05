import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment.controller';
import {
  validateCreateEquipmentPayload,
  validateEquipmentIdParameter,
  validateEquipmentSearchQuery,
  validateUpdateEquipmentPayload
} from '../middlewares/validateEquipment.middleware';

const router = Router();

router.post(
  '/',
  validateCreateEquipmentPayload,
  EquipmentController.createEquipment
);

router.get(
  '/',
  validateEquipmentSearchQuery,
  EquipmentController.getEquipment
);

router.get(
  '/:id',
  validateEquipmentIdParameter,
  EquipmentController.getEquipmentById
);

router.patch(
  '/:id',
  validateEquipmentIdParameter,
  validateUpdateEquipmentPayload,
  EquipmentController.updateEquipmentPartially
);

export default router;