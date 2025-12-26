// Admin Dashboard Module
// This file handles all admin dashboard functionality

// Check authentication when page loads
window.addEventListener('DOMContentLoaded', function() {
    if (!checkAuth('admin')) {
        return;
    }
    
    initializeAdminDashboard();
});

// Initialize admin dashboard
function initializeAdminDashboard() {
    const currentUser = getCurrentUser();
    
    // Display user name
    document.getElementById('userName').textContent = `Welcome, ${currentUser.name}`;
    
    // Load overview statistics
    loadOverviewStats();
    
    // Load pending doctor approvals
    loadPendingDoctors();
    
    // Load reports
    loadReports();
}

// Load overview statistics
function loadOverviewStats() {
    const patients = getPatients();
    const doctors = getDoctors(true); // Include unapproved
    const allAppointments = getData('appointments') || [];
    const pendingDoctors = doctors.filter(d => !d.approved);
    
    document.getElementById('totalPatients').textContent = patients.length;
    document.getElementById('totalDoctors').textContent = doctors.filter(d => d.approved).length;
    document.getElementById('totalAppointments').textContent = allAppointments.length;
    document.getElementById('pendingApprovals').textContent = pendingDoctors.length;
}

// Load pending doctors for approval
function loadPendingDoctors() {
    const doctors = getDoctors(true);
    const pendingDoctors = doctors.filter(d => !d.approved);
    const pendingDoctorsList = document.getElementById('pendingDoctorsList');
    
    if (pendingDoctors.length === 0) {
        pendingDoctorsList.innerHTML = '<div class="card"><p>No pending doctor approvals.</p></div>';
        return;
    }
    
    pendingDoctorsList.innerHTML = '';
    
    pendingDoctors.forEach(doctor => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `
            <h4>${doctor.name}</h4>
            <p><strong>Email:</strong> ${doctor.email}</p>
            <p><strong>Phone:</strong> ${doctor.phone}</p>
            <p><strong>Specialization:</strong> ${doctor.specialization}</p>
            <p><strong>License:</strong> ${doctor.license}</p>
            <div class="item-actions">
                <button class="btn btn-success" onclick="approveDoctor(${doctor.id})">Approve</button>
                <button class="btn btn-danger" onclick="deleteDoctor(${doctor.id})">Reject</button>
            </div>
        `;
        pendingDoctorsList.appendChild(card);
    });
}

// Approve doctor
function approveDoctor(doctorId) {
    if (confirm('Are you sure you want to approve this doctor?')) {
        updateUser(doctorId, { approved: true });
        showMessage('Doctor approved successfully!', 'success');
        loadPendingDoctors();
        loadOverviewStats();
    }
}

// Delete/reject doctor
function deleteDoctor(doctorId) {
    if (confirm('Are you sure you want to reject this doctor application?')) {
        deleteUser(doctorId);
        showMessage('Doctor application rejected.', 'success');
        loadPendingDoctors();
        loadOverviewStats();
    }
}

// Load system reports
function loadReports() {
    // Load recent appointments
    const appointments = getData('appointments') || [];
    const recentAppointments = appointments.slice(-10).reverse();
    const recentAppointmentsDiv = document.getElementById('recentAppointments');
    
    if (recentAppointments.length === 0) {
        recentAppointmentsDiv.innerHTML = '<p>No appointments yet.</p>';
    } else {
        const table = createAppointmentsTable(recentAppointments);
        recentAppointmentsDiv.innerHTML = '';
        recentAppointmentsDiv.appendChild(table);
    }
    
    // Load active prescriptions
    const records = getData('medicalRecords') || [];
    const recentRecords = records.slice(-10).reverse();
    const activePrescriptionsDiv = document.getElementById('activePrescriptions');
    
    if (recentRecords.length === 0) {
        activePrescriptionsDiv.innerHTML = '<p>No prescriptions yet.</p>';
    } else {
        const table = createPrescriptionsTable(recentRecords);
        activePrescriptionsDiv.innerHTML = '';
        activePrescriptionsDiv.appendChild(table);
    }
}

