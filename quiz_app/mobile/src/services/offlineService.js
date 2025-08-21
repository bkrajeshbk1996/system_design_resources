import NetInfo from '@react-native-netinfo/netinfo';
import { apiService } from './apiService';
import { storageService } from './storageService';
import { notificationService } from './notificationService';

class OfflineService {
  constructor() {
    this.isOnline = true;
    this.setupNetworkListener();
  }

  setupNetworkListener() {
    NetInfo.addEventListener(state => {
      const wasOffline = !this.isOnline;
      this.isOnline = state.isConnected;
      
      // When coming back online, sync offline data
      if (wasOffline && this.isOnline) {
        this.syncOfflineData();
      }
    });
  }

  async isNetworkAvailable() {
    const state = await NetInfo.fetch();
    return state.isConnected;
  }

  // Get questions with offline fallback
  async getQuestions(category, difficulty, limit = 10) {
    try {
      if (await this.isNetworkAvailable()) {
        // Try to get from API
        const questions = await apiService.getQuestions(category, difficulty, limit);
        
        // Cache for offline use
        await storageService.storeOfflineQuestions(category, difficulty, questions);
        
        return { questions, isOffline: false };
      } else {
        // Get from offline storage
        const questions = await storageService.getOfflineQuestions(category, difficulty);
        return { 
          questions: questions || [], 
          isOffline: true 
        };
      }
    } catch (error) {
      console.error('Error getting questions:', error);
      
      // Fallback to offline storage
      const questions = await storageService.getOfflineQuestions(category, difficulty);
      return { 
        questions: questions || [], 
        isOffline: true 
      };
    }
  }

  // Submit quiz with offline support
  async submitQuiz(quizData) {
    try {
      if (await this.isNetworkAvailable()) {
        // Submit directly
        const result = await apiService.submitQuiz(quizData);
        return { result, isOffline: false };
      } else {
        // Store for offline submission
        const stored = await storageService.storeOfflineAnswers(quizData);
        if (stored) {
          return { 
            result: this.generateOfflineResult(quizData), 
            isOffline: true 
          };
        } else {
          throw new Error('Failed to store offline submission');
        }
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      
      // Try to store offline as fallback
      const stored = await storageService.storeOfflineAnswers(quizData);
      if (stored) {
        return { 
          result: this.generateOfflineResult(quizData), 
          isOffline: true 
        };
      } else {
        throw error;
      }
    }
  }

  // Generate offline result (basic scoring)
  generateOfflineResult(quizData) {
    const totalQuestions = quizData.answers.length;
    
    // We can't calculate accurate score without correct answers
    // This is a placeholder - real scoring happens when synced
    return {
      id: `offline_${Date.now()}`,
      category: quizData.category,
      difficulty: quizData.difficulty,
      total_questions: totalQuestions,
      correct_answers: 0, // Unknown offline
      score: 0, // Will be calculated when synced
      created_at: new Date().toISOString(),
      isOffline: true,
      pending_sync: true
    };
  }

  // Sync offline data when connection is restored
  async syncOfflineData() {
    try {
      const pendingAnswers = await storageService.getPendingOfflineAnswers();
      
      if (pendingAnswers.length === 0) {
        return { synced: 0, failed: 0 };
      }

      console.log(`Syncing ${pendingAnswers.length} offline submissions...`);
      
      let syncedCount = 0;
      let failedCount = 0;
      const syncedAnswers = [];

      for (const answerData of pendingAnswers) {
        try {
          // Remove offline-specific fields
          const { id, timestamp, ...quizData } = answerData;
          
          // Submit to server
          await apiService.submitQuiz(quizData);
          syncedAnswers.push(answerData);
          syncedCount++;
        } catch (error) {
          console.error('Failed to sync answer:', error);
          failedCount++;
        }
      }

      // Remove successfully synced answers
      if (syncedAnswers.length > 0) {
        await storageService.removeOfflineAnswers(syncedAnswers);
        
        // Notify user about successful sync
        await notificationService.notifyOfflineSync(syncedCount);
      }

      return { synced: syncedCount, failed: failedCount };
    } catch (error) {
      console.error('Error syncing offline data:', error);
      return { synced: 0, failed: 0 };
    }
  }

  // Get progress with offline fallback
  async getProgress() {
    try {
      if (await this.isNetworkAvailable()) {
        const progress = await apiService.getProgress();
        
        // Cache for offline use
        await storageService.cacheProgress(progress);
        
        return { progress, isOffline: false };
      } else {
        // Get from cache
        const progress = await storageService.getCachedProgress();
        return { 
          progress: progress || [], 
          isOffline: true 
        };
      }
    } catch (error) {
      console.error('Error getting progress:', error);
      
      // Fallback to cache
      const progress = await storageService.getCachedProgress();
      return { 
        progress: progress || [], 
        isOffline: true 
      };
    }
  }

  // Pre-download questions for offline use
  async preloadQuestionsForOffline() {
    if (!(await this.isNetworkAvailable())) {
      return false;
    }

    const categories = [
      'Key Concepts',
      'Building Blocks', 
      'Tradeoffs',
      'Architectural Patterns',
      'Interview Problems'
    ];
    
    const difficulties = ['easy', 'medium', 'hard'];
    
    try {
      for (const category of categories) {
        for (const difficulty of difficulties) {
          try {
            const questions = await apiService.getQuestions(category, difficulty, 10);
            await storageService.storeOfflineQuestions(category, difficulty, questions);
          } catch (error) {
            console.warn(`Failed to preload ${category} ${difficulty}:`, error);
          }
        }
      }
      return true;
    } catch (error) {
      console.error('Error preloading questions:', error);
      return false;
    }
  }

  // Check if offline data needs syncing
  async hasPendingSync() {
    const pendingAnswers = await storageService.getPendingOfflineAnswers();
    return pendingAnswers.length > 0;
  }

  // Get sync status
  async getSyncStatus() {
    const pendingAnswers = await storageService.getPendingOfflineAnswers();
    const isOnline = await this.isNetworkAvailable();
    
    return {
      isOnline,
      pendingCount: pendingAnswers.length,
      needsSync: pendingAnswers.length > 0,
      lastSyncAttempt: null // Could track this in storage
    };
  }
}

export const offlineService = new OfflineService();
