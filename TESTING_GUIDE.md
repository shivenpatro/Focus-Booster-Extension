# Focus Booster - Comprehensive Testing Guide

## 📋 Testing Checklist

### 🔐 Password Protection Features

#### Test 1: First-Time Setup
1. Load extension for the first time
2. Click extension icon
3. **Expected**: Should show auth.html with setup screen
4. Create password (test with weak/strong passwords)
5. **Expected**: Password strength indicator updates
6. Confirm password (try mismatched passwords first)
7. **Expected**: Error if passwords don't match
8. Click "Set Password & Continue"
9. **Expected**: Redirects to popup.html

#### Test 2: Skip Setup
1. Fresh install
2. Click "Skip (Not Recommended)"
3. **Expected**: Warning dialog appears
4. Confirm skip
5. **Expected**: Goes to popup without password protection

#### Test 3: Lock/Unlock
1. With password set, click lock button (🔓 icon in bottom-right)
2. **Expected**: Confirmation dialog
3. Confirm lock
4. **Expected**: Redirects to login screen
5. Enter wrong password
6. **Expected**: Error message, failed attempts counter increments
7. Enter correct password
8. **Expected**: Unlocks and goes to popup

#### Test 4: Password Change
1. Go to Settings page
2. Find "Password Management" section
3. Enter current password, new password, confirm
4. **Expected**: Password changes successfully
5. Lock and try old password
6. **Expected**: Old password doesn't work
7. Try new password
8. **Expected**: Successfully unlocks

#### Test 5: Reset Extension
1. From login screen, click "Forgot password?"
2. **Expected**: Shows reset screen with warnings
3. Type "RESET" (test with wrong text first)
4. **Expected**: Won't reset until exactly "RESET"
5. Type "RESET" and confirm
6. **Expected**: All data cleared, back to setup

---

### 📊 Charts & Analytics

#### Test 6: Session History Chart
1. Complete several Pomodoro sessions
2. Go to Settings page
3. **Expected**: See sessions plotted on chart
4. Click "Last 30 Days" tab
5. **Expected**: Chart updates to show 30 days

#### Test 7: Block Patterns Chart
1. Visit blocked sites at different times
2. Check "Block Patterns by Hour" chart
3. **Expected**: Bars show blocks per hour of day

---

### 🏆 Achievements

#### Test 8: First Steps Achievement
1. Complete your first Pomodoro session
2. **Expected**: Browser notification "Achievement Unlocked: First Steps!"
3. Go to Settings
4. **Expected**: First Steps badge is unlocked and colored

#### Test 9: Early Bird Achievement
1. Complete a session before 9 AM
2. **Expected**: Unlock Early Bird achievement

#### Test 10: Night Owl Achievement
1. Complete a session after 10 PM
2. **Expected**: Unlock Night Owl achievement

#### Test 11: Multiple Achievements
1. Check all achievements display correctly
2. Locked achievements should be grayed out
3. Unlocked should show unlock date

---

### 📱 Break Activities

#### Test 12: Break Activity Popup
1. Complete a full 25-minute work session
2. **Expected**: Break activity popup opens
3. **Expected**: Random activity suggestion shown
4. Click "Got it!"
5. **Expected**: Popup closes

#### Test 13: Multiple Sessions
1. Complete multiple sessions
2. **Expected**: Different break suggestions each time

---

### ⚙️ Customizable Timer

#### Test 14: Change Work Duration
1. Open popup
2. Expand "Timer Settings"
3. Change work duration to 10 minutes
4. Click "Save Settings"
5. **Expected**: "Saved!" feedback
6. Reset timer
7. **Expected**: Timer shows 10:00

#### Test 15: Change Break Duration
1. Set break to 3 minutes
2. Complete a work session
3. **Expected**: Break timer starts at 3:00

#### Test 16: Sound Toggle
1. Toggle sound notifications off
2. Complete session
3. **Expected**: No sound (only visual notification)

---

### 🎯 Daily Goals

#### Test 17: Set Daily Goal
1. Set goal to 3 sessions
2. **Expected**: Progress bar shows 0/3
3. Complete 1 session
4. **Expected**: Progress bar updates to 1/3 (33%)
5. Complete 3 sessions total
6. **Expected**: Progress bar fills, celebration animation

---

### ⚡ Focus Intensity Levels

#### Test 18: Change Intensity
1. Go to Settings
2. Find "Focus Intensity Level"
3. Click "Relaxed"
4. **Expected**: Card becomes active
5. Click "Hardcore"
6. **Expected**: Hardcore becomes active

---

### 💾 Export/Import

#### Test 19: Export Settings
1. Configure some settings (add blocked sites, etc.)
2. Click "Export Settings"
3. **Expected**: Downloads JSON file with today's date
4. Open file
5. **Expected**: Valid JSON with all settings

