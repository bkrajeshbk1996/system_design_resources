import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  List,
  Switch,
  Button,
  Divider,
  Text,
  Card,
  Title,
  ActivityIndicator,
  Chip,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { storageService } from '../services/storageService';
import { notificationService } from '../services/notificationService';
import { offlineService } from '../services/offlineService';
import { useAuth } from '../context/AuthContext';

const SettingsScreen = () => {
  const { logout } = useAuth();
  const [preferences, setPreferences] = useState({
    notifications: true,
    dailyReminder: true,
    reminderTime: '19:00',
    soundEnabled: true,
  });
  const [syncStatus, setSyncStatus] = useState({
    isOnline: true,
    pendingCount: 0,
    needsSync: false,
  });
  const [isPreloading, setIsPreloading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
    loadSyncStatus();
  }, []);

  const loadSettings = async () => {
    try {
      const userPrefs = await storageService.getUserPreferences();
      setPreferences(userPrefs);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
    setLoading(false);
  };

  const loadSyncStatus = async () => {
    try {
      const status = await offlineService.getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Error loading sync status:', error);
    }
  };

  const updatePreference = async (key, value) => {
    try {
      const newPreferences = { ...preferences, [key]: value };
      setPreferences(newPreferences);
      await storageService.storeUserPreferences(newPreferences);

      // Handle notification-specific updates
      if (key === 'dailyReminder') {
        if (value) {
          await notificationService.scheduleDailyReminder();
        } else {
          await notificationService.cancelDailyReminder();
        }
      }
    } catch (error) {
      console.error('Error updating preference:', error);
      Alert.alert('Error', 'Failed to update setting');
    }
  };

  const handlePreloadQuestions = async () => {
    setIsPreloading(true);
    try {
      const success = await offlineService.preloadQuestionsForOffline();
      if (success) {
        Alert.alert('Success', 'Questions downloaded for offline use!');
      } else {
        Alert.alert('Error', 'Failed to download questions. Check your internet connection.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to download questions');
    }
    setIsPreloading(false);
  };

  const handleSyncNow = async () => {
    try {
      const result = await offlineService.syncOfflineData();
      if (result.synced > 0) {
        Alert.alert('Success', `${result.synced} quiz results synced successfully!`);
        loadSyncStatus(); // Refresh status
      } else {
        Alert.alert('Info', 'No pending data to sync');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to sync data');
    }
  };

  const handleClearOfflineData = () => {
    Alert.alert(
      'Clear Offline Data',
      'This will remove all downloaded questions and pending submissions. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.clearAllData();
              Alert.alert('Success', 'Offline data cleared');
              loadSyncStatus();
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Sync Status Card */}
      <Card style={styles.statusCard}>
        <Card.Content>
          <Title>Sync Status</Title>
          <View style={styles.statusRow}>
            <MaterialIcons 
              name={syncStatus.isOnline ? 'wifi' : 'wifi-off'} 
              size={24} 
              color={syncStatus.isOnline ? '#4CAF50' : '#F44336'} 
            />
            <Text style={styles.statusText}>
              {syncStatus.isOnline ? 'Online' : 'Offline'}
            </Text>
            {syncStatus.pendingCount > 0 && (
              <Chip mode="outlined" style={styles.pendingChip}>
                {syncStatus.pendingCount} pending
              </Chip>
            )}
          </View>
          {syncStatus.needsSync && (
            <Button
              mode="contained"
              onPress={handleSyncNow}
              style={styles.syncButton}
              icon="sync"
            >
              Sync Now
            </Button>
          )}
        </Card.Content>
      </Card>

      {/* Notifications Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Notifications</Title>
          <List.Item
            title="Enable Notifications"
            description="Receive quiz reminders and achievements"
            left={() => <MaterialIcons name="notifications" size={24} color="#6200ea" />}
            right={() => (
              <Switch
                value={preferences.notifications}
                onValueChange={(value) => updatePreference('notifications', value)}
              />
            )}
          />
          <Divider />
          <List.Item
            title="Daily Reminder"
            description="Get reminded to take a quiz daily"
            left={() => <MaterialIcons name="schedule" size={24} color="#6200ea" />}
            right={() => (
              <Switch
                value={preferences.dailyReminder}
                onValueChange={(value) => updatePreference('dailyReminder', value)}
                disabled={!preferences.notifications}
              />
            )}
          />
          <Divider />
          <List.Item
            title="Sound"
            description="Play sound with notifications"
            left={() => <MaterialIcons name="volume-up" size={24} color="#6200ea" />}
            right={() => (
              <Switch
                value={preferences.soundEnabled}
                onValueChange={(value) => updatePreference('soundEnabled', value)}
                disabled={!preferences.notifications}
              />
            )}
          />
        </Card.Content>
      </Card>

      {/* Offline Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Offline Mode</Title>
          <List.Item
            title="Download Questions"
            description="Download questions for offline practice"
            left={() => <MaterialIcons name="download" size={24} color="#6200ea" />}
            onPress={handlePreloadQuestions}
            disabled={isPreloading || !syncStatus.isOnline}
          />
          {isPreloading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" />
              <Text style={styles.loadingText}>Downloading questions...</Text>
            </View>
          )}
          <Divider />
          <List.Item
            title="Clear Offline Data"
            description="Remove downloaded content and pending submissions"
            left={() => <MaterialIcons name="delete" size={24} color="#F44336" />}
            onPress={handleClearOfflineData}
          />
        </Card.Content>
      </Card>

      {/* Account Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>Account</Title>
          <List.Item
            title="Logout"
            description="Sign out of your account"
            left={() => <MaterialIcons name="logout" size={24} color="#F44336" />}
            onPress={handleLogout}
          />
        </Card.Content>
      </Card>

      {/* App Info */}
      <Card style={styles.card}>
        <Card.Content>
          <Title>About</Title>
          <Text style={styles.aboutText}>
            System Design Quiz App v1.0.0{'\n'}
            Learn system design concepts through interactive quizzes.
          </Text>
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
    marginLeft: 8,
  },
  statusCard: {
    marginBottom: 16,
    elevation: 4,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusText: {
    marginLeft: 8,
    fontSize: 16,
    flex: 1,
  },
  pendingChip: {
    borderColor: '#FF9800',
  },
  syncButton: {
    marginTop: 8,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  aboutText: {
    color: '#666',
    lineHeight: 20,
  },
});

export default SettingsScreen;
