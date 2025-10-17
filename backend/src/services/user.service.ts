import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories/user.repository';
import { CreateUserInput, UpdateUserInput, GetUsersQuery } from '../validators/user.validator';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async getUsers(query: GetUsersQuery) {
    const { users, total } = await this.userRepository.findAll(query);
    
    return {
      data: users,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findById(id, true);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async createUser(data: CreateUserInput) {
    
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    
    if (data.parentId) {
      const parentExists = await this.userRepository.exists(data.parentId);
      if (!parentExists) {
        throw new Error('Parent user not found');
      }
    }

    
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await this.userRepository.create({
      ...data,
      password: hashedPassword,
    });

    return await this.userRepository.findById(user.id);
  }

  async updateUser(id: string, data: UpdateUserInput) {
    
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new Error('User not found');
    }

    
    if (data.email && data.email !== existingUser.email) {
      const emailExists = await this.userRepository.findByEmail(data.email);
      if (emailExists) {
        throw new Error('Email already in use');
      }
    }

    
    if (data.parentId !== undefined && data.parentId !== null) {
      if (data.parentId === id) {
        throw new Error('User cannot be their own parent');
      }
      const parentExists = await this.userRepository.exists(data.parentId);
      if (!parentExists) {
        throw new Error('Parent user not found');
      }
    }

    
    const updateData: any = { ...data };
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    
    return await this.userRepository.update(id, updateData);
  }

  async deleteUser(id: string) {
    const deleted = await this.userRepository.delete(id);
    if (!deleted) {
      throw new Error('User not found');
    }
    return { message: 'User deleted successfully' };
  }
}

