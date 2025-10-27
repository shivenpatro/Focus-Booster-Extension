# Focus Booster

#### Video Demo: https://youtu.be/example

#### Description:
Focus Booster is a comprehensive Google Chrome extension designed to help users maintain peak productivity by blocking access to distracting websites. In today's digital age, where attention is fragmented across countless online platforms, Focus Booster provides a powerful suite of tools to help users take control of their browsing habits and work more effectively.

The extension goes beyond simple website blocking by offering advanced features including a Pomodoro timer, detailed productivity statistics, scheduled focus modes, and flexible blocking strategies. Whether you're a student preparing for exams, a professional working on important projects, or anyone seeking to reduce digital distractions, Focus Booster adapts to your specific needs and workflow.

When Focus Mode is activated, the extension monitors all browser tabs and redirects attempts to visit blocked sites to a friendly reminder page. This gentle nudge helps users recognize their distraction patterns and return to productive work. The extension's flexibility allows users to choose between blocking specific problematic sites (blacklist mode) or restricting access to everything except essential work sites (whitelist mode).

## Project Structure

### 1. manifest.json
This is the core configuration file for the Chrome extension. It defines the extension's identity, required permissions, and entry points. The manifest uses version 3 (the latest Chrome extension standard) and specifies permissions for storage (to save user settings), tabs (to monitor and redirect), activeTab (for current tab access), and notifications (for Pomodoro timer alerts). It also defines the popup interface, options page, background service worker, and icon assets.

### 2. popup.html
This file creates the user interface for the extension's popup window that appears when users click the extension icon. It features a toggle switch for quickly enabling or disabling Focus Mode, an integrated Pomodoro timer display with start, pause, and reset controls, and a link to access the full settings page. The popup provides instant access to the most commonly used features without opening a full tab.

### 3. popup.js
This JavaScript file powers the popup's interactive elements. It manages the Focus Mode toggle state, communicates with Chrome's storage API to persist user preferences, and handles the Pomodoro timer display by synchronizing with the background script. The timer updates every second to show accurate countdown values. This file includes the required AI citation comment as per CS50's academic honesty policy for the final project.

### 4. options.html
This comprehensive settings page provides the full configuration interface for the extension. It displays a real-time statistics dashboard showing blocked attempts, time saved, and productivity streaks. Users can choose between blacklist and whitelist blocking modes, manage their list of blocked or allowed websites, and configure scheduled focus mode with specific work hours and active days. The interface is organized into clear sections for easy navigation and configuration.

### 5. options.js
This JavaScript file handles all settings management and statistics display. When the options page loads, it retrieves all saved settings from Chrome's storage and populates the interface accordingly. When users save changes, it processes their inputs, validates the data, and stores everything in Chrome's sync storage for cross-device synchronization. The statistics dashboard updates in real-time, and the interface dynamically adjusts based on selected blocking mode (showing "Blocked Sites" for blacklist mode or "Allowed Sites" for whitelist mode). This file includes the required AI citation comment.

### 6. background.js
This is the extension's brain, running continuously in the background as a service worker. It implements four major feature sets:

**Pomodoro Timer Management**: Controls a 25-minute work / 5-minute break cycle. When running, it counts down each second, automatically enables Focus Mode during work sessions, shows browser notifications when sessions complete, and handles start, pause, and reset commands from the popup.

**Statistics Tracking**: Monitors every blocked site attempt and increments counters. It tracks total blocks, daily blocks, maintains a streak counter for consecutive days of use, and calculates time saved (assuming 5 minutes saved per blocked distraction).

**Scheduled Focus Mode**: Checks the current time every minute and automatically enables or disables Focus Mode based on user-configured work hours and active days. This allows users to set a schedule once and have the extension automatically manage their focus periods.

**Website Blocking Logic**: Listens for tab updates and checks URLs against the configured blocklist or whitelist. It handles both blacklist mode (blocking specific sites) and whitelist mode (blocking everything except allowed sites). The URL matching is sophisticated, handling various formats including full URLs with protocols, domains with and without "www", and subdomain matching. When a block occurs, it redirects to the blocked page and increments statistics. This file includes the required AI citation comment.

### 7. blocked.html
This simple but effective page displays when users attempt to visit a blocked website. Instead of showing a harsh error, it provides a friendly reminder with an encouraging message to return to focus. It includes a back button that uses JavaScript to navigate to the previous page, making it easy for users to recover and continue working.

### 8. styles.css
This comprehensive stylesheet provides consistent, modern styling across all extension interfaces. It includes more than five different CSS selectors as required by CS50: body selector for overall typography, .container class for layout, heading element selectors (h1, h2), button element selector, button:hover pseudo-class, and many more specialized selectors for timer display, statistics cards, toggle switches, radio buttons, checkboxes, and form inputs. The design uses a clean blue and gray color scheme, rounded corners, subtle shadows, and smooth transitions for a professional appearance that integrates well with Chrome's interface.

