// Data Management Module
// This file handles all data storage and retrieval operations

// Initialize data in memory (simulating a database)
let users = [];
let appointments = [];
let medicalRecords = [];
let doctorSchedules = [];

// Function to initialize demo data
function initializeDemoData() {
    // Check if data already exists
    const existingUsers = getData('users');
    if (existingUsers && existingUsers.length > 0) {
        users = existingUsers;
        appointments = getData('appointments') || [];
        medicalRecords = getData('medicalRecords') || [];
        doctorSchedules = getData('doctorSchedules') || [];
        return;
    }

    // Create demo users
    users = [
        {
            id: 1,
            name: 'John Patient',
            email: 'patient@demo.com',
            password: 'password123',
            role: 'patient',
            phone: '123-456-7890',
            age: 30,
            address: '123 Patient Street'
        },
        {
            id: 2,
            name: 'Dr. Sarah Smith',
            email: 'doctor@demo.com',
            password: 'password123',
            role: 'doctor',
            phone: '098-765-4321',
            specialization: 'Cardiologist',
            license: 'MD12345',
            approved: true
        },
        {
            id: 3,
            name: 'Admin User',
            email: 'admin@demo.com',
            password: 'password123',
            role: 'admin',
            phone: '555-555-5555'
        }
    ];

    // Create demo appointments
    appointments = [
        {
            id: 1,
            patientId: 1,
            patientName: 'John Patient',
            doctorId: 2,
            doctorName: 'Dr. Sarah Smith',
            date: '2025-01-05',
            time: '10:00',
            reason: 'Regular checkup',
            status: 'pending'
        }
    ];

    // Create demo medical records
    medicalRecords = [
        {
            id: 1,
            patientId: 1,
            patientName: 'John Patient',
            doctorId: 2,
            doctorName: 'Dr. Sarah Smith',
            date: '2024-12-20',
            diagnosis: 'Seasonal flu',
            prescription: 'Rest and fluids, Paracetamol 500mg',
            notes: 'Follow up in 1 week if symptoms persist'
        }
    ];

    // Save demo data
    saveData('users', users);
    saveData('appointments', appointments);
    saveData('medicalRecords', medicalRecords);
    saveData('doctorSchedules', doctorSchedules);
}

// Save data to localStorage
function saveData(key, data) {
    try {
        // Store in memory
        if (key === 'users') users = data;
        if (key === 'appointments') appointments = data;
        if (key === 'medicalRecords') medicalRecords = data;
        if (key === 'doctorSchedules') doctorSchedules = data;
    } catch (error) {
        console.error('Error saving data:', error);
    }
}

// Get data from storage
function getData(key) {
    try {
        if (key === 'users') return users;
        if (key === 'appointments') return appointments;
        if (key === 'medicalRecords') return medicalRecords;
        if (key === 'doctorSchedules') return doctorSchedules;
        return null;
    } catch (error) {
        console.error('Error getting data:', error);
        return null;
    }
}

// Get current logged in user
function getCurrentUser() {
    const userEmail = sessionStorage.getItem('currentUser');
    if (!userEmail) return null;
    
    const users = getData('users') || [];
    return users.find(user => user.email === userEmail);
}

// Save current user to session
function setCurrentUser(email) {
    sessionStorage.setItem('currentUser', email);
}

// Clear current user session
function clearCurrentUser() {
    sessionStorage.removeItem('currentUser');
}

// Generate unique ID
function generateId(arrayName) {
    const data = getData(arrayName) || [];
    if (data.length === 0) return 1;
    const maxId = Math.max(...data.map(item => item.id));
    return maxId + 1;
}

// Find user by email
function findUserByEmail(email) {
    const users = getData('users') || [];
    return users.find(user => user.email === email);
}

// Add new user
function addUser(userData) {
    const users = getData('users') || [];
    const newUser = {
        id: generateId('users'),
        ...userData,
        approved: userData.role === 'doctor' ? false : true
    };
    users.push(newUser);
    saveData('users', users);
    return newUser;
}

// Update user
function updateUser(userId, updates) {
    const users = getData('users') || [];
    const index = users.findIndex(user => user.id === userId);
    if (index !== -1) {
        users[index] = { ...users[index], ...updates };
        saveData('users', users);
        return users[index];
    }
    return null;
}

// Delete user
function deleteUser(userId) {
    const users = getData('users') || [];
    const filteredUsers = users.filter(user => user.id !== userId);
    saveData('users', filteredUsers);
}

// Get all doctors (approved only for patients)
function getDoctors(includeUnapproved = false) {
    const users = getData('users') || [];
    return users.filter(user => 
        user.role === 'doctor' && (includeUnapproved || user.approved)
    );
}

// Get all patients
function getPatients() {
    const users = getData('users') || [];
    return users.filter(user => user.role === 'patient');
}

// Add appointment
function addAppointment(appointmentData) {
    const appointments = getData('appointments') || [];
    const newAppointment = {
        id: generateId('appointments'),
        ...appointmentData,
        status: 'pending'
    };
    appointments.push(newAppointment);
    saveData('appointments', appointments);
    return newAppointment;
}

// Get appointments by patient
function getAppointmentsByPatient(patientId) {
    const appointments = getData('appointments') || [];
    return appointments.filter(apt => apt.patientId === patientId);
}

// Get appointments by doctor
function getAppointmentsByDoctor(doctorId) {
    const appointments = getData('appointments') || [];
    return appointments.filter(apt => apt.doctorId === doctorId);
}

// Update appointment
function updateAppointment(appointmentId, updates) {
    const appointments = getData('appointments') || [];
    const index = appointments.findIndex(apt => apt.id === appointmentId);
    if (index !== -1) {
        appointments[index] = { ...appointments[index], ...updates };
        saveData('appointments', appointments);
        return appointments[index];
    }
    return null;
}

// Add medical record
function addMedicalRecord(recordData) {
    const records = getData('medicalRecords') || [];
    const newRecord = {
        id: generateId('medicalRecords'),
        ...recordData,
        date: new Date().toISOString().split('T')[0]
    };
    records.push(newRecord);
    saveData('medicalRecords', records);
    return newRecord;
}

// Get medical records by patient
function getMedicalRecordsByPatient(patientId) {
    const records = getData('medicalRecords') || [];
    return records.filter(record => record.patientId === patientId);
}

// Get medical records by doctor
function getMedicalRecordsByDoctor(doctorId) {
    const records = getData('medicalRecords') || [];
    return records.filter(record => record.doctorId === doctorId);
}

// Save doctor schedule
function saveDoctorSchedule(doctorId, scheduleData) {
    const schedules = getData('doctorSchedules') || [];
    const existingIndex = schedules.findIndex(s => s.doctorId === doctorId);
    
    const schedule = {
        doctorId: doctorId,
        ...scheduleData
    };
    
    if (existingIndex !== -1) {
        schedules[existingIndex] = schedule;
    } else {
        schedules.push(schedule);
    }
    
    saveData('doctorSchedules', schedules);
    return schedule;
}

// Get doctor schedule
function getDoctorSchedule(doctorId) {
    const schedules = getData('doctorSchedules') || [];
    return schedules.find(s => s.doctorId === doctorId);
}

// Initialize demo data when script loads
initializeDemoData();