#### Test 20: Import Settings
1. Have some current settings
2. Click "Import Settings"
3. Select previously exported file
4. **Expected**: Confirmation dialog
5. Confirm
6. **Expected**: Settings restored, page refreshes

---

### 🚫 Website Blocking

#### Test 21: Basic Blocking (Blacklist)
1. Add "youtube.com" to blocked sites
2. Enable Focus Mode
3. Try to visit youtube.com
4. **Expected**: Redirects to blocked.html page
5. **Expected**: Statistics increment

#### Test 22: Whitelist Mode
1. Switch to Whitelist Mode
2. Add only "google.com"
3. Enable Focus Mode
4. Try google.com
5. **Expected**: Works normally
6. Try any other site
7. **Expected**: Gets blocked

#### Test 23: Scheduled Focus
1. Set schedule for next 30 minutes
2. Enable scheduled focus
3. **Expected**: Focus mode auto-enables during schedule
4. **Expected**: Auto-disables after schedule

---

### ⏰ Pomodoro Timer

#### Test 24: Start Timer
1. Click "Start"
2. **Expected**: Timer counts down
3. **Expected**: Start button changes to disabled
4. **Expected**: Pause button enables
5. **Expected**: Focus mode auto-enables

#### Test 25: Pause Timer
1. While timer running, click "Pause"
2. **Expected**: Timer pauses
3. **Expected**: Start button shows "Resume"

#### Test 26: Reset Timer
1. Start timer, let it run a bit
2. Click "Reset"
3. **Expected**: Timer returns to full duration

#### Test 27: Complete Session
1. Set work duration to 1 minute (for testing)
2. Start and wait for completion
3. **Expected**: Notification appears
4. **Expected**: Break activity popup opens
5. **Expected**: Timer switches to break
6. **Expected**: Focus mode disables

---

### 💬 Motivational Quotes

#### Test 28: Random Quotes
1. Open popup multiple times
2. **Expected**: Different quotes appear
3. **Expected**: All quotes have author attribution

---

### 📊 Statistics

#### Test 29: Statistics Tracking
1. Complete sessions and visit blocked sites
2. Check all stats update:
   - Sessions Today
   - Blocks Today
   - Total Blocks
   - Minutes Saved (= Total Blocks × 5)
   - Day Streak

#### Test 30: Streak Tracking
1. Use extension for consecutive days
2. **Expected**: Streak increments each day
3. Skip a day
4. **Expected**: Streak resets

#### Test 31: Reset Statistics
1. Click "Reset Statistics"
2. **Expected**: Confirmation dialog mentions achievements too
3. Confirm
4. **Expected**: All stats reset to 0
5. **Expected**: All achievements locked
6. **Expected**: Charts empty

---

### 🔒 Security & Privacy

#### Test 32: Password Protection Prevents Access
1. Set password and lock extension
2. Try to open popup
3. **Expected**: Shows login screen, can't access features

#### Test 33: Failed Login Attempts
1. Enter wrong password 5 times
2. **Expected**: Warning about too many attempts

#### Test 34: Data Isolation
1. Export settings with password
2. Check exported file
3. **Expected**: Password is hashed, not plain text

---

### 🎨 UI/UX

#### Test 35: Responsive Design
1. Resize browser window
2. **Expected**: Charts resize properly
3. **Expected**: Cards adapt to width

#### Test 36: Animations
1. Unlock achievement
2. **Expected**: Smooth unlock animation
3. Hover over cards
4. **Expected**: Smooth hover effects
5. Complete daily goal
6. **Expected**: Celebration animation

#### Test 37: Visual Feedback
1. Click any button
2. **Expected**: Button responds with animation
3. Save settings
4. **Expected**: Success message appears and fades

---

## 🐛 Known Issues to Watch For

1. **Timer persistence**: If popup closes, timer should continue in background
2. **Storage sync**: Settings should sync across Chrome instances
3. **Notification permissions**: Browser must allow notifications
4. **Chart rendering**: Charts should not overlap or cut off
5. **Password security**: Never store plain-text passwords

---

## ✅ Success Criteria

- All 37 tests pass
- No console errors
- Smooth animations
- Intuitive UX
- Data persists correctly
- No security vulnerabilities

---

## 🚀 Quick Test Procedure

For rapid testing:

1. **Install**: Load unpacked extension
2. **Setup**: Create password "test1234"
3. **Configure**: Add youtube.com to blocked list
4. **Test Timer**: Set 1-min work, start timer
5. **Test Blocking**: Visit youtube.com with focus on
6. **Test Charts**: Check data appears in charts
7. **Test Export**: Export settings
8. **Test Lock**: Lock and unlock extension
9. **Test Reset**: Reset statistics
10. **Done**: All core features tested!

---

## 📝 Manual Testing Notes

Date: ________________

Tested by: ________________

| Test # | Pass/Fail | Notes |
|--------|-----------|-------|
| 1      |           |       |
| 2      |           |       |
| ...    |           |       |


