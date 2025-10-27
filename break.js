// This file was generated with the assistance of an AI tool, as permitted for the CS50 Final Project.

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

document.addEventListener('DOMContentLoaded', displayActivity);

