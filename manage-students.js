// 🔐 Faculty Only Access
if (localStorage.getItem("isLoggedIn") !== "true" || localStorage.getItem("userRole") !== "faculty") {
  alert("⛔ Access denied! Faculty login required.");
  window.location.href = "index.html";
}


// Load existing students from localStorage or empty array
let students = JSON.parse(localStorage.getItem("studentsList")) || [];

// DOM Elements
const form = document.getElementById("addStudentForm");
const rollInput = document.getElementById("studentRoll");
const nameInput = document.getElementById("studentName");
const courseInput = document.getElementById("studentCourse");
const yearInput = document.getElementById("studentYear");
const studentTable = document.getElementById("studentList");

let editIndex = null; // track if editing or adding new

// Render Students in Table
function renderStudents() {
  studentTable.innerHTML = "";

  if (students.length === 0) {
    studentTable.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No students added yet</td></tr>`;
    return;
  }

  students.forEach((student, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${student.roll}</td>
      <td>${student.name}</td>
      <td>${student.course}</td>
      <td>${student.year}</td>
      <td>
        <button class="btn btn-warning btn-sm me-2" onclick="editStudent(${index})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteStudent(${index})">Delete</button>
      </td>
    `;
    studentTable.appendChild(row);
  });
}

// Add/Edit Student
form.addEventListener("submit", function (e) {
  e.preventDefault();

  const roll = rollInput.value.trim();
  const name = nameInput.value.trim();
  const course = courseInput.value;
  const year = yearInput.value;

  if (!roll || !name || !course || !year) {
    alert("⚠️ Please fill all fields");
    return;
  }

  // Prevent duplicate roll no for same course & year (when adding)
  const duplicate = students.some(
    (s, idx) =>
      idx !== editIndex &&
      s.roll === roll &&
      s.course === course &&
      s.year === year
  );
  if (duplicate) {
    alert("❌ A student with this Roll No. already exists for this course & year.");
    return;
  }

  // If editing existing student
  if (editIndex !== null) {
    students[editIndex].roll = roll;
    students[editIndex].name = name;
    students[editIndex].course = course;
    students[editIndex].year = year;
    alert("✅ Student updated successfully!");
    editIndex = null;
    form.querySelector("button[type='submit']").textContent = "Add Student";
  } else {
    // ➕ New Student
    students.push({
      roll,
      name,
      course,
      year,
      presentDays: 0,
      absentDays: 0,
    });
    alert("✅ Student added successfully!");
  }

  // 💾 Save to localStorage
  localStorage.setItem("studentsList", JSON.stringify(students));
  renderStudents();
  form.reset();
});

// Edit student function
function editStudent(index) {
  const student = students[index];
  rollInput.value = student.roll;
  nameInput.value = student.name;
  courseInput.value = student.course;
  yearInput.value = student.year;
  editIndex = index;
  form.querySelector("button[type='submit']").textContent = "Update Student";
}

// Delete Student
function deleteStudent(index) {
  if (confirm("Are you sure you want to delete this student?")) {
    students.splice(index, 1);
    localStorage.setItem("studentsList", JSON.stringify(students));
    renderStudents();
  }
}

// Render on page load
renderStudents();
