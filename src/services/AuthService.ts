import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

interface User {
  id: string;
  email: string;
  passwordHash: string;
}

// In-memory user store (for testing purposes)
const users: Map<string, User> = new Map();

export class AuthService {
  private readonly JWT_SECRET: string;
  private readonly TOKEN_EXPIRY: string = '1h'; // Fixed expiry - this is an issue to fix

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
   * Authenticate user and generate token
   * @param email User email
   * @param password Plain text password
   * @returns JWT token
   */
  async login(email: string, password: string): Promise<string> {
    const user = Array.from(users.values()).find(u => u.email === email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Generate token - currently no refresh token support
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      this.JWT_SECRET,
      { expiresIn: this.TOKEN_EXPIRY }
    );

    return token;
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

  private generateUserId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

