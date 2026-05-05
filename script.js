// ================= DATA =================
let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
let rooms = JSON.parse(localStorage.getItem("rooms")) || [
    { number: "101", type: "Deluxe", status: "Available" },
    { number: "202", type: "Standard", status: "Booked" }
];

// ================= DASHBOARD =================

function renderDashboard() {
    main.innerHTML = `
    ${dashboardHTML}
    <canvas id="revenueChart" height="100"></canvas>
  `;

    renderTable();
    renderRevenueChart();
    initDashboardEvents();
    initBell();
}


function initDashboardEvents() {

    // Search
    const search = document.querySelector(".search-bar input");
    if (search) {
        search.addEventListener("keyup", (e) => {
            let value = e.target.value.toLowerCase();

            let filtered = bookings.filter(b =>
                b.name.toLowerCase().includes(value) ||
                b.room.toLowerCase().includes(value)
            );

            renderTable(filtered);
        });
    }

    // Bell
    const bell = document.querySelector(".notif");
    if (bell) {
        bell.onclick = showNotifications;
    }

    // New Booking Button
    const btn = document.querySelector(".btn-primary");
    if (btn) {
        btn.onclick = addBooking;
    }
}


function renderDashboard() {
    const main = document.querySelector(".main-content");

    main.innerHTML = `
    ${dashboardHTML}
    <canvas id="revenueChart" height="100"></canvas>
  `;

    renderTable();
    renderRevenueChart();
    initDashboardEvents();   // 🔥 IMPORTANT
    initBell();
}



let revenueChart;

function renderRevenueChart() {
    const ctx = document.getElementById("revenueChart");

    if (!ctx) return;

    let revenueByDate = {};

    bookings.forEach(b => {
        let date = b.date;

        if (!revenueByDate[date]) {
            revenueByDate[date] = 0;
        }

        revenueByDate[date] += 200; // per booking
    });

    let labels = Object.keys(revenueByDate);
    let data = Object.values(revenueByDate);

    if (revenueChart) revenueChart.destroy();

    revenueChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Revenue",
                data: data,
                tension: 0.4
            }]
        }
    });
}

// Save original dashboard
const main = document.querySelector(".main-content");
const dashboardHTML = main.innerHTML;

// ================= TABLE =================
function renderTable(data = bookings) {
    const table = document.getElementById("bookingTable");
    if (!table) return;

    table.innerHTML = data.map((b, i) => `
    <tr>
      <td>${b.name}</td>
      <td>${b.room}</td>
      <td>${b.date}</td>
      <td>${b.status}</td>
      <td><button onclick="deleteBooking(${i})">Delete</button></td>
    </tr>
  `).join("");

    updateStats();
}

// ================= BOOKINGS =================
function addBooking() {
    let name = prompt("Guest Name:");
    let room = prompt("Room:");
    let status = prompt("Status:");

    if (!name || !room) return;

    bookings.push({
        name,
        room,
        status,
        date: new Date().toDateString()
    });

    saveAll();
    notifications.push("New booking added");
    localStorage.setItem("notifications", JSON.stringify(notifications));
    updateNotifCount();
}

function deleteBooking(i) {
    bookings.splice(i, 1);
    saveAll();
}

function saveAll() {
    localStorage.setItem("bookings", JSON.stringify(bookings));
    localStorage.setItem("rooms", JSON.stringify(rooms));
    renderTable();
}

// ================= ROOMS PAGE =================
function showRooms() {
    const main = document.querySelector(".main-content");

    main.innerHTML = `
    <h2>Rooms</h2>

    <input id="roomSearch" placeholder="Search room..." style="margin:10px 0;padding:5px;" />
    <button onclick="addRoom()">+ Add Room</button>

    <canvas id="roomChart" height="80"></canvas>

    <table>
      <tr>
        <th>Room</th>
        <th>Type</th>
        <th>Status</th>
        <th>Action</th>
      </tr>

      ${rooms.map((r, i) => `
        <tr>
          <td>${r.number}</td>
          <td>${r.type}</td>
          <td class="
  ${r.status === 'Available' ? 'green' :
            r.status === 'Booked' ? 'red' :
                'orange'}">
  ${r.status}
</td>
          <td>
            <button onclick="toggleRoom(${i})">Toggle</button>
            <button onclick="editRoom(${i})">Edit</button>
            <button onclick="deleteRoom(${i})">Delete</button>
          </td>
        </tr>
      `).join("")}
    </table>
  `;

    setupRoomSearch();
    renderRoomChart();
}