### 9. icons/ (directory)
Contains three icon sizes (16x16, 48x48, 128x128 pixels) required by Chrome extensions for different display contexts including the toolbar, extension management page, and Chrome Web Store.

## Design Choices

Several important design decisions significantly enhanced the functionality and user experience of Focus Booster:

### 1. Chrome Storage Sync vs Local
I made a strategic choice to use `chrome.storage.sync` for user settings (blocked sites, schedules, preferences) and `chrome.storage.local` for temporary state (timer countdown, statistics). Sync storage ensures that a user's configuration automatically synchronizes across all devices where they're logged into Chrome, providing a seamless experience. Local storage is used for data that should remain device-specific or changes frequently (like the timer countdown), which improves performance and reduces sync overhead.

### 2. Background Service Worker Pattern
The background script uses Chrome Extension Manifest V3's service worker model, which is more efficient than the older persistent background pages. It leverages the `chrome.tabs.onUpdated` listener, which only triggers when tab status changes rather than constantly polling. This event-driven approach significantly reduces resource consumption while maintaining responsive blocking.

### 3. Pomodoro Timer Integration
Rather than just blocking sites, I integrated a full Pomodoro timer that automatically enables Focus Mode during 25-minute work sessions and disables it during 5-minute breaks. This creates a natural work rhythm and reduces the friction of manually toggling focus mode. The timer runs in the background service worker to ensure it continues even when the popup is closed, and it syncs state to storage so the display always shows accurate time remaining.

### 4. Dual Blocking Modes
The extension supports both blacklist mode (block specific sites) and whitelist mode (block everything except specific sites). Whitelist mode is particularly powerful for users who need extreme focus and want to restrict themselves to only essential work tools. The background script handles both modes elegantly with the same URL matching logic but inverted conditions.

### 5. URL Matching Flexibility
The blocking logic handles various URL formats gracefully. Users can enter "youtube.com", "www.youtube.com", or "https://youtube.com/" and all formats work correctly. The code extracts the hostname, normalizes it by removing "www.", and compares domains while also checking subdomains. This means blocking "youtube.com" also blocks "music.youtube.com" and "m.youtube.com", which prevents users from bypassing blocks through subdomains.

### 6. Scheduled Automation
The scheduled focus mode feature allows users to define work hours (e.g., 9 AM to 5 PM) and active days (e.g., Monday through Friday). The extension automatically enables Focus Mode during these hours without requiring manual intervention. This automation helps users maintain consistent focus habits and reduces decision fatigue about when to enable blocking.

### 7. Statistics and Gamification
Tracking blocked attempts, time saved, and consecutive day streaks adds a gamification element that motivates continued use. The "time saved" metric (5 minutes per block) provides concrete feedback about the extension's impact. The streak counter encourages daily usage, similar to successful habit-tracking apps. Statistics are displayed prominently in the options page and update in real-time.

### 8. Browser Notifications
When Pomodoro timer sessions complete, the extension shows browser notifications to alert users. This is essential because users often have the popup closed, and the notification ensures they know when to take breaks or return to work. The notifications use Chrome's native notification system for consistency with the operating system's notification style.

### 9. User-Friendly Blocked Page
Rather than showing an error or blank page, the blocked page displays an encouraging message with the extension's branding and a simple back button. This maintains a positive user experience while still enforcing the block. The message reminds users why they enabled Focus Mode, reinforcing their commitment to productivity.

### 10. Responsive Settings Interface
The options page dynamically adjusts based on user selections. When whitelist mode is chosen, the labels change from "Blocked Websites" to "Allowed Websites" with updated instructions. When scheduled mode is enabled, time picker inputs appear. This contextual interface reduces confusion and makes the extension more intuitive.

### 11. Incremental Complexity
The extension's design follows a principle of progressive disclosure. Users can start with the simplest feature (toggle focus mode and block a few sites) and gradually adopt more advanced features (timer, scheduling, whitelist mode) as they become comfortable. Each feature works independently, so users aren't forced to use everything at once.

By implementing these design choices thoughtfully, Focus Booster provides a comprehensive productivity solution that adapts to various user needs and workflows. The extension balances power and simplicity, offering advanced features while maintaining an approachable interface that follows CS50's principles of clear, well-documented, and user-focused software design.

## Advanced Features

### 📈 Productivity Charts & Analytics
Focus Booster now includes comprehensive data visualization powered by Chart.js:

