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
        websiteTimeTracking: {},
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
        loadTimeTracking('today');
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

  // Dark Mode Toggle
  const darkModeToggle = document.getElementById('darkModeToggle');
  
  chrome.storage.sync.get(['darkMode'], function(data) {
    if (data.darkMode) {
      darkModeToggle.checked = true;
      applyDarkMode(true);
    }
  });
  
  darkModeToggle.addEventListener('change', function() {
    const isDark = this.checked;
    chrome.storage.sync.set({ darkMode: isDark });
    applyDarkMode(isDark);
    updateChartColors(isDark);
    
    statusMessage.textContent = isDark ? '🌙 Dark mode enabled!' : '☀️ Light mode enabled!';
    statusMessage.className = 'success';
    setTimeout(() => {
      statusMessage.textContent = '';
      statusMessage.className = '';
    }, 2000);
  });

  // Custom Presets Management
  loadCustomPresets();
  
  const createPresetBtn = document.getElementById('createPresetBtn');
  const createPresetModal = document.getElementById('createPresetModal');
  const closeModal = document.querySelector('.close-modal');
  const savePresetBtn = document.getElementById('savePresetBtn');
  const cancelPresetBtn = document.getElementById('cancelPresetBtn');
  
  createPresetBtn.addEventListener('click', function() {
    createPresetModal.style.display = 'flex';
  });
  
  closeModal.addEventListener('click', function() {
    createPresetModal.style.display = 'none';
    clearPresetForm();
  });
  
  cancelPresetBtn.addEventListener('click', function() {
    createPresetModal.style.display = 'none';
    clearPresetForm();
  });
  
  // Handle schedule toggle in preset modal
  document.getElementById('presetEnableSchedule')?.addEventListener('change', function() {
    document.getElementById('presetScheduleInputs').style.display = this.checked ? 'block' : 'none';
  });
  
  savePresetBtn.addEventListener('click', function() {
    // Get blocked/allowed sites
    const sitesText = document.getElementById('presetSites').value;
    const blockedSites = sitesText
      .split('\n')
      .map(site => site.trim())
      .filter(site => site.length > 0);
    
    const presetData = {
      id: 'custom_' + Date.now(),
      name: document.getElementById('presetName').value.trim(),
      icon: document.getElementById('presetIcon').value.trim() || '⚙️',
      workDuration: parseInt(document.getElementById('presetWorkDuration').value) || 25,
      breakDuration: parseInt(document.getElementById('presetBreakDuration').value) || 5,
      intensityLevel: document.getElementById('presetIntensity').value || 'balanced',
      blockMode: document.getElementById('presetBlockMode').value,
      blockedSites: blockedSites,
      dailyGoal: parseInt(document.getElementById('presetDailyGoal').value) || 4,
      soundEnabled: true,
      enableSchedule: document.getElementById('presetEnableSchedule').checked,
      scheduleStart: document.getElementById('presetScheduleStart').value,
      scheduleEnd: document.getElementById('presetScheduleEnd').value
    };
    
    if (!presetData.name) {
      alert('Please enter a preset name');
      return;
    }
    
    chrome.storage.local.get(['customPresets'], function(data) {
      const customPresets = data.customPresets || [];
      customPresets.push(presetData);
      
      chrome.storage.local.set({ customPresets: customPresets }, function() {
        createPresetModal.style.display = 'none';
        clearPresetForm();
        loadCustomPresets();
        
        statusMessage.textContent = '✅ Preset created successfully!';
        statusMessage.className = 'success';
        setTimeout(() => {
          statusMessage.textContent = '';
          statusMessage.className = '';
        }, 3000);
      });
    });
  });
  
  // Time Tracking
  loadTimeTracking('today');
  
  document.querySelectorAll('.time-tab').forEach(tab => {
    tab.addEventListener('click', function() {
      document.querySelectorAll('.time-tab').forEach(t => t.classList.remove('active'));
      this.classList.add('active');
      loadTimeTracking(this.dataset.period);
    });
  });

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