function addRoom() {
    let number = prompt("Room Number:");
    let type = prompt("Room Type (Deluxe / Standard / Suite):");
    let status = prompt("Status (Available / Booked / Maintenance):");

    if (!number || !type || !status) return;

    rooms.push({
        number,
        type,
        status
    });

    saveAll();
    showRooms();
}

function setupRoomSearch() {
    const input = document.getElementById("roomSearch");

    input.addEventListener("keyup", () => {
        let val = input.value.toLowerCase();

        const rows = document.querySelectorAll("table tr");

        rows.forEach((row, index) => {
            if (index === 0) return;

            let text = row.innerText.toLowerCase();
            row.style.display = text.includes(val) ? "" : "none";
        });
    });
}

function editRoom(i) {
    let number = prompt("Edit Room Number:", rooms[i].number);
    let type = prompt("Edit Room Type:", rooms[i].type);
    let status = prompt("Edit Status (Available / Booked / Maintenance):", rooms[i].status);

    if (!number || !type || !status) return;

    rooms[i].number = number;
    rooms[i].type = type;
    rooms[i].status = status;

    saveAll();
    showRooms();
}


function deleteRoom(index) {
    rooms.splice(index, 1);
    saveAll();
    showRooms();
}

function renderRoomChart() {
    const ctx = document.getElementById("roomChart");

    let available = rooms.filter(r => r.status === "Available").length;
    let booked = rooms.filter(r => r.status === "Booked").length;
    let maintenance = rooms.filter(r => r.status === "Maintenance").length;

    new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Available", "Booked", "Maintenance"],
            datasets: [{
                data: [available, booked, maintenance],
                backgroundColor: [
                    "#55efc4",   // green
                    "#ff7675",   // red
                    "#f39c12"    // orange
                ]
            }]
        }
    });
}


// ================= BOOKINGS PAGE =================
function showBookings() {
    const main = document.querySelector(".main-content");

    main.innerHTML = `
    <h2>Bookings</h2>

    <button onclick="addBooking()">+ Add Booking</button>

    <table>
      <tr>
        <th>Name</th>
        <th>Room</th>
        <th>Date</th>
        <th>Status</th>
        <th>Action</th>
      </tr>

      ${bookings.map((b, i) => `
        <tr>
          <td>${b.name}</td>
          <td>${b.room}</td>
          <td>${b.date}</td>
          <td class="${getStatusClass(b.status)}">${b.status}</td>
          <td>
            <button onclick="editBooking(${i})">Edit</button>
            <button onclick="deleteBooking(${i})">Delete</button>
          </td>
        </tr>
      `).join("")}
    </table>
  `;
}

function getStatusClass(status) {
    if (status === "Checked In") return "green";
    if (status === "Pending") return "orange";
    if (status === "Checked Out") return "red";
}

function addBooking() {
    let name = prompt("Guest Name:");
    let room = prompt("Room Number:");
    let status = prompt("Status (Checked In / Pending / Checked Out):");

    if (!name || !room || !status) return;

    bookings.push({
        name,
        room,
        status,
        date: new Date().toDateString()
    });

    updateRoomStatus(room, status);
    saveAll();


}

function editBooking(i) {
    let name = prompt("Edit Name:", bookings[i].name);
    let room = prompt("Edit Room:", bookings[i].room);
    let status = prompt("Edit Status:", bookings[i].status);

    if (!name || !room || !status) return;

    bookings[i].name = name;
    bookings[i].room = room;
    bookings[i].status = status;

    updateRoomStatus(room, status);
    saveAll();
}

function updateRoomStatus(roomNumber, status) {
    let room = rooms.find(r => r.number == roomNumber);

    if (!room) return;

    if (status === "Checked In") {
        room.status = "Booked";
    }

    if (status === "Checked Out") {
        room.status = "Available";
    }
}

