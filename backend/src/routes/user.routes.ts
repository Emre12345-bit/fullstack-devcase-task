import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authMiddleware, requireAdmin } from '../middleware/auth.middleware';
import { validateBody, validateQuery } from '../middleware/validator.middleware';
import { createUserSchema, updateUserSchema, getUsersQuerySchema } from '../validators/user.validator';

const router = Router();
const userController = new UserController();


router.use(authMiddleware);


router.get('/', validateQuery(getUsersQuerySchema), userController.getUsers);
router.get('/:id', userController.getUserById);


router.post('/', requireAdmin, validateBody(createUserSchema), userController.createUser);
router.put('/:id', requireAdmin, validateBody(updateUserSchema), userController.updateUser);
router.patch('/:id', requireAdmin, validateBody(updateUserSchema), userController.updateUser);
router.delete('/:id', requireAdmin, userController.deleteUser);

export default router;

