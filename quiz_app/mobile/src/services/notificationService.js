import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { storageService } from './storageService';

class NotificationService {
  constructor() {
    this.setupNotifications();
  }

  async setupNotifications() {
    // Configure how notifications are handled
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    // Request permissions
    await this.requestPermissions();
  }

  async requestPermissions() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return false;
    }

    return true;
  }

  async scheduleLocalNotification(title, body, trigger) {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: 'default',
        },
        trigger,
      });
      return id;
    } catch (error) {
      console.error('Error scheduling notification:', error);
      return null;
    }
  }

  // Schedule daily quiz reminder
  async scheduleDailyReminder() {
    try {
      const preferences = await storageService.getUserPreferences();
      
      if (!preferences.dailyReminder) {
        return;
      }

      // Cancel existing daily reminders
      await this.cancelDailyReminder();

      // Parse reminder time
      const [hours, minutes] = preferences.reminderTime.split(':').map(Number);

      const id = await this.scheduleLocalNotification(
        'Time for System Design Quiz! 🎯',
        'Keep learning and improve your system design skills!',
        {
          hour: hours,
          minute: minutes,
          repeats: true,
        }
      );

      // Store notification ID for later cancellation
      await storageService.storeUserPreferences({
        ...preferences,
        dailyReminderNotificationId: id,
      });

      return id;
    } catch (error) {
      console.error('Error scheduling daily reminder:', error);
    }
  }

  async cancelDailyReminder() {
    try {
      const preferences = await storageService.getUserPreferences();
      if (preferences.dailyReminderNotificationId) {
        await Notifications.cancelScheduledNotificationAsync(
          preferences.dailyReminderNotificationId
        );
      }
    } catch (error) {
      console.error('Error canceling daily reminder:', error);
    }
  }

  // Motivational notifications based on progress
  async scheduleMotivationalNotifications(userProgress) {
    const motivationalMessages = [
      {
        condition: (progress) => progress.length === 0,
        title: "Start Your Journey! 🚀",
        body: "Take your first system design quiz and begin learning!",
        delay: 24 * 60 * 60 // 1 day
      },
      {
        condition: (progress) => {
          const avgScore = progress.reduce((sum, p) => sum + p.best_score, 0) / progress.length;
          return avgScore >= 80;
        },
        title: "You're an Expert! 🏆",
        body: "Congratulations! You've mastered system design concepts!",
        delay: 60 // 1 minute
      },
      {
        condition: (progress) => {
          const totalAttempts = progress.reduce((sum, p) => sum + p.attempts, 0);
          return totalAttempts >= 10;
        },
        title: "Quiz Master! 📚",
        body: "You've completed 10+ quizzes! Keep up the great work!",
        delay: 5 * 60 // 5 minutes
      }
    ];

    for (const message of motivationalMessages) {
      if (message.condition(userProgress)) {
        await this.scheduleLocalNotification(
          message.title,
          message.body,
          { seconds: message.delay }
        );
      }
    }
  }

  // Achievement notifications
  async notifyAchievement(achievement) {
    const achievements = {
      first_quiz: {
        title: "First Quiz Complete! 🎉",
        body: "Great start! You've completed your first system design quiz."
      },
      perfect_score: {
        title: "Perfect Score! ⭐",
        body: "Amazing! You got 100% on that quiz!"
      },
      category_master: {
        title: "Category Master! 🏅",
        body: "You've achieved expert level in a category!"
      },
      streak_5: {
        title: "5-Day Streak! 🔥",
        body: "You're on fire! 5 days of continuous learning!"
      },
      top_10: {
        title: "Top 10 Player! 🏆",
        body: "You've made it to the top 10 on the leaderboard!"
      }
    };

    const achievementData = achievements[achievement];
    if (achievementData) {
      await this.scheduleLocalNotification(
        achievementData.title,
        achievementData.body,
        { seconds: 1 }
      );
    }
  }

  // Notification when offline quiz data is synced
  async notifyOfflineSync(count) {
    if (count > 0) {
      await this.scheduleLocalNotification(
        'Data Synced! ☁️',
        `${count} offline quiz${count > 1 ? 'es' : ''} successfully uploaded!`,
        { seconds: 2 }
      );
    }
  }

  // Weekly progress summary
  async scheduleWeeklyProgressNotification() {
    await this.scheduleLocalNotification(
      'Weekly Progress Update 📊',
      'Check out your learning progress this week!',
      {
        weekday: 1, // Monday
        hour: 9,
        minute: 0,
        repeats: true,
      }
    );
  }

  // Cancel all notifications
  async cancelAllNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  // Get pending notifications (for debugging)
  async getPendingNotifications() {
    return await Notifications.getAllScheduledNotificationsAsync();
  }
}

export const notificationService = new NotificationService();
