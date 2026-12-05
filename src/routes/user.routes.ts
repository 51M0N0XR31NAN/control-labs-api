import { Router } from 'express';

import { UserController } from '../controllers/user.controller';

import {
  validateCreateUserPayload,
  validateUpdateUserPayload,
  validateUserIdParameter,
  validateUserSearchQuery
} from '../middlewares/validateUser.middleware';

const router = Router();

router.post(
  '/',
  validateCreateUserPayload,
  UserController.createUser
);

router.get(
  '/',
  validateUserSearchQuery,
  UserController.getUsers
);

router.get(
  '/:id',
  validateUserIdParameter,
  UserController.getUserById
);

router.patch(
  '/:id',
  validateUserIdParameter,
  validateUpdateUserPayload,
  UserController.updateUserPartially
);

export default router;