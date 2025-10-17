import { Op, WhereOptions } from 'sequelize';
import { User } from '../models';
import { GetUsersQuery } from '../validators/user.validator';

export class UserRepository {
  async findById(id: string, includeChildren = false): Promise<User | null> {
    const options: any = {
      attributes: { exclude: ['password'] },
    };

    if (includeChildren) {
      options.include = [
        {
          model: User,
          as: 'children',
          attributes: { exclude: ['password'] },
          include: [
            {
              model: User,
              as: 'children',
              attributes: { exclude: ['password'] },
            },
          ],
        },
      ];
    }

    return await User.findByPk(id, options);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await User.findOne({ where: { email } });
  }

  async findAll(query: GetUsersQuery): Promise<{ users: User[]; total: number }> {
    const { page, limit, sortBy, sortOrder, search, role, status, parentId } = query;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {};

    
    if (search) {
      (where as any)[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    
    if (role) {
      where.role = role;
    }

    
    if (status) {
      where.status = status;
    }

    
    if (parentId !== undefined) {
      where.parentId = parentId;
    }

    
    const count = await User.count({ where });

    
    const rows = await User.findAll({
      where,
      limit,
      offset,
      order: [[sortBy, sortOrder.toUpperCase()]],
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'children',
          attributes: { exclude: ['password'] },
          include: [
            {
              model: User,
              as: 'children',
              attributes: { exclude: ['password'] },
            },
          ],
        },
      ],
    });

    return { users: rows, total: count };
  }

  async create(userData: Partial<User>): Promise<User> {
    return await User.create(userData as any);
  }

  async update(id: string, userData: Partial<User>): Promise<User | null> {
    const user = await User.findByPk(id);
    if (!user) return null;

    await user.update(userData);
    return await this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const user = await User.findByPk(id);
    if (!user) return false;

    await user.destroy();
    return true;
  }

  async exists(id: string): Promise<boolean> {
    const count = await User.count({ where: { id } });
    return count > 0;
  }
}

