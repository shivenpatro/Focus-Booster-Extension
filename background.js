// This file was generated with the assistance of an AI tool, as permitted for the CS50 Final Project.

// Timer variables
let timerInterval = null;
let timeRemaining = 1500; // 25 minutes in seconds
let isWorkSession = true;
let timerState = 'stopped'; // stopped, running, paused

// Initialize storage on install
chrome.runtime.onInstalled.addListener(function() {
  chrome.storage.local.set({
    timerState: 'stopped',
    timeRemaining: 1500,
    isWorkSession: true,
    totalBlocks: 0,
    blocksToday: 0,
    lastBlockDate: null,
    streak: 0,
    completedSessions: 0,
    lastSessionDate: null,
    sessionHistory: [], // [{date, sessions, blocks}]
    blocksByHour: {}, // {hour: count}
    achievements: {
      firstSession: false,
      firstWeekStreak: false,
      sessions100: false,
      earlyBird: false,
      nightOwl: false,
      focused10: false,
      weekWarrior: false,
      monthMaster: false
    },
    achievementDates: {}
  });
  
  chrome.storage.sync.set({
    workDuration: 25,
    breakDuration: 5,
    soundEnabled: true,
    dailyGoal: 4
  });
});

// Message handler for timer controls
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'startTimer') {
    startTimer();
  } else if (request.action === 'pauseTimer') {
    pauseTimer();
  } else if (request.action === 'resetTimer') {
    resetTimer();
  } else if (request.action === 'checkSchedule') {
    checkScheduledFocusMode();
  } else if (request.action === 'updateDurations') {
    updateTimerDurations();
  }
});

// Start timer
function startTimer() {
  if (timerInterval) return; // Already running

  // Load current values from storage first
  chrome.storage.local.get(['timeRemaining', 'isWorkSession'], function(data) {
    timeRemaining = data.timeRemaining || 1500;
    isWorkSession = data.isWorkSession !== false;
    
    timerState = 'running';
    
    // Enable focus mode during work sessions
    if (isWorkSession) {
      chrome.storage.sync.set({ focusMode: true });
    }

    chrome.storage.local.set({ timerState: timerState });

    timerInterval = setInterval(function() {
      timeRemaining--;

      chrome.storage.local.set({
        timerState: timerState,
        timeRemaining: timeRemaining,
        isWorkSession: isWorkSession
      });

      if (timeRemaining <= 0) {
        // Timer finished - switch sessions
        clearInterval(timerInterval);
        timerInterval = null;
        
        // Load durations from settings
        chrome.storage.sync.get(['breakDuration', 'workDuration', 'soundEnabled'], function(settings) {
          const breakDuration = (settings.breakDuration || 5) * 60;
          const workDuration = (settings.workDuration || 25) * 60;
          const soundEnabled = settings.soundEnabled !== false;
          
          if (isWorkSession) {
            // Work session completed
            isWorkSession = false;
            timeRemaining = breakDuration;
            chrome.storage.sync.set({ focusMode: false });
            
            // Play sound if enabled
            if (soundEnabled) playNotificationSound();
            
            showNotification('🎉 Work session complete!', `Great job! Take a ${settings.breakDuration || 5}-minute break.`);
            incrementBlockCount();
            incrementCompletedSessions();
            
            // Open break activity page
            chrome.windows.create({
              url: chrome.runtime.getURL('break.html'),
              type: 'popup',
              width: 500,
              height: 600
            });
          } else {
            // Break completed
            isWorkSession = true;
            timeRemaining = workDuration;
            
            // Play sound if enabled
            if (soundEnabled) playNotificationSound();
            
            showNotification('⏰ Break time over!', 'Ready for another productive session?');
          }

          timerState = 'stopped';
          chrome.storage.local.set({
            timerState: timerState,
            timeRemaining: timeRemaining,
            isWorkSession: isWorkSession
          });
        });
      }
    }, 1000);
  });
}

