import express from 'express';
import userRoutes from './routes/user.routes.js';
import paymentRoutes from './routes/payment.routes.js';

const app = express();

app.use(express.json());
app.use(userRoutes);
app.use("/api/payment", paymentRoutes);
export default app;