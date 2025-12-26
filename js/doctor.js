// Doctor Dashboard Module
// This file handles all doctor dashboard functionality

// Check authentication when page loads
window.addEventListener('DOMContentLoaded', function() {
    if (!checkAuth('doctor')) {
        return;
    }
    
    initializeDoctorDashboard();
});

// Initialize doctor dashboard
function initializeDoctorDashboard() {
    const currentUser = getCurrentUser();
    
    // Display user name
    document.getElementById('userName').textContent = `Welcome, ${currentUser.name}`;
    
    // Load doctor's schedule
    loadSchedule();
    
    // Load doctor's appointments
    loadDoctorAppointments();
    
    // Load patients
    loadPatients();
    
    // Load prescriptions
    loadPrescriptions();
    
    // Setup form event listeners
    setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
    // Schedule form
    document.getElementById('scheduleForm').addEventListener('submit', handleScheduleSubmit);
    
    // Prescription form
    document.getElementById('prescriptionForm').addEventListener('submit', handlePrescriptionSubmit);
}

// Load doctor's schedule
function loadSchedule() {
    const currentUser = getCurrentUser();
    const schedule = getDoctorSchedule(currentUser.id);
    
    if (schedule) {
        // Set checkboxes for available days
        const checkboxes = document.querySelectorAll('.checkbox-group input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            if (schedule.days && schedule.days.includes(checkbox.value)) {
                checkbox.checked = true;
            }
        });
        
        // Set times
        if (schedule.startTime) {
            document.getElementById('startTime').value = schedule.startTime;
        }
        if (schedule.endTime) {
            document.getElementById('endTime').value = schedule.endTime;
        }
        
        // Display current schedule
        displayCurrentSchedule(schedule);
    }
}

// Display current schedule
function displayCurrentSchedule(schedule) {
    const currentScheduleDiv = document.getElementById('currentSchedule');
    
    if (!schedule || !schedule.days || schedule.days.length === 0) {
        currentScheduleDiv.innerHTML = '<p>No schedule set yet.</p>';
        return;
    }
    
    currentScheduleDiv.innerHTML = `
        <div class="card">
            <h3>Current Schedule</h3>
            <p><strong>Available Days:</strong> ${schedule.days.join(', ')}</p>
            <p><strong>Hours:</strong> ${schedule.startTime} - ${schedule.endTime}</p>
        </div>
    `;
}

// Handle schedule submission
function handleScheduleSubmit(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    
    // Get selected days
    const checkboxes = document.querySelectorAll('.checkbox-group input[type="checkbox"]:checked');
    const days = Array.from(checkboxes).map(cb => cb.value);
    
    const startTime = document.getElementById('startTime').value;
    const endTime = document.getElementById('endTime').value;
    
    if (days.length === 0) {
        showMessage('Please select at least one day', 'error');
        return;
    }
    
    if (!startTime || !endTime) {
        showMessage('Please set start and end times', 'error');
        return;
    }
    
    // Save schedule
    const scheduleData = {
        days: days,
        startTime: startTime,
        endTime: endTime
    };
    
    saveDoctorSchedule(currentUser.id, scheduleData);
    
    showMessage('Schedule saved successfully!', 'success');
    displayCurrentSchedule(scheduleData);
}

// Load doctor's appointments
function loadDoctorAppointments() {
    const currentUser = getCurrentUser();
    const appointments = getAppointmentsByDoctor(currentUser.id);
    const appointmentsList = document.getElementById('appointmentsList');
    
    if (appointments.length === 0) {
        appointmentsList.innerHTML = '<div class="card"><p>No appointments scheduled.</p></div>';
        return;
    }
    
    appointmentsList.innerHTML = '';
    
    appointments.forEach(appointment => {
        const card = document.createElement('div');
        card.className = 'item-card';
        
        const statusBadge = getStatusBadge(appointment.status);
        
        card.innerHTML = `
            <h4>Appointment with ${appointment.patientName}</h4>
            <p><strong>Date:</strong> ${appointment.date}</p>
            <p><strong>Time:</strong> ${appointment.time}</p>
            <p><strong>Reason:</strong> ${appointment.reason}</p>
            <p><strong>Status:</strong> ${statusBadge}</p>
            <div class="item-actions">
                ${appointment.status === 'pending' ? 
                    `<button class="btn btn-success" onclick="updateAppointmentStatus(${appointment.id}, 'approved')">Approve</button>` : ''}
                ${appointment.status === 'approved' ? 
                    `<button class="btn btn-primary" onclick="updateAppointmentStatus(${appointment.id}, 'completed')">Mark Completed</button>` : ''}
            </div>
        `;
        
        appointmentsList.appendChild(card);
    });
}

