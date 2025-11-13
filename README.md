
#REST API with webhook support built using Node.js and Express.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start server:
```bash
npm start
```

3. Open browser:
```
http://localhost:3000
```

## API Endpoints

- POST /users - Create new user
- GET /users/:id - Get user by ID
- PUT /users/:id - Update user
- DELETE /users/:id - Delete user
- POST /webhook - Webhook receiver (requires x-webhook-secret header)
- POST /simulate-webhook - Simulate webhook event
- GET /webhook-events - Get all webhook events

## Webhook Secret

Default secret: `mysecretkey123`
Send webhook with header: `x-webhook-secret: mysecretkey123`

