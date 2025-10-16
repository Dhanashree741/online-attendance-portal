//Faculty Only Access
checkAccess(["faculty"]);

// DOM Elements
const courseSelect = document.getElementById('exportCourse');
const yearSelect = document.getElementById('exportYear');
const tableBody = document.getElementById('exportAttendanceList');
const loadBtn = document.getElementById('loadExportData');
const exportCSVBtn = document.getElementById('exportCSV');
const exportPDFBtn = document.getElementById('exportPDF');

let filteredData = [];

// FIXED: Load data with year filtering
function loadAttendanceData() {
    console.log('Loading export data...');
    
    const studentsData = JSON.parse(localStorage.getItem('students')) || {};
    const course = courseSelect.value;
    const year = yearSelect.value;
    
    console.log('Export Filters - Course:', course, 'Year:', year);

    tableBody.innerHTML = '';
    filteredData = [];

    if (!course) {
        tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Please select a course</td></tr>`;
        return;
    }

    const courseStudents = studentsData[course] || [];

    if (courseStudents.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">No data found for ${course}</td></tr>`;
        return;
    }

    // FIXED: Apply year filtering
    filteredData = courseStudents;
    if (year && year !== "") {
        filteredData = courseStudents.filter(student => {
            console.log(`Export Filtering: ${student.name} (${student.year}) vs ${year}`);
            return student.year === year;
        });
        console.log(`After year filtering: ${filteredData.length} students`);
    }

    if (filteredData.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-warning">
                    No data found for ${course}${year ? ` - ${year}` : ''}
                </td>
            </tr>
        `;
        return;
    }

    // Display filtered data
    filteredData.forEach((student) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.roll}</td>
            <td>${student.name}</td>
            <td>${course}</td>
            <td>${student.year}</td>
            <td class="text-success fw-bold">${student.presentDays || 0}</td>
            <td class="text-danger fw-bold">${student.absentDays || 0}</td>
        `;
        tableBody.appendChild(row);
    });

    console.log(`Loaded ${filteredData.length} students for export`);
}

// Export to CSV with year filtering
function exportToCSV() {
    if (filteredData.length === 0) {
        alert("No data to export! Please load data first.");
        return;
    }

    const course = courseSelect.value;
    const year = yearSelect.value;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Add header with filter info
    csvContent += `Attendance Report - ${course}${year ? ` - ${year}` : ''}\n`;
    csvContent += `Generated on: ${new Date().toLocaleDateString()}\n\n`;
    
    // Column headers
    csvContent += "Roll No,Name,Course,Year,Present Days,Absent Days,Total Days,Attendance %\n";
    
    // Data rows
    filteredData.forEach((student) => {
        const totalDays = (student.presentDays || 0) + (student.absentDays || 0);
        const attendancePercentage = totalDays > 0 ? 
            Math.round((student.presentDays / totalDays) * 100) : 0;
            
        csvContent += `${student.roll},"${student.name}",${course},${student.year},${student.presentDays || 0},${student.absentDays || 0},${totalDays},${attendancePercentage}%\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_${course}${year ? `_${year.replace(' ', '')}` : ''}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    console.log(`CSV exported: ${filteredData.length} records`);
}

// Export to PDF with year filtering
function exportToPDF() {
    if (filteredData.length === 0) {
        alert("No data to export! Please load data first.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    const course = courseSelect.value;
    const year = yearSelect.value;
    const currentDate = new Date().toLocaleDateString();

    // Title
    doc.setFontSize(16);
    doc.text("Attendance Report", 14, 15);
    
    // Subtitle with filter info
    doc.setFontSize(12);
    doc.text(`Course: ${course}${year ? ` - ${year}` : ''}`, 14, 25);
    doc.text(`Generated on: ${currentDate}`, 14, 32);
    
    // Prepare table data
    const tableData = filteredData.map((student) => [
        student.roll,
        student.name,
        course,
        student.year,
        student.presentDays || 0,
        student.absentDays || 0
    ]);

    // Create table
    doc.autoTable({
        startY: 40,
        head: [["Roll No", "Name", "Course", "Year", "Present Days", "Absent Days"]],
        body: tableData,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [34, 139, 34] } // Green header
    });

    // Add summary
    const finalY = doc.lastAutoTable.finalY + 10;
    const totalStudents = filteredData.length;
    const totalPresent = filteredData.reduce((sum, student) => sum + (student.presentDays || 0), 0);
    const totalAbsent = filteredData.reduce((sum, student) => sum + (student.absentDays || 0), 0);
    
    doc.setFontSize(10);
    doc.text(`Summary: ${totalStudents} students, Total Present: ${totalPresent}, Total Absent: ${totalAbsent}`, 14, finalY);

    // Save PDF
    doc.save(`attendance_report_${course}${year ? `_${year.replace(' ', '')}` : ''}_${new Date().toISOString().split('T')[0]}.pdf`);
    
    console.log(` PDF exported: ${filteredData.length} records`);
}

// Event Listeners
loadBtn.addEventListener("click", loadAttendanceData);
exportCSVBtn.addEventListener("click", exportToCSV);
exportPDFBtn.addEventListener("click", exportToPDF);

//  Auto-load when filters change (optional)
courseSelect.addEventListener("change", function() {
    // Reset year when course changes
    yearSelect.value = '';
    loadAttendanceData();
});

yearSelect.addEventListener("change", loadAttendanceData);

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Export Attendance page loaded');
    
    // Debug: Show available data
    const studentsData = JSON.parse(localStorage.getItem('students')) || {};
    console.log('Available data for export:');
    for (const course in studentsData) {
        if (studentsData[course].length > 0) {
            const years = {};
            studentsData[course].forEach(student => {
                if (!years[student.year]) years[student.year] = 0;
                years[student.year]++;
            });
            console.log(`${course}:`, years);
        }
    }
});