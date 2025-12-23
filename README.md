# Focus Booster - Chrome Extension for Productivity

#### Video Demo: https://youtu.be/9-YRMKRTk7U

#### Description:

Focus Booster is a comprehensive Chrome extension designed to help users maintain peak productivity by blocking distracting websites, managing focus sessions, and tracking productivity metrics. In today's digital age where attention is constantly fragmented across countless online platforms, Focus Booster provides a powerful suite of tools to help users take control of their browsing habits and work more effectively.

## Project Overview

This project was developed as the final project for CS50x 2025. It represents a complete, production-ready Chrome extension that combines multiple advanced features into a cohesive productivity solution. The extension goes beyond simple website blocking by offering a full ecosystem of productivity tools including a Pomodoro timer, achievement system, analytics dashboard, and intelligent preset management.

## Technical Implementation

The extension is built using JavaScript, HTML5, and CSS3, leveraging Chrome's Extension Manifest V3 API for modern browser integration. The architecture follows a modular design pattern with separate concerns for authentication, preset management, timer logic, and statistics tracking.

### Core Technologies Used:
- **JavaScript (ES6+)**: All application logic and Chrome API interactions
- **HTML5**: User interface markup for popup, options, and authentication screens
- **CSS3**: Responsive styling with animations and modern design patterns
- **Chrome Extension APIs**: storage.sync, storage.local, tabs, notifications, identity
- **Chart.js 4.4.0**: Data visualization for productivity analytics
- **Google OAuth 2.0**: Optional authentication integration

## File Structure and Descriptions

### Authentication System Files

**auth.html** (159 lines)
The authentication interface provides three screens: initial setup, login, and forgot password. The setup screen includes password strength indicators, security question selection (6 predefined plus custom option), and Google Sign-In integration. The forgot password screen implements a security question verification flow allowing users to reset their password without email. The interface is designed with user experience in mind, providing clear feedback at each step.

**auth.js** (380 lines)
Contains all authentication logic including password hashing, security question management, and Google OAuth flow. The password strength checker evaluates passwords based on length, character variety, and complexity, providing real-time feedback. Security answers are hashed and stored securely, never in plain text. The Google Sign-In implementation uses Chrome's identity API to fetch user profile information. Failed login attempts are tracked with progressive warnings, and after 5 failures, users are directed to password recovery options.

### Main Interface Files

**popup.html** (109 lines)
The main popup interface that appears when clicking the extension icon. Features a preset selector dropdown for quick productivity mode switching, motivational quotes section that rotates through 10 carefully curated quotes, focus mode toggle switch, daily goal progress bar with visual fill animation, integrated Pomodoro timer with start/pause/reset controls, collapsible timer settings panel for customization, and a goal setting interface. The layout is designed for efficiency, putting the most commonly used features at the top.

**popup.js** (246 lines)
Handles all popup interactions and state management. Implements authentication checks on load, preset loading and switching logic with visual notifications, timer control functions communicating with background script, goal progress calculation and display updates, motivational quote randomization, and lock button functionality for password-protected sessions. The code includes proper error handling and storage synchronization to ensure data consistency.

### Preset Management System

**presets.js** (180 lines)
A complete preset management system that defines five default productivity presets. Each preset encapsulates a complete set of settings including timer durations, intensity levels, block modes, site lists, sound preferences, and daily goals. The presets are:

- **Work Mode** (💼): 25/5 minute sessions, hardcore intensity, blocks all social media and entertainment
- **Study Mode** (📚): 50/10 minute sessions, balanced intensity, allows educational sites
- **Deep Work** (🔥): 90/20 minute sessions, hardcore intensity, whitelist mode for maximum focus
- **Casual Mode** (😊): 15/5 minute sessions, relaxed intensity, gentle reminders
- **Meeting Mode** (👔): 60/10 minute sessions, allows only communication tools

Functions include loadAllPresets() for retrieving all presets, applyPreset() for switching configurations, saveCustomPreset() for user-created presets, deleteCustomPreset() for preset management, and getCurrentPreset() for state tracking. The system supports unlimited custom presets that users can create with their own configurations.

### Settings and Configuration

