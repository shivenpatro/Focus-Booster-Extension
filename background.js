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
    temporaryAllows: {}, // {hostname: {expiresAt, url, minutes}}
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

// Debug function to check current settings
function debugSettings() {
  chrome.storage.sync.get(['focusMode', 'blockedSites', 'blockMode', 'intensityLevel'], function(data) {
    console.log('=== FOCUS BOOSTER DEBUG ===');
    console.log('Focus Mode:', data.focusMode);
    console.log('Block Mode:', data.blockMode);
    console.log('Intensity:', data.intensityLevel);
    console.log('Sites List:', data.blockedSites);
    console.log('===========================');
  });
}

// Run debug on service worker start
debugSettings();

// Message handler for timer controls and temporary allows
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  if (request.action === 'debugSettings') {
    debugSettings();
    sendResponse({ success: true });
  } else if (request.action === 'startTimer') {
    startTimer();
  } else if (request.action === 'pauseTimer') {
    pauseTimer();
  } else if (request.action === 'resetTimer') {
    resetTimer();
  } else if (request.action === 'checkSchedule') {
    checkScheduledFocusMode();
  } else if (request.action === 'updateDurations') {
    updateTimerDurations();
  } else if (request.action === 'startTemporaryAllow') {
    // Handle temporary allow from relaxed mode
    handleTemporaryAllow(request.hostname, request.minutes, request.url);
  } else if (request.action === 'closeTab') {
    // Close the tab that sent this message
    if (sender.tab && sender.tab.id) {
      chrome.tabs.remove(sender.tab.id);
    }
  }
});

// Handle temporary allow - set up reminder
function handleTemporaryAllow(hostname, minutes, url) {
  console.log(`Temporarily allowing ${hostname} for ${minutes} minutes`);
  
  // Show confirmation notification
  showNotification(
    `✅ ${hostname} allowed for ${minutes} min`,
    `You'll get a reminder when time is up. Stay mindful!`
  );
  
  // Set up alarm for when time expires
  const alarmName = `tempAllow_${hostname}`;
  chrome.alarms.create(alarmName, {
    delayInMinutes: minutes
  });
}

// Listen for alarms (temporary allow expiration)
chrome.alarms.onAlarm.addListener(function(alarm) {
  if (alarm.name.startsWith('tempAllow_')) {
    const hostname = alarm.name.replace('tempAllow_', '');
    handleTempAllowExpired(hostname);
  }
});

// Handle when temporary allow expires
function handleTempAllowExpired(hostname) {
  chrome.storage.local.get(['temporaryAllows'], function(data) {
    const temporaryAllows = data.temporaryAllows || {};
    
    if (temporaryAllows[hostname]) {
      const allowInfo = temporaryAllows[hostname];
      
      // Remove from temporary allows
      delete temporaryAllows[hostname];
      chrome.storage.local.set({ temporaryAllows: temporaryAllows });
      
      // Show reminder notification
      showNotification(
        `⏰ Time's up on ${hostname}!`,
        `Your ${allowInfo.minutes}-minute break is over. Time to get back to work! The site is now blocked again.`
      );
      
      // Find tabs with this hostname and redirect them
      chrome.tabs.query({}, function(tabs) {
        tabs.forEach(function(tab) {
          if (tab.url) {
            try {
              const tabHostname = new URL(tab.url).hostname.replace('www.', '');
              if (tabHostname === hostname || tabHostname.endsWith('.' + hostname)) {
                // Redirect to blocked page
                chrome.tabs.update(tab.id, { 
                  url: chrome.runtime.getURL('blocked.html?mode=relaxed&expired=true') 
                });
              }
            } catch(e) {
              // Invalid URL, skip
            }
          }
        });
      });
    }
  });
}

// Check if a domain is temporarily allowed
function isTemporarilyAllowed(hostname, callback) {
  chrome.storage.local.get(['temporaryAllows'], function(data) {
    const temporaryAllows = data.temporaryAllows || {};
    const cleanHostname = hostname.replace(/^www\./, '');
    
    console.log('[Focus Booster] Checking temporary allows for:', cleanHostname);
    console.log('[Focus Booster] Current temporary allows:', Object.keys(temporaryAllows));
    
    // Check exact match or subdomain match
    for (const allowedHost in temporaryAllows) {
      if (cleanHostname === allowedHost || cleanHostname.endsWith('.' + allowedHost)) {
        const allowInfo = temporaryAllows[allowedHost];
        
        // Check if still valid
        if (Date.now() < allowInfo.expiresAt) {
          console.log('[Focus Booster] Found valid temporary allow for:', allowedHost);
          callback(true, allowInfo);
          return;
        } else {
          // Expired, clean up
          console.log('[Focus Booster] Temporary allow expired for:', allowedHost);
          delete temporaryAllows[allowedHost];
          chrome.storage.local.set({ temporaryAllows: temporaryAllows });
        }
      }
    }
    
    console.log('[Focus Booster] No temporary allow found');
    callback(false, null);
  });
}

