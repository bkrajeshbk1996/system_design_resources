from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    total_score: float

    class Config:
        from_attributes = True

class QuestionResponse(BaseModel):
    id: int
    question: str
    options: List[str]
    correct_answer: str
    explanation: str
    category: str
    difficulty: str

    class Config:
        from_attributes = True

class AnswerSubmission(BaseModel):
    question_id: int
    selected_answer: str

class QuizAttemptCreate(BaseModel):
    category: str
    difficulty: str
    answers: List[AnswerSubmission]

class QuizAttemptResponse(BaseModel):
    id: int
    score: float
    total_questions: int
    correct_answers: int
    category: str
    difficulty: str
    created_at: datetime

    class Config:
        from_attributes = True

class UserProgressResponse(BaseModel):
    category: str
    best_score: float
    attempts: int
    average_score: float

    class Config:
        from_attributes = True

class QuizSessionResponse(BaseModel):
    questions: List[QuestionResponse]
    session_id: str