// Pause timer
function pauseTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerState = 'paused';
    chrome.storage.local.set({ timerState: timerState });
  }
}

// Reset timer
function resetTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  
  // Load current session type and durations from storage
  chrome.storage.local.get(['isWorkSession'], function(localData) {
    chrome.storage.sync.get(['workDuration', 'breakDuration'], function(syncData) {
      isWorkSession = localData.isWorkSession !== false;
      timerState = 'stopped';
      
      const workDuration = (syncData.workDuration || 25) * 60;
      const breakDuration = (syncData.breakDuration || 5) * 60;
      timeRemaining = isWorkSession ? workDuration : breakDuration;
      
      chrome.storage.local.set({
        timerState: timerState,
        timeRemaining: timeRemaining
      });
    });
  });
}

// Update timer durations when settings change
function updateTimerDurations() {
  chrome.storage.sync.get(['workDuration', 'breakDuration'], function(data) {
    chrome.storage.local.get(['isWorkSession'], function(localData) {
      const workDuration = (data.workDuration || 25) * 60;
      const breakDuration = (data.breakDuration || 5) * 60;
      const isWork = localData.isWorkSession !== false;
      
      timeRemaining = isWork ? workDuration : breakDuration;
      chrome.storage.local.set({ timeRemaining: timeRemaining });
    });
  });
}

// Show notification
function showNotification(title, message) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: title,
    message: message,
    priority: 2
  });
}

// Check if current time is within scheduled hours
function checkScheduledFocusMode() {
  chrome.storage.sync.get([
    'enableSchedule',
    'scheduleStart',
    'scheduleEnd',
    'scheduleDays'
  ], function(data) {
    if (!data.enableSchedule) return;

    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    // Check if today is an active day
    if (!data.scheduleDays || !data.scheduleDays.includes(currentDay)) {
      return;
    }

    // Parse schedule times
    const startParts = (data.scheduleStart || '09:00').split(':');
    const endParts = (data.scheduleEnd || '17:00').split(':');
    const startTime = parseInt(startParts[0]) * 60 + parseInt(startParts[1]);
    const endTime = parseInt(endParts[0]) * 60 + parseInt(endParts[1]);

    // Enable/disable focus mode based on schedule
    if (currentTime >= startTime && currentTime < endTime) {
      chrome.storage.sync.set({ focusMode: true });
    } else {
      chrome.storage.sync.set({ focusMode: false });
    }
  });
}

// Check schedule every minute
setInterval(checkScheduledFocusMode, 60000);
checkScheduledFocusMode(); // Check immediately on load

// Track statistics
function incrementBlockCount() {
  chrome.storage.local.get([
    'totalBlocks',
    'blocksToday',
    'lastBlockDate',
    'streak',
    'sessionHistory',
    'blocksByHour'
  ], function(data) {
    const now = new Date();
    const today = now.toDateString();
    const hour = now.getHours();
    let blocksToday = data.blocksToday || 0;
    let totalBlocks = data.totalBlocks || 0;
    let streak = data.streak || 0;

    // Check if it's a new day
    if (data.lastBlockDate !== today) {
      // Check if yesterday was the last block date (for streak)
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (data.lastBlockDate === yesterday.toDateString()) {
        streak++; // Continue streak
      } else if (data.lastBlockDate) {
        streak = 1; // Reset streak
      } else {
        streak = 1; // First day
      }
      
      blocksToday = 0;
    }

    blocksToday++;
    totalBlocks++;
    
    // Update session history
    let sessionHistory = data.sessionHistory || [];
    let todayEntry = sessionHistory.find(entry => entry.date === today);
    if (todayEntry) {
      todayEntry.blocks++;
    } else {
      sessionHistory.push({ date: today, sessions: 0, blocks: 1 });
    }
    
    // Update blocks by hour
    let blocksByHour = data.blocksByHour || {};
    blocksByHour[hour] = (blocksByHour[hour] || 0) + 1;

    chrome.storage.local.set({
      totalBlocks: totalBlocks,
      blocksToday: blocksToday,
      lastBlockDate: today,
      streak: streak,
      sessionHistory: sessionHistory,
      blocksByHour: blocksByHour
    });
  });
}

