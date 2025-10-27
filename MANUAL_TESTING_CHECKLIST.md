# 🧪 Manual Testing Checklist - Focus Booster

## 📋 Pre-Testing Setup

### Step 1: Load Extension
```
1. Open Chrome
2. Go to chrome://extensions/
3. Enable "Developer mode" (top-right toggle)
4. Click "Load unpacked"
5. Select your extension folder
6. Extension should load successfully
```

**✅ Expected Result**: Extension appears with icon in toolbar

---

## 🔐 **FEATURE 1: Password Setup with Security Questions**

### Test 1.1: First-Time Setup
```
1. Click extension icon
2. Should show setup screen with "Welcome to Focus Booster"
```

**✅ Expected Result**: Setup screen appears

### Test 1.2: Password Strength Indicator
```
1. Type password "1234" in password field
2. Observe strength bar and text
3. Try "Test@1234"
4. Observe changes
```

**✅ Expected Results**:
- "1234" shows as "Weak" (red)
- "Test@1234" shows as "Good" or "Strong" (blue/green)
- Bar color and width change

### Test 1.3: Security Question Selection
```
1. Click security question dropdown
2. Select "What was the name of your first pet?"
3. Enter answer: "Fluffy"
4. Try selecting "Create your own question"
5. Verify custom question field appears
```

**✅ Expected Results**:
- Dropdown has 6 options
- "Custom" option shows text input
- Can enter custom question

### Test 1.4: Complete Setup
```
1. Enter password: "test1234"
2. Confirm password: "test1234"
3. Select security question: "In what city were you born?"
4. Enter answer: "Boston"
5. Click "Set Password & Continue"
```

**✅ Expected Result**: 
- Setup completes successfully
- Redirects to popup.html
- No errors in console (F12)

---

## 🔑 **FEATURE 2: Forgot Password / Password Recovery**

### Test 2.1: Access Forgot Password
```
1. Lock the extension (click lock button)
2. On login screen, click "Forgot password?"
```

**✅ Expected Result**: Shows forgot password screen with your security question

### Test 2.2: Wrong Answer
```
1. Enter wrong answer: "WrongCity"
2. Click "Verify Answer"
```

**✅ Expected Result**:
- Error message: "❌ Incorrect answer"
- Answer field clears
- Stays on same screen

### Test 2.3: Correct Answer
```
1. Enter correct answer: "Boston" (or whatever you set)
2. Click "Verify Answer"
```

**✅ Expected Result**:
- Answer field disables
- "Verify Answer" button hides
- New password section appears

### Test 2.4: Reset Password
```
1. Enter new password: "newpass123"
2. Confirm new password: "newpass123"
3. Click "Set New Password"
```

**✅ Expected Result**:
- Success alert: "✅ Password reset successfully!"
- Redirects to popup.html
- Extension is unlocked

### Test 2.5: Verify New Password Works
```
1. Lock extension again
2. Try old password "test1234"
3. Try new password "newpass123"
```

**✅ Expected Results**:
- Old password: Error "Incorrect password"
- New password: Successfully unlocks

### Test 2.6: "Can't Remember" Option
```
1. Go to forgot password screen
2. Click "I Can't Remember - Reset Everything"
3. Confirm dialog
```

**✅ Expected Result**: Goes to full reset screen (type "RESET" confirmation)

---

## 🔐 **FEATURE 3: Google Sign-In**

**⚠️ NOTE**: This requires Google OAuth setup in Google Cloud Console

### Test 3.1: Google Button Appears
```
1. Clear all data (reset extension)
2. Click extension icon
3. Look for Google Sign-In button on setup screen
```

**✅ Expected Result**: 
- Button shows with Google logo
- Text: "Sign In with Google"
- White background, gray text

### Test 3.2: Click Google Sign-In
```
1. Click "Sign In with Google" button
```

**✅ Expected Result** (if OAuth is set up):
- Google sign-in popup appears
- Can select Google account

**❌ Expected Result** (if OAuth NOT set up):
- Error alert: "Google Sign-In failed. Please use password setup instead."
- This is NORMAL without OAuth setup

---

## 🎯 **FEATURE 4: Presets System**

### Test 4.1: Preset Selector Appears
```
1. Open extension popup (unlock if needed)
2. Look at top of popup
```

