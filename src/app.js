import express from 'express';
import authRoutes from '../src/routes/auth.routes.js';
import userRoutes from '../src/routes/user.routes.js';
import adminRoutes from '../src/routes/admin.routes.js';
import orderRoutes from './routes/order.routes.js';

const app = express();

app.use(express.json());
app.use(authRoutes);
app.use(userRoutes);
app.use(adminRoutes);
app.use("/api/orders",orderRoutes);
export default app;