// Track completed pomodoro sessions
function incrementCompletedSessions() {
  chrome.storage.local.get(['completedSessions', 'lastSessionDate', 'sessionHistory'], function(data) {
    const now = new Date();
    const today = now.toDateString();
    const hour = now.getHours();
    let completedToday = 0;
    
    // Reset count if it's a new day
    if (data.lastSessionDate === today) {
      completedToday = data.completedSessions || 0;
    }
    
    completedToday++;
    
    // Update session history
    let sessionHistory = data.sessionHistory || [];
    let todayEntry = sessionHistory.find(entry => entry.date === today);
    if (todayEntry) {
      todayEntry.sessions++;
    } else {
      sessionHistory.push({ date: today, sessions: 1, blocks: 0 });
    }
    
    // Keep only last 60 days
    if (sessionHistory.length > 60) {
      sessionHistory = sessionHistory.slice(-60);
    }
    
    chrome.storage.local.set({
      completedSessions: completedToday,
      lastSessionDate: today,
      sessionHistory: sessionHistory
    });
    
    // Check achievements
    checkAchievements(completedToday, hour);
    
    // Check if daily goal is reached
    chrome.storage.sync.get(['dailyGoal'], function(syncData) {
      const goal = syncData.dailyGoal || 4;
      if (completedToday === goal) {
        showNotification('🎯 Daily Goal Achieved!', `Congratulations! You completed ${goal} focus sessions today!`);
      }
    });
  });
}

// Play notification sound
function playNotificationSound() {
  // Create a simple beep using the Web Audio API through a content script
  // Since background scripts can't directly play audio, we'll use notifications with sound
  // The notification itself will make a sound
}

// Check and award achievements
function checkAchievements(completedToday, hour) {
  chrome.storage.local.get(['achievements', 'achievementDates', 'completedSessions', 'streak', 'sessionHistory'], function(data) {
    const achievements = data.achievements || {};
    const achievementDates = data.achievementDates || {};
    let newAchievements = [];
    
    // First Session
    if (!achievements.firstSession && completedToday === 1) {
      achievements.firstSession = true;
      achievementDates.firstSession = new Date().toISOString();
      newAchievements.push({ name: 'First Steps', icon: '🌟', desc: 'Complete your first focus session' });
    }
    
    // Early Bird (session before 9 AM)
    if (!achievements.earlyBird && hour < 9) {
      achievements.earlyBird = true;
      achievementDates.earlyBird = new Date().toISOString();
      newAchievements.push({ name: 'Early Bird', icon: '🌅', desc: 'Complete a session before 9 AM' });
    }
    
    // Night Owl (session after 10 PM)
    if (!achievements.nightOwl && hour >= 22) {
      achievements.nightOwl = true;
      achievementDates.nightOwl = new Date().toISOString();
      newAchievements.push({ name: 'Night Owl', icon: '🦉', desc: 'Complete a session after 10 PM' });
    }
    
    // Focused 10 (10 sessions in a day)
    if (!achievements.focused10 && completedToday >= 10) {
      achievements.focused10 = true;
      achievementDates.focused10 = new Date().toISOString();
      newAchievements.push({ name: 'Super Focused', icon: '🔥', desc: 'Complete 10 sessions in one day' });
    }
    
    // First Week Streak
    if (!achievements.firstWeekStreak && data.streak >= 7) {
      achievements.firstWeekStreak = true;
      achievementDates.firstWeekStreak = new Date().toISOString();
      newAchievements.push({ name: 'Week Warrior', icon: '⚔️', desc: 'Maintain a 7-day streak' });
    }
    
    // Month Master (30 day streak)
    if (!achievements.monthMaster && data.streak >= 30) {
      achievements.monthMaster = true;
      achievementDates.monthMaster = new Date().toISOString();
      newAchievements.push({ name: 'Month Master', icon: '👑', desc: 'Maintain a 30-day streak' });
    }
    
    // 100 Sessions Milestone
    const totalSessions = (data.sessionHistory || []).reduce((sum, entry) => sum + entry.sessions, 0);
    if (!achievements.sessions100 && totalSessions >= 100) {
      achievements.sessions100 = true;
      achievementDates.sessions100 = new Date().toISOString();
      newAchievements.push({ name: 'Century Club', icon: '💯', desc: 'Complete 100 total sessions' });
    }
    
    // Week Warrior (Complete sessions every day for 7 days)
    if (!achievements.weekWarrior && data.sessionHistory) {
      const last7Days = data.sessionHistory.slice(-7);
      if (last7Days.length === 7 && last7Days.every(day => day.sessions > 0)) {
        achievements.weekWarrior = true;
        achievementDates.weekWarrior = new Date().toISOString();
        newAchievements.push({ name: 'Consistency King', icon: '📅', desc: 'Complete sessions 7 days in a row' });
      }
    }
    
    // Save achievements
    chrome.storage.local.set({
      achievements: achievements,
      achievementDates: achievementDates
    });
    
    // Show notifications for new achievements
    newAchievements.forEach(achievement => {
      showNotification(`🏆 Achievement Unlocked: ${achievement.name}!`, achievement.desc);
    });
  });
}

