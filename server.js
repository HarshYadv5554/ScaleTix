const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;
let users = [];
let webhookEvents = [];
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

function generateId() {
    return Date.now().toString();
}

// Create new user
app.post('/users', (req, res) => {
    const { name, email } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required' });
    }
    
    const newUser = {
        id: generateId(),
        name: name,
        email: email
    };
    
    users.push(newUser);
    res.status(201).json(newUser);
});

// Get all users
app.get('/users', (req, res) => {
    res.json(users);
});

// Get user by ID
app.get('/users/:id', (req, res) => {
    const userId = req.params.id;
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(user);
});

// Update user
app.put('/users/:id', (req, res) => {
    const userId = req.params.id;
    const { name, email } = req.body;
    
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    if (name) users[userIndex].name = name;
    if (email) users[userIndex].email = email;
    
    res.json(users[userIndex]);
});

// Delete user
app.delete('/users/:id', (req, res) => {
    const userId = req.params.id;
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    users.splice(userIndex, 1);
    res.json({ message: 'User deleted successfully' });
});

// POST /webhook - Webhook receiver
app.post('/webhook', (req, res) => {
    const webhookSecret = req.headers['x-webhook-secret'];
    const expectedSecret = 'mysecretkey123';
    
    if (webhookSecret !== expectedSecret) {
        return res.status(401).json({ error: 'Unauthorized: Invalid webhook secret' });
    }
    
    const { event, data } = req.body;
    
    if (!event || !data) {
        return res.status(400).json({ error: 'Event and data are required' });
    }
    
    // Log webhook event
    const webhookEvent = {
        event: event,
        data: data,
        timestamp: new Date().toISOString()
    };
    
    webhookEvents.push(webhookEvent);
    console.log('Webhook received:', webhookEvent);
    
    res.json({ message: 'Webhook received successfully', event: webhookEvent });
});

// POST /simulate-webhook - Simulate webhook sender
app.post('/simulate-webhook', (req, res) => {
    const { event, data } = req.body;
    
    if (!event || !data) {
        return res.status(400).json({ error: 'Event and data are required' });
    }
    
    // Simulate webhook by calling webhook handler directly
    const webhookEvent = {
        event: event,
        data: data,
        timestamp: new Date().toISOString()
    };
    
    webhookEvents.push(webhookEvent);
    console.log('Webhook simulated:', webhookEvent);
    
    res.json({ message: 'Webhook simulated successfully', event: webhookEvent });
});

// Get all webhook events
app.get('/webhook-events', (req, res) => {
    res.json(webhookEvents);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

