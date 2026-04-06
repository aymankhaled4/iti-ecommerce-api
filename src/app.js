import express from 'express';
import authRoutes from '../src/routes/auth.routes.js';
import userRoutes from '../src/routes/user.routes.js';
import adminRoutes from '../src/routes/admin.routes.js';
import productRoutes from '../src/routes/product.routes.js';
import categoryRoutes from '../src/routes/category.routes.js';
import wishlistRoutes from "../src/routes/wishlist.routes.js";

const app = express();

app.use(express.json());
app.use(authRoutes);
app.use(userRoutes);
app.use('/admin', adminRoutes);
app.use(productRoutes);
app.use(categoryRoutes);
app.use(wishlistRoutes);

export default app;