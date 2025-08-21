from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Optional
from jose import jwt
from passlib.context import CryptContext

from database import get_db, engine
from models import Base, User, Question, QuizAttempt, UserProgress
from schemas import (
    UserCreate, UserResponse, QuestionResponse, QuizAttemptCreate,
    QuizAttemptResponse, UserProgressResponse, QuizSessionResponse
)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="System Design Quiz API", version="1.0.0")

# CORS middleware for mobile app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
SECRET_KEY = "your-secret-key-here"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise credentials_exception
    return user

@app.post("/register", response_model=UserResponse)
async def register_user(user: UserCreate, db: Session = Depends(get_db)):
    # Check if user already exists
    db_user = db.query(User).filter(User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    db_user = User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    return UserResponse(
        id=db_user.id,
        username=db_user.username,
        email=db_user.email,
        total_score=db_user.total_score
    )

@app.post("/token")
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/questions/{category}/{difficulty}", response_model=List[QuestionResponse])
async def get_questions(
    category: str,
    difficulty: str,
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    questions = db.query(Question).filter(
        Question.category == category,
        Question.difficulty == difficulty
    ).limit(limit).all()
    
    return [QuestionResponse(
        id=q.id,
        question=q.question,
        options=q.options.split("|"),
        correct_answer=q.correct_answer,
        explanation=q.explanation,
        category=q.category,
        difficulty=q.difficulty
    ) for q in questions]

@app.post("/quiz/submit", response_model=QuizAttemptResponse)
async def submit_quiz(
    quiz_attempt: QuizAttemptCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Calculate score
    total_questions = len(quiz_attempt.answers)
    correct_answers = 0
    
    for answer in quiz_attempt.answers:
        question = db.query(Question).filter(Question.id == answer.question_id).first()
        if question and question.correct_answer == answer.selected_answer:
            correct_answers += 1
    
    score = (correct_answers / total_questions) * 100 if total_questions > 0 else 0
    
    # Save quiz attempt
    db_attempt = QuizAttempt(
        user_id=current_user.id,
        category=quiz_attempt.category,
        difficulty=quiz_attempt.difficulty,
        score=score,
        total_questions=total_questions,
        correct_answers=correct_answers
    )
    db.add(db_attempt)
    
    # Update user's total score
    current_user.total_score += score
    db.commit()
    db.refresh(db_attempt)
    
    # Update user progress
    progress = db.query(UserProgress).filter(
        UserProgress.user_id == current_user.id,
        UserProgress.category == quiz_attempt.category
    ).first()
    
    if progress:
        progress.best_score = max(progress.best_score, score)
        progress.attempts += 1
        progress.total_score += score
    else:
        progress = UserProgress(
            user_id=current_user.id,
            category=quiz_attempt.category,
            best_score=score,
            attempts=1,
            total_score=score
        )
        db.add(progress)
    
    db.commit()
    
    return QuizAttemptResponse(
        id=db_attempt.id,
        score=score,
        total_questions=total_questions,
        correct_answers=correct_answers,
        category=quiz_attempt.category,
        difficulty=quiz_attempt.difficulty,
        created_at=db_attempt.created_at
    )

@app.get("/progress", response_model=List[UserProgressResponse])
async def get_user_progress(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    progress = db.query(UserProgress).filter(UserProgress.user_id == current_user.id).all()
    
    return [UserProgressResponse(
        category=p.category,
        best_score=p.best_score,
        attempts=p.attempts,
        average_score=p.total_score / p.attempts if p.attempts > 0 else 0
    ) for p in progress]

@app.get("/leaderboard")
async def get_leaderboard(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.total_score.desc()).limit(10).all()
    
    return [{"username": user.username, "total_score": user.total_score} 
            for user in users]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
