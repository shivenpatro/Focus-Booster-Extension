document.addEventListener('DOMContentLoaded', function() {
  // Check authentication first
  chrome.storage.local.get(['passwordProtected', 'isLocked'], function(data) {
    if (data.passwordProtected && data.isLocked !== false) {
      window.location.href = 'auth.html';
      return;
    }
    
    initializePopup();
  });
});

function initializePopup() {
  const focusToggle = document.getElementById('focusToggle');
  const toggleLabel = document.getElementById('toggleLabel');
  const timerDisplay = document.getElementById('timerDisplay');
  const timerStatus = document.getElementById('timerStatus');
  const startBtn = document.getElementById('startTimer');
  const pauseBtn = document.getElementById('pauseTimer');
  const resetBtn = document.getElementById('resetTimer');
  const workDurationInput = document.getElementById('workDuration');
  const breakDurationInput = document.getElementById('breakDuration');
  const soundToggle = document.getElementById('soundToggle');
  const saveTimerSettingsBtn = document.getElementById('saveTimerSettings');
  const dailyGoalInput = document.getElementById('dailyGoalInput');
  const setGoalBtn = document.getElementById('setGoalBtn');
  const goalProgress = document.getElementById('goalProgress');
  const progressFill = document.getElementById('progressFill');
  const quoteText = document.getElementById('quoteText');
  const quoteAuthor = document.getElementById('quoteAuthor');
  const lockButton = document.getElementById('lockButton');
  const presetSelector = document.getElementById('presetSelector');
  const managePresetsBtn = document.getElementById('managePresetsBtn');

  // Motivational quotes
  const quotes = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Focus is a matter of deciding what things you're not going to do.", author: "John Carmack" },
    { text: "Concentrate all your thoughts upon the work in hand. The sun's rays do not burn until brought to a focus.", author: "Alexander Graham Bell" },
    { text: "It's not always that we need to do more but rather that we need to focus on less.", author: "Nathan W. Morris" },
    { text: "The successful warrior is the average man, with laser-like focus.", author: "Bruce Lee" },
    { text: "Where focus goes, energy flows.", author: "Tony Robbins" },
    { text: "You can do anything, but not everything.", author: "David Allen" },
    { text: "Starve your distractions, feed your focus.", author: "Anonymous" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" }
  ];

  // Display random quote
  function displayRandomQuote() {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteText.textContent = `"${randomQuote.text}"`;
    quoteAuthor.textContent = `— ${randomQuote.author}`;
  }

  displayRandomQuote();
  
  // Load active preset
  getCurrentPreset(function(activePreset) {
    if (activePreset) {
      presetSelector.value = activePreset;
    }
  });
  
  // Load custom presets into dropdown
  loadAllPresets(function(presets) {
    // Clear existing custom options
    const existingOptions = presetSelector.querySelectorAll('option[data-custom="true"]');
    existingOptions.forEach(opt => opt.remove());
    
    // Add custom presets
    Object.keys(presets).forEach(key => {
      if (key.startsWith('custom_')) {
        const preset = presets[key];
        const option = document.createElement('option');
        option.value = preset.id;
        option.textContent = preset.icon + ' ' + preset.name;
        option.dataset.custom = 'true';
        presetSelector.appendChild(option);
      }
    });
    
    // Set active preset
    getCurrentPreset(function(activePreset) {
      if (activePreset) {
        presetSelector.value = activePreset;
      }
    });
  });
  
  // Handle preset selection
  presetSelector.addEventListener('change', function() {
    const presetId = this.value;
    
    if (!presetId) return;
    
    applyPreset(presetId, function(preset) {
      // Show notification
      const notification = document.createElement('div');
      notification.style.cssText = 'position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%); color: white; padding: 15px 20px; border-radius: 8px; box-shadow: 0 4px 15px rgba(46, 204, 113, 0.4); z-index: 10000; animation: slideIn 0.3s ease-out;';
      notification.innerHTML = `<strong>✅ ${preset.icon} ${preset.name} Applied!</strong><br><small style="opacity: 0.9;">${preset.description}</small>`;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        notification.remove();
      }, 3000);
      
      // Refresh all settings displays
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    });
  });
  
  // Manage presets button
  managePresetsBtn.addEventListener('click', function() {
    window.open('options.html#presets', '_blank');
  });
  
  // Lock button handler - always show but behavior depends on password protection
  chrome.storage.local.get(['passwordProtected'], function(data) {
    if (data.passwordProtected) {
      // If password protected, lock and redirect to auth
      lockButton.textContent = '🔒 Lock Extension';
      lockButton.classList.remove('setup');
      lockButton.addEventListener('click', function() {
        if (confirm('Lock the extension? You will need to enter your password to unlock it.')) {
          chrome.storage.local.set({ isLocked: true }, function() {
            window.location.href = 'auth.html';
          });
        }
      });
    } else {
      // If no password, prompt to setup (green button)
      lockButton.textContent = '🔐 Set Up Password';
      lockButton.classList.add('setup');
      lockButton.addEventListener('click', function() {
        if (confirm('Set up password protection for the extension?')) {
          window.location.href = 'auth.html';
        }
      });
    }
  });

  // Load settings from storage
  chrome.storage.sync.get(['focusMode', 'workDuration', 'breakDuration', 'soundEnabled', 'dailyGoal'], function(data) {
    // Focus mode
    if (data.focusMode) {
      focusToggle.checked = true;
      toggleLabel.textContent = 'Focus Mode ON';
    } else {
      focusToggle.checked = false;
      toggleLabel.textContent = 'Focus Mode OFF';
    }
    
    // Timer durations
    if (data.workDuration) workDurationInput.value = data.workDuration;
    if (data.breakDuration) breakDurationInput.value = data.breakDuration;
    
    // Sound setting
    soundToggle.checked = data.soundEnabled !== false;
    
    // Daily goal
    if (data.dailyGoal) dailyGoalInput.value = data.dailyGoal;
  });
  
  // Load and display daily goal progress
  function updateGoalProgress() {
    chrome.storage.sync.get(['dailyGoal'], function(syncData) {
      chrome.storage.local.get(['completedSessions', 'lastSessionDate'], function(localData) {
        const today = new Date().toDateString();
        const dailyGoal = syncData.dailyGoal || 4;
        let completedToday = 0;
        
        if (localData.lastSessionDate === today && localData.completedSessions) {
          completedToday = localData.completedSessions;
        }
        
        // Update progress display
        goalProgress.textContent = `${completedToday}/${dailyGoal} sessions`;
        const percentage = Math.min((completedToday / dailyGoal) * 100, 100);
        progressFill.style.width = percentage + '%';
        
        // Celebrate when goal is reached
        if (completedToday >= dailyGoal && completedToday > 0) {
          goalProgress.parentElement.parentElement.classList.add('celebrating');
          setTimeout(() => {
            goalProgress.parentElement.parentElement.classList.remove('celebrating');
          }, 500);
        }
      });
    });
  }
  
  updateGoalProgress();

  // Toggle focus mode when the switch is clicked
  focusToggle.addEventListener('change', function() {
    const isFocusMode = focusToggle.checked;
    
    // Save the new state to storage
    chrome.storage.sync.set({ focusMode: isFocusMode }, function() {
      console.log('Focus mode is ' + (isFocusMode ? 'ON' : 'OFF'));
    });
    
    // Update the label text
    toggleLabel.textContent = isFocusMode ? 'Focus Mode ON' : 'Focus Mode OFF';
  });

  // Timer functionality
  function updateTimerDisplay() {
    chrome.storage.local.get(['timerState', 'timeRemaining', 'isWorkSession'], function(data) {
      const minutes = Math.floor((data.timeRemaining || 1500) / 60);
      const seconds = (data.timeRemaining || 1500) % 60;
      timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      timerStatus.textContent = data.isWorkSession !== false ? 'Work Session' : 'Break Time';
      
      // Update button states
      if (data.timerState === 'running') {
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        startBtn.textContent = 'Start';
      } else if (data.timerState === 'paused') {
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        startBtn.textContent = 'Resume';
      } else {
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        startBtn.textContent = 'Start';
      }
    });
  }

  // Initial update
  updateTimerDisplay();

  // Update every second
  setInterval(updateTimerDisplay, 1000);

  // Start/Resume timer
  startBtn.addEventListener('click', function() {
    chrome.runtime.sendMessage({ action: 'startTimer' });
    updateTimerDisplay();
  });

  // Pause timer
  pauseBtn.addEventListener('click', function() {
    chrome.runtime.sendMessage({ action: 'pauseTimer' });
    updateTimerDisplay();
  });

  // Reset timer
  resetBtn.addEventListener('click', function() {
    chrome.runtime.sendMessage({ action: 'resetTimer' });
    setTimeout(updateTimerDisplay, 100);
  });

  // Save timer settings
  saveTimerSettingsBtn.addEventListener('click', function() {
    const workDuration = parseInt(workDurationInput.value) || 25;
    const breakDuration = parseInt(breakDurationInput.value) || 5;
    const soundEnabled = soundToggle.checked;
    
    chrome.storage.sync.set({
      workDuration: workDuration,
      breakDuration: breakDuration,
      soundEnabled: soundEnabled
    }, function() {
      // Visual feedback
      saveTimerSettingsBtn.textContent = '✅ Saved!';
      saveTimerSettingsBtn.style.background = '#2ecc71';
      
      // Update timer if it's not running
      chrome.storage.local.get(['timerState'], function(data) {
        if (data.timerState !== 'running') {
          chrome.runtime.sendMessage({ action: 'updateDurations' });
          setTimeout(updateTimerDisplay, 100);
        }
      });
      
      setTimeout(function() {
        saveTimerSettingsBtn.textContent = '💾 Save Settings';
        saveTimerSettingsBtn.style.background = '';
      }, 2000);
    });
  });

  // Set daily goal
  setGoalBtn.addEventListener('click', function() {
    const goal = parseInt(dailyGoalInput.value) || 4;
    
    chrome.storage.sync.set({ dailyGoal: goal }, function() {
      // Visual feedback
      setGoalBtn.textContent = '✅ Set!';
      setGoalBtn.style.background = '#2ecc71';
      
      updateGoalProgress();
      
      setTimeout(function() {
        setGoalBtn.textContent = 'Set Goal';
        setGoalBtn.style.background = '';
      }, 2000);
    });
  });

  // Update goal progress every 2 seconds
  setInterval(updateGoalProgress, 2000);

  // Listen for storage changes (for when sessions are completed)
  chrome.storage.onChanged.addListener(function(changes, namespace) {
    if (namespace === 'local' && (changes.completedSessions || changes.timerState)) {
      updateGoalProgress();
      updateTimerDisplay();
    }
  });
}