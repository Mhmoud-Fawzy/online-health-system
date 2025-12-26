// Patient Dashboard Module
// This file handles all patient dashboard functionality

// Check authentication when page loads
window.addEventListener('DOMContentLoaded', function() {
    if (!checkAuth('patient')) {
        return;
    }
    
    initializePatientDashboard();
});

// Initialize patient dashboard
function initializePatientDashboard() {
    const currentUser = getCurrentUser();
    
    // Display user name
    document.getElementById('userName').textContent = `Welcome, ${currentUser.name}`;
    
    // Load profile data
    loadProfile();
    
    // Load doctors for appointment booking
    loadDoctors();
    
    // Load appointments
    loadPatientAppointments();
    
    // Load medical records
    loadMedicalRecords();
    
    // Setup form event listeners
    setupEventListeners();
    
    // Set minimum date for appointment booking (today)
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointmentDate').min = today;
}

// Setup event listeners
function setupEventListeners() {
    // Profile form
    document.getElementById('profileForm').addEventListener('submit', handleProfileUpdate);
    
    // Appointment form
    document.getElementById('appointmentForm').addEventListener('submit', handleAppointmentBooking);
}

// Load profile data
function loadProfile() {
    const currentUser = getCurrentUser();
    
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
    document.getElementById('profilePhone').value = currentUser.phone || '';
    document.getElementById('profileAge').value = currentUser.age || '';
    document.getElementById('profileAddress').value = currentUser.address || '';
}

// Handle profile update
function handleProfileUpdate(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    const updatedData = {
        name: document.getElementById('profileName').value.trim(),
        phone: document.getElementById('profilePhone').value.trim(),
        age: document.getElementById('profileAge').value,
        address: document.getElementById('profileAddress').value.trim()
    };
    
    // Update user
    updateUser(currentUser.id, updatedData);
    
    // Update session
    const updatedUser = getCurrentUser();
    document.getElementById('userName').textContent = `Welcome, ${updatedUser.name}`;
    
    showMessage('Profile updated successfully!', 'success');
}

// Load doctors for appointment booking
function loadDoctors() {
    const doctors = getDoctors();
    const doctorSelect = document.getElementById('doctorSelect');
    
    // Clear existing options (except the first one)
    doctorSelect.innerHTML = '<option value="">Choose a doctor</option>';
    
    doctors.forEach(doctor => {
        const option = document.createElement('option');
        option.value = doctor.id;
        option.textContent = `${doctor.name} - ${doctor.specialization}`;
        doctorSelect.appendChild(option);
    });
}

// Handle appointment booking
function handleAppointmentBooking(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    const doctorId = parseInt(document.getElementById('doctorSelect').value);
    const date = document.getElementById('appointmentDate').value;
    const time = document.getElementById('appointmentTime').value;
    const reason = document.getElementById('appointmentReason').value.trim();
    
    if (!doctorId || !date || !time || !reason) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    // Get doctor details
    const doctors = getDoctors();
    const doctor = doctors.find(d => d.id === doctorId);
    
    // Create appointment
    const appointmentData = {
        patientId: currentUser.id,
        patientName: currentUser.name,
        doctorId: doctorId,
        doctorName: doctor.name,
        date: date,
        time: time,
        reason: reason
    };
    
    addAppointment(appointmentData);
    
    showMessage('Appointment booked successfully!', 'success');
    
    // Reset form
    document.getElementById('appointmentForm').reset();
    
    // Reload appointments
    loadPatientAppointments();
}

// Load patient appointments
function loadPatientAppointments() {
    const currentUser = getCurrentUser();
    const appointments = getAppointmentsByPatient(currentUser.id);
    const appointmentsList = document.getElementById('appointmentsList');
    
    if (appointments.length === 0) {
        appointmentsList.innerHTML = '<div class="card"><p>No appointments found.</p></div>';
        return;
    }
    
    appointmentsList.innerHTML = '';
    
    appointments.forEach(appointment => {
        const card = document.createElement('div');
        card.className = 'item-card';
        
        const statusBadge = getStatusBadge(appointment.status);
        
        card.innerHTML = `
            <h4>Appointment with ${appointment.doctorName}</h4>
            <p><strong>Date:</strong> ${appointment.date}</p>
            <p><strong>Time:</strong> ${appointment.time}</p>
            <p><strong>Reason:</strong> ${appointment.reason}</p>
            <p><strong>Status:</strong> ${statusBadge}</p>
        `;
        
        appointmentsList.appendChild(card);
    });
}

// Load medical records
function loadMedicalRecords() {
    const currentUser = getCurrentUser();
    const records = getMedicalRecordsByPatient(currentUser.id);
    const recordsList = document.getElementById('recordsList');
    
    if (records.length === 0) {
        recordsList.innerHTML = '<div class="card"><p>No medical records found.</p></div>';
        return;
    }
    
    recordsList.innerHTML = '';
    
    records.forEach(record => {
        const card = document.createElement('div');
        card.className = 'item-card';
        
        card.innerHTML = `
            <h4>Medical Record - ${record.date}</h4>
            <p><strong>Doctor:</strong> ${record.doctorName}</p>
            <p><strong>Diagnosis:</strong> ${record.diagnosis}</p>
            <p><strong>Prescription:</strong> ${record.prescription}</p>
            <p><strong>Notes:</strong> ${record.notes || 'No additional notes'}</p>
        `;
        
        recordsList.appendChild(card);
    });
}

// Show section (sidebar navigation)
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update menu active state
    const menuLinks = document.querySelectorAll('.menu a');
    menuLinks.forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
}

// Get status badge HTML
function getStatusBadge(status) {
    const badges = {
        pending: '<span class="badge badge-pending">Pending</span>',
        approved: '<span class="badge badge-approved">Approved</span>',
        completed: '<span class="badge badge-completed">Completed</span>'
    };
    return badges[status] || badges.pending;
}

// Show message
function showMessage(message, type) {
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    const mainContent = document.querySelector('.main-content');
    mainContent.insertBefore(alert, mainContent.firstChild);
    
    setTimeout(() => {
        alert.remove();
    }, 5000);
}