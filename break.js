// Play notification sound using Web Audio API
function playCompletionSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Create a pleasant chime sound
    const playTone = (frequency, startTime, duration) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      
      // Envelope for pleasant sound
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };
    
    const now = audioContext.currentTime;
    
    // Play a pleasant three-tone chime (C5, E5, G5)
    playTone(523.25, now, 0.3);        // C5
    playTone(659.25, now + 0.15, 0.3); // E5
    playTone(783.99, now + 0.3, 0.5);  // G5
    
    console.log('[Break] Sound played successfully');
  } catch (e) {
    console.log('[Break] Could not play sound:', e);
  }
}

// Break activity suggestions
const breakActivities = [
  {
    icon: '🧘',
    activity: 'Stand up and stretch',
    reason: 'Stretching improves blood circulation and reduces muscle tension from sitting.'
  },
  {
    icon: '💧',
    activity: 'Drink a glass of water',
    reason: 'Staying hydrated improves cognitive function and energy levels.'
  },
  {
    icon: '👀',
    activity: 'Look 20 feet away for 20 seconds',
    reason: 'The 20-20-20 rule helps reduce eye strain from screen time.'
  },
  {
    icon: '🫁',
    activity: 'Take 5 deep breaths',
    reason: 'Deep breathing reduces stress and increases oxygen flow to your brain.'
  },
  {
    icon: '🚶',
    activity: 'Take a short walk',
    reason: 'Movement boosts creativity and helps clear your mind.'
  },
  {
    icon: '☕',
    activity: 'Make yourself a healthy snack',
    reason: 'Proper nutrition maintains steady energy throughout the day.'
  },
  {
    icon: '🎵',
    activity: 'Listen to a calming song',
    reason: 'Music can reduce stress and improve your mood.'
  },
  {
    icon: '📝',
    activity: 'Write down what you accomplished',
    reason: 'Reflecting on progress boosts motivation and satisfaction.'
  }
];

// Display random activity
function displayActivity() {
  const activity = breakActivities[Math.floor(Math.random() * breakActivities.length)];
  document.getElementById('activityIcon').textContent = activity.icon;
  document.getElementById('activityText').textContent = activity.activity;
  document.getElementById('activityReason').textContent = activity.reason;
}

// Close button handler
function closeBreakWindow() {
  // Get current window and close it
  chrome.windows.getCurrent(function(window) {
    chrome.windows.remove(window.id);
  });
}

document.addEventListener('DOMContentLoaded', function() {
  // Play completion sound immediately
  playCompletionSound();
  
  displayActivity();
  
  // Add click handler for close button
  const closeBtn = document.getElementById('closeBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeBreakWindow);
  }
});

