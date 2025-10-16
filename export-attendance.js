// 🔐 Faculty Only Access
if (localStorage.getItem("isLoggedIn") !== "true" || localStorage.getItem("userRole") !== "faculty") {
  alert("⛔ Access denied! Faculty login required.");
  window.location.href = "index.html";
}

// DOM Elements
const courseSelect = document.getElementById("exportCourse");
const yearSelect = document.getElementById("exportYear");
const tableBody = document.getElementById("exportAttendanceList");
const loadBtn = document.getElementById("loadExportData");
const exportCSVBtn = document.getElementById("exportCSV");
const exportPDFBtn = document.getElementById("exportPDF");

let filteredData = [];

// Load Data
function loadAttendanceData() {
  const students = JSON.parse(localStorage.getItem("studentsList")) || [];
  const course = courseSelect.value;
  const year = yearSelect.value;
  tableBody.innerHTML = "";

  filteredData = students.filter((s) => s.course === course && s.year === year);

  if (filteredData.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No data found</td></tr>`;
    return;
  }

  filteredData.forEach((student) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${student.roll}</td>
      <td>${student.name}</td>
      <td>${student.course}</td>
      <td>${student.year}</td>
      <td>${student.presentDays || 0}</td>
      <td>${student.absentDays || 0}</td>
    `;
    tableBody.appendChild(row);
  });
}

// Export to CSV
function exportToCSV() {
  if (filteredData.length === 0) {
    alert("No data to export!");
    return;
  }

  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Roll No,Name,Course,Year,Present Days,Absent Days\n";
  filteredData.forEach((s) => {
    csvContent += `${s.roll},${s.name},${s.course},${s.year},${s.presentDays || 0},${s.absentDays || 0}\n`;
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "attendance_export.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Export to PDF
function exportToPDF() {
  if (filteredData.length === 0) {
    alert("No data to export!");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Attendance Report", 14, 15);

  doc.autoTable({
    startY: 25,
    head: [["Roll No", "Name", "Course", "Year", "Present Days", "Absent Days"]],
    body: filteredData.map((s) => [
      s.roll,
      s.name,
      s.course,
      s.year,
      s.presentDays || 0,
      s.absentDays || 0
    ]),
  });

  doc.save("attendance_report.pdf");
}

// Event Listeners
loadBtn.addEventListener("click", loadAttendanceData);
exportCSVBtn.addEventListener("click", exportToCSV);
exportPDFBtn.addEventListener("click", exportToPDF);
