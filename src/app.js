import express from 'express';
import authRoutes from '../src/routes/auth.routes.js';
import userRoutes from '../src/routes/user.routes.js';

const app = express();

app.use(express.json());
app.use(authRoutes);
app.use(userRoutes);

export default app;