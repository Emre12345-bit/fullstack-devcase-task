import { Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { CreateUserInput, UpdateUserInput, GetUsersQuery } from '../validators/user.validator';
import { AuthRequest } from '../middleware/auth.middleware';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const query = req.query as unknown as GetUsersQuery;
      const result = await this.userService.getUsers(query);

      res.status(200).json({
        success: true,
        message: 'Users retrieved successfully',
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  getUserById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id;
      const user = await this.userService.getUserById(id);

      res.status(200).json({
        success: true,
        message: 'User retrieved successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  createUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data: CreateUserInput = req.body;
      const user = await this.userService.createUser(data);

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id;
      const data: UpdateUserInput = req.body;
      const user = await this.userService.updateUser(id, data);

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const id = req.params.id;
      const result = await this.userService.deleteUser(id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  };
}