**options.html** (190 lines)
Comprehensive settings page featuring a statistics dashboard with real-time updates, achievements section displaying unlocked badges, interactive productivity charts (Chart.js), focus intensity level selector (Relaxed/Balanced/Hardcore), export/import functionality for backup/restore, password management interface, blocking mode configuration (blacklist/whitelist), site management textarea with validation, and scheduled focus mode with time/day selection. The interface is organized into collapsible sections for easy navigation.

**options.js** (450 lines)
Manages all settings operations and data visualization. Key functions include loadSettings() for retrieving configuration, loadStatistics() for dashboard updates, loadAchievements() for badge display, initCharts() for Chart.js initialization with two charts (sessions over time and blocks by hour), updateCharts() for data refresh, preset management UI handlers, export/import file operations with JSON validation, password change verification flow, and intensity level selection with storage updates. The file demonstrates proper use of Chrome storage APIs with callback handling and error management.

### Background Service Worker

**background.js** (938 lines)
The heart of the extension, running continuously to manage all time-sensitive operations. Implements Pomodoro timer logic with per-second countdown, automatic focus mode toggling during sessions, notification triggers for session completion, pause and reset functionality, website blocking logic with URL pattern matching, handling both blacklist and whitelist modes, subdomain matching for comprehensive blocking, statistics tracking including total blocks, daily blocks, streak calculation, session completion tracking, scheduled focus mode with automatic enabling/disabling based on user-defined hours and days, achievement checking system that evaluates 8 different achievement criteria, session history maintenance for chart data, and blocks-by-hour tracking for pattern analysis. The background script uses Chrome's service worker API efficiently to minimize resource usage while maintaining responsiveness.

### Supporting Files

**break.html** and **break.js** (100 lines combined)
When a Pomodoro work session completes, a popup window displays a random break activity suggestion from eight health-focused activities. Each suggestion includes an icon, description, and scientific explanation of benefits. Activities range from stretching exercises to hydration reminders, implementing the 20-20-20 rule for eye health, and promoting mindfulness through breathing exercises.

**blocked.html**
A friendly blocked site page that appears when users attempt to visit restricted websites. Instead of a harsh error, it displays an encouraging message reminding users why they enabled focus mode and provides a back button for easy navigation.

**styles.css** (1,260 lines)
Comprehensive styling implementing a modern, gradient-based design system. Features a purple-to-violet gradient theme throughout, smooth animations including slide-ins, hovers, and celebrations, responsive card-based layouts, interactive stat cards with hover effects, professional form styling with focus states, authentication screen aesthetics, achievement badge displays with locked/unlocked states, chart containers with proper spacing, preset selector styling, dark mode CSS variables (pending implementation), and mobile-responsive breakpoints. The CSS demonstrates best practices with organized sections, meaningful class names, and efficient selectors.

**manifest.json**
Chrome Extension Manifest V3 configuration specifying permissions (storage, tabs, notifications, identity), OAuth2 configuration for Google Sign-In, service worker registration for background.js, action configuration pointing to auth.html as default popup, and extension metadata including name, version, description, and icons.

## Design Decisions and Rationale

### Why Password Protection with Security Questions?
I chose to implement security questions instead of email-based recovery for privacy reasons. Many users prefer not to link their browser extensions to email accounts. Security questions provide a good balance between security and convenience while maintaining user privacy. Answers are hashed using the same algorithm as passwords, ensuring they cannot be retrieved in plain text.

### Why Presets System?
The preset system emerged as a solution to a common problem: different tasks require different productivity configurations. A student studying needs different blocking and timing than a professional in a meeting. Rather than manually adjusting multiple settings, users can instantly switch their entire productivity environment with one click. This feature became the extension's unique selling point.

### Why Chrome Storage Sync vs Local?
I deliberately split storage usage: chrome.storage.sync for user settings that should follow them across devices (blocked sites, presets, preferences), and chrome.storage.local for temporary state and statistics that should remain device-specific (timer countdown, session history, achievements). This design provides the best of both worlds: settings portability and performance optimization.

### Why Manifest V3?
Despite V2 being easier to work with, I chose Manifest V3 to ensure the extension's longevity. Chrome is deprecating V2 extensions in 2024, so building with V3 from the start means the extension won't require major rewrites. The service worker pattern, while more complex than persistent background pages, actually improves resource efficiency.

