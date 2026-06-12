import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-1.5-flash")

def analyze_resume(resume_text: str, target_role: str) -> dict:
    prompt = f"""
You are an expert career coach, ATS expert, and technical hiring manager.

Analyze this resume for the target role. Return ONLY valid JSON, no markdown, no explanation.

Resume:
{resume_text}

Target Role: {target_role}

Return this exact JSON structure:
{{
  "candidate_name": "extracted name or Unknown",
  "candidate_email": "extracted email or empty",
  "candidate_phone": "extracted phone or empty",
  "current_skills": ["skill1", "skill2"],
  "required_skills": ["skill1", "skill2"],
  "matching_skills": ["skill1"],
  "missing_skills": ["skill1"],
  "weak_skills": ["skill1"],
  "readiness_score": 65,
  "ats_score": 72,
  "skill_match_percent": 60,
  "ats_issues": ["Issue 1", "Issue 2"],
  "ats_suggestions": ["Add more keywords", "Use action verbs"],
  "strengths": ["strength1", "strength2"],
  "summary": "2-3 sentence personalized career analysis",
  "roadmap": [
    {{
      "month": 1,
      "title": "Foundation Skills",
      "skills": ["skill1", "skill2"],
      "duration": "4 weeks",
      "priority": "High",
      "difficulty": "Beginner",
      "milestone": "What you can do after this month",
      "courses": [
        {{
          "name": "Course name",
          "provider": "Coursera",
          "url": "https://coursera.org",
          "duration": "20 hours",
          "rating": 4.5,
          "cost": "Free"
        }}
      ]
    }}
  ],
  "total_months": 6,
  "interview_questions": {{
    "technical": ["Q1", "Q2", "Q3"],
    "hr": ["Q1", "Q2"],
    "behavioral": ["Q1", "Q2"],
    "coding": ["Q1", "Q2"]
  }},
  "salary_prediction": {{
    "fresher": "3-5 LPA",
    "mid_level": "8-12 LPA",
    "senior": "18-25 LPA",
    "location": "India"
  }}
}}
"""
    response = model.generate_content(prompt)
    raw = response.text.strip()
    if "```" in raw:
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    raw = raw.strip()
    return json.loads(raw)


def get_mentor_response(question: str, resume_text: str, target_role: str, missing_skills: list) -> str:
    prompt = f"""
You are an AI Career Mentor for SkillBridge. You know this student's profile:

Target Role: {target_role}
Missing Skills: {', '.join(missing_skills)}
Resume Summary: {resume_text[:500]}

Answer this question in a helpful, encouraging, and specific way (3-4 sentences max):
Question: {question}
"""
    response = model.generate_content(prompt)
    return response.text.strip()