**✅ Expected Result**:
- "🎯 Active Preset" label visible
- Dropdown selector present
- Options: Select a preset, Work Mode, Study Mode, Deep Work, Casual, Meeting

### Test 4.2: Select Work Mode Preset
```
1. Click preset dropdown
2. Select "💼 Work Mode"
3. Wait 1-2 seconds
```

**✅ Expected Results**:
- Green notification appears: "✅ 💼 Work Mode Applied!"
- Shows description: "Strict blocking for maximum productivity"
- Page reloads after 1 second
- Timer settings update to 25 min work / 5 min break

### Test 4.3: Verify Work Mode Settings Applied
```
1. After reload, expand "⚙️ Timer Settings"
2. Check work duration
3. Check break duration
4. Go to Settings page
5. Check intensity level
6. Check blocked sites
```

**✅ Expected Results**:
- Work duration: 25 minutes
- Break duration: 5 minutes
- Intensity: Hardcore (🔥 highlighted)
- Blocked sites include: facebook.com, twitter.com, youtube.com, etc.
- Daily goal: 8 sessions

### Test 4.4: Test Different Presets

**Study Mode:**
```
1. Select "📚 Study Mode"
2. Verify notification appears
3. Check settings after reload
```
**Expected:**
- Work: 50 min, Break: 10 min
- Intensity: Balanced
- Goal: 6 sessions

**Deep Work:**
```
1. Select "🔥 Deep Work"
2. Verify settings
```
**Expected:**
- Work: 90 min, Break: 20 min
- Intensity: Hardcore
- Goal: 4 sessions
- Block mode: WHITELIST (only allows specific sites)

**Casual Mode:**
```
1. Select "😊 Casual Mode"
2. Verify settings
```
**Expected:**
- Work: 15 min, Break: 5 min
- Intensity: Relaxed
- Goal: 4 sessions

**Meeting Mode:**
```
1. Select "👔 Meeting Mode"
2. Verify settings
```
**Expected:**
- Work: 60 min, Break: 10 min
- Intensity: Hardcore
- Whitelist mode with communication tools

### Test 4.5: Preset Persistence
```
1. Select "💼 Work Mode"
2. Close popup
3. Reopen popup
4. Check dropdown
```

**✅ Expected Result**: Dropdown still shows "Work Mode" selected

### Test 4.6: Preset Quick Switch
```
1. Select Work Mode
2. Start a timer session
3. While timer running, switch to Casual Mode
4. Check if timer resets to new duration
```

**✅ Expected Result**: Timer resets to Casual Mode duration (15 min)

---

## 🧩 **INTEGRATION TESTS: All Features Together**

### Integration Test 1: Complete User Journey
```
1. Reset extension completely
2. Set up password with security question
3. Select Study Mode preset
4. Configure 2-3 blocked sites
5. Start Pomodoro timer
6. Lock extension
7. Unlock with password
8. Switch to Work Mode preset
9. Verify all settings changed
```

**✅ Expected Result**: Everything works smoothly, no errors

### Integration Test 2: Password + Presets
```
1. Lock extension
2. Try to access settings page directly
3. Verify it redirects to login
4. Unlock
5. Change preset
6. Lock again
7. Unlock and verify preset is still active
```

**✅ Expected Result**: Password protection persists across preset changes

---

## 🚨 **ERROR SCENARIOS TO TEST**

### Error Test 1: Mismatched Passwords
```
Setup screen:
1. Password: "test123"
2. Confirm: "test456"
3. Click setup
```
**✅ Expected**: Alert "Passwords do not match!"

### Error Test 2: No Security Question
```
Setup screen:
1. Enter password
2. Don't select security question
3. Click setup
```
**✅ Expected**: Alert "Please select a security question"

### Error Test 3: No Security Answer
```
Setup screen:
1. Select security question
2. Leave answer empty
3. Click setup
```
**✅ Expected**: Alert "Please provide an answer"

### Error Test 4: Multiple Failed Logins
```
Login screen:
1. Enter wrong password 5 times
2. Check error message
```
**✅ Expected**: 
- Failed attempts counter increments
- After 5 attempts: "Too many failed attempts! Please reset the extension."

---

## ✅ **PREVIOUS FEATURES STILL WORK**

### Quick Verification Tests:

**Pomodoro Timer:**
```
1. Click Start
2. Timer counts down
3. Pause works
4. Reset works
```

