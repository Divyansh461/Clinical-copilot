from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv
import os
import json

# Load environment variables from .env
load_dotenv()

app = FastAPI()

# Allow frontend JS to talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client with API key from env
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

class QueryRequest(BaseModel):
    query: str

@app.post("/api/query")
async def clinical_query(request: QueryRequest):
    query = request.query

    # Ask LLM to structure the output as JSON
    prompt = f"""
    A clinician asks: "{query}"

    Generate exactly 3 evidence-based care recommendations.
    Return ONLY valid JSON in this format:

    [
      {{
        "title": "Recommendation Title",
        "description": "2–3 sentence actionable description"
      }},
      ...
    ]
    """

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=400,
        temperature=0.7
    )

    text = response.choices[0].message.content

    try:
        llm_solutions = json.loads(text)
    except:
        llm_solutions = [
            {"title": "General Advice", "description": "Please consult a physician for further evaluation."}
        ]

    # Attach trusted links
    trusted_links = [
        "https://www.mayoclinic.org/healthy-lifestyle",
        "https://medlineplus.gov/druginformation.html",
        "https://pubmed.ncbi.nlm.nih.gov/"
    ]

    solutions = []
    for i, sol in enumerate(llm_solutions):
        link = trusted_links[i % len(trusted_links)]
        solutions.append({
            "title": sol.get("title", f"Care Option {i+1}"),
            "description": sol.get("description", "No description available."),
            "link": link
        })

    return {
        "patient_info": {
            "vital_signs": "BP: 120/80, HR: 78",
            "demographics": "45-year-old male",
            "clinical_note": query
        },
        "solutions": solutions
    }
