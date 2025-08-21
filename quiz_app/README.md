# System Design Quiz App

A comprehensive mobile quiz application for learning system design concepts, built with FastAPI backend and React Native frontend.

## Features

### 🎯 Quiz Categories
- **Key Concepts**: Scalability, CAP Theorem, ACID, Consistency, etc.
- **Building Blocks**: APIs, CDN, Load Balancing, Databases, etc.
- **Tradeoffs**: Scaling strategies, Performance vs Consistency, etc.
- **Architectural Patterns**: Microservices, Event-Driven, Serverless, etc.
- **Interview Problems**: Real system design questions from top companies

### 📱 Mobile App Features
- **Three Difficulty Levels**: Easy, Medium, Hard
- **Progress Tracking**: Overall and category-wise progress
- **Scoring System**: Comprehensive scoring with levels (Novice to Expert)
- **Leaderboard**: Compete with other learners
- **Interactive Results**: Detailed explanations for each answer
- **Modern UI**: Clean, intuitive React Native interface

### 🔧 Technical Features
- **Authentication**: Secure user registration and login
- **Real-time Updates**: Live leaderboard and progress tracking
- **Offline Ready**: (Can be extended for offline quiz taking)
- **RESTful API**: Well-structured backend with FastAPI
- **Database**: SQLite with SQLAlchemy ORM

## Project Structure

```
quiz_app/
├── backend/
│   ├── app.py              # Main FastAPI application
│   ├── database.py         # Database configuration
│   ├── models.py           # SQLAlchemy models
│   ├── schemas.py          # Pydantic schemas
│   └── seed_questions.py   # Question seeding script
├── mobile/
│   ├── App.js              # Main React Native app
│   ├── src/
│   │   ├── context/        # Auth context
│   │   ├── screens/        # All app screens
│   │   └── services/       # API service
│   └── package.json        # Dependencies
└── requirements.txt        # Python dependencies
```

## Setup Instructions

### Backend Setup

1. **Install Python dependencies**:
   ```bash
   cd quiz_app
   pip install -r requirements.txt
   ```

2. **Seed the database with questions**:
   ```bash
   cd backend
   python seed_questions.py
   ```

3. **Run the FastAPI server**:
   ```bash
   python app.py
   ```
   The API will be available at `http://localhost:8000`

### Mobile App Setup

1. **Install dependencies**:
   ```bash
   cd mobile
   npm install
   ```

2. **Update API URL**:
   - Edit `src/services/apiService.js`
   - Change `BASE_URL` to your backend URL (default: `http://localhost:8000`)

3. **Run the mobile app**:
   ```bash
   # For development with Expo
   npm start

   # For Android
   npm run android

   # For iOS
   npm run ios
   ```

## API Endpoints

### Authentication
- `POST /register` - User registration
- `POST /token` - User login

### Quiz
- `GET /questions/{category}/{difficulty}` - Get quiz questions
- `POST /quiz/submit` - Submit quiz answers

### Progress & Leaderboard
- `GET /progress` - Get user progress
- `GET /leaderboard` - Get top users

## Scoring System

### Individual Quiz Scoring
- **Score Calculation**: (Correct Answers / Total Questions) × 100
- **Difficulty Bonus**: Future enhancement can add difficulty multipliers

### Progress Levels
- **Novice**: 0-39% average score
- **Beginner**: 40-59% average score
- **Intermediate**: 60-79% average score
- **Expert**: 80%+ average score

### Leaderboard Ranking
- Based on total cumulative score across all quizzes
- Real-time updates as users complete quizzes

## Question Categories & Coverage

Based on the awesome-system-design-resources repository, the app covers:

1. **15 Key Concepts** including Scalability, CAP Theorem, ACID Transactions
2. **29 Building Blocks** including APIs, CDN, Databases, Load Balancing
3. **13 Tradeoffs** including Consistency models, Scaling strategies
4. **5 Architectural Patterns** including Microservices, Event-Driven
5. **52 Interview Problems** across Easy (9), Medium (25), Hard (18) levels

## Future Enhancements

### Planned Features
- **Offline Mode**: Download quizzes for offline practice
- **Push Notifications**: Daily quiz reminders
- **Detailed Analytics**: Performance trends and weak areas
- **Social Features**: Friend challenges and group competitions
- **Study Mode**: Flashcards and concept explanations
- **Timed Quizzes**: Practice under interview conditions

### Technical Improvements
- **Caching**: Redis for improved performance
- **Real-time**: WebSocket connections for live features
- **Mobile Optimization**: Better offline support and sync
- **Advanced Scoring**: Difficulty-weighted scoring system

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Based on the excellent [awesome-system-design-resources](https://github.com/ashishps1/awesome-system-design-resources) repository
- Built with FastAPI and React Native for optimal performance
- Inspired by the need for interactive system design learning tools

