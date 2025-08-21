import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  Divider,
  Chip,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import * as Animatable from 'react-native-animatable';

const { width } = Dimensions.get('window');

const ResultScreen = ({ route, navigation }) => {
  const { result, questions, answers } = route.params;

  const getScoreColor = (score) => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FF9800';
    return '#F44336';
  };

  const getScoreLevel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  const getScoreIcon = (score) => {
    if (score >= 80) return 'emoji-events';
    if (score >= 60) return 'thumb-up';
    if (score >= 40) return 'thumbs-up-down';
    return 'thumb-down';
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <Animatable.View animation="bounceIn" duration={1000}>
          <Card style={styles.scoreCard}>
            <Card.Content style={styles.scoreContent}>
              <MaterialIcons 
                name={getScoreIcon(result.score)} 
                size={64} 
                color={getScoreColor(result.score)}
                style={styles.scoreIcon}
              />
              <Title style={[styles.scoreTitle, { color: getScoreColor(result.score) }]}>
                {Math.round(result.score)}%
              </Title>
              <Text style={styles.scoreLevel}>{getScoreLevel(result.score)}</Text>
              <Text style={styles.scoreDetails}>
                {result.correct_answers} out of {result.total_questions} correct
              </Text>
            </Card.Content>
          </Card>
        </Animatable.View>

        <Card style={styles.statsCard}>
          <Card.Content>
            <Title>Quiz Statistics</Title>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Category:</Text>
              <Chip mode="outlined">{result.category}</Chip>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Difficulty:</Text>
              <Chip 
                mode="outlined" 
                style={{ 
                  borderColor: result.difficulty === 'easy' ? '#4CAF50' : 
                               result.difficulty === 'medium' ? '#FF9800' : '#F44336' 
                }}
              >
                {result.difficulty}
              </Chip>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Time:</Text>
              <Text style={styles.statValue}>
                {new Date(result.created_at).toLocaleTimeString()}
              </Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.reviewCard}>
          <Card.Content>
            <Title>Question Review</Title>
            {questions.map((question, index) => {
              const userAnswer = answers[question.id];
              const isCorrect = userAnswer === question.correct_answer;
              
              return (
                <View key={question.id} style={styles.questionReview}>
                  <View style={styles.questionHeader}>
                    <Text style={styles.questionNumber}>Q{index + 1}</Text>
                    <MaterialIcons 
                      name={isCorrect ? 'check-circle' : 'cancel'} 
                      size={24} 
                      color={isCorrect ? '#4CAF50' : '#F44336'}
                    />
                  </View>
                  
                  <Text style={styles.reviewQuestion}>{question.question}</Text>
                  
                  <View style={styles.answerContainer}>
                    <Text style={styles.answerLabel}>Your answer:</Text>
                    <Text style={[
                      styles.answerText, 
                      { color: isCorrect ? '#4CAF50' : '#F44336' }
                    ]}>
                      {userAnswer || 'Not answered'}
                    </Text>
                  </View>
                  
                  {!isCorrect && (
                    <View style={styles.answerContainer}>
                      <Text style={styles.answerLabel}>Correct answer:</Text>
                      <Text style={[styles.answerText, { color: '#4CAF50' }]}>
                        {question.correct_answer}
                      </Text>
                    </View>
                  )}
                  
                  <Text style={styles.explanation}>{question.explanation}</Text>
                  
                  {index < questions.length - 1 && <Divider style={styles.divider} />}
                </View>
              );
            })}
          </Card.Content>
        </Card>
      </ScrollView>

      <View style={styles.actionContainer}>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('Home')}
          style={styles.actionButton}
        >
          Back to Home
        </Button>
        <Button
          mode="contained"
          onPress={() => navigation.replace('Quiz', { 
            category: result.category, 
            difficulty: result.difficulty 
          })}
          style={styles.actionButton}
        >
          Try Again
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  scoreCard: {
    marginBottom: 16,
    elevation: 4,
  },
  scoreContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  scoreIcon: {
    marginBottom: 8,
  },
  scoreTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  scoreLevel: {
    fontSize: 18,
    marginBottom: 8,
    color: '#666',
  },
  scoreDetails: {
    fontSize: 16,
    color: '#666',
  },
  statsCard: {
    marginBottom: 16,
    elevation: 2,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  statValue: {
    fontSize: 16,
    color: '#666',
  },
  reviewCard: {
    marginBottom: 80,
    elevation: 2,
  },
  questionReview: {
    marginBottom: 16,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6200ea',
  },
  reviewQuestion: {
    fontSize: 16,
    marginBottom: 12,
    lineHeight: 22,
  },
  answerContainer: {
    marginBottom: 8,
  },
  answerLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  answerText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  explanation: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    lineHeight: 18,
  },
  divider: {
    marginTop: 16,
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'white',
    elevation: 4,
  },
  actionButton: {
    flex: 0.45,
  },
});

export default ResultScreen;