- **Weekly & Monthly Session Charts**: Interactive bar charts showing your completed focus sessions over the last 7 or 30 days. Switch between views with a single click to see trends and patterns in your productivity.
- **Block Patterns Analysis**: A 24-hour histogram showing when you're most likely to visit distracting sites. This reveals your distraction patterns by hour of day, helping you identify high-risk times and adjust your schedule accordingly.
- **Session History Tracking**: The extension maintains up to 60 days of history, recording both completed sessions and website blocks per day. This historical data powers the charts and enables trend analysis.

### 🏆 Achievement System
An engaging gamification system rewards consistent productivity with unlockable badges:

- **First Steps** 🌟: Complete your first focus session
- **Early Bird** 🌅: Complete a session before 9 AM
- **Night Owl** 🦉: Complete a session after 10 PM
- **Super Focused** 🔥: Complete 10 sessions in one day
- **Week Warrior** ⚔️: Maintain a 7-day streak
- **Consistency King** 📅: Complete sessions 7 days in a row
- **Month Master** 👑: Maintain a 30-day streak
- **Century Club** 💯: Complete 100 total sessions

Achievements are tracked with unlock dates, displayed with animated reveals, and preserved across sessions. They provide concrete milestones that motivate continued use and celebrate productivity achievements.

### 📱 Break Activity Suggestions
When a Pomodoro work session completes, Focus Booster opens a dedicated break activity window with wellness suggestions:

- **Varied Activities**: Random selection from 8 health-focused break activities including stretching, hydration, eye exercises, deep breathing, and more
- **Educational Context**: Each suggestion explains why the activity is beneficial for productivity and health
- **Gentle Reminders**: The popup appears automatically but can be dismissed easily, striking a balance between guidance and user autonomy

Activities include:
- 🧘 Stand up and stretch (improves circulation)
- 💧 Drink water (maintains cognitive function)
- 👀 20-20-20 rule for eyes (reduces eye strain)
- 🫁 Deep breathing exercises (reduces stress)
- 🚶 Short walks (boosts creativity)
- ☕ Healthy snacks (steady energy)
- 🎵 Calming music (improves mood)
- 📝 Reflect on progress (boosts motivation)

### ⚙️ Customizable Timer Durations
Users can now adjust Pomodoro settings to match their workflow:

- **Work Duration**: Customize work sessions from 1-60 minutes (default 25)
- **Break Duration**: Adjust break length from 1-30 minutes (default 5)
- **Sound Notifications**: Toggle audio alerts on/off for session completions
- **Persistent Settings**: All timer preferences sync across devices

The collapsible timer settings panel keeps the interface clean while providing easy access to customization.

### 🎯 Daily Goal Tracking
Set and track daily focus session goals with visual progress feedback:

- **Customizable Goals**: Set targets from 1-20 sessions per day (default 4)
- **Progress Bar**: Visual representation fills as you complete sessions
- **Goal Celebrations**: Animated celebration when daily goal is achieved
- **Motivational Push**: Seeing progress encourages completion of goals

### 💬 Motivational Quotes
The popup displays rotating inspirational quotes from productivity experts and thought leaders:

- 10 carefully curated quotes about focus and productivity
- Random selection on each popup open
- Quotes from Mark Twain, Bruce Lee, Tony Robbins, Tim Ferriss, and more
- Keeps the interface fresh and provides micro-moments of inspiration

### 10. break.html & break.js
These new files create the break activity suggestion feature. When a work session completes, a popup window displays a random wellness activity with an icon, description, and explanation of benefits. The JavaScript selects from a curated list of eight health-promoting break activities, making breaks more purposeful and beneficial.

## Technical Implementation Details

### Data Architecture
The extension now maintains rich historical data:
- `sessionHistory`: Array of `{date, sessions, blocks}` objects for the last 60 days
- `blocksByHour`: Object mapping hours (0-23) to block counts for pattern analysis
- `achievements`: Object tracking which achievements are unlocked
- `achievementDates`: ISO timestamps of when each achievement was earned

### Chart.js Integration
The options page loads Chart.js 4.4.0 from CDN and creates two responsive bar charts. The charts automatically update when new data is added and support switching between 7-day and 30-day views without page reload.

### Achievement Logic
The `checkAchievements()` function runs after every completed session, checking multiple conditions efficiently. It batches new achievement notifications and only triggers browser notifications for newly unlocked achievements, preventing spam.

### Break Activity Window
Uses `chrome.windows.create()` with type 'popup' to open a modal-style window that appears over other windows. The window auto-sizes to fit content and can be closed with a button or by closing the window directly.

This enhanced version of Focus Booster transforms it from a simple site blocker into a comprehensive productivity companion with analytics, gamification, and wellness features that support long-term focus habits.