export const ROLES = {
    CUSTOMER: "customer",
    ADMIN: "admin",
};

export const ORDER_STATUS = {
    PENDING: "pending",
    CONFIRMED: "confirmed",
    PROCESSING: "processing",
    SHIPPED: "shipped",
    DELIVERED: "delivered",
    CANCELLED: "cancelled",
};

export const PAYMENT_STATUS = {
    PENDING: "pending",
    PAID: "paid",
    FAILED: "failed",
    REFUNDED: "refunded",
};

export const PAYMENT_METHOD = {
    STRIPE: "stripe",
    PAYPAL: "paypal",
    COD: "cod",
    WALLET: "wallet",
    CACHE: "cache",
};

export const NOTIFICATION_TYPES = {
    ORDER_CONFIRMED: "order_confirmed",
    ORDER_SHIPPED: "order_shipped",
    ORDER_DELIVERED: "order_delivered",
    ORDER_CANCELLED: "order_cancelled",
};