const API_URL = 'http://localhost:3000';

// Load users on page load
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    startWebhookPolling();
});

// Handle form submission
document.getElementById('userForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    
    try {
        const response = await fetch(`${API_URL}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email })
        });
        
        if (response.ok) {
            const user = await response.json();
            document.getElementById('userForm').reset();
            loadUsers();
            showNotification('User created successfully!');
        } else {
            alert('Error creating user');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to create user');
    }
});

// Load all users
async function loadUsers() {
    try {
        const response = await fetch(`${API_URL}/users`);
        const users = await response.json();
        
        const usersListDiv = document.getElementById('usersList');
        usersListDiv.innerHTML = '';
        
        users.forEach(user => {
            const userCard = createUserCard(user);
            usersListDiv.appendChild(userCard);
        });
    } catch (error) {
        console.error('Error loading users:', error);
        document.getElementById('usersList').innerHTML = '<div class="empty-message">Error loading users</div>';
    }
}

// Create user card element
function createUserCard(user) {
    const card = document.createElement('div');
    card.className = 'user-card';
    card.id = `user-${user.id}`;
    
    card.innerHTML = `
        <div class="user-info">
            <strong>${user.name}</strong>
            <span>${user.email}</span>
        </div>
        <div class="user-actions">
            <button class="btn-edit" onclick="editUser('${user.id}')">Edit</button>
            <button class="btn-delete" onclick="deleteUser('${user.id}')">Delete</button>
        </div>
    `;
    
    return card;
}

// Edit user
async function editUser(userId) {
    const newName = prompt('Enter new name:');
    const newEmail = prompt('Enter new email:');
    
    if (!newName || !newEmail) return;
    
    try {
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: newName, email: newEmail })
        });
        
        if (response.ok) {
            loadUsers();
            showNotification('User updated successfully!');
        } else {
            alert('Error updating user');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to update user');
    }
}

// Delete user
async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
        const response = await fetch(`${API_URL}/users/${userId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadUsers();
            showNotification('User deleted successfully!');
        } else {
            alert('Error deleting user');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to delete user');
    }
}

// Show notification
function showNotification(message) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.classList.remove('hidden');
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.classList.add('hidden');
        }, 300);
    }, 3000);
}

// Poll for webhook events
function startWebhookPolling() {
    setInterval(async () => {
        try {
            const response = await fetch(`${API_URL}/webhook-events`);
            const events = await response.json();
            
            // Check for new events
            const lastEventId = localStorage.getItem('lastEventId') || '0';
            const newEvents = events.filter(e => e.timestamp > lastEventId);
            
            if (newEvents.length > 0) {
                const latestEvent = newEvents[newEvents.length - 1];
                localStorage.setItem('lastEventId', latestEvent.timestamp);
                showNotification(`Webhook: ${latestEvent.event} received!`);
            }
        } catch (error) {
            // Silent fail
        }
    }, 2000);
}