// Check for expired temporary allows every 30 seconds
setInterval(function() {
  chrome.storage.local.get(['temporaryAllows'], function(data) {
    const temporaryAllows = data.temporaryAllows || {};
    const now = Date.now();
    let hasExpired = false;
    
    for (const hostname in temporaryAllows) {
      if (now >= temporaryAllows[hostname].expiresAt) {
        handleTempAllowExpired(hostname);
        hasExpired = true;
      }
    }
  });
}, 30000);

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
    priority: 2,
    silent: false  // Ensure notification plays system sound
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
  // Create a notification with sound enabled
  // In Manifest V3, service workers can't use Audio API directly
  // We use Chrome notifications with silent:false to play system sound
  chrome.notifications.create('timer-alert-' + Date.now(), {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: '⏰ Timer Alert',
    message: 'Focus session complete!',
    priority: 2,
    silent: false,  // This enables the system notification sound
    requireInteraction: false
  }, function(notificationId) {
    // Auto-clear the sound notification after 3 seconds to avoid clutter
    setTimeout(function() {
      chrome.notifications.clear(notificationId);
    }, 3000);
  });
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

// Track blocked tabs to prevent duplicate blocking
var blockedTabs = {};

// Clean up tracking when tab is closed
chrome.tabs.onRemoved.addListener(function(tabId) {
  // Remove all entries for this tab
  Object.keys(blockedTabs).forEach(function(key) {
    if (key.startsWith(tabId + ':')) {
      delete blockedTabs[key];
    }
  });
});

