// Session management
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Faculty credentials
const FACULTY_CREDENTIALS = [
    { username: 'admin', password: 'admin123' },
    { username: 'faculty', password: 'faculty123' }
];

// Student credentials  
const STUDENT_CREDENTIALS = [
    { username: 'student', password: 'student123' }
];

// Logout Function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// Home Navigation
function home() {
    window.location.href = 'index.html';
}

// Initialize students data structure
function initializeStudentsData() {
    if (!localStorage.getItem('students')) {
        const initialData = {
            'BCA': [],
            'BSc CS': [], 
            'MCA': []
        };
        localStorage.setItem('students', JSON.stringify(initialData));
        console.log('Initialized students data structure');
    }
}

// Faculty Login Function
function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const faculty = FACULTY_CREDENTIALS.find(f => 
        f.username === username && f.password === password
    );
    
    if (faculty) {
        currentUser = { 
            username: faculty.username, 
            role: 'faculty',
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        alert(' Faculty login successful!');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
        if (modal) modal.hide();
        
        return true;
    } else {
        alert(' Invalid faculty credentials! Try: admin/admin123');
        return false;
    }
}

// Student Login Function
function studentLogin() {
    const username = document.getElementById('student').value;
    const password = document.getElementById('studentPassword').value;
    
    if (username.toLowerCase() === 'student' && password === 'student123') {
        currentUser = { 
            username: 'student', 
            role: 'student',
            loginTime: new Date().toISOString()
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        alert('Student login successful!');
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('studentLoginModal'));
        if (modal) modal.hide();
        
        return true;
    } else {
        alert('Invalid student credentials! Use: student/student123');
        return false;
    }
}

//  STRICT Access Control Function
function checkAccess(allowedRoles) {
    // Get current user from localStorage
    const currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    
    if (!currentUser) {
        alert(' Please login first!');
        window.location.href = 'index.html';
        return false;
    }
    
    if (!allowedRoles.includes(currentUser.role)) {
        alert(` Access denied! This page is for ${allowedRoles.join(' or ')} only.`);
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
}

// Auto-check authentication on protected pages
function checkPageAccess() {
    const protectedPages = {
        'markattendance.html': ['faculty'],
        'manage-students.html': ['faculty'],
        'export-attendance.html': ['faculty'],
        'view-attendance.html': ['faculty', 'student']
    };
    
    const currentPage = window.location.pathname.split('/').pop();
    
    if (protectedPages[currentPage]) {
        const allowedRoles = protectedPages[currentPage];
        const currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
        
        if (!currentUser) {
            alert(' Please login first!');
            window.location.href = 'index.html';
            return false;
        }
        
        if (!allowedRoles.includes(currentUser.role)) {
            alert(`Access denied! This page is for ${allowedRoles.join(' or ')} only.`);
            window.location.href = 'index.html';
            return false;
        }
    }
    
    return true;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeStudentsData();
    checkPageAccess();
});