function getChartTextColor() {
  // Check if dark mode is enabled
  return new Promise((resolve) => {
    chrome.storage.sync.get(['darkMode'], function(data) {
      resolve(data.darkMode ? '#e0e0e0' : '#666');
    });
  });
}

function getChartGridColor() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['darkMode'], function(data) {
      resolve(data.darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)');
    });
  });
}

async function initCharts() {
  const textColor = await getChartTextColor();
  const gridColor = await getChartGridColor();
  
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
        x: {
          ticks: {
            color: textColor,
            font: {
              size: 11
            }
          },
          grid: {
            color: gridColor
          }
        },
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: textColor,
            font: {
              size: 11
            }
          },
          grid: {
            color: gridColor
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: 'rgba(102, 126, 234, 1)',
          borderWidth: 1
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
        x: {
          ticks: {
            color: textColor,
            font: {
              size: 10
            }
          },
          grid: {
            color: gridColor
          }
        },
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: textColor,
            font: {
              size: 11
            }
          },
          grid: {
            color: gridColor
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: 'rgba(231, 76, 60, 1)',
          borderWidth: 1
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

// Function to update chart colors when dark mode changes
function updateChartColors(isDark) {
  // Eye-friendly colors matching the new dark theme
  const textColor = isDark ? '#a6adc8' : '#666';
  const gridColor = isDark ? 'rgba(166, 173, 200, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const barColor = isDark ? 'rgba(137, 180, 250, 0.7)' : 'rgba(102, 126, 234, 0.7)';
  const barBorderColor = isDark ? 'rgba(137, 180, 250, 1)' : 'rgba(102, 126, 234, 1)';
  
  if (sessionsChart) {
    sessionsChart.options.scales.x.ticks.color = textColor;
    sessionsChart.options.scales.y.ticks.color = textColor;
    sessionsChart.options.scales.x.grid.color = gridColor;
    sessionsChart.options.scales.y.grid.color = gridColor;
    sessionsChart.data.datasets[0].backgroundColor = barColor;
    sessionsChart.data.datasets[0].borderColor = barBorderColor;
    sessionsChart.update();
  }
  
  if (blocksChart) {
    blocksChart.options.scales.x.ticks.color = textColor;
    blocksChart.options.scales.y.ticks.color = textColor;
    blocksChart.options.scales.x.grid.color = gridColor;
    blocksChart.options.scales.y.grid.color = gridColor;
    blocksChart.data.datasets[0].backgroundColor = isDark ? 'rgba(203, 166, 247, 0.7)' : 'rgba(118, 75, 162, 0.7)';
    blocksChart.data.datasets[0].borderColor = isDark ? 'rgba(203, 166, 247, 1)' : 'rgba(118, 75, 162, 1)';
    blocksChart.update();
  }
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

// Apply dark mode
function applyDarkMode(isDark) {
  // Remove any existing dark mode style tag
  const existingStyle = document.getElementById('dark-mode-styles');
  if (existingStyle) existingStyle.remove();
  
  if (isDark) {
    // Eye-friendly dark mode with softer colors
    const style = document.createElement('style');
    style.id = 'dark-mode-styles';
    style.innerHTML = `
      /* Base - Soft dark background, not pure black */
      body {
        background: linear-gradient(135deg, #1e1e2e 0%, #2d2d44 100%) !important;
        color: #cdd6f4 !important;
      }
      
      /* Main container - Slightly elevated dark */
      .container {
        background-color: #1e1e2e !important;
        color: #cdd6f4 !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4) !important;
        border: 1px solid #313244 !important;
      }
      
      /* Headings - Soft white, not harsh */
      h1 {
        background: linear-gradient(135deg, #89b4fa 0%, #cba6f7 100%) !important;
        -webkit-background-clip: text !important;
        -webkit-text-fill-color: transparent !important;
        background-clip: text !important;
      }
      h2, h3, h4 {
        color: #f5f5f5 !important;
        background: transparent !important;
        -webkit-text-fill-color: #f5f5f5 !important;
      }
      
      /* Text - Soft gray for readability */
      p, label, span, .stat-label, .intensity-desc, .preset-details {
        color: #a6adc8 !important;
      }
      
      /* Sections - Subtle elevation with soft borders */
      .stats-section, .achievements-section, .presets-section, .time-tracking-section, .charts-section {
        background-color: #181825 !important;
        border: 1px solid #313244 !important;
        border-radius: 12px !important;
      }
      .settings-section, .export-import-section {
        background-color: #181825 !important;
        border: 1px solid #313244 !important;
        border-radius: 12px !important;
      }
      
      /* Stat cards - Elevated with accent color numbers */
      .stat-card {
        background-color: #11111b !important;
        border: 1px solid #313244 !important;
        color: #cdd6f4 !important;
        border-radius: 12px !important;
      }
      .stat-number {
        color: #89b4fa !important;
      }
      
      /* Achievement cards */
      .achievement-card {
        background-color: #1e1e2e !important;
        border: 1px solid #313244 !important;
        color: #cdd6f4 !important;
      }
      .achievement-card.unlocked {
        background: linear-gradient(135deg, #1a2f1a 0%, #1e3a1e 100%) !important;
        border: 2px solid #a6e3a1 !important;
      }
      
      /* Preset cards */
      .preset-card {
        background-color: #11111b !important;
        border: 1px solid #313244 !important;
        color: #cdd6f4 !important;
        border-radius: 10px !important;
      }
      .preset-card:hover {
        border-color: #89b4fa !important;
      }
      
      /* Time tracking items */
      .time-tracking-item {
        background-color: #11111b !important;
        border: 1px solid #313244 !important;
        color: #cdd6f4 !important;
        border-radius: 10px !important;
      }
      
      /* Intensity cards */
      .intensity-card {
        background-color: #11111b !important;
        border: 1px solid #313244 !important;
        color: #cdd6f4 !important;
      }
      .intensity-card.active {
        border-color: #cba6f7 !important;
        background: linear-gradient(135deg, #1e1e3e 0%, #2a2a4e 100%) !important;
        box-shadow: 0 0 20px rgba(203, 166, 247, 0.15) !important;
      }
      
      /* Inputs - Dark with good contrast */
      textarea, input[type="text"], input[type="password"], input[type="number"], input[type="time"], select {
        background-color: #11111b !important;
        color: #cdd6f4 !important;
        border: 1px solid #313244 !important;
        border-radius: 8px !important;
      }
      textarea:focus, input:focus, select:focus {
        border-color: #89b4fa !important;
        outline: none !important;
        box-shadow: 0 0 0 2px rgba(137, 180, 250, 0.2) !important;
      }
      input::placeholder, textarea::placeholder {
        color: #585b70 !important;
      }
      
      /* Modal - Elevated dark */
      .modal-content {
        background-color: #1e1e2e !important;
        border: 1px solid #313244 !important;
        color: #cdd6f4 !important;
        border-radius: 16px !important;
      }
      .modal-header h3 {
        color: #f5f5f5 !important;
      }
      
      /* Tabs - Soft inactive, vibrant active */
      .chart-tab, .time-tab {
        background-color: #11111b !important;
        color: #a6adc8 !important;
        border: 1px solid #313244 !important;
      }
      .chart-tab.active, .time-tab.active {
        background: linear-gradient(135deg, #89b4fa 0%, #cba6f7 100%) !important;
        color: #11111b !important;
        font-weight: 600 !important;
        border: none !important;
      }
      
      /* Charts - Subtle background */
      canvas {
        background-color: rgba(17, 17, 27, 0.5) !important;
        border-radius: 12px !important;
      }
      .chart-container {
        background-color: #181825 !important;
        border-radius: 12px !important;
        padding: 20px !important;
        border: 1px solid #313244 !important;
      }
      .chart-container h3, .chart-title {
        color: #f5f5f5 !important;
      }
      
      /* Section descriptions */
      .section-desc {
        color: #6c7086 !important;
      }
      
      /* Radio and checkbox labels */
      .radio-label span, .checkbox-label span {
        color: #bac2de !important;
      }
      .days-grid label {
        color: #a6adc8 !important;
      }
      
      /* Schedule inputs */
      .schedule-inputs {
        background-color: #11111b !important;
        border-radius: 12px !important;
        padding: 15px !important;
        border: 1px solid #313244 !important;
      }
      
      /* No data message */
      .no-data-message {
        color: #6c7086 !important;
      }
      
      /* Time badge - Accent color */
      .time-badge {
        background: linear-gradient(135deg, #1e3a5f 0%, #1e4976 100%) !important;
        color: #89b4fa !important;
        border-radius: 20px !important;
      }
      
      /* Buttons - Keep gradients but adjust */
      button {
        border-radius: 10px !important;
      }
      
      /* Scrollbar styling */
      ::-webkit-scrollbar {
        width: 8px;
      }
      ::-webkit-scrollbar-track {
        background: #11111b;
      }
      ::-webkit-scrollbar-thumb {
        background: #313244;
        border-radius: 4px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: #45475a;
      }
    `;
    document.head.appendChild(style);
    
  } else {
    // Light mode - CSS handles it automatically, just ensure clean state
    document.body.style.background = '';
    document.body.style.color = '';
    
    document.querySelectorAll('.container').forEach(el => {
      el.style.backgroundColor = '';
      el.style.color = '';
      el.style.boxShadow = '';
    });
  }
}

// Load custom presets
function loadCustomPresets() {
  chrome.storage.local.get(['customPresets'], function(data) {
    const customPresets = data.customPresets || [];
    const container = document.getElementById('customPresetsList');
    
    if (customPresets.length === 0) {
      container.innerHTML = '<p style="color: #7f8c8d; text-align: center; padding: 20px;">No custom presets yet. Create one to get started!</p>';
      return;
    }
    
    container.innerHTML = '';
    customPresets.forEach((preset, index) => {
      const card = document.createElement('div');
      card.className = 'preset-card';
      
      const sitesCount = (preset.blockedSites || []).length;
      const sitesText = sitesCount > 0 ? `${sitesCount} sites` : 'No sites';
      const modeIcon = preset.blockMode === 'whitelist' ? '✅' : '🚫';
      
      card.innerHTML = `
        <div class="preset-header">
          <span class="preset-icon">${preset.icon}</span>
          <span class="preset-name">${preset.name}</span>
        </div>
        <div class="preset-details">
          <span>⏱️ ${preset.workDuration}/${preset.breakDuration} min</span>
          <span>🎯 ${preset.dailyGoal} sessions/day</span>
          <span>⚡ ${preset.intensityLevel}</span>
          <span>${modeIcon} ${sitesText}</span>
        </div>
        <div class="preset-actions">
          <button class="apply-preset-btn" data-index="${index}">Apply</button>
          <button class="delete-preset-btn" data-index="${index}">Delete</button>
        </div>
      `;
      container.appendChild(card);
    });
    
    // Add event listeners for apply/delete buttons
    document.querySelectorAll('.apply-preset-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const index = parseInt(this.dataset.index);
        applyCustomPreset(customPresets[index]);
      });
    });
    
    document.querySelectorAll('.delete-preset-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const index = parseInt(this.dataset.index);
        deleteCustomPreset(index);
      });
    });
  });
}