// Main blocking logic - intercept as early as possible for ALL modes
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  // Get URL to check - prefer changeInfo.url (earliest) but fall back to tab.url
  var urlToCheck = changeInfo.url || tab.url;
  
  // Must have a URL to check
  if (!urlToCheck) return;
  
  // Skip extension pages and chrome:// URLs
  if (urlToCheck.startsWith('chrome://') || urlToCheck.startsWith('chrome-extension://')) {
    // Clear all entries for this tab when navigating to extension pages
    Object.keys(blockedTabs).forEach(function(key) {
      if (key.startsWith(tabId + ':')) {
        delete blockedTabs[key];
      }
    });
    return;
  }
  
  // Check when: URL changes OR page starts loading OR page completes
  var shouldCheck = changeInfo.url || changeInfo.status === 'loading' || changeInfo.status === 'complete';
  if (!shouldCheck) return;
  
  // Prevent duplicate blocking for same URL in same tab
  var cacheKey = tabId + ':' + urlToCheck;
  if (blockedTabs[cacheKey]) {
    return; // Already processed this URL in this tab
  }

  console.log('[Focus Booster] === TAB UPDATE ===');
  console.log('[Focus Booster] URL:', urlToCheck);
  console.log('[Focus Booster] Tab ID:', tabId);
  console.log('[Focus Booster] Change Info:', JSON.stringify(changeInfo));

  // Check if focus mode is enabled
  chrome.storage.sync.get(['focusMode', 'blockedSites', 'blockMode', 'intensityLevel'], function(data) {
      console.log('[Focus Booster] Settings loaded:');
      console.log('  - focusMode:', data.focusMode);
      console.log('  - blockMode:', data.blockMode);
      console.log('  - intensity:', data.intensityLevel);
      console.log('  - blockedSites:', JSON.stringify(data.blockedSites));
      
      // If focus mode is off, don't block anything
      if (!data.focusMode) {
        console.log('[Focus Booster] Focus mode is OFF, not blocking');
        return;
      }

      const currentUrl = new URL(urlToCheck);
      const currentDomain = currentUrl.hostname;
      const currentDomainClean = currentDomain.replace(/^www\./, '');
      const blockMode = data.blockMode || 'blacklist';
      const intensity = data.intensityLevel || 'balanced';
      
      // Ensure blockedSites is an array
      const blockedSites = Array.isArray(data.blockedSites) ? data.blockedSites : [];

      let shouldBlock = false;

      console.log('[Focus Booster] Current domain (clean):', currentDomainClean);
      console.log('[Focus Booster] Block mode:', blockMode);
      console.log('[Focus Booster] Sites to check:', blockedSites);

      if (blockMode === 'whitelist') {
        // Whitelist mode: block everything EXCEPT allowed sites
        console.log('[Focus Booster] >>> WHITELIST MODE <<<');
        // If no sites in whitelist, block everything
        if (blockedSites.length === 0) {
          shouldBlock = true;
          console.log('[Focus Booster] Whitelist is EMPTY - blocking everything');
        } else {
          console.log('[Focus Booster] Checking if', currentDomainClean, 'is in whitelist:', blockedSites);
          const isAllowed = blockedSites.some(function(allowedSite) {
            let allowedDomain = allowedSite.trim();
            
            // Skip empty entries
            if (!allowedDomain) return false;
            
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
            
            // Allow if domains match (exact or subdomain)
            const matches = currentDomainClean === allowedDomain || 
                           currentDomainClean.endsWith('.' + allowedDomain);
            
            if (matches) {
              console.log('[Focus Booster] Site ALLOWED by whitelist:', allowedDomain);
            }
            return matches;
          });
          
          shouldBlock = !isAllowed;
          console.log('[Focus Booster] Whitelist check - isAllowed:', isAllowed, 'shouldBlock:', shouldBlock);
        }
      } else {
        // Blacklist mode: block specific sites
        if (blockedSites.length === 0) {
          shouldBlock = false;
          console.log('[Focus Booster] Blacklist mode with empty list - allowing all');
        } else {
          shouldBlock = blockedSites.some(function(blockedSite) {
            let blockedDomain = blockedSite.trim();
            
            // Skip empty entries
            if (!blockedDomain) return false;
            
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
            
            // Block if domains match (exact or subdomain)
            const matches = currentDomainClean === blockedDomain || 
                           currentDomainClean.endsWith('.' + blockedDomain);
            
            if (matches) {
              console.log('[Focus Booster] Site BLOCKED by blacklist:', blockedDomain);
            }
            return matches;
          });
          console.log('[Focus Booster] Blacklist check - shouldBlock:', shouldBlock);
        }
      }

      // If should block, apply blocking
      if (shouldBlock) {
        console.log('[Focus Booster] Site should be blocked with intensity:', intensity);
        
        // HARDCORE MODE: Close immediately without async checks for maximum speed
        if (intensity === 'hardcore') {
          console.log('[Focus Booster] HARDCORE: Closing tab immediately!');
          
          // Mark as blocked to prevent duplicate processing
          blockedTabs[cacheKey] = true;
          
          // Close tab first (fastest action)
          chrome.tabs.remove(tabId);
          
          // Then do the other stuff async
          incrementBlockCount();
          chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icons/icon128.png',
            title: '🔥 Blocked!',
            message: `${currentDomainClean} is blocked. Stay focused!`,
            priority: 2,
            silent: false
          });
          return;
        }
        
        // For relaxed/balanced: Check temporary allows first
        console.log('[Focus Booster] Checking temporary allows...');
        
        isTemporarilyAllowed(currentDomainClean, function(allowed, allowInfo) {
          if (allowed) {
            // Site is temporarily allowed, don't block
            console.log('[Focus Booster] Site temporarily allowed until', new Date(allowInfo.expiresAt).toLocaleTimeString());
            return;
          }
          
          console.log('[Focus Booster] BLOCKING site');
          
          // Mark as blocked to prevent duplicate processing
          blockedTabs[cacheKey] = true;
          
          // Not temporarily allowed, proceed with blocking
          incrementBlockCount();
          
          // Store blocked URL for potential "Continue Anyway" feature
          chrome.storage.local.set({ lastBlockedUrl: urlToCheck });
          
          // Apply blocking behavior based on intensity level
          if (intensity === 'relaxed') {
            // Relaxed mode: Show warning page with time-limited "Allow" option
            chrome.tabs.update(tabId, { url: chrome.runtime.getURL('blocked.html?mode=relaxed') });
          } else {
            // Balanced mode (default): Redirect to blocked page
            chrome.tabs.update(tabId, { url: chrome.runtime.getURL('blocked.html?mode=balanced') });
          }
        });
      } else {
        console.log('[Focus Booster] Site allowed, not blocking');
      }
    });
});

