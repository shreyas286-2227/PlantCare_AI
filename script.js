
// ========================================
// PLANTCARE AI - COMPLETE FRONTEND JAVASCRIPT
// ========================================

// FastAPI backend URL
const API_URL = "https://recite-spray-corned.ngrok-free.dev";

// Store plant records
let allPlants = [];


// ========================================
// 1. PAGE INITIALIZATION
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    console.log("PlantCare AI frontend initialized.");

    checkBackend();
    loadPlants();

    const chatForm = document.getElementById("chatForm");
    const userInput = document.getElementById("userInput");
    const plantSearch = document.getElementById("plantSearch");

    // Chat form
    if (chatForm) {
        chatForm.addEventListener("submit", (event) => {
            event.preventDefault();
            sendMessage();
        });
    }

    // Plant search
    if (plantSearch) {
        plantSearch.addEventListener("input", filterPlants);
    }

    // Suggested questions
    document.querySelectorAll(".suggestion").forEach(button => {

        button.addEventListener("click", () => {

            if (!userInput) return;

            userInput.value = button.dataset.question || "";
            sendMessage();

        });

    });

    // Feature cards
    initializeFeatureCards();
    initializeGarden();

});


// ========================================
// 2. CHECK BACKEND CONNECTION
// ========================================

async function checkBackend() {

    const status = document.getElementById("connectionStatus");

    try {

        const response = await fetch(`${API_URL}/api/health`, {
            method: "GET",
            headers: {
                "ngrok-skip-browser-warning": "true"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (status) {
            status.textContent = "● Backend connected successfully";
            status.style.color = "green";
        }

        console.log("Backend connected:", data);

    } catch (error) {

        if (status) {
            status.textContent = "● Backend connection failed. Check Console.";
            status.style.color = "red";
        }

        console.error("Backend connection error:", error);

    }
}


// ========================================
// 3. LOAD PLANTS FROM MYSQL DATABASE
// ========================================

async function loadPlants() {

    const plantList = document.getElementById("plantList");
    const plantStatus = document.getElementById("plantStatus");

    if (!plantList) {
        console.error("Plant list element not found.");
        return;
    }

    // Initially hide all plant cards
    plantList.innerHTML = "";

    if (plantStatus) {
        plantStatus.textContent = "Loading plant library...";
    }

    try {

        const response = await fetch(`${API_URL}/api/plants`, {
            method: "GET",
            headers: {
                "ngrok-skip-browser-warning": "true"
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        allPlants = Array.isArray(data)
            ? data
            : (data.plants || []);

        console.log("Plants loaded:", allPlants.length);

        // Do not display plants automatically
        plantList.innerHTML = "";

        if (plantStatus) {
            plantStatus.textContent =
                `${allPlants.length} plants available. Search by plant name to explore.`;
        }

    } catch (error) {

        console.error("Plant loading error:", error);

        if (plantStatus) {
            plantStatus.textContent =
                "Unable to load plant information. Check your backend.";
        }

    }
}


// ========================================
// 4. SEARCH AND DISPLAY PLANTS
// ========================================

function filterPlants() {

    const plantSearch = document.getElementById("plantSearch");
    const plantList = document.getElementById("plantList");
    const plantStatus = document.getElementById("plantStatus");

    if (!plantSearch || !plantList) return;

    const searchValue = plantSearch.value.trim().toLowerCase();

    // Clear previous results
    plantList.innerHTML = "";

    // Do not show plants when search is empty
    if (!searchValue) {

        if (plantStatus) {
            plantStatus.textContent =
                "Search for a plant to explore.";
        }

        return;
    }

    // Search by plant name and category
    const filteredPlants = allPlants.filter(plant => {

        const name = (
            plant.plant_name ||
            plant.name ||
            plant.common_name ||
            ""
        ).toLowerCase();

        const category = (
            plant.category || ""
        ).toLowerCase();

        return (
            name.includes(searchValue) ||
            category.includes(searchValue)
        );

    });

    // No results found
    if (filteredPlants.length === 0) {

        if (plantStatus) {
            plantStatus.textContent =
                "No matching plants found.";
        }

        return;
    }

    // Display matching plants only
    filteredPlants.forEach(plant => {

        const name =
            plant.plant_name ||
            plant.name ||
            plant.common_name ||
            "Plant";

        const description =
            plant.description ||
            plant.care_tips ||
            plant.details ||
            "Explore useful information about this plant.";

        const card = document.createElement("div");
        card.className = "plant-card";

        const heading = document.createElement("h3");
        heading.textContent = "🌿 " + name;

        const paragraph = document.createElement("p");
        paragraph.textContent = description;

        card.appendChild(heading);
        card.appendChild(paragraph);

        plantList.appendChild(card);

    });

    if (plantStatus) {
        plantStatus.textContent =
            `${filteredPlants.length} matching plants found.`;
    }

}


// ========================================
// 5. FEATURE CARD INTERACTIONS
// ========================================

function initializeFeatureCards() {

    const featureCards = document.querySelectorAll(".feature-card");

    featureCards.forEach(card => {

        card.style.cursor = "pointer";

        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");

        function openFeature() {

            const question = card.dataset.question;

            const userInput = document.getElementById("userInput");
            const chatSection = document.getElementById("chat");

            if (!question || !userInput || !chatSection) {
                console.error("Feature card elements are missing.");
                return;
            }

            // Put the question into chatbot
            userInput.value = question;

            // Navigate to chatbot
            chatSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            // Focus chatbot input
            setTimeout(() => {
                userInput.focus();
            }, 500);

        }

        // Mouse click
        card.addEventListener("click", openFeature);

        // Keyboard support
        card.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {

                event.preventDefault();
                openFeature();

            }

        });

    });

}


// ========================================
// 6. AI ASSISTANT - SEND MESSAGE
// ========================================

async function sendMessage() {

    const userInput = document.getElementById("userInput");
    const chatMessages = document.getElementById("chatMessages");
    const sendButton = document.getElementById("sendButton");

    if (!userInput || !chatMessages || !sendButton) {
        console.error("Chat elements not found.");
        return;
    }

    const question = userInput.value.trim();

    if (!question || sendButton.disabled) {
        return;
    }

    // Display user message
    const userMessage = document.createElement("div");

    userMessage.className = "message user-message";
    userMessage.textContent = question;

    chatMessages.appendChild(userMessage);

    // Clear input
    userInput.value = "";

    // Disable button while AI is responding
    sendButton.disabled = true;
    sendButton.textContent = "Thinking...";

    // Display loading message
    const loadingMessage = document.createElement("div");

    loadingMessage.className = "message bot-message";
    loadingMessage.textContent =
        "🌱 PlantCare AI is thinking...";

    chatMessages.appendChild(loadingMessage);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {

        const response = await fetch(`${API_URL}/api/chat`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true"
            },

            body: JSON.stringify({
                question: question
            })

        });

        if (!response.ok) {

            const errorText = await response.text();

            throw new Error(
                `Server error ${response.status}: ${errorText}`
            );

        }

        const data = await response.json();

        if (!data.answer) {
            throw new Error(
                "The backend did not return an answer."
            );
        }

        // Display AI response
        loadingMessage.textContent = data.answer;

    } catch (error) {

        console.error("PlantCare AI chatbot error:", error);

        loadingMessage.textContent =
            "Unable to connect to PlantCare AI. Please check that FastAPI, ngrok and Ollama are running.";

    } finally {

        sendButton.disabled = false;
        sendButton.textContent = "Send ➤";

        userInput.focus();

        chatMessages.scrollTop = chatMessages.scrollHeight;

    }
    

}

// ========================================
// 7. MY GARDEN MANAGEMENT
// ========================================

const GARDEN_STORAGE_KEY = "plantcare_my_garden";

let myGarden = [];

// Load saved garden records
function initializeGarden() {

    const gardenForm = document.getElementById("gardenForm");
    const gardenList = document.getElementById("myGardenList");

    if (!gardenForm || !gardenList) {
        console.error("My Garden HTML elements not found.");
        return;
    }

    try {
        myGarden = JSON.parse(
            localStorage.getItem(GARDEN_STORAGE_KEY) || "[]"
        );

        if (!Array.isArray(myGarden)) {
            myGarden = [];
        }

    } catch (error) {
        console.error("Garden loading error:", error);
        myGarden = [];
    }

    gardenForm.addEventListener("submit", addGardenPlant);

    gardenList.addEventListener("click", handleGardenAction);

    renderGarden();
}


// Save garden to browser storage
function saveGarden() {

    localStorage.setItem(
        GARDEN_STORAGE_KEY,
        JSON.stringify(myGarden)
    );

}


// Add a plant
function addGardenPlant(event) {

    event.preventDefault();

    const nameInput = document.getElementById("gardenPlantName");
    const healthInput = document.getElementById("gardenPlantHealth");

    const plantName = nameInput.value.trim();

    if (!plantName) {
        alert("Please enter a plant name.");
        return;
    }

    const newPlant = {
        id: Date.now().toString(),
        name: plantName,
        health: healthInput.value,
        addedDate: new Date().toLocaleDateString(),
        wateringRecords: [],
        fertilizerRecords: []
    };

    myGarden.push(newPlant);

    saveGarden();
    renderGarden();

    nameInput.value = "";
    healthInput.value = "Healthy";

    alert(plantName + " added to My Garden!");
}


// Display saved plants
function renderGarden() {

    const gardenList = document.getElementById("myGardenList");

    if (!gardenList) return;

    gardenList.innerHTML = "";

    if (myGarden.length === 0) {

        gardenList.textContent =
            "Your garden is empty. Add your first plant!";

    }

    myGarden.forEach(plant => {

        const card = document.createElement("div");
        card.className = "garden-card";

        const heading = document.createElement("h4");
        heading.textContent = "🪴 " + plant.name;

        const health = document.createElement("p");
        health.textContent = "Health: " + plant.health;

        const added = document.createElement("p");
        added.textContent = "Added: " + plant.addedDate;

        const watering = document.createElement("p");
        watering.textContent =
            "Watering records: " + plant.wateringRecords.length;

        const fertilizer = document.createElement("p");
        fertilizer.textContent =
            "Fertilizer records: " + plant.fertilizerRecords.length;

        card.append(
            heading,
            health,
            added,
            watering,
            fertilizer
        );

        createGardenButton(card, "water", plant.id, "💧 Watered Today");
        createGardenButton(card, "fertilizer", plant.id, "🌱 Fertilized");
        createGardenButton(card, "health", plant.id, "🩺 Update Health");
        createGardenButton(card, "delete", plant.id, "🗑 Delete Plant", true);

        gardenList.appendChild(card);

    });

    updateGardenStats();
}


// Create garden action buttons
function createGardenButton(card, action, id, label, isDelete = false) {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;
    button.dataset.action = action;
    button.dataset.id = id;

    if (isDelete) {
        button.className = "delete-plant";
    }

    card.appendChild(button);
}


// Handle garden actions
function handleGardenAction(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const plant = myGarden.find(item => item.id === id);

    if (!plant) return;

    const today = new Date().toLocaleDateString();

    if (action === "water") {

        plant.wateringRecords.push(today);

        alert(plant.name + " watering recorded!");

    }

    else if (action === "fertilizer") {

        plant.fertilizerRecords.push(today);

        alert(plant.name + " fertilizer application recorded!");

    }

    else if (action === "health") {

        const newHealth = prompt(
            "Enter plant health:\nHealthy\nNeeds Attention\nUnhealthy",
            plant.health
        );

        if (newHealth === null) return;

        const allowedHealth = [
            "Healthy",
            "Needs Attention",
            "Unhealthy"
        ];

        const selectedHealth = allowedHealth.find(
            item => item.toLowerCase() === newHealth.trim().toLowerCase()
        );

        if (!selectedHealth) {
            alert("Please enter Healthy, Needs Attention, or Unhealthy.");
            return;
        }

        plant.health = selectedHealth;

    }

    else if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete " + plant.name + "?"
        );

        if (!confirmed) return;

        myGarden = myGarden.filter(item => item.id !== id);

    }

    saveGarden();
    renderGarden();

}


// Update garden statistics
function updateGardenStats() {

    const total = document.getElementById("gardenTotal");
    const watered = document.getElementById("gardenWatered");
    const fertilized = document.getElementById("gardenFertilized");

    const wateringCount = myGarden.reduce(
        (sum, plant) => sum + plant.wateringRecords.length,
        0
    );

    const fertilizerCount = myGarden.reduce(
        (sum, plant) => sum + plant.fertilizerRecords.length,
        0
    );

    if (total) total.textContent = myGarden.length;

    if (watered) watered.textContent = wateringCount;

    if (fertilized) fertilized.textContent = fertilizerCount;

}