// Update appointment status
function updateAppointmentStatus(appointmentId, status) {
    updateAppointment(appointmentId, { status: status });
    showMessage(`Appointment ${status}!`, 'success');
    loadDoctorAppointments();
}

// Load patients (who have appointments with this doctor)
function loadPatients() {
    const currentUser = getCurrentUser();
    const appointments = getAppointmentsByDoctor(currentUser.id);
    
    // Get unique patients
    const patientIds = [...new Set(appointments.map(apt => apt.patientId))];
    const allPatients = getPatients();
    const myPatients = allPatients.filter(p => patientIds.includes(p.id));
    
    const patientsList = document.getElementById('patientsList');
    const patientSelect = document.getElementById('patientSelect');
    
    // Clear and populate patient select
    patientSelect.innerHTML = '<option value="">Choose a patient</option>';
    
    if (myPatients.length === 0) {
        patientsList.innerHTML = '<div class="card"><p>No patients yet.</p></div>';
        return;
    }
    
    patientsList.innerHTML = '';
    
    myPatients.forEach(patient => {
        // Add to patients list display
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <h4>${patient.name}</h4>
            <p><strong>Email:</strong> ${patient.email}</p>
            <p><strong>Phone:</strong> ${patient.phone}</p>
            <p><strong>Age:</strong> ${patient.age || 'Not specified'}</p>
        `;
        patientsList.appendChild(card);
        
        // Add to select dropdown
        const option = document.createElement('option');
        option.value = patient.id;
        option.textContent = patient.name;
        patientSelect.appendChild(option);
    });
}

// Handle prescription submission
function handlePrescriptionSubmit(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    const patientId = parseInt(document.getElementById('patientSelect').value);
    const diagnosis = document.getElementById('diagnosis').value.trim();
    const prescription = document.getElementById('prescription').value.trim();
    const notes = document.getElementById('notes').value.trim();
    
    if (!patientId || !diagnosis || !prescription) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }
    
    // Get patient details
    const patients = getPatients();
    const patient = patients.find(p => p.id === patientId);
    
    // Create medical record
    const recordData = {
        patientId: patientId,
        patientName: patient.name,
        doctorId: currentUser.id,
        doctorName: currentUser.name,
        diagnosis: diagnosis,
        prescription: prescription,
        notes: notes
    };
    
    addMedicalRecord(recordData);
    
    showMessage('Prescription added successfully!', 'success');
    
    // Reset form
    document.getElementById('prescriptionForm').reset();
    
    // Reload prescriptions
    loadPrescriptions();
}

// Load prescriptions created by this doctor
function loadPrescriptions() {
    const currentUser = getCurrentUser();
    const records = getMedicalRecordsByDoctor(currentUser.id);
    const prescriptionsList = document.getElementById('prescriptionsList');
    
    if (records.length === 0) {
        prescriptionsList.innerHTML = '<p>No prescriptions added yet.</p>';
        return;
    }
    
    prescriptionsList.innerHTML = '<h3>Recent Prescriptions</h3>';
    
    records.forEach(record => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <h4>Prescription for ${record.patientName}</h4>
            <p><strong>Date:</strong> ${record.date}</p>
            <p><strong>Diagnosis:</strong> ${record.diagnosis}</p>
            <p><strong>Prescription:</strong> ${record.prescription}</p>
            <p><strong>Notes:</strong> ${record.notes || 'No additional notes'}</p>
        `;
        prescriptionsList.appendChild(card);
    });
}

// Show section (sidebar navigation)
function showSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(sectionId).classList.add('active');
    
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