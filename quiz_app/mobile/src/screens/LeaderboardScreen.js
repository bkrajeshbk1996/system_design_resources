import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  List,
  ActivityIndicator,
  Avatar,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { apiService } from '../services/apiService';

const LeaderboardScreen = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const leaderboardData = await apiService.getLeaderboard();
      setLeaderboard(leaderboardData);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    }
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLeaderboard();
    setRefreshing(false);
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return <MaterialIcons name="emoji-events" size={24} color="#FFD700" />;
      case 2:
        return <MaterialIcons name="emoji-events" size={24} color="#C0C0C0" />;
      case 3:
        return <MaterialIcons name="emoji-events" size={24} color="#CD7F32" />;
      default:
        return <Text style={styles.rankNumber}>{rank}</Text>;
    }
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 1:
        return '#FFD700';
      case 2:
        return '#C0C0C0';
      case 3:
        return '#CD7F32';
      default:
        return '#6200ea';
    }
  };

  const getAvatarColor = (username) => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
    const index = username.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading leaderboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Card style={styles.headerCard}>
        <Card.Content>
          <View style={styles.headerContent}>
            <MaterialIcons name="leaderboard" size={48} color="#6200ea" />
            <Title style={styles.headerTitle}>Top System Design Experts</Title>
            <Text style={styles.headerSubtitle}>
              Compete with other learners and climb the ranks!
            </Text>
          </View>
        </Card.Content>
      </Card>

      {leaderboard.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content>
            <View style={styles.emptyContainer}>
              <MaterialIcons name="people" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No data available</Text>
              <Text style={styles.emptySubtext}>
                Be the first to take a quiz and appear on the leaderboard!
              </Text>
            </View>
          </Card.Content>
        </Card>
      ) : (
        <Card style={styles.leaderboardCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Rankings</Title>
            {leaderboard.map((user, index) => {
              const rank = index + 1;
              const isTopThree = rank <= 3;
              
              return (
                <List.Item
                  key={index}
                  title={user.username}
                  description={`${Math.round(user.total_score)} points`}
                  left={() => (
                    <View style={styles.rankContainer}>
                      <View style={[
                        styles.rankCircle,
                        { backgroundColor: getRankColor(rank) },
                        isTopThree && styles.topThreeRank
                      ]}>
                        {getRankIcon(rank)}
                      </View>
                    </View>
                  )}
                  right={() => (
                    <Avatar.Text 
                      size={40} 
                      label={user.username.substring(0, 2).toUpperCase()}
                      style={{ backgroundColor: getAvatarColor(user.username) }}
                    />
                  )}
                  style={[
                    styles.listItem,
                    isTopThree && styles.topThreeItem
                  ]}
                  titleStyle={[
                    styles.usernameText,
                    isTopThree && styles.topThreeText
                  ]}
                  descriptionStyle={styles.scoreText}
                />
              );
            })}
          </Card.Content>
        </Card>
      )}

      <Card style={styles.infoCard}>
        <Card.Content>
          <Title style={styles.infoTitle}>How Scoring Works</Title>
          <View style={styles.infoItem}>
            <MaterialIcons name="info" size={20} color="#6200ea" />
            <Text style={styles.infoText}>
              Your total score is the sum of all quiz scores across all categories and difficulties.
            </Text>
          </View>
          <View style={styles.infoItem}>
            <MaterialIcons name="trending-up" size={20} color="#6200ea" />
            <Text style={styles.infoText}>
              Take more quizzes to improve your ranking!
            </Text>
          </View>
          <View style={styles.infoItem}>
            <MaterialIcons name="refresh" size={20} color="#6200ea" />
            <Text style={styles.infoText}>
              Leaderboard updates in real-time as you complete quizzes.
            </Text>
          </View>
        </Card.Content>
      </Card>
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
  headerCard: {
    marginBottom: 16,
    elevation: 4,
  },
  headerContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  headerTitle: {
    marginTop: 12,
    textAlign: 'center',
    color: '#6200ea',
  },
  headerSubtitle: {
    textAlign: 'center',
    color: '#666',
    marginTop: 8,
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
  leaderboardCard: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    marginBottom: 8,
    color: '#333',
  },
  listItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  topThreeItem: {
    backgroundColor: '#fafafa',
    borderRadius: 8,
    marginBottom: 4,
  },
  rankContainer: {
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topThreeRank: {
    elevation: 2,
  },
  rankNumber: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  usernameText: {
    fontSize: 16,
    fontWeight: '500',
  },
  topThreeText: {
    fontWeight: 'bold',
  },
  scoreText: {
    fontSize: 14,
    color: '#666',
  },
  infoCard: {
    marginBottom: 20,
    elevation: 2,
  },
  infoTitle: {
    marginBottom: 16,
    color: '#333',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default LeaderboardScreen;