// Create appointments table
function createAppointmentsTable(appointments) {
    const table = document.createElement('table');
    table.className = 'data-table';
    
    table.innerHTML = `
        <thead>
            <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
            </tr>
        </thead>
        <tbody>
            ${appointments.map(apt => `
                <tr>
                    <td>${apt.patientName}</td>
                    <td>${apt.doctorName}</td>
                    <td>${apt.date}</td>
                    <td>${apt.time}</td>
                    <td>${getStatusBadge(apt.status)}</td>
                </tr>
            `).join('')}
        </tbody>
    `;
    
    return table;
}

// Create prescriptions table
function createPrescriptionsTable(records) {
    const table = document.createElement('table');
    table.className = 'data-table';
    
    table.innerHTML = `
        <thead>
            <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Diagnosis</th>
            </tr>
        </thead>
        <tbody>
            ${records.map(record => `
                <tr>
                    <td>${record.patientName}</td>
                    <td>${record.doctorName}</td>
                    <td>${record.date}</td>
                    <td>${record.diagnosis}</td>
                </tr>
            `).join('')}
        </tbody>
    `;
    
    return table;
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
    
    // Reload data when switching sections
    if (sectionId === 'overview') {
        loadOverviewStats();
    } else if (sectionId === 'doctors') {
        loadPendingDoctors();
    } else if (sectionId === 'reports') {
        loadReports();
    } else if (sectionId === 'users') {
        showUserTab('patients');
    }
}

// Show user tab (patients or doctors)
function showUserTab(tabName) {
    const usersContent = document.getElementById('usersContent');
    
    // Update tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase().includes(tabName)) {
            btn.classList.add('active');
        }
    });
    
    if (tabName === 'patients') {
        loadPatientsTable(usersContent);
    } else if (tabName === 'doctors') {
        loadDoctorsTable(usersContent);
    }
}

// Load patients table
function loadPatientsTable(container) {
    const patients = getPatients();
    
    if (patients.length === 0) {
        container.innerHTML = '<p>No patients registered yet.</p>';
        return;
    }
    
    const table = document.createElement('table');
    table.className = 'data-table';
    
    table.innerHTML = `
        <thead>
            <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Age</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            ${patients.map(patient => `
                <tr>
                    <td>${patient.name}</td>
                    <td>${patient.email}</td>
                    <td>${patient.phone}</td>
                    <td>${patient.age || 'N/A'}</td>
                    <td>
                        <button class="btn btn-danger" onclick="removeUser(${patient.id}, 'patient')">Delete</button>
                    </td>
                </tr>
            `).join('')}
        </tbody>
    `;
    
    container.innerHTML = '';
    container.appendChild(table);
}

// Load doctors table
function loadDoctorsTable(container) {
    const doctors = getDoctors(true);
    
    if (doctors.length === 0) {
        container.innerHTML = '<p>No doctors registered yet.</p>';
        return;
    }
    
    const table = document.createElement('table');
    table.className = 'data-table';
    
    table.innerHTML = `
        <thead>
            <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Specialization</th>
                <th>Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            ${doctors.map(doctor => `
                <tr>
                    <td>${doctor.name}</td>
                    <td>${doctor.email}</td>
                    <td>${doctor.phone}</td>
                    <td>${doctor.specialization}</td>
                    <td>${doctor.approved ? '<span class="badge badge-approved">Approved</span>' : '<span class="badge badge-pending">Pending</span>'}</td>
                    <td>
                        ${!doctor.approved ? `<button class="btn btn-success" onclick="approveDoctor(${doctor.id})">Approve</button>` : ''}
                        <button class="btn btn-danger" onclick="removeUser(${doctor.id}, 'doctor')">Delete</button>
                    </td>
                </tr>
            `).join('')}
        </tbody>
    `;
    
    container.innerHTML = '';
    container.appendChild(table);
}

// Remove user (patient or doctor)
function removeUser(userId, userType) {
    if (confirm(`Are you sure you want to delete this ${userType}?`)) {
        deleteUser(userId);
        showMessage(`${userType.charAt(0).toUpperCase() + userType.slice(1)} deleted successfully!`, 'success');
        
        // Reload the current tab
        const activeTab = document.querySelector('.tab-btn.active');
        if (activeTab) {
            const tabName = activeTab.textContent.toLowerCase().trim();
            showUserTab(tabName);
        }
        
        loadOverviewStats();
    }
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