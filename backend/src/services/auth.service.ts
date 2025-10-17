import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';
import { UserRepository } from '../repositories/user.repository';
import { RefreshTokenRepository } from '../repositories/refresh-token.repository';
import { RegisterInput, LoginInput } from '../validators/auth.validator';
import { jwtConfig } from '../config/jwt';

export class AuthService {
  private userRepository: UserRepository;
  private refreshTokenRepository: RefreshTokenRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.refreshTokenRepository = new RefreshTokenRepository();
  }

  async register(data: RegisterInput) {
    
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    
    const hashedPassword = await bcrypt.hash(data.password, 10);

    
    const user = await this.userRepository.create({
      ...data,
      password: hashedPassword,
    });

    
    const accessToken = this.generateAccessToken(user.id, user.role);
    const refreshToken = this.generateRefreshToken(user.id);

    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
    await this.refreshTokenRepository.create(user.id, refreshToken, expiresAt);

    
    const userResponse = user.toJSON();
    delete (userResponse as any).password;

    return {
      user: userResponse,
      accessToken,
      refreshToken,
    };
  }

  async login(data: LoginInput) {
    
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    
    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    
    const accessToken = this.generateAccessToken(user.id, user.role);
    const refreshToken = this.generateRefreshToken(user.id);

    
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
    await this.refreshTokenRepository.create(user.id, refreshToken, expiresAt);

    
    const userResponse = user.toJSON();
    delete (userResponse as any).password;

    return {
      user: userResponse,
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(token: string) {
    try {
      
      const decoded = jwt.verify(token, jwtConfig.refreshSecret) as { userId: string };

      
      const storedToken = await this.refreshTokenRepository.findByToken(token);
      if (!storedToken) {
        throw new Error('Invalid refresh token');
      }

      
      if (storedToken.expiresAt < new Date()) {
        await this.refreshTokenRepository.deleteByToken(token);
        throw new Error('Refresh token expired');
      }

      
      const user = await this.userRepository.findById(decoded.userId);
      if (!user) {
        throw new Error('User not found');
      }

      
      const accessToken = this.generateAccessToken(decoded.userId, user.role);
      const newRefreshToken = this.generateRefreshToken(decoded.userId);

      
      await this.refreshTokenRepository.deleteByToken(token);
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      await this.refreshTokenRepository.create(decoded.userId, newRefreshToken, expiresAt);

      return {
        accessToken,
        refreshToken: newRefreshToken,
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  async logout(token: string) {
    await this.refreshTokenRepository.deleteByToken(token);
  }

  private generateAccessToken(userId: string, role: string): string {
    return jwt.sign({ userId, role }, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
    } as SignOptions);
  }

  private generateRefreshToken(userId: string): string {
    return jwt.sign({ userId }, jwtConfig.refreshSecret, {
      expiresIn: jwtConfig.refreshExpiresIn,
    } as SignOptions);
  }

  async verifyAccessToken(token: string): Promise<string> {
    try {
      const decoded = jwt.verify(token, jwtConfig.secret) as { userId: string };
      return decoded.userId;
    } catch (error) {
      throw new Error('Invalid access token');
    }
  }
}

