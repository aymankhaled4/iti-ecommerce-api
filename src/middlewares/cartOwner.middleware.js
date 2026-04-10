import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { ENV } from "../config/env.js";
import { sendError } from "../utils/response.js";

const GUEST_ID_HEADER = "x-guest-cart-id";

const getGuestId = (req) => {
  const headerGuestId = req.headers[GUEST_ID_HEADER];
  const bodyGuestId = req.body?.guestCartId;
  const queryGuestId = req.query?.guestCartId;

  return headerGuestId || bodyGuestId || queryGuestId || null;
};

const resolveCartOwner = ({ allowCreateGuest = false } = {}) => {
  return (req, res, next) => {
    const token = req.headers.token;

    if (token) {
      try {
        const decoded = jwt.verify(token, ENV.JWT_SECRET);

        req.user = {
          id: decoded.id,
          email: decoded.email,
          role: decoded.role,
        };

        req.cartOwner = {
          type: "user",
          userId: decoded.id,
        };

        return next();
      } catch (_err) {
        return sendError(res, "Invalid or expired token", 401);
      }
    }

    let guestId = getGuestId(req);

    if (!guestId && allowCreateGuest) {
      guestId = randomUUID();
    }

    if (!guestId) {
      return sendError(
        res,
        "Authentication token or x-guest-cart-id header is required",
        401,
      );
    }

    req.cartOwner = {
      type: "guest",
      guestId,
    };

    return next();
  };
};

export default resolveCartOwner;