// ================= GUESTS PAGE =================
function showGuests() {
    const main = document.querySelector(".main-content");

    // Unique guests
    let guestMap = {};

    bookings.forEach(b => {
        if (!guestMap[b.name]) {
            guestMap[b.name] = {
                name: b.name,
                visits: 0,
                rooms: []
            };
        }

        guestMap[b.name].visits++;
        guestMap[b.name].rooms.push(b.room);
    });

    let guests = Object.values(guestMap);

    main.innerHTML = `
    <h2>Guests</h2>

    <input id="guestSearch" placeholder="Search guest..." style="margin:10px 0;padding:5px;" />

    <table>
      <tr>
        <th>Name</th>
        <th>Total Visits</th>
        <th>Rooms Used</th>
      </tr>

      ${guests.map(g => `
        <tr>
          <td>${g.name}</td>
          <td>${g.visits}</td>
          <td>${g.rooms.join(", ")}</td>
        </tr>
      `).join("")}
    </table>
  `;

    setupGuestSearch();
}

function setupGuestSearch() {
    const input = document.getElementById("guestSearch");

    input.addEventListener("keyup", () => {
        let val = input.value.toLowerCase();

        document.querySelectorAll("table tr").forEach((row, i) => {
            if (i === 0) return;

            row.style.display = row.innerText.toLowerCase().includes(val) ? "" : "none";
        });
    });
}

// ================= SETTINGS =================
function showSettings() {
    const main = document.querySelector(".main-content");

    let name = localStorage.getItem("adminName") || "Priyank Patel";
    let role = localStorage.getItem("adminRole") || "Admin Manager";
    let currency = localStorage.getItem("currency") || "$";

    main.innerHTML = `
    <h2>Settings</h2>

    <div style="margin-top:20px;">
      <label>Name</label><br>
      <input id="adminName" value="${name}" style="margin-bottom:10px;padding:5px;" />

      <br>

      <label>Role</label><br>
      <input id="adminRole" value="${role}" style="margin-bottom:10px;padding:5px;" />

      <br>

      <label>Currency</label><br>
      <select id="currency">
        <option ${currency === "$" ? "selected" : ""}>$</option>
        <option ${currency === "₹" ? "selected" : ""}>₹</option>
        <option ${currency === "€" ? "selected" : ""}>€</option>
      </select>

      <br><br>

      <button onclick="saveSettings()">Save Settings</button>
    </div>
  `;
}

function saveSettings() {
    let name = document.getElementById("adminName").value;
    let role = document.getElementById("adminRole").value;
    let currency = document.getElementById("currency").value;

    localStorage.setItem("adminName", name);
    localStorage.setItem("adminRole", role);
    localStorage.setItem("currency", currency);

    updateUserUI();

    alert("Settings Saved ✅");
}

function updateUserUI() {
    let name = localStorage.getItem("adminName");
    let role = localStorage.getItem("adminRole");

    const nameEl = document.querySelector(".user-card .name");
    const roleEl = document.querySelector(".user-card .role");

    if (nameEl) nameEl.innerText = name;
    if (roleEl) roleEl.innerText = role;
}


// ================= NAVIGATION =================
document.querySelectorAll("nav ul li a").forEach(link => {
    link.addEventListener("click", function (e) {
        e.preventDefault();

        let text = this.innerText.trim();

        if (text.includes("Dashboard")) renderDashboard();
        if (text.includes("Rooms")) showRooms();
        if (text.includes("Bookings")) showBookings();
        if (text.includes("Guests")) showGuests();
        if (text.includes("Settings")) showSettings();
        if (text.includes("Dashboard")) {
            renderDashboard();
            setTimeout(initDashboardEvents, 0); // 🔥 FIX
        }

        document.querySelectorAll("nav ul li").forEach(li => li.classList.remove("active"));
        this.parentElement.classList.add("active");
    });
});

// ================= STATS =================
function updateStats() {
    const statBoxes = document.querySelectorAll(".stat-box h3");

    let totalRooms = 150; // static (tari UI ma che)
    let occupied = bookings.filter(b => b.status === "Checked In").length;

    let earnings = bookings.reduce((sum, b) => sum + (b.amount || 200), 0);

    // Today earnings
    let today = new Date().toDateString();
    let todayEarnings = bookings
        .filter(b => b.date === today)
        .reduce((sum, b) => sum + (b.amount || 200), 0);

    // Occupancy %
    let percent = ((occupied / totalRooms) * 100).toFixed(0);

    if (statBoxes[1]) {
        statBoxes[1].innerHTML = `${occupied} <span style="font-size:12px;color:#aaa;">(${percent}%)</span>`;
    }

    if (statBoxes[2]) {
        statBoxes[2].innerHTML = `$${earnings} <br>
      <span style="font-size:12px;color:#eee;">Today: $${todayEarnings}</span>`;
    }
}



// ================= INIT =================
renderDashboard();
updateUserUI();