// Apply custom preset
function applyCustomPreset(preset) {
  chrome.storage.sync.set({
    workDuration: preset.workDuration,
    breakDuration: preset.breakDuration,
    intensityLevel: preset.intensityLevel,
    blockMode: preset.blockMode,
    blockedSites: preset.blockedSites || [],
    dailyGoal: preset.dailyGoal,
    soundEnabled: preset.soundEnabled !== false,
    enableSchedule: preset.enableSchedule || false,
    scheduleStart: preset.scheduleStart || '09:00',
    scheduleEnd: preset.scheduleEnd || '17:00'
  }, function() {
    // Update timer durations if not running
    chrome.runtime.sendMessage({ action: 'updateDurations' });
    
    // Check schedule after applying
    chrome.runtime.sendMessage({ action: 'checkSchedule' });
    
    const statusMessage = document.getElementById('statusMessage');
    statusMessage.textContent = `✅ ${preset.icon} ${preset.name} preset applied successfully!`;
    statusMessage.className = 'success';
    setTimeout(() => {
      statusMessage.textContent = '';
      statusMessage.className = '';
      location.reload();
    }, 2000);
  });
}

// Delete custom preset
function deleteCustomPreset(index) {
  if (confirm('Are you sure you want to delete this preset?')) {
    chrome.storage.local.get(['customPresets'], function(data) {
      const customPresets = data.customPresets || [];
      customPresets.splice(index, 1);
      
      chrome.storage.local.set({ customPresets: customPresets }, function() {
        loadCustomPresets();
        const statusMessage = document.getElementById('statusMessage');
        statusMessage.textContent = '✅ Preset deleted!';
        statusMessage.className = 'success';
        setTimeout(() => {
          statusMessage.textContent = '';
          statusMessage.className = '';
        }, 2000);
      });
    });
  }
}

