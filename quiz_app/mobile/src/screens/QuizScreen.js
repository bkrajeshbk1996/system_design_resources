import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  RadioButton,
  ProgressBar,
  ActivityIndicator,
} from 'react-native-paper';
import { apiService } from '../services/apiService';
import { offlineService } from '../services/offlineService';

const QuizScreen = ({ route, navigation }) => {
  const { category, difficulty } = route.params;
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      const result = await offlineService.getQuestions(category, difficulty, 10);
      setQuestions(result.questions);
      setIsOffline(result.isOffline);
      
      if (result.isOffline && result.questions.length === 0) {
        Alert.alert(
          'Offline Mode', 
          'No questions available offline for this category. Please connect to the internet to download questions.'
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load questions');
    }
    setLoading(false);
  };

  const selectAnswer = (questionId, answer) => {
    setAnswers({
      ...answers,
      [questionId]: answer,
    });
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const submitQuiz = async () => {
    // Check if all questions are answered
    const unansweredQuestions = questions.filter(q => !answers[q.id]);
    if (unansweredQuestions.length > 0) {
      Alert.alert(
        'Incomplete Quiz',
        `You have ${unansweredQuestions.length} unanswered questions. Do you want to submit anyway?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Submit', onPress: () => performSubmit() },
        ]
      );
      return;
    }

    performSubmit();
  };

  const performSubmit = async () => {
    setSubmitting(true);
    try {
      const quizData = {
        category,
        difficulty,
        answers: Object.entries(answers).map(([questionId, selectedAnswer]) => ({
          question_id: parseInt(questionId),
          selected_answer: selectedAnswer,
        })),
      };

      const result = await offlineService.submitQuiz(quizData);
      
      if (result.isOffline) {
        Alert.alert(
          'Offline Submission',
          'Your quiz has been saved and will be submitted when you\'re back online.',
          [{ text: 'OK', onPress: () => navigation.replace('Result', { result: result.result, questions, answers, isOffline: true }) }]
        );
      } else {
        navigation.replace('Result', { result: result.result, questions, answers, isOffline: false });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to submit quiz');
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading questions...</Text>
      </View>
    );
  }

  if (questions.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Text>No questions available for this category and difficulty.</Text>
        <Button onPress={() => navigation.goBack()}>Go Back</Button>
      </View>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = (currentQuestionIndex + 1) / questions.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.categoryText}>{category} - {difficulty}</Text>
          {isOffline && (
            <Text style={styles.offlineIndicator}>📱 Offline</Text>
          )}
        </View>
        <Text style={styles.progressText}>
          Question {currentQuestionIndex + 1} of {questions.length}
        </Text>
        <ProgressBar progress={progress} style={styles.progressBar} />
      </View>

      <ScrollView style={styles.content}>
        <Card style={styles.questionCard}>
          <Card.Content>
            <Title style={styles.questionTitle}>{currentQuestion.question}</Title>
            
            <RadioButton.Group
              onValueChange={(value) => selectAnswer(currentQuestion.id, value)}
              value={answers[currentQuestion.id] || ''}
            >
              {currentQuestion.options.map((option, index) => (
                <View key={index} style={styles.optionContainer}>
                  <RadioButton.Item
                    label={option}
                    value={option}
                    style={styles.radioItem}
                    labelStyle={styles.optionText}
                  />
                </View>
              ))}
            </RadioButton.Group>
          </Card.Content>
        </Card>
      </ScrollView>

      <View style={styles.navigationContainer}>
        <Button
          mode="outlined"
          onPress={previousQuestion}
          disabled={currentQuestionIndex === 0}
          style={styles.navButton}
        >
          Previous
        </Button>

        {currentQuestionIndex === questions.length - 1 ? (
          <Button
            mode="contained"
            onPress={submitQuiz}
            loading={submitting}
            style={styles.navButton}
          >
            Submit Quiz
          </Button>
        ) : (
          <Button
            mode="contained"
            onPress={nextQuestion}
            style={styles.navButton}
          >
            Next
          </Button>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    padding: 16,
    backgroundColor: '#6200ea',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  offlineIndicator: {
    color: 'white',
    fontSize: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  progressText: {
    color: 'white',
    marginTop: 8,
  },
  progressBar: {
    marginTop: 8,
    height: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  questionCard: {
    elevation: 4,
  },
  questionTitle: {
    marginBottom: 20,
    lineHeight: 24,
  },
  optionContainer: {
    marginBottom: 8,
  },
  radioItem: {
    paddingVertical: 8,
  },
  optionText: {
    fontSize: 16,
    lineHeight: 20,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
    elevation: 4,
  },
  navButton: {
    flex: 0.45,
  },
});

export default QuizScreen;

