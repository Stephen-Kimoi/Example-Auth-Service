import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';

export class UserController {
  constructor(private authService: AuthService) {}

  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      // Basic email validation - could be improved
      if (!email.includes('@')) {
        res.status(400).json({ error: 'Invalid email format' });
        return;
      }

      const user = await this.authService.register(email, password);
      res.status(201).json({ user });
    } catch (error) {
      if (error instanceof Error && error.message === 'User already exists') {
        res.status(409).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const { token, refreshToken } = await this.authService.login(email, password);
      res.json({ token, refreshToken });
    } catch (error) {
      if (error instanceof Error && error.message === 'Invalid credentials') {
        res.status(401).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async verifyToken(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Missing or invalid authorization header' });
        return;
      }

      const token = authHeader.substring(7);
      const decoded = this.authService.verifyToken(token);
      res.json({ user: decoded });
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid or expired')) {
        res.status(401).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({ error: 'Refresh token is required' });
        return;
      }

      const { token, refreshToken: newRefreshToken } = await this.authService.refreshAccessToken(refreshToken);
      res.json({ token, refreshToken: newRefreshToken });
    } catch (error) {
      if (error instanceof Error && (error.message === 'Invalid refresh token' || error.message === 'Refresh token expired')) {
        res.status(401).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }
}

