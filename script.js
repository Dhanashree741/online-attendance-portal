// ================== LOGIN CREDENTIALS ==================
const facultyCredentials = {
  username: "admin",
  password: "1234",
};

// ================== FACULTY LOGIN ==================
function login() {
  const enteredUser = document.getElementById("username").value;
  const enteredPass = document.getElementById("password").value;

  if (
    enteredUser === facultyCredentials.username &&
    enteredPass === facultyCredentials.password
  ) {
    localStorage.setItem("userRole", "faculty");
    alert("✅ Faculty Login Successful!");
    window.location.href = "index.html";
  } else {
    alert("❌ Invalid Faculty Credentials");
  }
}

// ================== STUDENT LOGIN ==================
function studentLogin() {
  const enteredRoll = document.getElementById("studentRollLogin").value;
  const enteredPass = document.getElementById("studentPassword").value;

  // Temporary fixed password (can make per-student if needed)
  const validPassword = "567";

  // Get students data
  const studentsData = JSON.parse(localStorage.getItem("students")) || {};

  // Check if roll number exists in any course
  let studentFound = false;
  for (const course in studentsData) {
    const student = studentsData[course].find(s => s.roll == enteredRoll);
    if (student && enteredPass === validPassword) {
      studentFound = true;
      localStorage.setItem("userRole", "student");
      localStorage.setItem("studentRoll", enteredRoll);
      alert(`👩‍🎓 Welcome ${student.name}!`);
      window.location.href = "view-attendance.html";
      break;
    }
  }

  if (!studentFound) {
    alert("❌ Invalid Roll Number or Password");
  }
}


// ================== LOGOUT ==================
function logout() {
  localStorage.removeItem("userRole");
  window.location.href = "index.html";
}

function home() {
  window.location.href = "index.html";
}

// ================== ACCESS CONTROL ==================
// Call this function on every page to restrict access
function checkAccess(allowedRoles) {
  const role = localStorage.getItem("userRole");
  if (!role || !allowedRoles.includes(role)) {
    alert("🚫 Access Denied. Please log in first.");
    window.location.href = "index.html";
  }
}

// Example usage (Add this at the top of each restricted JS file or script block):
// checkAccess(["faculty"]); // For faculty-only pages
// checkAccess(["faculty", "student"]); // For view attendance page

// ================== STUDENT DATA MANAGEMENT ==================
// Initialize Default Students (if not present)
if (!localStorage.getItem("students")) {
  const studentsData = {
    "BCA": [
      { roll: 1, name: "Amit" },
      { roll: 2, name: "Sneha" },
      { roll: 3, name: "Rahul" }
    ],
    "BSc CS": [
      { roll: 1, name: "Neha" },
      { roll: 2, name: "Arjun" },
      { roll: 3, name: "Meera" }
    ],
    "MCA": [
      { roll: 1, name: "Ishaan" },
      { roll: 2, name: "Priya" },
      { roll: 3, name: "Kiran" }
    ]
  };

  localStorage.setItem("students", JSON.stringify(studentsData));
}

// Display Students in list
function displayStudents(course) {
  const studentsData = JSON.parse(localStorage.getItem("students")) || {};
  const listContainer = document.getElementById("studentList");
  listContainer.innerHTML = "";

  if (studentsData[course]) {
    studentsData[course].forEach((student, index) => {
      const li = document.createElement("li");
      li.textContent = `${student.roll}. ${student.name}`;

      // Delete Button (Only for faculty)
      if (localStorage.getItem("userRole") === "faculty") {
        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.style.marginLeft = "10px";
        delBtn.classList.add("btn", "btn-sm", "btn-danger");
        delBtn.addEventListener("click", () => {
          studentsData[course].splice(index, 1);
          localStorage.setItem("students", JSON.stringify(studentsData));
          displayStudents(course);
        });
        li.appendChild(delBtn);
      }

      listContainer.appendChild(li);
    });
  }
}

function addStudent(course, name) {
  const studentsData = JSON.parse(localStorage.getItem("students")) || {};
  if (!studentsData[course]) {
    studentsData[course] = [];
  }

  const newRoll = studentsData[course].length + 1;
  studentsData[course].push({ roll: newRoll, name: name });
  localStorage.setItem("students", JSON.stringify(studentsData));
  displayStudents(course);
}
