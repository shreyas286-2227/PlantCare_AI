
import requests

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "llama3.2:3b"

def ask_plant_ai(question):

    prompt = f"""
    You are PlantCare AI, an expert plant care assistant.

    Answer the user's plant-related questions in simple language.

    Provide useful information about:
    1. Plant watering
    2. Sunlight requirements
    3. Soil type
    4. Fertilizers
    5. Common plant problems
    6. General plant maintenance

    Give practical and safe advice.
    If you are uncertain about a plant disease, clearly mention
    that the answer is not a confirmed diagnosis.

    User question: {question}
    """

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "messages": [
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                "stream": False
            },
            timeout=120
        )

        response.raise_for_status()

        result = response.json()
        return result["message"]["content"]

    except requests.exceptions.ConnectionError:
        return "Ollama is not running. Please start Ollama."

    except requests.exceptions.Timeout:
        return "The AI response took too long. Please try again."

    except requests.exceptions.RequestException as error:
        return f"AI service error: {error}"