// Website Time Tracking - Using storage to persist across service worker restarts
function startTracking(website) {
  chrome.storage.local.set({
    currentTrackingWebsite: website,
    trackingStartTime: Date.now()
  });
}

function stopTracking(callback) {
  chrome.storage.local.get(['currentTrackingWebsite', 'trackingStartTime'], function(data) {
    if (data.currentTrackingWebsite && data.trackingStartTime) {
      const timeSpent = Math.floor((Date.now() - data.trackingStartTime) / 1000);
      
      // Only save if time is reasonable (between 0 and 1 hour per session)
      if (timeSpent > 0 && timeSpent < 3600) {
        chrome.storage.local.get(['websiteTimeTracking'], function(trackingData) {
          const timeTracking = trackingData.websiteTimeTracking || {};
          
          if (!timeTracking[data.currentTrackingWebsite]) {
            timeTracking[data.currentTrackingWebsite] = {};
          }
          
          const timestamp = Date.now();
          timeTracking[data.currentTrackingWebsite][timestamp] = timeSpent;
          
          chrome.storage.local.set({ websiteTimeTracking: timeTracking }, function() {
            // Clear tracking data after saving
            chrome.storage.local.remove(['currentTrackingWebsite', 'trackingStartTime'], function() {
              if (callback) callback();
            });
          });
        });
      } else {
        // If time is invalid, just clear tracking data
        chrome.storage.local.remove(['currentTrackingWebsite', 'trackingStartTime'], function() {
          if (callback) callback();
        });
      }
    } else {
      // No tracking data to save
      if (callback) callback();
    }
  });
}

// Track active tab changes
chrome.tabs.onActivated.addListener(function(activeInfo) {
  stopTracking(function() {
    chrome.tabs.get(activeInfo.tabId, function(tab) {
      if (tab.url && (tab.url.startsWith('http://') || tab.url.startsWith('https://'))) {
        try {
          const url = new URL(tab.url);
          const website = url.hostname.replace(/^www\./, '');
          startTracking(website);
        } catch (e) {
          // Invalid URL
        }
      }
    });
  });
});

// Update tracking when tab URL changes (merged with blocking logic above)
// Track tab updates for time tracking
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  if (changeInfo.status === 'complete' && changeInfo.url) {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs.length > 0 && tabs[0].id === tabId) {
        stopTracking(function() {
          if (tab.url && (tab.url.startsWith('http://') || tab.url.startsWith('https://'))) {
            try {
              const url = new URL(tab.url);
              const website = url.hostname.replace(/^www\./, '');
              startTracking(website);
            } catch (e) {
              // Invalid URL
            }
          }
        });
      }
    });
  }
});

// Track window focus changes
chrome.windows.onFocusChanged.addListener(function(windowId) {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    // Window lost focus (user switched to another app)
    stopTracking();
  } else {
    // Window gained focus (user came back to Chrome)
    stopTracking(function() {
      chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
        if (tabs.length > 0 && tabs[0].url && (tabs[0].url.startsWith('http://') || tabs[0].url.startsWith('https://'))) {
          try {
            const url = new URL(tabs[0].url);
            const website = url.hostname.replace(/^www\./, '');
            startTracking(website);
          } catch (e) {
            // Invalid URL
          }
        }
      });
    });
  }
});

// Save tracking time periodically (every 30 seconds) to capture long sessions
setInterval(function() {
  chrome.storage.local.get(['currentTrackingWebsite', 'trackingStartTime'], function(data) {
    if (data.currentTrackingWebsite && data.trackingStartTime) {
      const timeSpent = Math.floor((Date.now() - data.trackingStartTime) / 1000);
      
      // If more than 30 seconds have passed, save and reset the timer
      if (timeSpent >= 30 && timeSpent < 3600) {
        chrome.storage.local.get(['websiteTimeTracking'], function(trackingData) {
          const timeTracking = trackingData.websiteTimeTracking || {};
          
          if (!timeTracking[data.currentTrackingWebsite]) {
            timeTracking[data.currentTrackingWebsite] = {};
          }
          
          const timestamp = Date.now();
          timeTracking[data.currentTrackingWebsite][timestamp] = timeSpent;
          
          chrome.storage.local.set({ 
            websiteTimeTracking: timeTracking,
            trackingStartTime: Date.now() // Reset timer for continuous tracking
          });
        });
      }
    }
  });
}, 30000);
