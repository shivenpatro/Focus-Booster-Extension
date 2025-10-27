// This file was generated with the assistance of an AI tool, as permitted for the CS50 Final Project.

document.addEventListener('DOMContentLoaded', function() {
  const setupScreen = document.getElementById('setupScreen');
  const loginScreen = document.getElementById('loginScreen');
  const resetScreen = document.getElementById('resetScreen');
  const forgotPasswordScreen = document.getElementById('forgotPasswordScreen');
  
  // Setup screen elements
  const setupPassword = document.getElementById('setupPassword');
  const setupConfirm = document.getElementById('setupConfirm');
  const setupBtn = document.getElementById('setupBtn');
  const skipSetupBtn = document.getElementById('skipSetupBtn');
  const googleSignInSetupBtn = document.getElementById('googleSignInSetupBtn');
  const strengthBar = document.getElementById('strengthBar');
  const strengthText = document.getElementById('strengthText');
  const securityQuestion = document.getElementById('securityQuestion');
  const customQuestionGroup = document.getElementById('customQuestionGroup');
  const customQuestion = document.getElementById('customQuestion');
  const securityAnswer = document.getElementById('securityAnswer');
  
  // Login screen elements
  const loginPassword = document.getElementById('loginPassword');
  const loginBtn = document.getElementById('loginBtn');
  const loginError = document.getElementById('loginError');
  const forgotPasswordLink = document.getElementById('forgotPasswordLink');
  const failedAttempts = document.getElementById('failedAttempts');
  
  // Reset screen elements
  const resetConfirm = document.getElementById('resetConfirm');
  const confirmResetBtn = document.getElementById('confirmResetBtn');
  const cancelResetBtn = document.getElementById('cancelResetBtn');
  
  // Check auth status
  chrome.storage.local.get(['passwordHash', 'isLocked', 'failedLoginAttempts'], function(data) {
    if (!data.passwordHash) {
      // First time setup
      showScreen('setup');
    } else if (data.isLocked !== false) {
      // Locked, show login
      showScreen('login');
      if (data.failedLoginAttempts > 0) {
        failedAttempts.textContent = `Failed attempts: ${data.failedLoginAttempts}`;
      }
    } else {
      // Already unlocked, redirect to popup
      window.location.href = 'popup.html';
    }
  });
  
  function showScreen(screen) {
    setupScreen.style.display = screen === 'setup' ? 'block' : 'none';
    loginScreen.style.display = screen === 'login' ? 'block' : 'none';
    resetScreen.style.display = screen === 'reset' ? 'block' : 'none';
    forgotPasswordScreen.style.display = screen === 'forgot' ? 'block' : 'none';
  }
  
  // Show custom question field if "custom" is selected
  securityQuestion.addEventListener('change', function() {
    if (this.value === 'custom') {
      customQuestionGroup.style.display = 'block';
    } else {
      customQuestionGroup.style.display = 'none';
    }
  });
  
  // Password strength checker
  setupPassword.addEventListener('input', function() {
    const password = setupPassword.value;
    const strength = checkPasswordStrength(password);
    
    strengthBar.style.width = strength.percentage + '%';
    strengthBar.style.backgroundColor = strength.color;
    strengthText.textContent = 'Password strength: ' + strength.text;
  });
  
  function checkPasswordStrength(password) {
    let score = 0;
    if (password.length >= 8) score += 25;
    if (password.length >= 12) score += 25;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 25;
    if (/[0-9]/.test(password)) score += 15;
    if (/[^a-zA-Z0-9]/.test(password)) score += 10;
    
    let text, color;
    if (score < 30) {
      text = 'Weak';
      color = '#e74c3c';
    } else if (score < 60) {
      text = 'Fair';
      color = '#f39c12';
    } else if (score < 85) {
      text = 'Good';
      color = '#3498db';
    } else {
      text = 'Strong';
      color = '#2ecc71';
    }
    
    return { percentage: score, text, color };
  }
  
  // Setup password
  setupBtn.addEventListener('click', function() {
    const password = setupPassword.value;
    const confirm = setupConfirm.value;
    const questionType = securityQuestion.value;
    const answer = securityAnswer.value;
    
    if (password.length < 4) {
      alert('Password must be at least 4 characters long');
      return;
    }
    
    if (password !== confirm) {
      alert('Passwords do not match!');
      return;
    }
    
    if (!questionType) {
      alert('Please select a security question');
      return;
    }
    
    if (questionType === 'custom' && !customQuestion.value.trim()) {
      alert('Please enter your custom security question');
      return;
    }
    
    if (!answer.trim()) {
      alert('Please provide an answer to your security question');
      return;
    }
    
    // Hash password and answer
    const passwordHash = hashPassword(password);
    const answerHash = hashPassword(answer.toLowerCase().trim());
    
    let question;
    if (questionType === 'custom') {
      question = customQuestion.value.trim();
    } else {
      const questionEl = securityQuestion.querySelector(`option[value="${questionType}"]`);
      question = questionEl.textContent;
    }
    
    chrome.storage.local.set({
      passwordHash: passwordHash,
      isLocked: false,
      failedLoginAttempts: 0,
      passwordProtected: true,
      securityQuestion: question,
      securityAnswerHash: answerHash
    }, function() {
      window.location.href = 'popup.html';
    });
  });
  
  // Skip setup
  skipSetupBtn.addEventListener('click', function() {
    if (confirm('Are you sure you want to skip password protection? Others will be able to access your settings.')) {
      chrome.storage.local.set({
        passwordProtected: false,
        isLocked: false
      }, function() {
        window.location.href = 'popup.html';
      });
    }
  });
  
  // Google Sign In (Setup)
  googleSignInSetupBtn.addEventListener('click', function() {
    handleGoogleSignIn();
  });
  
  // Login
  loginBtn.addEventListener('click', function() {
    attemptLogin();
  });
  
  loginPassword.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      attemptLogin();
    }
  });
  
  function attemptLogin() {
    const password = loginPassword.value;
    
    chrome.storage.local.get(['passwordHash', 'failedLoginAttempts'], function(data) {
      const passwordHash = hashPassword(password);
      
      if (passwordHash === data.passwordHash) {
        // Success
        chrome.storage.local.set({
          isLocked: false,
          failedLoginAttempts: 0
        }, function() {
          window.location.href = 'popup.html';
        });
      } else {
        // Failed
        const attempts = (data.failedLoginAttempts || 0) + 1;
        chrome.storage.local.set({ failedLoginAttempts: attempts });
        
        loginError.textContent = `Incorrect password. Attempt ${attempts}`;
        loginPassword.value = '';
        loginPassword.focus();
        failedAttempts.textContent = `Failed attempts: ${attempts}`;
        
        // Shake animation
        loginError.style.animation = 'shake 0.5s';
        setTimeout(() => {
          loginError.style.animation = '';
        }, 500);
        
        if (attempts >= 5) {
          loginError.textContent = 'Too many failed attempts! Please reset the extension.';
        }
      }
    });
  }
  
  // Forgot password - show security question
  forgotPasswordLink.addEventListener('click', function(e) {
    e.preventDefault();
    chrome.storage.local.get(['securityQuestion'], function(data) {
      if (data.securityQuestion) {
        document.getElementById('displaySecurityQuestion').textContent = data.securityQuestion;
        showScreen('forgot');
      } else {
        // No security question set, go directly to reset
        showScreen('reset');
      }
    });
  });
  
  // Verify security answer
  document.getElementById('verifyAnswerBtn').addEventListener('click', function() {
    const answer = document.getElementById('securityAnswerInput').value;
    const securityError = document.getElementById('securityError');
    
    if (!answer.trim()) {
      securityError.textContent = '⚠️ Please enter your answer';
      return;
    }
    
    chrome.storage.local.get(['securityAnswerHash'], function(data) {
      const answerHash = hashPassword(answer.toLowerCase().trim());
      
      if (answerHash === data.securityAnswerHash) {
        // Correct answer - show password reset fields
        securityError.textContent = '';
        document.getElementById('securityAnswerInput').disabled = true;
        document.getElementById('verifyAnswerBtn').style.display = 'none';
        document.getElementById('newPasswordSection').style.display = 'block';
      } else {
        securityError.textContent = '❌ Incorrect answer. Please try again.';
        document.getElementById('securityAnswerInput').value = '';
      }
    });
  });
  
  // Set new password
  document.getElementById('setNewPasswordBtn').addEventListener('click', function() {
    const newPassword = document.getElementById('resetNewPassword').value;
    const confirmPassword = document.getElementById('resetConfirmPassword').value;
    const securityError = document.getElementById('securityError');
    
    if (newPassword.length < 4) {
      securityError.textContent = '⚠️ Password must be at least 4 characters';
      return;
    }
    
    if (newPassword !== confirmPassword) {
      securityError.textContent = '⚠️ Passwords do not match';
      return;
    }
    
    const passwordHash = hashPassword(newPassword);
    chrome.storage.local.set({
      passwordHash: passwordHash,
      isLocked: false,
      failedLoginAttempts: 0
    }, function() {
      alert('✅ Password reset successfully!');
      window.location.href = 'popup.html';
    });
  });
  
  // Back to login
  document.getElementById('backToLoginBtn').addEventListener('click', function() {
    showScreen('login');
    document.getElementById('securityAnswerInput').value = '';
    document.getElementById('securityAnswerInput').disabled = false;
    document.getElementById('verifyAnswerBtn').style.display = 'block';
    document.getElementById('newPasswordSection').style.display = 'none';
    document.getElementById('securityError').textContent = '';
  });
  
  // Can't remember - go to full reset
  document.getElementById('cantRememberBtn').addEventListener('click', function() {
    if (confirm('Are you sure? This will delete ALL your data.')) {
      showScreen('reset');
    }
  });
  
  // Cancel reset
  cancelResetBtn.addEventListener('click', function() {
    showScreen('login');
    resetConfirm.value = '';
  });
  
  // Confirm reset
  confirmResetBtn.addEventListener('click', function() {
    if (resetConfirm.value !== 'RESET') {
      alert('Please type "RESET" exactly to confirm');
      return;
    }
    
    if (confirm('This will permanently delete ALL your data. Are you absolutely sure?')) {
      // Clear everything
      chrome.storage.local.clear();
      chrome.storage.sync.clear();
      
      alert('Extension has been reset. Reloading...');
      window.location.href = 'auth.html';
    }
  });
  
  // Simple hash function (for demo - in production use better hashing)
  function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }
  
  // Google Sign In Handler
  function handleGoogleSignIn() {
    chrome.identity.getAuthToken({ interactive: true }, function(token) {
      if (chrome.runtime.lastError) {
        console.error(chrome.runtime.lastError);
        alert('Google Sign-In failed. Please use password setup instead.');
        return;
      }
      
      if (token) {
        // Get user info from Google
        fetch('https://www.googleapis.com/oauth2/v1/userinfo?alt=json', {
          headers: {
            'Authorization': 'Bearer ' + token
          }
        })
        .then(response => response.json())
        .then(data => {
          // Store Google user info
          chrome.storage.local.set({
            googleAuth: true,
            userEmail: data.email,
            userName: data.name,
            userPicture: data.picture,
            isLocked: false,
            passwordProtected: false
          }, function() {
            alert('✅ Signed in with Google as ' + data.name);
            window.location.href = 'popup.html';
          });
        })
        .catch(error => {
          console.error('Error fetching user info:', error);
          alert('Failed to get user information. Please try again.');
        });
      }
    });
  }
});

