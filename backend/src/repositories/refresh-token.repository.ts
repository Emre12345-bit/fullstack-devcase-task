import { RefreshToken } from '../models';

export class RefreshTokenRepository {
  async create(userId: string, token: string, expiresAt: Date): Promise<RefreshToken> {
    return await RefreshToken.create({
      userId,
      token,
      expiresAt,
    });
  }

  async findByToken(token: string): Promise<RefreshToken | null> {
    return await RefreshToken.findOne({ where: { token } });
  }

  async deleteByToken(token: string): Promise<boolean> {
    const result = await RefreshToken.destroy({ where: { token } });
    return result > 0;
  }

  async deleteByUserId(userId: string): Promise<number> {
    return await RefreshToken.destroy({ where: { userId } });
  }

  async deleteExpired(): Promise<number> {
    return await RefreshToken.destroy({
      where: {
        expiresAt: {
          $lt: new Date(),
        },
      },
    });
  }
}

