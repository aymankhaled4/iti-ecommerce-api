import express from 'express';
import authRoutes from '../src/routes/auth.routes.js';
import userRoutes from '../src/routes/user.routes.js';
import cartRoutes from "./routes/cart.routes.js";
import adminRoutes from '../src/routes/admin.routes.js';
import orderRoutes from './routes/order.routes.js';
import productRoutes from '../src/routes/product.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import categoryRoutes from '../src/routes/category.routes.js';
import wishlistRoutes from "../src/routes/wishlist.routes.js";


const app = express();
app.use(express.json());
app.use(authRoutes);
app.use(userRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/admin", adminRoutes);
app.use(productRoutes);
app.use(paymentRoutes);
app.use(categoryRoutes);
app.use(wishlistRoutes);

export default app;
