// This file was generated with the assistance of an AI tool, as permitted for the CS50 Final Project.

// Default presets configuration
const DEFAULT_PRESETS = {
  work: {
    id: 'work',
    name: '💼 Work Mode',
    description: 'Strict blocking for maximum productivity',
    icon: '💼',
    settings: {
      workDuration: 25,
      breakDuration: 5,
      intensityLevel: 'hardcore',
      soundEnabled: true,
      dailyGoal: 8,
      blockMode: 'blacklist',
      blockedSites: [
        'facebook.com',
        'twitter.com',
        'instagram.com',
        'youtube.com',
        'reddit.com',
        'tiktok.com',
        'netflix.com'
      ]
    }
  },
  
  study: {
    id: 'study',
    name: '📚 Study Mode',
    description: 'Block distractions, keep educational sites',
    icon: '📚',
    settings: {
      workDuration: 50,
      breakDuration: 10,
      intensityLevel: 'balanced',
      soundEnabled: true,
      dailyGoal: 6,
      blockMode: 'blacklist',
      blockedSites: [
        'facebook.com',
        'twitter.com',
        'instagram.com',
        'tiktok.com',
        'netflix.com',
        'twitch.tv',
        'discord.com'
      ]
    }
  },
  
  deepwork: {
    id: 'deepwork',
    name: '🔥 Deep Work',
    description: '90-minute sessions for intense focus',
    icon: '🔥',
    settings: {
      workDuration: 90,
      breakDuration: 20,
      intensityLevel: 'hardcore',
      soundEnabled: false,
      dailyGoal: 4,
      blockMode: 'whitelist',
      blockedSites: [
        'gmail.com',
        'notion.so',
        'docs.google.com',
        'github.com',
        'stackoverflow.com'
      ]
    }
  },
  
  casual: {
    id: 'casual',
    name: '😊 Casual Mode',
    description: 'Light focus with gentle reminders',
    icon: '😊',
    settings: {
      workDuration: 15,
      breakDuration: 5,
      intensityLevel: 'relaxed',
      soundEnabled: true,
      dailyGoal: 4,
      blockMode: 'blacklist',
      blockedSites: [
        'facebook.com',
        'twitter.com'
      ]
    }
  },
  
  meeting: {
    id: 'meeting',
    name: '👔 Meeting Mode',
    description: 'Allow communication tools only',
    icon: '👔',
    settings: {
      workDuration: 60,
      breakDuration: 10,
      intensityLevel: 'hardcore',
      soundEnabled: false,
      dailyGoal: 3,
      blockMode: 'whitelist',
      blockedSites: [
        'zoom.us',
        'meet.google.com',
        'teams.microsoft.com',
        'slack.com',
        'gmail.com',
        'calendar.google.com'
      ]
    }
  }
};

// Load all presets (default + custom)
function loadAllPresets(callback) {
  chrome.storage.sync.get(['customPresets'], function(data) {
    const customPresets = data.customPresets || {};
    const allPresets = { ...DEFAULT_PRESETS, ...customPresets };
    callback(allPresets);
  });
}

// Apply a preset
function applyPreset(presetId, callback) {
  loadAllPresets(function(presets) {
    const preset = presets[presetId];
    
    if (!preset) {
      console.error('Preset not found:', presetId);
      return;
    }
    
    // Apply all settings from the preset
    chrome.storage.sync.set({
      workDuration: preset.settings.workDuration,
      breakDuration: preset.settings.breakDuration,
      intensityLevel: preset.settings.intensityLevel,
      soundEnabled: preset.settings.soundEnabled,
      dailyGoal: preset.settings.dailyGoal,
      blockMode: preset.settings.blockMode,
      blockedSites: preset.settings.blockedSites,
      activePreset: presetId
    }, function() {
      // Update timer if not running
      chrome.runtime.sendMessage({ action: 'updateDurations' });
      
      if (callback) callback(preset);
    });
  });
}

// Save custom preset
function saveCustomPreset(presetData, callback) {
  chrome.storage.sync.get(['customPresets'], function(data) {
    const customPresets = data.customPresets || {};
    
    // Generate ID if not provided
    if (!presetData.id) {
      presetData.id = 'custom_' + Date.now();
    }
    
    customPresets[presetData.id] = presetData;
    
    chrome.storage.sync.set({ customPresets: customPresets }, function() {
      if (callback) callback(presetData);
    });
  });
}

// Delete custom preset
function deleteCustomPreset(presetId, callback) {
  chrome.storage.sync.get(['customPresets'], function(data) {
    const customPresets = data.customPresets || {};
    
    if (customPresets[presetId]) {
      delete customPresets[presetId];
      chrome.storage.sync.set({ customPresets: customPresets }, function() {
        if (callback) callback();
      });
    }
  });
}

// Get current preset
function getCurrentPreset(callback) {
  chrome.storage.sync.get(['activePreset'], function(data) {
    if (callback) callback(data.activePreset);
  });
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    DEFAULT_PRESETS,
    loadAllPresets,
    applyPreset,
    saveCustomPreset,
    deleteCustomPreset,
    getCurrentPreset
  };
}


