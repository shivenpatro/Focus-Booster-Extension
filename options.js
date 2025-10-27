// This file was generated with the assistance of an AI tool, as permitted for the CS50 Final Project.

document.addEventListener('DOMContentLoaded', function() {
  const blockedSitesTextarea = document.getElementById('blockedSites');
  const saveButton = document.getElementById('saveButton');
  const statusMessage = document.getElementById('statusMessage');
  const resetStatsBtn = document.getElementById('resetStats');
  const blockModeRadios = document.querySelectorAll('input[name="blockMode"]');
  const enableScheduleCheckbox = document.getElementById('enableSchedule');
  const scheduleInputs = document.getElementById('scheduleInputs');
  const sitesHeading = document.getElementById('sitesHeading');
  const sitesLabel = document.getElementById('sitesLabel');

  // Load all settings
  function loadSettings() {
    chrome.storage.sync.get([
      'blockedSites', 
      'blockMode', 
      'enableSchedule', 
      'scheduleStart', 
      'scheduleEnd',
      'scheduleDays'
    ], function(data) {
      // Load blocked sites
      if (data.blockedSites) {
        blockedSitesTextarea.value = data.blockedSites.join('\n');
      }

      // Load block mode
      const blockMode = data.blockMode || 'blacklist';
      document.querySelector(`input[value="${blockMode}"]`).checked = true;
      updateBlockModeUI(blockMode);

      // Load schedule settings
      if (data.enableSchedule) {
        enableScheduleCheckbox.checked = true;
        scheduleInputs.style.display = 'block';
      }
      if (data.scheduleStart) {
        document.getElementById('scheduleStart').value = data.scheduleStart;
      }
      if (data.scheduleEnd) {
        document.getElementById('scheduleEnd').value = data.scheduleEnd;
      }
      if (data.scheduleDays) {
        document.querySelectorAll('.day-checkbox').forEach(checkbox => {
          checkbox.checked = data.scheduleDays.includes(parseInt(checkbox.value));
        });
      }
    });

    // Load statistics
    loadStatistics();
  }

  // Load statistics from storage
  function loadStatistics() {
    chrome.storage.local.get([
      'totalBlocks',
      'blocksToday',
      'lastBlockDate',
      'streak',
      'completedSessions',
      'lastSessionDate'
    ], function(data) {
      const today = new Date().toDateString();
      const todayBlocks = data.lastBlockDate === today ? (data.blocksToday || 0) : 0;
      const completedToday = data.lastSessionDate === today ? (data.completedSessions || 0) : 0;
      
      document.getElementById('completedSessions').textContent = completedToday;
      document.getElementById('todayBlocks').textContent = todayBlocks;
      document.getElementById('totalBlocks').textContent = data.totalBlocks || 0;
      document.getElementById('timeSaved').textContent = ((data.totalBlocks || 0) * 5);
      document.getElementById('streak').textContent = data.streak || 0;
    });
  }

  // Update UI based on block mode
  function updateBlockModeUI(mode) {
    if (mode === 'whitelist') {
      sitesHeading.textContent = '✅ Allowed Websites';
      sitesLabel.textContent = 'Enter allowed websites (one per line):';
      blockedSitesTextarea.placeholder = 'Enter websites to ALLOW, one per line\nExample:\ngoogle.com\nstackoverflow.com\ngithub.com\n\nAll other sites will be blocked!';
    } else {
      sitesHeading.textContent = '🚫 Blocked Websites';
      sitesLabel.textContent = 'Enter websites (one per line):';
      blockedSitesTextarea.placeholder = 'Enter websites to block, one per line\nExample:\nyoutube.com\nfacebook.com\ntwitter.com';
    }
  }

  // Block mode change handler
  blockModeRadios.forEach(radio => {
    radio.addEventListener('change', function() {
      updateBlockModeUI(this.value);
    });
  });

  // Schedule checkbox handler
  enableScheduleCheckbox.addEventListener('change', function() {
    scheduleInputs.style.display = this.checked ? 'block' : 'none';
  });

  // Save all settings
  saveButton.addEventListener('click', function() {
    const sites = blockedSitesTextarea.value
      .split('\n')
      .map(site => site.trim())
      .filter(site => site.length > 0);
    
    const blockMode = document.querySelector('input[name="blockMode"]:checked').value;
    const enableSchedule = enableScheduleCheckbox.checked;
    const scheduleStart = document.getElementById('scheduleStart').value;
    const scheduleEnd = document.getElementById('scheduleEnd').value;
    
    const scheduleDays = Array.from(document.querySelectorAll('.day-checkbox:checked'))
      .map(cb => parseInt(cb.value));

    chrome.storage.sync.set({ 
      blockedSites: sites,
      blockMode: blockMode,
      enableSchedule: enableSchedule,
      scheduleStart: scheduleStart,
      scheduleEnd: scheduleEnd,
      scheduleDays: scheduleDays
    }, function() {
      // Show success message
      statusMessage.textContent = '✅ Settings saved successfully!';
      statusMessage.className = 'success';
      
      // Notify background script to check schedule
      chrome.runtime.sendMessage({ action: 'checkSchedule' });
      
      // Clear the message after 3 seconds
      setTimeout(function() {
        statusMessage.textContent = '';
        statusMessage.className = '';
      }, 3000);
    });
  });

  // Reset statistics
  resetStatsBtn.addEventListener('click', function() {
    if (confirm('Are you sure you want to reset all statistics and achievements? This cannot be undone.')) {
      chrome.storage.local.set({
        totalBlocks: 0,
        blocksToday: 0,
        lastBlockDate: null,
        streak: 0,
        completedSessions: 0,
        lastSessionDate: null,
        sessionHistory: [],
        blocksByHour: {},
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
      }, function() {
        loadStatistics();
        loadAchievements();
        updateCharts('week');
        updateBlocksChart();
        statusMessage.textContent = '📊 Statistics and achievements reset successfully!';
        statusMessage.className = 'success';
        setTimeout(function() {
          statusMessage.textContent = '';
          statusMessage.className = '';
        }, 3000);
      });
    }
  });

  // Password management
  chrome.storage.local.get(['passwordProtected'], function(data) {
    if (data.passwordProtected) {
      document.getElementById('passwordSection').style.display = 'block';
    }
  });

  document.getElementById('changePasswordBtn')?.addEventListener('click', function() {
    const currentPwd = document.getElementById('currentPassword').value;
    const newPwd = document.getElementById('newPassword').value;
    const confirmPwd = document.getElementById('confirmNewPassword').value;
    const message = document.getElementById('passwordMessage');
    
    if (!currentPwd || !newPwd || !confirmPwd) {
      message.textContent = '⚠️ Please fill all fields';
      message.style.color = '#e74c3c';
      return;
    }
    
    if (newPwd !== confirmPwd) {
      message.textContent = '⚠️ New passwords do not match';
      message.style.color = '#e74c3c';
      return;
    }
    
    if (newPwd.length < 4) {
      message.textContent = '⚠️ Password must be at least 4 characters';
      message.style.color = '#e74c3c';
      return;
    }
    
    chrome.storage.local.get(['passwordHash'], function(data) {
      const currentHash = hashPassword(currentPwd);
      
      if (currentHash !== data.passwordHash) {
        message.textContent = '⚠️ Current password is incorrect';
        message.style.color = '#e74c3c';
        return;
      }
      
      const newHash = hashPassword(newPwd);
      chrome.storage.local.set({ passwordHash: newHash }, function() {
        message.textContent = '✅ Password changed successfully!';
        message.style.color = '#2ecc71';
        document.getElementById('currentPassword').value = '';
        document.getElementById('newPassword').value = '';
        document.getElementById('confirmNewPassword').value = '';
        
        setTimeout(() => { message.textContent = ''; }, 3000);
      });
    });
  });

  // Intensity level selection
  document.querySelectorAll('.intensity-card').forEach(card => {
    card.addEventListener('click', function() {
      document.querySelectorAll('.intensity-card').forEach(c => c.classList.remove('active'));
      this.classList.add('active');
      
      const level = this.dataset.level;
      chrome.storage.sync.set({ intensityLevel: level });
      
      statusMessage.textContent = `✅ Focus intensity set to ${level}!`;
      statusMessage.className = 'success';
      setTimeout(() => {
        statusMessage.textContent = '';
        statusMessage.className = '';
      }, 2000);
    });
  });

  // Load intensity level
  chrome.storage.sync.get(['intensityLevel'], function(data) {
    const level = data.intensityLevel || 'balanced';
    document.querySelectorAll('.intensity-card').forEach(card => {
      if (card.dataset.level === level) {
        card.classList.add('active');
      }
    });
  });

  // Export settings
  document.getElementById('exportBtn').addEventListener('click', function() {
    chrome.storage.local.get(null, function(localData) {
      chrome.storage.sync.get(null, function(syncData) {
        const exportData = {
          local: localData,
          sync: syncData,
          exportDate: new Date().toISOString(),
          version: '1.0'
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `focus-booster-backup-${new Date().toISOString().slice(0,10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        statusMessage.textContent = '✅ Settings exported successfully!';
        statusMessage.className = 'success';
        setTimeout(() => {
          statusMessage.textContent = '';
          statusMessage.className = '';
        }, 3000);
      });
    });
  });

  // Import settings
  document.getElementById('importBtn').addEventListener('click', function() {
    document.getElementById('importFile').click();
  });

  document.getElementById('importFile').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
      try {
        const importData = JSON.parse(event.target.result);
        
        if (!importData.local || !importData.sync) {
          alert('Invalid backup file format');
          return;
        }
        
        if (confirm('This will replace all current settings. Continue?')) {
          chrome.storage.local.set(importData.local, function() {
            chrome.storage.sync.set(importData.sync, function() {
              statusMessage.textContent = '✅ Settings imported successfully! Refreshing...';
              statusMessage.className = 'success';
              setTimeout(() => {
                location.reload();
              }, 2000);
            });
          });
        }
      } catch (error) {
        alert('Error reading backup file: ' + error.message);
      }
    };
    reader.readAsText(file);
  });

  function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  // Initial load
  loadSettings();
  loadAchievements();
  initCharts();

  // Refresh stats every 5 seconds
  setInterval(loadStatistics, 5000);
});

// Load and display achievements
function loadAchievements() {
  chrome.storage.local.get(['achievements', 'achievementDates', 'sessionHistory', 'streak'], function(data) {
    const achievements = data.achievements || {};
    const achievementDates = data.achievementDates || {};
    const totalSessions = (data.sessionHistory || []).reduce((sum, entry) => sum + entry.sessions, 0);
    
    const achievementsList = [
      { id: 'firstSession', name: 'First Steps', icon: '🌟', desc: 'Complete your first focus session' },
      { id: 'earlyBird', name: 'Early Bird', icon: '🌅', desc: 'Complete a session before 9 AM' },
      { id: 'nightOwl', name: 'Night Owl', icon: '🦉', desc: 'Complete a session after 10 PM' },
      { id: 'focused10', name: 'Super Focused', icon: '🔥', desc: 'Complete 10 sessions in one day' },
      { id: 'firstWeekStreak', name: 'Week Warrior', icon: '⚔️', desc: 'Maintain a 7-day streak' },
      { id: 'weekWarrior', name: 'Consistency King', icon: '📅', desc: 'Complete sessions 7 days in a row' },
      { id: 'monthMaster', name: 'Month Master', icon: '👑', desc: 'Maintain a 30-day streak' },
      { id: 'sessions100', name: 'Century Club', icon: '💯', desc: 'Complete 100 total sessions' }
    ];
    
    const achievementsGrid = document.getElementById('achievementsGrid');
    achievementsGrid.innerHTML = '';
    
    achievementsList.forEach(achievement => {
      const unlocked = achievements[achievement.id];
      const card = document.createElement('div');
      card.className = `achievement-card ${unlocked ? 'unlocked' : 'locked'}`;
      
      let dateText = '';
      if (unlocked && achievementDates[achievement.id]) {
        const date = new Date(achievementDates[achievement.id]);
        dateText = `<div class="achievement-date">Unlocked: ${date.toLocaleDateString()}</div>`;
      }
      
      card.innerHTML = `
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-name">${achievement.name}</div>
        <div class="achievement-desc">${achievement.desc}</div>
        ${dateText}
      `;
      
      achievementsGrid.appendChild(card);
    });
  });
}

// Initialize charts
let sessionsChart = null;
let blocksChart = null;

function initCharts() {
  const sessionsCtx = document.getElementById('sessionsChart').getContext('2d');
  const blocksCtx = document.getElementById('blocksChart').getContext('2d');
  
  // Sessions Chart
  sessionsChart = new Chart(sessionsCtx, {
    type: 'bar',
    data: {
      labels: [],
      datasets: [{
        label: 'Focus Sessions',
        data: [],
        backgroundColor: 'rgba(102, 126, 234, 0.6)',
        borderColor: 'rgba(102, 126, 234, 1)',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1
          }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  });
  
  // Blocks Chart
  blocksChart = new Chart(blocksCtx, {
    type: 'bar',
    data: {
      labels: ['12AM', '1AM', '2AM', '3AM', '4AM', '5AM', '6AM', '7AM', '8AM', '9AM', '10AM', '11AM', 
               '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM', '10PM', '11PM'],
      datasets: [{
        label: 'Website Blocks',
        data: new Array(24).fill(0),
        backgroundColor: 'rgba(231, 76, 60, 0.6)',
        borderColor: 'rgba(231, 76, 60, 1)',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1
          }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  });
  
  // Load data
  updateCharts('week');
  updateBlocksChart();
  
  // Chart tab switching
  document.querySelectorAll('.chart-tab').forEach(tab => {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.chart-tab').forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      updateCharts(this.dataset.chart);
    });
  });
}

// Update sessions chart
function updateCharts(period) {
  chrome.storage.local.get(['sessionHistory'], function(data) {
    const sessionHistory = data.sessionHistory || [];
    const days = period === 'week' ? 7 : 30;
    
    // Get last N days
    const labels = [];
    const sessionData = [];
    const today = new Date();
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateString = date.toDateString();
      
      const entry = sessionHistory.find(e => e.date === dateString);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      sessionData.push(entry ? entry.sessions : 0);
    }
    
    sessionsChart.data.labels = labels;
    sessionsChart.data.datasets[0].data = sessionData;
    sessionsChart.update();
  });
}

// Update blocks by hour chart
function updateBlocksChart() {
  chrome.storage.local.get(['blocksByHour'], function(data) {
    const blocksByHour = data.blocksByHour || {};
    const blocksData = [];
    
    for (let hour = 0; hour < 24; hour++) {
      blocksData.push(blocksByHour[hour] || 0);
    }
    
    blocksChart.data.datasets[0].data = blocksData;
    blocksChart.update();
  });
}
