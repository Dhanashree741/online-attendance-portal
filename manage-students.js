// Only Faculty can access
checkAccess(["faculty"]);

console.log('manage-students.js loaded');

// DOM Elements
const studentForm = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const courseSelect = document.getElementById("studentCourse");
const yearSelect = document.getElementById("studentYear");
const studentTable = document.getElementById("studentTableBody");
const submitBtn = document.getElementById("submitBtn");

// Initialize students data
function getStudents() {
    const students = JSON.parse(localStorage.getItem("students")) || {
        'BCA': [],
        'BSc CS': [], 
        'MCA': []
    };
    return students;
}

function saveStudents(students) {
    localStorage.setItem("students", JSON.stringify(students));
}

let editMode = null;

// ================== ADD OR UPDATE STUDENT ==================
studentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    console.log('Form submitted');

    const name = nameInput.value.trim();
    const course = courseSelect.value;
    const year = yearSelect.value;

    if (!name || !course || !year) {
        alert("❌ Please fill all fields!");
        return;
    }

    let students = getStudents();

    // Ensure course array exists
    if (!students[course]) {
        students[course] = [];
    }

    if (editMode) {
        // ✏️ Update existing student
        students[editMode.course][editMode.index].name = name;
        students[editMode.course][editMode.index].year = year;
        alert("✅ Student updated successfully!");
        editMode = null;
        submitBtn.textContent = "Add Student";
    } else {
        // ➕ Add new student
        const newRoll = students[course].length + 1;
        students[course].push({
            roll: newRoll,
            name: name,
            course: course,
            year: year,
            presentDays: 0,
            absentDays: 0,
            attendance: []
        });
        alert(`✅ Student "${name}" added successfully to ${course}!`);
    }

    saveStudents(students);
    studentForm.reset();
    renderStudents();
});

// ================== RENDER STUDENT LIST ==================
function renderStudents() {
    console.log('Rendering students...');
    studentTable.innerHTML = "";

    const students = getStudents();
    let hasStudents = false;

    // Loop through all courses
    for (const course in students) {
        if (students[course] && students[course].length > 0) {
            students[course].forEach((student, index) => {
                hasStudents = true;
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${student.roll}</td>
                    <td>${student.name}</td>
                    <td>${student.course}</td>
                    <td>${student.year}</td>
                    <td>
                        <button class="btn btn-warning btn-sm" onclick="editStudent('${course}', ${index})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteStudent('${course}', ${index})">Delete</button>
                    </td>
                `;
                studentTable.appendChild(row);
            });
        }
    }

    if (!hasStudents) {
        studentTable.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No students added yet. Use the form above to add students.</td></tr>`;
    }
}

// ================== EDIT STUDENT ==================
function editStudent(course, index) {
    const students = getStudents();
    const student = students[course][index];
    
    nameInput.value = student.name;
    courseSelect.value = student.course;
    yearSelect.value = student.year;
    editMode = { course, index };
    
    submitBtn.textContent = "Update Student";
}

// ================== DELETE STUDENT ==================
function deleteStudent(course, index) {
    if (confirm("🗑️ Are you sure you want to delete this student?")) {
        let students = getStudents();
        
        if (students[course] && students[course][index]) {
            const studentName = students[course][index].name;
            students[course].splice(index, 1);

            // Reassign roll numbers
            students[course].forEach((student, idx) => {
                student.roll = idx + 1;
            });

            saveStudents(students);
            renderStudents();
            alert(`✅ Student "${studentName}" deleted successfully!`);
        }
    }
}

// ================== INITIAL LOAD ==================
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, rendering students...');
    renderStudents();
});