// Clear preset form
function clearPresetForm() {
  document.getElementById('presetName').value = '';
  document.getElementById('presetIcon').value = '';
  document.getElementById('presetWorkDuration').value = '25';
  document.getElementById('presetBreakDuration').value = '5';
  document.getElementById('presetDailyGoal').value = '4';
  document.getElementById('presetIntensity').value = 'balanced';
  document.getElementById('presetBlockMode').value = 'blacklist';
  document.getElementById('presetSites').value = '';
  document.getElementById('presetEnableSchedule').checked = false;
  document.getElementById('presetScheduleStart').value = '09:00';
  document.getElementById('presetScheduleEnd').value = '17:00';
}

// Load time tracking data
function loadTimeTracking(period) {
  chrome.storage.local.get(['websiteTimeTracking'], function(data) {
    const timeTracking = data.websiteTimeTracking || {};
    const container = document.getElementById('timeTrackingList');
    
    // Calculate time range based on period
    const now = Date.now();
    let startTime = 0;
    
    if (period === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      startTime = today.getTime();
    } else if (period === 'week') {
      startTime = now - (7 * 24 * 60 * 60 * 1000);
    }
    
    // Aggregate time by website
    const websiteTimes = {};
    for (const [website, times] of Object.entries(timeTracking)) {
      // Skip invalid entries (null, undefined, empty)
      if (!website || website === 'null' || website === 'undefined' || website.trim() === '') {
        continue;
      }
      
      let totalTime = 0;
      for (const [timestamp, duration] of Object.entries(times || {})) {
        if (period === 'all' || parseInt(timestamp) >= startTime) {
          totalTime += duration;
        }
      }
      if (totalTime > 0) {
        websiteTimes[website] = totalTime;
      }
    }
    
    // Sort by time spent
    const sortedSites = Object.entries(websiteTimes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20); // Top 20 sites
    
    if (sortedSites.length === 0) {
      container.innerHTML = `
        <div class="no-data-message">
          <div class="no-data-icon">📊</div>
          <p>No tracking data for this period yet.</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = '';
    sortedSites.forEach(([website, totalSeconds]) => {
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      
      let timeStr;
      if (hours > 0) {
        timeStr = `${hours}h ${minutes}m`;
      } else if (minutes > 0) {
        timeStr = `${minutes}m ${seconds}s`;
      } else {
        timeStr = `${seconds}s`;
      }
      
      const item = document.createElement('div');
      item.className = 'time-tracking-item';
      item.innerHTML = `
        <div class="tracking-website">
          <div class="website-favicon">🌐</div>
          <span>${website}</span>
        </div>
        <div class="tracking-time">${timeStr}</div>
      `;
      container.appendChild(item);
    });
  });
}
