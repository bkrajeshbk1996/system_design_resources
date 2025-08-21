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
  Appbar,
  Chip,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

const categories = [
  {
    id: 'Key Concepts',
    title: 'Key Concepts',
    description: 'Scalability, CAP Theorem, ACID, Consistency',
    icon: 'psychology',
    color: '#FF6B6B',
  },
  {
    id: 'Building Blocks',
    title: 'Building Blocks',
    description: 'APIs, CDN, Load Balancing, Databases',
    icon: 'construction',
    color: '#4ECDC4',
  },
  {
    id: 'Tradeoffs',
    title: 'Tradeoffs',
    description: 'Scaling, Consistency, Performance',
    icon: 'balance',
    color: '#45B7D1',
  },
  {
    id: 'Architectural Patterns',
    title: 'Architectural Patterns',
    description: 'Microservices, Event-Driven, Serverless',
    icon: 'architecture',
    color: '#96CEB4',
  },
  {
    id: 'Interview Problems',
    title: 'Interview Problems',
    description: 'Real system design interview questions',
    icon: 'quiz',
    color: '#FFEAA7',
  },
];

const difficulties = [
  { id: 'easy', label: 'Easy', color: '#4CAF50' },
  { id: 'medium', label: 'Medium', color: '#FF9800' },
  { id: 'hard', label: 'Hard', color: '#F44336' },
];

const HomeScreen = ({ navigation }) => {
  const { logout, user } = useAuth();

  const startQuiz = (category, difficulty) => {
    navigation.navigate('Quiz', { category, difficulty });
  };

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.Content title="System Design Quiz" />
        <Appbar.Action icon="logout" onPress={logout} />
      </Appbar.Header>
      
      <ScrollView style={styles.content}>
        <Card style={styles.welcomeCard}>
          <Card.Content>
            <Title>Welcome back!</Title>
            <Text>Choose a category and difficulty to start learning system design concepts.</Text>
          </Card.Content>
        </Card>

        <Title style={styles.sectionTitle}>Categories</Title>
        
        {categories.map((category) => (
          <Card key={category.id} style={styles.categoryCard}>
            <Card.Content>
              <View style={styles.categoryHeader}>
                <MaterialIcons 
                  name={category.icon} 
                  size={32} 
                  color={category.color} 
                />
                <View style={styles.categoryInfo}>
                  <Title style={styles.categoryTitle}>{category.title}</Title>
                  <Text style={styles.categoryDescription}>{category.description}</Text>
                </View>
              </View>
              
              <View style={styles.difficultyContainer}>
                {difficulties.map((difficulty) => (
                  <Chip
                    key={difficulty.id}
                    mode="outlined"
                    style={[styles.difficultyChip, { borderColor: difficulty.color }]}
                    textStyle={{ color: difficulty.color }}
                    onPress={() => startQuiz(category.id, difficulty.id)}
                  >
                    {difficulty.label}
                  </Chip>
                ))}
              </View>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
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
  welcomeCard: {
    marginBottom: 20,
    elevation: 2,
  },
  sectionTitle: {
    marginBottom: 16,
    color: '#333',
  },
  categoryCard: {
    marginBottom: 16,
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 16,
  },
  categoryTitle: {
    fontSize: 18,
    marginBottom: 4,
  },
  categoryDescription: {
    color: '#666',
    fontSize: 14,
  },
  difficultyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  difficultyChip: {
    minWidth: width * 0.25,
  },
});

export default HomeScreen;

