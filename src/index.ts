import express from 'express';
import { AuthService } from './services/AuthService';
import { UserController } from './controllers/UserController';
import { createRateLimiter } from './middleware/rateLimiter';

const app = express();
app.use(express.json());

const authService = new AuthService();
const userController = new UserController(authService);

// Rate limiter for auth endpoints: 5 requests per 15 minutes
const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth endpoints with rate limiting
app.post('/api/auth/register', authRateLimiter, userController.register.bind(userController));
app.post('/api/auth/login', authRateLimiter, userController.login.bind(userController));
app.get('/api/auth/verify', userController.verifyToken.bind(userController));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

