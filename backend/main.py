
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from pathlib import Path

from database import get_all_plants, save_chat
from ai_engine import ask_plant_ai


# ========================================
# CREATE FASTAPI APPLICATION
# ========================================

app = FastAPI(
    title="PlantCare AI",
    description="AI-Based Plant Care Advisor",
    version="1.0.0"
)


# ========================================
# CORS CONFIGURATION
# ========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://shreyas286-2227.github.io",
        "http://127.0.0.1:8000",
        "http://localhost:8000",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ========================================
# REQUEST MODEL
# ========================================

class ChatRequest(BaseModel):
    question: str


# ========================================
# HEALTH CHECK API
# ========================================

@app.get("/api/health")
def health():

    return {
        "status": "success",
        "message": "PlantCare AI Backend is running!"
    }


# ========================================
# GET ALL PLANTS FROM MYSQL
# ========================================

@app.get("/api/plants")
def get_plants():

    try:

        plants = get_all_plants()

        return {
            "status": "success",
            "plants": plants
        }

    except Exception as error:

        print("Database error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch plants from database."
        )


# ========================================
# AI CHAT API
# ========================================

@app.post("/api/chat")
def chat(request: ChatRequest):

    question = request.question.strip()

    if not question:

        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    try:

        # Get response from Ollama AI
        answer = ask_plant_ai(question)

        if not answer:
            raise HTTPException(
                status_code=503,
                detail="AI did not return an answer."
            )

        # Save conversation in MySQL
        try:

            save_chat(question, answer)

        except Exception as database_error:

            print(
                "Chat history saving failed:",
                database_error
            )

        return {
            "status": "success",
            "question": question,
            "answer": answer
        }

    except HTTPException:

        raise

    except Exception as error:

        print("AI chat error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to generate AI response."
        )


# ========================================
# FRONTEND STATIC FILE CONFIGURATION
# ========================================

BASE_DIR = Path(__file__).resolve().parent.parent

FRONTEND_DIR = BASE_DIR / "frontend"

if FRONTEND_DIR.exists():

    app.mount(
        "/",
        StaticFiles(
            directory=str(FRONTEND_DIR),
            html=True
        ),
        name="frontend"
    )
