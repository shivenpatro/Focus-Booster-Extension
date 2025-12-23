// Variables
var selectedMinutes = 10;
var blockedUrl = null;

// Determine mode from URL parameter
function getMode() {
  var urlParams = new URLSearchParams(window.location.search);
  var mode = urlParams.get('mode');
  console.log('[Blocked Page] URL params:', window.location.search);
  console.log('[Blocked Page] Mode parameter:', mode);
  return mode || 'balanced';
}

// Show appropriate UI based on mode
function initializePage() {
  var mode = getMode();
  var balancedEl = document.getElementById('balancedMode');
  var relaxedEl = document.getElementById('relaxedMode');
  
  console.log('[Blocked Page] Initializing with mode:', mode);
  
  // Remove active from both first
  balancedEl.classList.remove('active');
  relaxedEl.classList.remove('active');
  
  if (mode === 'relaxed') {
    relaxedEl.classList.add('active');
    console.log('[Blocked Page] Showing RELAXED mode UI');
    loadBlockedUrl();
  } else {
    balancedEl.classList.add('active');
    console.log('[Blocked Page] Showing BALANCED mode UI');
  }
}

// Load the blocked URL for relaxed mode
function loadBlockedUrl() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['lastBlockedUrl'], function(data) {
      console.log('[Blocked Page] Last blocked URL:', data.lastBlockedUrl);
      if (data && data.lastBlockedUrl) {
        blockedUrl = data.lastBlockedUrl;
        try {
          var urlObj = new URL(data.lastBlockedUrl);
          document.getElementById('blockedUrlText').textContent = urlObj.hostname + urlObj.pathname;
        } catch(e) {
          document.getElementById('blockedUrlText').textContent = data.lastBlockedUrl;
        }
      } else {
        document.getElementById('blockedUrlText').textContent = 'Unknown';
      }
    });
  }
}

// Close tab by sending message to background script
function closeCurrentTab() {
  console.log('[Blocked Page] Attempting to close tab');
  
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
    // Send message to background script to close this tab
    chrome.runtime.sendMessage({ action: 'closeTab' }, function(response) {
      // If message fails, try fallback
      if (chrome.runtime.lastError) {
        console.log('[Blocked Page] Message failed, using fallback');
        fallbackClose();
      }
    });
  } else {
    fallbackClose();
  }
}

// Fallback close method
function fallbackClose() {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    window.location.href = 'https://www.google.com';
  }
}

// Allow temporarily (relaxed mode)
function allowTemporarily() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['lastBlockedUrl'], function(data) {
      if (data && data.lastBlockedUrl) {
        var url = data.lastBlockedUrl;
        var hostname;
        
        try {
          hostname = new URL(url).hostname.replace(/^www\./, '');
        } catch(e) {
          hostname = url;
        }
        
        // Calculate expiration time
        var expiresAt = Date.now() + (selectedMinutes * 60 * 1000);
        
        // Get existing temporary allows and add this one
        chrome.storage.local.get(['temporaryAllows'], function(allowData) {
          var temporaryAllows = allowData.temporaryAllows || {};
          
          temporaryAllows[hostname] = {
            url: url,
            expiresAt: expiresAt,
            minutes: selectedMinutes,
            allowedAt: Date.now()
          };
          
          // Save and redirect
          chrome.storage.local.set({ temporaryAllows: temporaryAllows }, function() {
            console.log('[Blocked Page] Temporarily allowing', hostname, 'for', selectedMinutes, 'minutes');
            
            // Send message to background to start reminder timer
            if (chrome.runtime && chrome.runtime.sendMessage) {
              chrome.runtime.sendMessage({
                action: 'startTemporaryAllow',
                hostname: hostname,
                minutes: selectedMinutes,
                url: url
              });
            }
            
            // Redirect to the site
            window.location.href = url;
          });
        });
      } else {
        alert('Could not retrieve the blocked URL. Please navigate manually.');
      }
    });
  } else {
    alert('Storage not available.');
  }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
  initializePage();
  
  // Time button selection
  document.querySelectorAll('.time-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.time-btn').forEach(function(b) {
        b.classList.remove('selected');
      });
      this.classList.add('selected');
      selectedMinutes = parseInt(this.getAttribute('data-minutes'));
      document.getElementById('selectedTime').textContent = selectedMinutes;
    });
  });
  
  // Close tab buttons
  document.getElementById('closeTabBalanced').addEventListener('click', closeCurrentTab);
  document.getElementById('closeTabRelaxed').addEventListener('click', closeCurrentTab);
  
  // Allow button
  document.getElementById('allowBtn').addEventListener('click', allowTemporarily);
});

