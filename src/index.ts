import express from 'express';
import { AuthService } from './services/AuthService';
import { UserController } from './controllers/UserController';

const app = express();
app.use(express.json());

const authService = new AuthService();
const userController = new UserController(authService);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth endpoints
app.post('/api/auth/register', userController.register.bind(userController));
app.post('/api/auth/login', userController.login.bind(userController));
app.post('/api/auth/refresh', userController.refreshToken.bind(userController));
app.get('/api/auth/verify', userController.verifyToken.bind(userController));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

