import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

interface User {
  id: string;
  email: string;
  passwordHash: string;
}

// In-memory user store (for testing purposes)
const users: Map<string, User> = new Map();

// In-memory refresh token store (for testing purposes)
const refreshTokens: Map<string, { userId: string; email: string; expiresAt: number }> = new Map();

export class AuthService {
  private readonly JWT_SECRET: string;
  private readonly TOKEN_EXPIRY: string = '1h'; // Fixed expiry - this is an issue to fix
  private readonly REFRESH_TOKEN_EXPIRY_DAYS: number = 7; // 7 days for refresh tokens

  constructor() {
    // TODO: Move to environment variable
    this.JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key-change-in-production';
  }

  /**
   * Register a new user
   * @param email User email
   * @param password Plain text password
   * @returns User object without password
   */
  async register(email: string, password: string): Promise<Omit<User, 'passwordHash'>> {
    // Check if user already exists
    const existingUser = Array.from(users.values()).find(u => u.email === email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = this.generateUserId();

    const user: User = {
      id: userId,
      email,
      passwordHash
    };

    users.set(userId, user);

    return {
      id: user.id,
      email: user.email
    };
  }

  /**
   * Authenticate user and generate tokens
   * @param email User email
   * @param password Plain text password
   * @returns Object with access token and refresh token
   */
  async login(email: string, password: string): Promise<{ token: string; refreshToken: string }> {
    const user = Array.from(users.values()).find(u => u.email === email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Generate access token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      this.JWT_SECRET,
      { expiresIn: this.TOKEN_EXPIRY }
    );

    // Generate refresh token
    const refreshToken = this.generateRefreshToken();
    const expiresAt = Date.now() + this.REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
    
    refreshTokens.set(refreshToken, {
      userId: user.id,
      email: user.email,
      expiresAt,
    });

    return { token, refreshToken };
  }

  /**
   * Verify JWT token
   * @param token JWT token
   * @returns Decoded token payload
   */
  verifyToken(token: string): { userId: string; email: string } {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as { userId: string; email: string };
      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Refresh access token using refresh token
   * @param refreshToken Refresh token string
   * @returns New access token and refresh token
   */
  async refreshAccessToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    const tokenData = refreshTokens.get(refreshToken);
    
    if (!tokenData) {
      throw new Error('Invalid refresh token');
    }

    if (tokenData.expiresAt < Date.now()) {
      refreshTokens.delete(refreshToken);
      throw new Error('Refresh token expired');
    }

    // Generate new access token
    const token = jwt.sign(
      { userId: tokenData.userId, email: tokenData.email },
      this.JWT_SECRET,
      { expiresIn: this.TOKEN_EXPIRY }
    );

    // Generate new refresh token and invalidate old one
    refreshTokens.delete(refreshToken);
    const newRefreshToken = this.generateRefreshToken();
    const expiresAt = Date.now() + this.REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
    
    refreshTokens.set(newRefreshToken, {
      userId: tokenData.userId,
      email: tokenData.email,
      expiresAt,
    });

    return { token, refreshToken: newRefreshToken };
  }

  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateRefreshToken(): string {
    return `refresh_${Date.now()}_${Math.random().toString(36).substr(2, 16)}`;
  }
}