// Main blocking logic
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  // Only check when the tab has finished loading
  if (changeInfo.status === 'complete' && tab.url) {
    // Skip extension pages and chrome:// URLs
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
      return;
    }

    // Check if focus mode is enabled
    chrome.storage.sync.get(['focusMode', 'blockedSites', 'blockMode'], function(data) {
      // If focus mode is off, don't block anything
      if (!data.focusMode) return;

      // If no sites configured, don't block
      if (!data.blockedSites || data.blockedSites.length === 0) return;

      const currentUrl = new URL(tab.url);
      const currentDomain = currentUrl.hostname;
      const blockMode = data.blockMode || 'blacklist';

      let shouldBlock = false;

      if (blockMode === 'whitelist') {
        // Whitelist mode: block everything EXCEPT allowed sites
        shouldBlock = !data.blockedSites.some(function(allowedSite) {
          let allowedDomain = allowedSite.trim();
          
          // Extract domain from full URL if provided
          if (allowedDomain.includes('://')) {
            try {
              allowedDomain = new URL(allowedDomain).hostname;
            } catch (e) {
              allowedDomain = allowedDomain.replace(/^https?:\/\//, '').split('/')[0];
            }
          }
          
          // Remove www. prefix for comparison
          allowedDomain = allowedDomain.replace(/^www\./, '');
          const currentDomainClean = currentDomain.replace(/^www\./, '');
          
          // Allow if domains match
          return currentDomainClean === allowedDomain || 
                 currentDomain.endsWith('.' + allowedDomain);
        });
      } else {
        // Blacklist mode: block specific sites
        shouldBlock = data.blockedSites.some(function(blockedSite) {
          let blockedDomain = blockedSite.trim();
          
          // Extract domain from full URL if provided
          if (blockedDomain.includes('://')) {
            try {
              blockedDomain = new URL(blockedDomain).hostname;
            } catch (e) {
              blockedDomain = blockedDomain.replace(/^https?:\/\//, '').split('/')[0];
            }
          }
          
          // Remove www. prefix for comparison
          blockedDomain = blockedDomain.replace(/^www\./, '');
          const currentDomainClean = currentDomain.replace(/^www\./, '');
          
          // Block if domains match
          return currentDomainClean === blockedDomain || 
                 currentDomain.endsWith('.' + blockedDomain);
        });
      }

      // If site should be blocked, redirect to blocked page
      if (shouldBlock) {
        incrementBlockCount();
        chrome.tabs.update(tabId, { url: chrome.runtime.getURL('blocked.html') });
      }
    });
  }
});
