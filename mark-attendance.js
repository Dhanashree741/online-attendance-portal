// 🔐 Faculty Only Access
if (localStorage.getItem("isLoggedIn") !== "true" || localStorage.getItem("userRole") !== "faculty") {
  alert("⛔ Access denied! Faculty login required.");
  window.location.href = "index.html";
}


// Get students
let students = JSON.parse(localStorage.getItem("studentsList")) || [];

// DOM Elements
const courseSelect = document.getElementById("course");
const yearSelect = document.getElementById("year");
const studentTable = document.getElementById("studentTable");
const saveBtn = document.getElementById("saveBtn");

// Render students based on course & year
function renderStudents() {
  studentTable.innerHTML = "";
  const selectedCourse = courseSelect.value;
  const selectedYear = yearSelect.value;

  if (!selectedCourse || !selectedYear) return;

  const filtered = students.filter(
    (s) => s.course === selectedCourse && s.year === selectedYear
  );

  if (filtered.length === 0) {
    studentTable.innerHTML = `<tr><td colspan="3" class="text-center text-muted">No students found</td></tr>`;
    return;
  }

  filtered.forEach((student) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${student.roll}</td>
      <td>${student.name}</td>
      <td>
        <input type="checkbox" class="present-checkbox" data-roll="${student.roll}">
      </td>
    `;
    studentTable.appendChild(row);
  });
}

// Save attendance
saveBtn.addEventListener("click", () => {
  const selectedCourse = courseSelect.value;
  const selectedYear = yearSelect.value;

  if (!selectedCourse || !selectedYear) {
    alert("Please select course and year!");
    return;
  }

  const checkboxes = document.querySelectorAll(".present-checkbox");
  let studentsData = JSON.parse(localStorage.getItem("studentsList")) || [];

  checkboxes.forEach((checkbox) => {
    const roll = checkbox.getAttribute("data-roll");
    const student = studentsData.find(
      (s) => s.roll === roll && s.course === selectedCourse && s.year === selectedYear
    );
    if (student) {
      if (checkbox.checked) {
        student.presentDays = (student.presentDays || 0) + 1;
      } else {
        student.absentDays = (student.absentDays || 0) + 1;
      }
    }
  });

  // Save updated list
  localStorage.setItem("studentsList", JSON.stringify(studentsData));
  // Refresh the global students array
  students = studentsData;

  alert("✅ Attendance saved successfully!");
});
  
// Event listeners to render student list
courseSelect.addEventListener("change", renderStudents);
yearSelect.addEventListener("change", renderStudents);
