import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  ProgressBar,
  ActivityIndicator,
  Chip,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { apiService } from '../services/apiService';

const { width } = Dimensions.get('window');

const ProgressScreen = () => {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const progressData = await apiService.getProgress();
      setProgress(progressData);
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProgress();
    setRefreshing(false);
  };

  const getProgressColor = (score) => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FF9800';
    if (score >= 40) return '#2196F3';
    return '#F44336';
  };

  const getProgressLevel = (score) => {
    if (score >= 80) return 'Expert';
    if (score >= 60) return 'Intermediate';
    if (score >= 40) return 'Beginner';
    return 'Novice';
  };

  const calculateOverallScore = () => {
    if (progress.length === 0) return 0;
    const totalScore = progress.reduce((sum, item) => sum + item.best_score, 0);
    return totalScore / progress.length;
  };

  const getTotalAttempts = () => {
    return progress.reduce((sum, item) => sum + item.attempts, 0);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading your progress...</Text>
      </View>
    );
  }

  const overallScore = calculateOverallScore();
  const totalAttempts = getTotalAttempts();

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Card style={styles.overallCard}>
        <Card.Content>
          <Title style={styles.overallTitle}>Overall Progress</Title>
          <View style={styles.overallStats}>
            <View style={styles.statItem}>
              <MaterialIcons name="trending-up" size={32} color="#6200ea" />
              <Text style={styles.statValue}>{Math.round(overallScore)}%</Text>
              <Text style={styles.statLabel}>Average Score</Text>
            </View>
            <View style={styles.statItem}>
              <MaterialIcons name="quiz" size={32} color="#6200ea" />
              <Text style={styles.statValue}>{totalAttempts}</Text>
              <Text style={styles.statLabel}>Total Attempts</Text>
            </View>
            <View style={styles.statItem}>
              <MaterialIcons name="category" size={32} color="#6200ea" />
              <Text style={styles.statValue}>{progress.length}</Text>
              <Text style={styles.statLabel}>Categories</Text>
            </View>
          </View>
          <View style={styles.levelContainer}>
            <Chip 
              mode="outlined" 
              style={[styles.levelChip, { borderColor: getProgressColor(overallScore) }]}
              textStyle={{ color: getProgressColor(overallScore) }}
            >
              {getProgressLevel(overallScore)}
            </Chip>
          </View>
        </Card.Content>
      </Card>

      <Title style={styles.sectionTitle}>Category Progress</Title>

      {progress.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content>
            <View style={styles.emptyContainer}>
              <MaterialIcons name="quiz" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No quizzes taken yet</Text>
              <Text style={styles.emptySubtext}>
                Start taking quizzes to see your progress here!
              </Text>
            </View>
          </Card.Content>
        </Card>
      ) : (
        progress.map((item, index) => (
          <Card key={index} style={styles.categoryCard}>
            <Card.Content>
              <View style={styles.categoryHeader}>
                <Title style={styles.categoryTitle}>{item.category}</Title>
                <Text style={[
                  styles.bestScore, 
                  { color: getProgressColor(item.best_score) }
                ]}>
                  {Math.round(item.best_score)}%
                </Text>
              </View>

              <ProgressBar 
                progress={item.best_score / 100} 
                color={getProgressColor(item.best_score)}
                style={styles.progressBar}
              />

              <View style={styles.categoryStats}>
                <View style={styles.categoryStatItem}>
                  <Text style={styles.categoryStatValue}>{item.attempts}</Text>
                  <Text style={styles.categoryStatLabel}>Attempts</Text>
                </View>
                <View style={styles.categoryStatItem}>
                  <Text style={styles.categoryStatValue}>
                    {Math.round(item.average_score)}%
                  </Text>
                  <Text style={styles.categoryStatLabel}>Average</Text>
                </View>
                <View style={styles.categoryStatItem}>
                  <Chip 
                    mode="outlined" 
                    style={[styles.miniLevelChip, { borderColor: getProgressColor(item.best_score) }]}
                    textStyle={{ 
                      color: getProgressColor(item.best_score),
                      fontSize: 12,
                    }}
                  >
                    {getProgressLevel(item.best_score)}
                  </Chip>
                </View>
              </View>
            </Card.Content>
          </Card>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
  overallCard: {
    marginBottom: 20,
    elevation: 4,
  },
  overallTitle: {
    textAlign: 'center',
    marginBottom: 20,
    color: '#6200ea',
  },
  overallStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  levelContainer: {
    alignItems: 'center',
  },
  levelChip: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    marginBottom: 16,
    color: '#333',
  },
  emptyCard: {
    elevation: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    marginTop: 16,
    color: '#666',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
  categoryCard: {
    marginBottom: 12,
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 16,
    flex: 1,
  },
  bestScore: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 16,
  },
  categoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  categoryStatItem: {
    alignItems: 'center',
  },
  categoryStatValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  categoryStatLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  miniLevelChip: {
    height: 24,
    paddingHorizontal: 8,
  },
});

export default ProgressScreen;

