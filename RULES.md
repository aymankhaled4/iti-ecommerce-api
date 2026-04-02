# RULES.md — E-Commerce API Team Rules

This file is the team contract. Every member must read it before
writing a single line of code. It is updated by team consensus only.

---

## Git Workflow

- `main` branch is protected. No direct pushes ever.
- `dev` is the integration branch. All features merge here first.
- Branch naming: `feature/your-feature-name`, `fix/bug-name`
  Examples: `feature/auth-login`, `fix/cart-quantity-bug`
- One feature = one branch. Never mix unrelated changes.
- Pull Requests require at least one team member review before merge.
- Write a clear PR description: what you did, why, and how to test it.
- Commit messages must be descriptive.
  Good: `feat: add JWT middleware with role check`
  Bad: `update`, `fix`, `wip`, `done`
- Never commit .env files. The .env.example is the only committed
  environment reference.

---

## Code Style

- Use async/await. Never use raw Promises or callbacks.
- Every async controller function must be wrapped in try/catch.
- Never use console.log in production code. Use a logger or remove it.
- All responses must go through utils/response.js sendSuccess or sendError.
  Never use res.json() or res.send() directly.
- All route handlers must call next(error) on failure, not res.json
  an error inline. The global error middleware handles all errors.
- Use named exports, not default exports, in models and controllers.
- Constants belong in utils/constants.js. Never hardcode status strings,
  role names, or numeric HTTP codes in controllers.

---

## Architecture Rules

- Routes: path + method + middleware chain + controller reference only.
  No logic in route files.
- Controllers: receive req/res, call model functions, call utils,
  return response. Business logic lives here for now.
- Models: talk to Firestore only. A model function must return plain
  JS objects or arrays. Never return Firestore DocumentSnapshots.
- Middlewares: reusable request-level logic only. auth, role check,
  validation, upload. Nothing else.
- Validations: use express-validator. Each route that accepts a body
  must have a validation chain imported from the validations folder.

---

## Firestore Rules

- Every Firestore write must include an updatedAt timestamp.
- Every Firestore create must include a createdAt timestamp.
- Use Firestore serverTimestamp() for both fields, not new Date().
- Never read a document and write back in two separate operations
  when data consistency matters. Use Firestore transactions.
  Example: decrementing stock on order placement.
- Soft delete: use isDeleted: true instead of deleting documents.
  Every query that lists users or products must filter isDeleted === false.
- Never store the live product price in an order by reference.
  Always copy the price into the order at placement time.

---

## Security Rules

- Never trust client-supplied roles. Always read the role from the
  Firestore user document after validating the JWT.
- Never expose the full user document in API responses. Whitelist
  the fields you return explicitly.
- Validate and sanitize every input. Use express-validator.
- Stripe webhook signatures must be verified using the Stripe SDK.
  Never trust a webhook body without signature verification.
- All admin endpoints must be behind both authMiddleware
  AND adminMiddleware.
- Rate limiting must be applied to auth routes
  (registration, login, password reset).

---

## API Response Format

All responses must follow this exact shape:

Success:
{
"success": true,
"data": { ... },
"message": "Optional message"
}

Error:
{
"success": false,
"message": "Error description",
"errors": [ ... ] // optional, for validation errors
}

---

## Testing an Endpoint

Before marking a task as done, you must:

1. Test the happy path in Postman or Thunder Client.
2. Test at least two error cases (missing fields, wrong role, etc.).
3. Test that authorization actually blocks unauthorized users.
4. Share your Postman collection or add the request to the team's
   shared collection.

---

## Ownership

Each team member owns their assigned modules.
If you need to touch another member's module, communicate first.
Breaking someone else's endpoints without telling them is a blocker
for the whole team.