**Website Blocking:**
```
1. Add youtube.com to blocked sites
2. Enable focus mode
3. Try to visit youtube.com
4. Should redirect to blocked page
```

**Achievements:**
```
1. Complete a session
2. Go to settings
3. Check achievements section
4. "First Steps" should be unlocked
```

**Charts:**
```
1. Go to settings
2. Scroll to charts
3. See session history chart
4. See blocks by hour chart
```

**Export/Import:**
```
1. Go to settings
2. Click "Export Settings"
3. File downloads
4. Click "Import Settings"
5. Select file
6. Settings restore
```

---

## 📊 **TESTING RESULTS TABLE**

Use this table to track your testing:

| Feature | Test | Pass/Fail | Notes |
|---------|------|-----------|-------|
| Password Setup | Strength indicator | ☐ | |
| Password Setup | Security questions | ☐ | |
| Password Setup | Complete setup | ☐ | |
| Forgot Password | Access screen | ☐ | |
| Forgot Password | Wrong answer | ☐ | |
| Forgot Password | Correct answer | ☐ | |
| Forgot Password | Reset password | ☐ | |
| Forgot Password | New password works | ☐ | |
| Google Sign-In | Button appears | ☐ | |
| Google Sign-In | Click action | ☐ | OAuth needed |
| Presets | Selector appears | ☐ | |
| Presets | Work Mode applies | ☐ | |
| Presets | Study Mode applies | ☐ | |
| Presets | Deep Work applies | ☐ | |
| Presets | Casual applies | ☐ | |
| Presets | Meeting applies | ☐ | |
| Presets | Settings persist | ☐ | |
| Presets | Notification shows | ☐ | |
| Integration | Full user journey | ☐ | |
| Integration | Password + Presets | ☐ | |
| Previous | Timer works | ☐ | |
| Previous | Blocking works | ☐ | |
| Previous | Achievements work | ☐ | |
| Previous | Charts work | ☐ | |
| Previous | Export/Import works | ☐ | |

---

## 🐛 **KNOWN ISSUES & LIMITATIONS**

### Google Sign-In:
- **Requires OAuth setup** in Google Cloud Console
- Without it, button shows but clicking shows error
- This is expected and OK for testing

### Presets:
- Custom preset creation UI not yet built
- Can only use 5 default presets currently
- Custom preset backend is ready, just needs UI

### What to Check in Console (F12):
- No JavaScript errors
- No failed network requests
- No storage errors

---

## 📝 **TESTING TIPS**

1. **Keep Console Open (F12)** - Watch for errors
2. **Test in Order** - Follow the checklist sequentially
3. **Use Real Data** - Don't use "test" for everything
4. **Try Edge Cases** - Wrong passwords, empty fields, etc.
5. **Check Persistence** - Close/reopen popup between tests
6. **Clear Storage** - To restart testing:
   - Go to chrome://extensions/
   - Click "Details" on your extension
   - Click "Clear storage"
   - Reload extension

---

## 🎯 **SUCCESS CRITERIA**

✅ **ALL CRITICAL TESTS MUST PASS:**
1. Password setup works
2. Password recovery works
3. Presets switch correctly
4. All settings apply from presets
5. No console errors
6. Previous features still work

✅ **ACCEPTABLE ISSUES:**
1. Google Sign-In requires OAuth (expected)
2. Custom presets UI missing (coming next)

---

## 📞 **IF SOMETHING FAILS**

### Quick Debugging Steps:

**Issue: Setup screen doesn't appear**
- Check manifest.json has "default_popup": "auth.html"
- Reload extension
- Clear storage and try again

**Issue: Presets don't apply**
- Check console for errors
- Verify presets.js is loaded
- Check chrome.storage.sync permissions

**Issue: Password recovery doesn't work**
- Verify security question was saved
- Check console for storage errors
- Try with different browser profile

**Issue: Nothing loads**
- Check all files are present
- Verify no syntax errors (we checked, but double-check)
- Reload extension completely

---

## ✨ **READY TO TEST!**

1. **Start with Password Setup**
2. **Test Forgot Password**
3. **Test All 5 Presets**
4. **Verify Integration**
5. **Check Previous Features**

**Expected Time**: 15-20 minutes for complete testing

**Report back with**:
- Which tests passed ✅
- Which tests failed ❌
- Any errors you see
- Any unexpected behavior

**Good luck! 🚀**


