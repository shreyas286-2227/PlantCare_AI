
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path

from database import get_all_plants, save_chat
from ai_engine import ask_plant_ai

app = FastAPI(
    title="PlantCare AI",
    description="AI-Based Plant Care Advisor",
    version="1.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://shreyas286-2227.github.io"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request model for chatbot
class ChatRequest(BaseModel):
    question: str


# Home API
@app.get("/api/health")
def health():
    return {
        "status": "success",
        "message": "PlantCare AI Backend is running!"
    }


# Get all plants from MySQL
@app.get("/api/plants")
def get_plants():
    try:
        plants = get_all_plants()
        return {
            "status": "success",
            "plants": plants
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# Ask chatbot
@app.post("/api/chat")
def chat(request: ChatRequest):
    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    answer = ask_plant_ai(question)

    try:
        save_chat(question, answer)
    except Exception as error:
        print("Chat history saving failed:", error)

    return {
        "status": "success",
        "question": question,
        "answer": answer
    }


# Serve frontend files
BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app.mount(
    "/",
    StaticFiles(directory=str(FRONTEND_DIR), html=True),
    name="frontend"
)
