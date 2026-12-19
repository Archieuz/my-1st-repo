// RESORTOPS - ROOM MANAGEMENT SYSTEM

// 1. DEFAULT DATA: the starting state of the 8 rooms
const defaultRooms = [
    { id: 1, status: "occupied" },
    { id: 2, status: "available" },
    { id: 3, status: "cleaning" },
    { id: 4, status: "booked" },
    { id: 5, status: "available" },
    { id: 6, status: "maintenance" },
    { id: 7, status: "occupied" },
    { id: 8, status: "occupied" }
];

// 2. DESCRIPTIONS: the short line shown under each room number
const statusText = {
    occupied: "Guest checked in",
    available: "Ready for booking",
    cleaning: "Awaiting housekeeping",
    booked: "Upcoming reservation",
    maintenance: "Repair required"
};

// 2b. ORDER: the cycle a room moves through when clicked
const statusOrder = ["available", "booked", "occupied", "cleaning", "maintenance"];

// 2c. STORAGE KEY: the name our data is saved under in the browser
const STORAGE_KEY = "resortops-rooms";

// 2d. PAGE TITLES: what the heading says for each page
const pageTitles = {
    dashboard: "Dashboard",
    rooms: "Rooms",
    bookings: "Bookings",
    housekeeping: "Housekeeping",
    maintenance: "Maintenance"
};

// 3. FUNCTION: makes a fresh copy of the default rooms
function copyDefaultRooms() {
    return JSON.parse(JSON.stringify(defaultRooms));
}

// 3b. FUNCTION: saves the current rooms to the browser
function saveRooms() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(rooms));
    } catch (error) {
        console.warn("Could not save rooms:", error);
    }
}

// 3c. FUNCTION: loads saved rooms, or falls back to the defaults
function loadRooms() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return copyDefaultRooms();

        const parsed = JSON.parse(saved);

        const looksValid =
            Array.isArray(parsed) &&
            parsed.length === defaultRooms.length &&
            parsed.every(room =>
                Number.isInteger(room.id) && statusOrder.includes(room.status)
            );

        return looksValid ? parsed : copyDefaultRooms();
    } catch (error) {
        console.warn("Could not load saved rooms, using defaults:", error);
        return copyDefaultRooms();
    }
}

// 3d. LIVE DATA: the rooms the page actually uses
const rooms = loadRooms();

// 4. FILTER: which rooms are currently shown
let currentFilter = "all";

function matchesFilter(room) {
    if (currentFilter === "all") return true;
    if (currentFilter === "attention") {
        return room.status === "cleaning" || room.status === "maintenance";
    }
    return room.status === currentFilter;
}

// 5. FUNCTION: builds the HTML for ONE room card
function createRoomCard(room) {
    const roomNumber = String(room.id).padStart(2, "0");

    return `
        <div class="room-card ${room.status}" data-id="${room.id}">
            <span>${room.status.toUpperCase()}</span>
            <h3>Room ${roomNumber}</h3>
            <p>${statusText[room.status]}</p>
        </div>
    `;
}

// 6. FUNCTION: puts the matching cards onto the page
function renderRooms() {
    const roomGrid = document.getElementById("roomGrid");

    if (!roomGrid) {
        console.error("Could not find the element with id 'roomGrid'");
        return;
    }

    const visibleRooms = rooms.filter(matchesFilter);

    if (visibleRooms.length === 0) {
        roomGrid.innerHTML = '<p class="empty-message">No rooms match this filter.</p>';
        return;
    }

    roomGrid.innerHTML = visibleRooms.map(createRoomCard).join("");
}

// 7. FUNCTION: counts the rooms and updates the four stat numbers
function updateStats() {
    const total = rooms.length;
    const available = rooms.filter(room => room.status === "available").length;
    const occupied = rooms.filter(room => room.status === "occupied").length;
    const attention = rooms.filter(
        room => room.status === "cleaning" || room.status === "maintenance"
    ).length;

    document.getElementById("totalRooms").textContent = String(total).padStart(2, "0");
    document.getElementById("availableRooms").textContent = String(available).padStart(2, "0");
    document.getElementById("occupiedRooms").textContent = String(occupied).padStart(2, "0");
    document.getElementById("attentionRooms").textContent = String(attention).padStart(2, "0");
}

// 8. FUNCTION: moves a room to the next status, then saves
function changeRoomStatus(roomId) {
    const room = rooms.find(r => r.id === roomId);

    if (!room) {
        console.error("No room found with id", roomId);
        return;
    }

    const currentIndex = statusOrder.indexOf(room.status);
    const nextIndex = (currentIndex + 1) % statusOrder.length;
    room.status = statusOrder[nextIndex];

    saveRooms();
    renderRooms();
    updateStats();
}

// 9. FUNCTION: listens for clicks on the room grid
function setupClicks() {
    const roomGrid = document.getElementById("roomGrid");

    if (!roomGrid) {
        console.error("Could not find the element with id 'roomGrid'");
        return;
    }

    roomGrid.addEventListener("click", function (event) {
        const card = event.target.closest(".room-card");
        if (!card) return;

        changeRoomStatus(Number(card.dataset.id));
    });
}

// 10. FUNCTION: listens for clicks on the filter buttons
function setupFilters() {
    const filters = document.getElementById("filters");

    if (!filters) {
        console.error("Could not find the element with id 'filters'");
        return;
    }

    filters.addEventListener("click", function (event) {
        const button = event.target.closest(".filter-btn");
        if (!button) return;

        currentFilter = button.dataset.filter;

        filters.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.toggle("active", btn === button);
        });

        renderRooms();
    });
}

// 11. FUNCTION: shows one page and hides the others
function showPage(name) {
    // Every section with data-view is hidden unless it matches the chosen page
    document.querySelectorAll("[data-view]").forEach(section => {
        section.hidden = section.dataset.view !== name;
    });

    // Highlight the matching sidebar link
    document.querySelectorAll("[data-nav]").forEach(link => {
        link.classList.toggle("active", link.dataset.nav === name);
    });

    // Update the big heading at the top
    const title = document.getElementById("pageTitle");
    if (title) title.textContent = pageTitles[name] || name;
}

// 12. FUNCTION: listens for clicks on the sidebar links
function setupNavigation() {
    const nav = document.querySelector(".sidebar nav");

    if (!nav) {
        console.error("Could not find the sidebar nav");
        return;
    }

    nav.addEventListener("click", function (event) {
        const link = event.target.closest("a[data-nav]");
        if (!link) return;

        // Stop the link from jumping the page to "#"
        event.preventDefault();
        showPage(link.dataset.nav);
    });
}

// 13. RUN IT
renderRooms();
updateStats();
setupClicks();
setupFilters();
setupNavigation();
showPage("dashboard");

console.log("ResortOps ready:", rooms);