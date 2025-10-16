// Allow Faculty or Student
checkAccess(["faculty", "student"]);

// DOM Elements
const courseSelect = document.getElementById('filterCourse');
const yearSelect = document.getElementById('filterYear');
const studentTable = document.getElementById('attendanceList');

// FIXED: Load attendance with proper year filtering
function loadAttendance() {
    console.log('Loading attendance data...');
    
    const studentsData = JSON.parse(localStorage.getItem('students')) || {};
    const selectedCourse = courseSelect.value;
    const selectedYear = yearSelect.value;
    
    console.log('Selected Course:', selectedCourse);
    console.log('Selected Year:', selectedYear);

    studentTable.innerHTML = '';

    if (!selectedCourse) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    Please select a course to view attendance
                </td>
            </tr>
        `;
        return;
    }

    const courseStudents = studentsData[selectedCourse] || [];

    if (courseStudents.length === 0) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-warning">
                    No students found for ${selectedCourse}
                </td>
            </tr>
        `;
        return;
    }

    //  FIXED: Apply year filtering
    let filteredStudents = courseStudents;
    if (selectedYear && selectedYear !== "") {
        filteredStudents = courseStudents.filter(student => {
            console.log(`Student: ${student.name}, Year: ${student.year}, Filter: ${selectedYear}`);
            return student.year === selectedYear;
        });
        console.log(`Filtered to ${filteredStudents.length} students for year ${selectedYear}`);
    }

    if (filteredStudents.length === 0) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-warning">
                     No students found for ${selectedCourse}${selectedYear ? ` - ${selectedYear}` : ''}
                    <br><small>Try selecting a different year or check if students exist for this year.</small>
                </td>
            </tr>
        `;
        return;
    }

    // Display filtered students with attendance data
    filteredStudents.forEach((student) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.roll}</td>
            <td>${student.name}</td>
            <td>${student.course}</td>
            <td>${student.year}</td>
            <td class="text-success fw-bold">${student.presentDays || 0}</td>
            <td class="text-danger fw-bold">${student.absentDays || 0}</td>
        `;
        studentTable.appendChild(row);
    });

    console.log(` Displayed ${filteredStudents.length} students for ${selectedCourse}${selectedYear ? ` - ${selectedYear}` : ''}`);
}

// Event listeners for automatic filtering
courseSelect.addEventListener('change', function() {
    // Reset year when course changes
    yearSelect.value = '';
    loadAttendance();
});

yearSelect.addEventListener('change', loadAttendance);

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('View Attendance page loaded');
    
    // Debug: Show available data
    const studentsData = JSON.parse(localStorage.getItem('students')) || {};
    console.log('Available students data:');
    for (const course in studentsData) {
        if (studentsData[course].length > 0) {
            console.log(`Course: ${course}`);
            const years = {};
            studentsData[course].forEach(student => {
                if (!years[student.year]) years[student.year] = 0;
                years[student.year]++;
            });
            console.log(`  Students by year:`, years);
        }
    }
    
    // Load initial data if course is selected
    if (courseSelect.value) {
        loadAttendance();
    }
});