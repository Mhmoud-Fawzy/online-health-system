// Authentication Module
// This file handles login, registration, and authentication

// Check if user is already logged in on page load
window.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();
    
    // If on login/register page and user is logged in, redirect to dashboard
    if (window.location.pathname.includes('index.html') || 
        window.location.pathname.includes('register.html') ||
        window.location.pathname === '/') {
        if (currentUser) {
            redirectToDashboard(currentUser.role);
        }
    }
    
    setupEventListeners();
});

// Setup event listeners for forms
function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
        
        // Show/hide doctor fields based on role selection
        const roleSelect = document.getElementById('role');
        if (roleSelect) {
            roleSelect.addEventListener('change', function() {
                const doctorFields = document.getElementById('doctorFields');
                if (this.value === 'doctor') {
                    doctorFields.style.display = 'block';
                } else {
                    doctorFields.style.display = 'none';
                }
            });
        }
    }
}

// Handle login
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    // Validate inputs
    if (!email || !password || !role) {
        showAlert('Please fill in all fields', 'error');
        return;
    }
    
    // Find user
    const user = findUserByEmail(email);
    
    if (!user) {
        showAlert('User not found. Please register first.', 'error');
        return;
    }
    
    // Check password
    if (user.password !== password) {
        showAlert('Incorrect password', 'error');
        return;
    }
    
    // Check role
    if (user.role !== role) {
        showAlert(`This account is registered as ${user.role}`, 'error');
        return;
    }
    
    // Check if doctor is approved
    if (user.role === 'doctor' && !user.approved) {
        showAlert('Your account is pending approval by admin', 'error');
        return;
    }
    
    // Login successful
    setCurrentUser(email);
    showAlert('Login successful! Redirecting...', 'success');
    
    setTimeout(() => {
        redirectToDashboard(user.role);
    }, 1000);
}

// Handle registration
function handleRegister(event) {
    event.preventDefault();
    
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const phone = document.getElementById('phone').value.trim();
    const role = document.getElementById('role').value;
    
    // Validate inputs
    if (!fullName || !email || !password || !phone || !role) {
        showAlert('Please fill in all required fields', 'error');
        return;
    }
    
    // Check if email already exists
    const existingUser = findUserByEmail(email);
    if (existingUser) {
        showAlert('Email already registered. Please login.', 'error');
        return;
    }
    
    // Create user object
    const userData = {
        name: fullName,
        email: email,
        password: password,
        phone: phone,
        role: role
    };
    
    // Add doctor-specific fields
    if (role === 'doctor') {
        const specialization = document.getElementById('specialization').value.trim();
        const license = document.getElementById('license').value.trim();
        
        if (!specialization || !license) {
            showAlert('Please fill in all doctor fields', 'error');
            return;
        }
        
        userData.specialization = specialization;
        userData.license = license;
    }
    
    // Add user
    const newUser = addUser(userData);
    
    if (role === 'doctor') {
        showAlert('Registration successful! Your account is pending admin approval.', 'success');
    } else {
        showAlert('Registration successful! Redirecting to login...', 'success');
    }
    
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// Redirect to appropriate dashboard
function redirectToDashboard(role) {
    switch(role) {
        case 'patient':
            window.location.href = 'patient-dashboard.html';
            break;
        case 'doctor':
            window.location.href = 'doctor-dashboard.html';
            break;
        case 'admin':
            window.location.href = 'admin-dashboard.html';
            break;
        default:
            window.location.href = 'index.html';
    }
}

// Logout function (used in all dashboards)
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        clearCurrentUser();
        window.location.href = 'index.html';
    }
}

// Show alert message
function showAlert(message, type) {
    // Remove existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Insert alert at the top of the form
    const form = document.querySelector('.form');
    if (form) {
        form.insertBefore(alert, form.firstChild);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            alert.remove();
        }, 5000);
    }
}

// Protect dashboard pages (check if user is logged in)
function checkAuth(requiredRole) {
    const currentUser = getCurrentUser();
    
    if (!currentUser) {
        // Not logged in, redirect to login
        window.location.href = 'index.html';
        return false;
    }
    
    if (requiredRole && currentUser.role !== requiredRole) {
        // Wrong role, redirect to correct dashboard
        alert('Access denied. Redirecting to your dashboard.');
        redirectToDashboard(currentUser.role);
        return false;
    }
    
    return true;
}