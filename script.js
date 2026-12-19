// RESORTOPS - ROOM MANAGEMENT SYSTEM

// 1. DATA: information about all 8 rooms
const rooms = [
    { id: 1, status: "occupied" },
    { id: 2, status: "occupied" },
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

// 3. FUNCTION: builds the HTML for ONE room card
function createRoomCard(room) {
    // padStart makes 1 become "01", 8 becomes "08"
    const roomNumber = String(room.id).padStart(2, "0");

    return `
        <div class="room-card ${room.status}">
            <span>${room.status.toUpperCase()}</span>
            <h3>Room ${roomNumber}</h3>
            <p>${statusText[room.status]}</p>
        </div>
    `;
}

// 4. FUNCTION: puts all the cards onto the page
function renderRooms() {
    const roomGrid = document.getElementById("roomGrid");

    // Safety check: stop if the grid isn't on the page
    if (!roomGrid) {
        console.error("Could not find the element with id 'roomGrid'");
        return;
    }

    // Turn each room into a card, then join them into one block of HTML
    roomGrid.innerHTML = rooms.map(createRoomCard).join("");
}
// 4b. FUNCTION: counts the rooms and updates the four stat numbers
function updateStats() {
    // filter keeps only the rooms that match the condition
    const total = rooms.length;
    const available = rooms.filter(room => room.status === "available").length;
    const occupied = rooms.filter(room => room.status === "occupied").length;
    const attention = rooms.filter(
        room => room.status === "cleaning" || room.status === "maintenance"
    ).length;

    // Find each stat on the page and replace its number
    document.getElementById("totalRooms").textContent = String(total).padStart(2, "0");
    document.getElementById("availableRooms").textContent = String(available).padStart(2, "0");
    document.getElementById("occupiedRooms").textContent = String(occupied).padStart(2, "0");
    document.getElementById("attentionRooms").textContent = String(attention).padStart(2, "0");
}
// 5. RUN IT
renderRooms();
updateStats();

console.log("ResortOps rooms rendered:", rooms);