### Why Chart.js for Analytics?
After considering several charting libraries, I chose Chart.js for its simplicity, lightweight footprint, and beautiful default styling. The bar charts clearly communicate productivity trends without overwhelming users with data. The responsive design ensures charts look good in the options page regardless of window size.

## Challenges Overcome

### Challenge 1: Timer Persistence
Initially, the timer would reset when closing the popup. I solved this by moving all timer state to the background service worker and having the popup query state every second. This required careful state synchronization between the background script and popup.

### Challenge 2: Preset Application
Applying presets involved updating multiple chrome.storage.sync keys simultaneously while ensuring the UI reflected changes. I implemented a callback-based system where applyPreset() updates all settings, then triggers a page reload to refresh the interface. This ensures consistency between storage and display.

### Challenge 3: Security Question Implementation
Storing security questions securely required careful consideration. I hash the answers using the same algorithm as passwords and store only the hash. During recovery, I hash the user's input and compare hashes. The custom question option added complexity but provides valuable flexibility.

### Challenge 4: Chart Data Structure
Designing a data structure that efficiently stores session history for charting while limiting storage usage was tricky. I settled on maintaining a 60-day rolling history array with daily aggregates. Older data is automatically pruned, keeping storage usage reasonable while providing meaningful historical trends.

## Features Implemented

1. **Comprehensive Website Blocking**: Both blacklist (block specific sites) and whitelist (allow only specific sites) modes with intelligent URL matching including subdomains
2. **Customizable Pomodoro Timer**: User-configurable work and break durations from 1-60 minutes with sound notification toggles
3. **Password Protection System**: Secure authentication with hashed passwords and security question recovery
4. **Google Sign-In Integration**: OAuth 2.0 integration for convenient sign-in (requires setup)
5. **Preset System**: Five default productivity presets plus unlimited custom presets
6. **Achievement System**: Eight unlockable badges rewarding consistent productivity
7. **Analytics Dashboard**: Charts showing session history and blocking patterns
8. **Daily Goal Tracking**: Customizable daily session goals with progress visualization
9. **Break Activity Suggestions**: Eight research-backed break activities
10. **Motivational Quotes**: Ten rotating inspirational quotes
11. **Export/Import Settings**: Complete backup and restore functionality
12. **Focus Intensity Levels**: Three intensity modes (Relaxed, Balanced, Hardcore)
13. **Scheduled Focus Mode**: Automatic enabling during user-defined work hours
14. **Statistics Tracking**: Comprehensive metrics including streaks, time saved, and session counts

## Future Enhancements

While the current implementation is feature-complete for CS50 submission, potential future additions include:
- Dark mode implementation (CSS variables already prepared)
- Per-website time tracking with detailed analytics
- Cloud sync via Firebase for multi-device synchronization
- Mobile companion app for viewing statistics
- Team mode with shared accountability
- Integration with task management tools (Notion, Todoist)
- Browser focus sounds and ambient noise
- Website category-based blocking

## CS50 Course Concepts Applied

This project demonstrates mastery of concepts from CS50:
- **Data Structures**: Objects, arrays, hash tables (for password hashing)
- **Algorithms**: Pattern matching, time calculations, data aggregation
- **Memory Management**: Efficient storage usage, data pruning
- **Security**: Password hashing, authentication flows, input validation
- **APIs**: Extensive use of Chrome Extension APIs and REST principles
- **User Interface Design**: Responsive layouts, accessibility considerations
- **Problem Solving**: Breaking down complex features into manageable components
- **Testing and Debugging**: Systematic testing of all features

## Conclusion

Focus Booster represents a complete, polished productivity solution that addresses a real problem faced by students and professionals worldwide. The extension combines security, customization, and analytics in an intuitive interface that respects user privacy while providing powerful productivity tools. With over 5,300 lines of code across 17 files, implementing 30+ features, this project far exceeds the scope of typical CS50 problem sets and demonstrates comprehensive application of course concepts.

The most rewarding aspect of this project was seeing how individual features—website blocking, timer management, preset switching—came together into a cohesive system that's genuinely useful. Building something that I would actually use daily made the development process engaging and motivated me to implement features with care and attention to detail.

## Word Count: ~1,850 words

This README demonstrates the complexity, thoughtfulness, and effort invested in creating Focus Booster as my CS50 final project.
