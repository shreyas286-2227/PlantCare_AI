
const API_URL = "https://recite-spray-corned.ngrok-free.dev";

// Plant images
const plantImages = {
    "money plant":
        "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=700&q=80",

    "snake plant":
        "https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?auto=format&fit=crop&w=700&q=80",

    "aloe vera":
        "https://images.unsplash.com/photo-1509423350716-97f2360af7e4?auto=format&fit=crop&w=700&q=80",

    "tulsi":
        "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=700&q=80",

    "rose":
        "https://images.unsplash.com/photo-1494972308805-463bc619d34e?auto=format&fit=crop&w=700&q=80",

    "hibiscus":
        "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=700&q=80",

    "tomato":
        "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?auto=format&fit=crop&w=700&q=80"
};

const fallbackImage =
    "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=700&q=80";


// CHATBOT
async function sendMessage() {

    const input = document.getElementById("userInput");
    const button = document.getElementById("sendButton");

    const question = input.value.trim();

    if (!question) return;

    addMessage(question, "user-message");

    input.value = "";
    button.disabled = true;
    button.textContent = "Thinking...";

    const loading = addMessage(
        "🌱 PlantCare AI is thinking...",
        "bot-message"
    );

    try {

        const response = await fetch(`${API_URL}/api/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        if (!response.ok) {
            throw new Error("Backend connection failed");
        }

        const data = await response.json();

        loading.textContent = data.answer;

    } catch (error) {

        loading.textContent =
            "Unable to connect. Please check FastAPI and Ollama.";

        console.error(error);

    } finally {

        button.disabled = false;
        button.textContent = "Send ➤";

    }
}


// DISPLAY MESSAGES
function addMessage(text, className) {

    const messages = document.getElementById("chatMessages");

    const message = document.createElement("div");

    message.className = className;
    message.textContent = text;

    messages.appendChild(message);

    messages.scrollTop = messages.scrollHeight;

    return message;
}


// SEND BUTTON
document.getElementById("sendButton")
    .addEventListener("click", sendMessage);


// ENTER KEY
document.getElementById("userInput")
    .addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            sendMessage();
        }

    });


// QUICK QUESTIONS
document.querySelectorAll(".suggestion")
    .forEach(button => {

        button.addEventListener("click", () => {

            document.getElementById("userInput").value =
                button.dataset.question;

            sendMessage();

        });

    });


// LOAD PLANTS FROM MYSQL
async function loadPlants() {

    const plantList = document.getElementById("plantList");

    try {

        const response = await fetch(`${API_URL}/api/plants`);

        if (!response.ok) {
            throw new Error("Unable to load plants");
        }

        const data = await response.json();

        displayPlants(data.plants);

    } catch (error) {

        plantList.textContent =
            "Unable to load plant information. Check your backend.";

        console.error(error);

    }

}


// DISPLAY PLANT CARDS
function displayPlants(plants) {

    const plantList = document.getElementById("plantList");

    plantList.replaceChildren();

    plants.forEach(plant => {

        const card = document.createElement("article");
        card.className = "plant-card";

        const image = document.createElement("img");

        image.className = "plant-image";
        image.src =
            plantImages[plant.plant_name.toLowerCase()] || fallbackImage;
        image.alt = plant.plant_name;
        image.loading = "lazy";

        image.onerror = () => {
            image.onerror = null;
            image.src = fallbackImage;
        };

        const info = document.createElement("div");
        info.className = "plant-info";

        const category = document.createElement("span");
        category.className = "plant-category";
        category.textContent = plant.category || "Plant";

        const title = document.createElement("h3");
        title.textContent = plant.plant_name;

        info.append(category, title);

        const details = [
            ["☀️ Sunlight", plant.sunlight],
            ["💧 Watering", plant.watering],
            ["🌱 Soil", plant.soil],
            ["🌾 Fertilizer", plant.fertilizer]
        ];

        details.forEach(([label, value]) => {

            const p = document.createElement("p");

            p.textContent =
                `${label}: ${value || "Not available"}`;

            info.appendChild(p);

        });

        card.append(image, info);

        plantList.appendChild(card);

    });

}


// SEARCH PLANTS
document.getElementById("plantSearch")
    .addEventListener("input", function() {

        const search = this.value.toLowerCase();

        const cards = document.querySelectorAll(".plant-card");

        cards.forEach(card => {

            const name = card.querySelector("h3").textContent.toLowerCase();

            card.style.display =
                name.includes(search) ? "" : "none";

        });

    });


// INITIALIZE WEBSITE
loadPlants();
