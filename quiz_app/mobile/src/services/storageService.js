import AsyncStorage from '@react-native-async-storage/async-storage';

class StorageService {
  // Keys for different data types
  static KEYS = {
    OFFLINE_QUESTIONS: 'offline_questions',
    OFFLINE_ANSWERS: 'offline_answers',
    USER_PREFERENCES: 'user_preferences',
    CACHED_PROGRESS: 'cached_progress',
  };

  // Store offline questions for later use
  async storeOfflineQuestions(category, difficulty, questions) {
    try {
      const key = `${this.KEYS.OFFLINE_QUESTIONS}_${category}_${difficulty}`;
      await AsyncStorage.setItem(key, JSON.stringify({
        questions,
        timestamp: Date.now(),
        category,
        difficulty,
      }));
    } catch (error) {
      console.error('Error storing offline questions:', error);
    }
  }

  // Get offline questions
  async getOfflineQuestions(category, difficulty) {
    try {
      const key = `${this.KEYS.OFFLINE_QUESTIONS}_${category}_${difficulty}`;
      const data = await AsyncStorage.getItem(key);
      if (data) {
        const parsed = JSON.parse(data);
        // Check if data is not older than 24 hours
        const isExpired = Date.now() - parsed.timestamp > 24 * 60 * 60 * 1000;
        if (!isExpired) {
          return parsed.questions;
        }
      }
      return null;
    } catch (error) {
      console.error('Error getting offline questions:', error);
      return null;
    }
  }

  // Store answers for offline submission
  async storeOfflineAnswers(quizData) {
    try {
      const existingAnswers = await AsyncStorage.getItem(this.KEYS.OFFLINE_ANSWERS);
      const answers = existingAnswers ? JSON.parse(existingAnswers) : [];
      
      answers.push({
        ...quizData,
        id: Date.now().toString(),
        timestamp: Date.now(),
      });
      
      await AsyncStorage.setItem(this.KEYS.OFFLINE_ANSWERS, JSON.stringify(answers));
      return true;
    } catch (error) {
      console.error('Error storing offline answers:', error);
      return false;
    }
  }

  // Get pending offline answers
  async getPendingOfflineAnswers() {
    try {
      const data = await AsyncStorage.getItem(this.KEYS.OFFLINE_ANSWERS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting offline answers:', error);
      return [];
    }
  }

  // Remove submitted offline answers
  async removeOfflineAnswers(answersToRemove) {
    try {
      const existingAnswers = await AsyncStorage.getItem(this.KEYS.OFFLINE_ANSWERS);
      if (existingAnswers) {
        const answers = JSON.parse(existingAnswers);
        const idsToRemove = answersToRemove.map(a => a.id);
        const remainingAnswers = answers.filter(a => !idsToRemove.includes(a.id));
        await AsyncStorage.setItem(this.KEYS.OFFLINE_ANSWERS, JSON.stringify(remainingAnswers));
      }
    } catch (error) {
      console.error('Error removing offline answers:', error);
    }
  }

  // Store user preferences
  async storeUserPreferences(preferences) {
    try {
      await AsyncStorage.setItem(this.KEYS.USER_PREFERENCES, JSON.stringify(preferences));
    } catch (error) {
      console.error('Error storing user preferences:', error);
    }
  }

  // Get user preferences
  async getUserPreferences() {
    try {
      const data = await AsyncStorage.getItem(this.KEYS.USER_PREFERENCES);
      return data ? JSON.parse(data) : {
        notifications: true,
        dailyReminder: true,
        reminderTime: '19:00',
        soundEnabled: true,
      };
    } catch (error) {
      console.error('Error getting user preferences:', error);
      return {};
    }
  }

  // Cache progress data
  async cacheProgress(progress) {
    try {
      await AsyncStorage.setItem(this.KEYS.CACHED_PROGRESS, JSON.stringify({
        progress,
        timestamp: Date.now(),
      }));
    } catch (error) {
      console.error('Error caching progress:', error);
    }
  }

  // Get cached progress
  async getCachedProgress() {
    try {
      const data = await AsyncStorage.getItem(this.KEYS.CACHED_PROGRESS);
      if (data) {
        const parsed = JSON.parse(data);
        // Return cached data if less than 5 minutes old
        const isRecent = Date.now() - parsed.timestamp < 5 * 60 * 1000;
        if (isRecent) {
          return parsed.progress;
        }
      }
      return null;
    } catch (error) {
      console.error('Error getting cached progress:', error);
      return null;
    }
  }

  // Clear all stored data (for logout)
  async clearAllData() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const appKeys = keys.filter(key => 
        key.startsWith(this.KEYS.OFFLINE_QUESTIONS) ||
        key === this.KEYS.OFFLINE_ANSWERS ||
        key === this.KEYS.CACHED_PROGRESS
      );
      await AsyncStorage.multiRemove(appKeys);
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }
}

export const storageService = new StorageService();

