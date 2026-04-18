let students = JSON.parse(localStorage.getItem("students")) || [];
let chart;

function getGrade(m) {
  if (m >= 90) return "A";
  if (m >= 75) return "B";
  if (m >= 50) return "C";
  return "F";
}

function predictStatus(m) {
  if (m >= 80) return "Excellent";
  if (m >= 60) return "Good";
  if (m >= 40) return "Average";
  return "At Risk";
}

function saveData() {
  localStorage.setItem("students", JSON.stringify(students));
}

function addStudent() {
  let name = document.getElementById("name").value.trim();
  let marks = Number(document.getElementById("marks").value);
  let dept = document.getElementById("dept").value;

  if (!name || dept === "" || isNaN(marks)) {
    alert("Fill all fields correctly");
    return;
  }

  if (marks < 0 || marks > 100) {
    alert("Marks must be between 0 and 100");
    return;
  }

  students.push({
    name,
    marks,
    dept,
    grade: getGrade(marks),
    status: predictStatus(marks)
  });

  saveData();
  displayStudents();

  document.getElementById("name").value = "";
  document.getElementById("marks").value = "";
  document.getElementById("dept").value = "";
}

function displayStudents() {
  let table = document.getElementById("tableBody");
  table.innerHTML = "";

  if (students.length === 0) return;

  let maxMarks = Math.max(...students.map(s => s.marks));

  students.forEach((s, i) => {
    table.innerHTML += `
      <tr class="${s.marks === maxMarks ? 'topper' : ''}">
        <td>${s.name}</td>
        <td>${s.marks}</td>
        <td>${s.dept}</td>
        <td>${s.grade}</td>
        <td>${s.status}</td>
        <td><button onclick="deleteStudent(${i})">Delete</button></td>
      </tr>
    `;
  });

  updateDashboard();
}

function deleteStudent(i) {
  students.splice(i, 1);
  saveData();
  displayStudents();
}

function searchStudent() {
  let input = document.getElementById("search").value.toLowerCase();
  let rows = document.querySelectorAll("tbody tr");

  rows.forEach(row => {
    let name = row.children[0].innerText.toLowerCase();
    row.style.display = name.includes(input) ? "" : "none";
  });
}

function sortStudents() {
  students.sort((a, b) => b.marks - a.marks);
  displayStudents();
}

function updateDashboard() {
  let marks = students.map(s => s.marks);
  let avg = (marks.reduce((a, b) => a + b, 0) / marks.length).toFixed(2);
  let max = Math.max(...marks);
  let min = Math.min(...marks);

  document.getElementById("stats").innerText =
    `Average: ${avg} | Highest: ${max} | Lowest: ${min}`;

  if (chart) chart.destroy();

  let ctx = document.getElementById("chart").getContext("2d");
  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: students.map(s => s.name),
      datasets: [{
        label: "Marks",
        data: marks
      }]
    },
    options: {
      scales: {
        y: {
          min: 10,
          max: 100
        }
      }
    }
  });
}

function downloadCSV() {
  let csv = "Name,Marks,Dept,Grade,Status\n";
  students.forEach(s => {
    csv += `${s.name},${s.marks},${s.dept},${s.grade},${s.status}\n`;
  });

  let blob = new Blob([csv], { type: "text/csv" });
  let url = URL.createObjectURL(blob);

  let a = document.createElement("a");
  a.href = url;
  a.download = "students.csv";
  a.click();
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");
}

displayStudents();