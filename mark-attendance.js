// Only Faculty can access
checkAccess(["faculty"]);

// DOM Elements
const courseSelect = document.getElementById('course');
const yearSelect = document.getElementById('year');
const attendanceDate = document.getElementById('attendanceDate');
const studentTable = document.getElementById('studentTable');
const saveBtn = document.getElementById('saveBtn');

// Initialize with today's date
attendanceDate.valueAsDate = new Date();

// Load students based on selected course and year
function loadStudents() {
    console.log('Loading students...');
    
    const selectedCourse = courseSelect.value;
    const selectedYear = yearSelect.value;
    
    console.log('Selected Course:', selectedCourse);
    console.log('Selected Year:', selectedYear);

    // Clear previous table
    studentTable.innerHTML = '';

    if (!selectedCourse) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted">
                    Please select a course to load students
                </td>
            </tr>
        `;
        return;
    }

    // Get students from localStorage
    const studentsData = JSON.parse(localStorage.getItem('students')) || {};
    console.log('All students data:', studentsData);

    const courseStudents = studentsData[selectedCourse] || [];
    console.log('Students for course:', selectedCourse, courseStudents);

    if (courseStudents.length === 0) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-warning">
                     No students found for ${selectedCourse}. 
                    <br><small>Please add students in the Manage Students section first.</small>
                </td>
            </tr>
        `;
        return;
    }

    // FIXED: Filter by year if selected
    let filteredStudents = courseStudents;
    if (selectedYear && selectedYear !== "") {
        filteredStudents = courseStudents.filter(student => {
            // Debug logging for each student
            console.log(`Comparing: Student Year="${student.year}" vs Selected Year="${selectedYear}"`);
            return student.year === selectedYear;
        });
        console.log('After year filtering:', filteredStudents);
    }

    if (filteredStudents.length === 0) {
        studentTable.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-warning">
                    No students found for ${selectedCourse}${selectedYear ? ` - ${selectedYear}` : ''}
                    <br><small>Try selecting a different year or add students for this year.</small>
                </td>
            </tr>
        `;
        return;
    }

    // Display students with UNCHECKED checkboxes by default
    filteredStudents.forEach((student, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.roll}</td>
            <td>${student.name}</td>
            <td>${student.course}</td>
            <td>${student.year}</td>
            <td class="text-center">
                <input 
                    type="checkbox" 
                    class="form-check-input present-checkbox" 
                    data-roll="${student.roll}"
                    data-year="${student.year}"
                    style="transform: scale(1.5)"
                    
                >
            </td>
        `;
        studentTable.appendChild(row);
    });

    console.log(`Loaded ${filteredStudents.length} students for ${selectedCourse}${selectedYear ? ` - ${selectedYear}` : ''}`);
}

// Save attendance function
saveBtn.addEventListener('click', function() {
    console.log('Saving attendance...');
    
    const selectedCourse = courseSelect.value;
    const selectedDate = attendanceDate.value;
    const selectedYear = yearSelect.value;
    
    if (!selectedCourse) {
        alert('Please select a course first!');
        return;
    }
    
    if (!selectedDate) {
        alert('Please select a date!');
        return;
    }

    // Get current students data
    const studentsData = JSON.parse(localStorage.getItem('students')) || {};
    const courseStudents = studentsData[selectedCourse] || [];
    
    if (courseStudents.length === 0) {
        alert('No students found for the selected course!');
        return;
    }

    // Get all checkboxes
    const checkboxes = document.querySelectorAll('.present-checkbox');
    let presentCount = 0;
    let absentCount = 0;

    console.log('Processing', checkboxes.length, 'students...');

    // Check if any student is marked present
    let anyStudentPresent = false;
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            anyStudentPresent = true;
        }
    });

    if (!anyStudentPresent) {
        const confirmSave = confirm('No students are marked as present. Are you sure you want to save attendance with all students absent?');
        if (!confirmSave) {
            return; // Don't save if user cancels
        }
    }

    checkboxes.forEach((checkbox) => {
        const roll = parseInt(checkbox.getAttribute('data-roll'));
        const studentYear = checkbox.getAttribute('data-year');
        const isPresent = checkbox.checked;
        
        console.log(`Processing student: Roll=${roll}, Year=${studentYear}, Present=${isPresent}`);
        
        // Find student in the data
        const studentIndex = courseStudents.findIndex(s => s.roll === roll && s.year === studentYear);
        
        if (studentIndex !== -1) {
            // Initialize attendance array if it doesn't exist
            if (!courseStudents[studentIndex].attendance) {
                courseStudents[studentIndex].attendance = [];
            }
            
            // Check if attendance already exists for this date
            const existingRecordIndex = courseStudents[studentIndex].attendance.findIndex(
                a => a.date === selectedDate
            );
            
            if (existingRecordIndex !== -1) {
                // Update existing record
                courseStudents[studentIndex].attendance[existingRecordIndex].present = isPresent;
                console.log(`Updated existing record for student ${roll}`);
            } else {
                // Add new record
                courseStudents[studentIndex].attendance.push({
                    date: selectedDate,
                    present: isPresent
                });
                console.log(`Created new record for student ${roll}`);
            }
            
            // Count for summary
            if (isPresent) {
                presentCount++;
            } else {
                absentCount++;
            }
        } else {
            console.warn(`Student not found: Roll=${roll}, Year=${studentYear}`);
        }
    });

    // Recalculate total present/absent days for all students in this course
    courseStudents.forEach(student => {
        if (student.attendance && student.attendance.length > 0) {
            const presentDays = student.attendance.filter(a => a.present).length;
            const absentDays = student.attendance.filter(a => !a.present).length;
            
            student.presentDays = presentDays;
            student.absentDays = absentDays;
        } else {
            student.presentDays = 0;
            student.absentDays = 0;
        }
    });

    // Update the main data structure
    studentsData[selectedCourse] = courseStudents;
    
    // Save back to localStorage
    localStorage.setItem('students', JSON.stringify(studentsData));
    
    console.log('Attendance saved:', studentsData);
    
    alert(`Attendance saved successfully!\n\n📅 Date: ${selectedDate}\n📚 Course: ${selectedCourse}${selectedYear ? ` - ${selectedYear}` : ''}\n✅ Present: ${presentCount}\n❌ Absent: ${absentCount}`);
});

// Event listeners for course/year changes
courseSelect.addEventListener('change', loadStudents);
yearSelect.addEventListener('change', loadStudents);

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Mark Attendance page loaded');
    console.log('Current user:', JSON.parse(localStorage.getItem('currentUser')));
    
    const studentsData = JSON.parse(localStorage.getItem('students')) || {};
    console.log('Students data by course:');
    
    // Log students count by course and year for debugging
    for (const course in studentsData) {
        console.log(`Course: ${course}`);
        const years = {};
        studentsData[course].forEach(student => {
            if (!years[student.year]) years[student.year] = 0;
            years[student.year]++;
        });
        console.log(`  Students by year:`, years);
    }
    
    // If course is already selected, load students
    if (courseSelect.value) {
        loadStudents();
    }
});

// Utility functions for bulk operations
function markAllPresent() {
    const checkboxes = document.querySelectorAll('.present-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
    });
    console.log('Marked all students as present');
}

function markAllAbsent() {
    const checkboxes = document.querySelectorAll('.present-checkbox');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    console.log('Marked all students as absent');
}
