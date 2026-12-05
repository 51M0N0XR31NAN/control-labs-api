import { Router } from 'express';

import {
  IncidentController
} from '../controllers/incident.controller';

import {
  validateCreateIncidentPayload,
  validateIncidentIdParameter,
  validateIncidentSearchQuery,
  validateUpdateIncidentPayload
} from '../middlewares/validateIncident.middleware';

const router = Router();

router.post(
  '/',
  validateCreateIncidentPayload,
  IncidentController.createIncident
);

router.get(
  '/',
  validateIncidentSearchQuery,
  IncidentController.getIncidents
);

router.get(
  '/:id',
  validateIncidentIdParameter,
  IncidentController.getIncidentById
);

router.patch(
  '/:id',
  validateIncidentIdParameter,
  validateUpdateIncidentPayload,
  IncidentController.updateIncidentPartially
);

export default router;