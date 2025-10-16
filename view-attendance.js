// 🔐 Allow Faculty or Student
if (localStorage.getItem("isLoggedIn") !== "true") {
  alert("⚠️ Please login first!");
  window.location.href = "index.html";
}

//  DOM Elements
const courseSelect = document.getElementById("filterCourse");
const yearSelect = document.getElementById("filterYear");
const studentTable = document.getElementById("attendanceList");

//  Render filtered students
function renderAttendanceList() {
  const students = JSON.parse(localStorage.getItem("studentsList")) || [];
  const selectedCourse = courseSelect.value;
  const selectedYear = yearSelect.value;
  studentTable.innerHTML = "";

  const filtered = students.filter(
    (s) => s.course === selectedCourse && s.year === selectedYear
  );

  if (filtered.length === 0) {
    studentTable.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No students found</td></tr>`;
    return;
  }

  filtered.forEach((student) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${student.roll}</td>
      <td>${student.name}</td>
      <td>${student.course}</td>
      <td>${student.year}</td>
      <td>${student.presentDays || 0}</td>
      <td>${student.absentDays || 0}</td>
    `;
    studentTable.appendChild(row);
  });
}

//  Event listeners
courseSelect.addEventListener("change", renderAttendanceList);
yearSelect.addEventListener("change", renderAttendanceList);
