# E-Commerce Auth API (Machine Test)

A simple REST API for user authentication — register, login, and a protected profile route — built with Node.js, Express, MongoDB, and JWT.

## Tech Stack
- Node.js + Express.js
- MongoDB + Mongoose
- bcryptjs (password hashing)
- jsonwebtoken (JWT auth)
- express-validator (input validation)
- dotenv (environment variables)

## Folder Structure
```
project/
├── src/
│   ├── config/
│   │   └── db.js               # mongodb connection logic
│   ├── controllers/
│   │   └── authController.js   # register, login, profile logic
│   ├── middlewares/
│   │   └── authMiddleware.js   # jwt verify middleware
│   ├── models/
│   │   └── User.js             # user schema
│   ├── routes/
│   │   └── authRoutes.js       # /auth routes + validation rules
│   ├── services/                # kept empty for now (future business logic)
│   └── app.js                   # express app setup (middlewares + routes)
├── .env                          # your local environment variables
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── server.js                     # entry point (connects db + starts server)
```

**Why `app.js` and `server.js` are separate:** `app.js` only sets up Express (middleware + routes) and exports the app. `server.js` is the actual entry point — it loads env variables, connects to MongoDB, and starts listening. Keeping them apart makes it easy to test `app.js` later (e.g. with supertest) without needing a real server running.

## How to Run

1. Install dependencies
```
npm install
```

2. `.env` is already included with default values for local testing. If you're using MongoDB Atlas instead of a local DB, update `MONGO_URI`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce-auth
JWT_SECRET=thisismysupersecretkey
```

3. Start the server
```
npm run dev
```
(or `npm start` for a plain run without auto-restart)

Server runs at `http://localhost:5000`

## API Endpoints

### 1. Register — `POST /auth/register`
Body:
```json
{
  "name": "Debjit Biswas",
  "email": "debjit@example.com",
  "password": "test1234"
}
```
Success (201):
```json
{
  "success": true,
  "message": "User registered successfully"
}
```
Errors handled: missing fields, invalid email format, password under 6 characters, email already registered.

### 2. Login — `POST /auth/login`
Body:
```json
{
  "email": "debjit@example.com",
  "password": "test1234"
}
```
Success (200):
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "Debjit Biswas",
    "email": "debjit@example.com"
  }
}
```

### 3. Get Profile (Protected) — `GET /auth/profile`
Header:
```
Authorization: Bearer <token_from_login>
```
Success (200):
```json
{
  "success": true,
  "user": {
    "id": "...",
    "name": "Debjit Biswas",
    "email": "debjit@example.com",
    "createdAt": "2026-08-19T11:13:20.036Z"
  }
}
```
Without a token or with an invalid token, this returns `401`.

## Postman Requests

**Register**
```
POST http://localhost:5000/auth/register
Headers: Content-Type: application/json
Body (raw JSON):
{
  "name": "Debjit Biswas",
  "email": "debjit@example.com",
  "password": "test1234"
}
```

**Login**
```
POST http://localhost:5000/auth/login
Headers: Content-Type: application/json
Body (raw JSON):
{
  "email": "debjit@example.com",
  "password": "test1234"
}
```

**Get Profile**
```
GET http://localhost:5000/auth/profile
Headers: Authorization: Bearer <paste token from login response here>
```

You can also test with curl:
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"test1234"}'
```

---

## Project Explained Simply (for interview prep)

**1. What does `server.js` do vs `app.js`?**
`app.js` builds the Express app — it registers middleware (`express.json()` to parse request bodies) and mounts the `/auth` routes. It doesn't start listening on any port; it just exports the configured app. `server.js` is the actual starting point: it loads `.env` variables using `dotenv`, calls `connectDB()` to connect to MongoDB, and then calls `app.listen()` to start the server. Splitting them keeps concerns separate and makes the app easier to test later.

**2. How does registration work?**
When `POST /auth/register` is hit, `express-validator` rules (defined in `authRoutes.js`) run first — checking name isn't empty, email is a valid format, and password is at least 6 characters. If any rule fails, the controller reads `validationResult(req)` and returns a `400` with the first error message. If validation passes, we check `User.findOne({ email })` to see if that email is already taken. If not, we hash the password with `bcrypt.hash()` using a salt (so even if the database leaks, passwords aren't stored in plain text) and save the new user.

**3. How does login work?**
We find the user by email, then use `bcrypt.compare(enteredPassword, storedHashedPassword)` — bcrypt hashes are one-way, so we can't "unhash" the stored password, we can only check if a freshly hashed version of the entered password matches. If it matches, we sign a JWT with `jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '1d' })`. This token is what the client stores and sends back on future requests.

**4. What is JWT and why do we use it?**
JWT (JSON Web Token) is a way to prove "this user is logged in" without the server needing to store session data. The token itself contains the user's ID (encoded, not encrypted) and is signed with a secret key on the server. Any request with a valid token can be trusted, because only the server knows the secret used to sign it — if someone tampers with the token, verification fails.

**5. How does the protected route work?**
`GET /auth/profile` has `authMiddleware` attached before the controller. This middleware reads the `Authorization: Bearer <token>` header, verifies the token with `jwt.verify()`, and if valid, attaches the decoded user ID to `req.user`. The controller then uses `req.user.id` to fetch that user's details from MongoDB. If the token is missing or invalid, the middleware immediately responds with `401` and the controller never runs.

**6. Why hash passwords with bcrypt instead of storing them directly?**
If the database is ever compromised, plain text passwords would expose every user's real password immediately. bcrypt hashing is a one-way transformation with a built-in random "salt", so even two users with the same password get different hashes, and there's no way to reverse a hash back to the original password.

**7. What is middleware in Express?**
Middleware is just a function that runs between the incoming request and the final route handler. It receives `(req, res, next)` and can either modify the request, end the response early (like returning 401), or call `next()` to pass control to the next function in the chain. `authMiddleware` is a good example — it checks the token before ever letting the request reach the actual profile logic.

**8. Why use `express-validator` instead of manual `if` checks?**
It's cleaner and more declarative — instead of writing a bunch of `if (!email) ...` checks by hand, you describe the rules once (`body("email").isEmail()...`) and just check `validationResult(req)` in the controller. It's also easier to extend later without cluttering the controller with validation logic.
