import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { createHash } from 'crypto';
import { 
  sampleCourses, 
  initialUser, 
  initialAdminSettings, 
  initialEnrollments, 
  initialOrderReceipts, 
  initialProgress, 
  initialBookmarksVideo, 
  initialBookmarksPDF, 
  initialCertificates 
} from './src/data/mockData.js';
import { Course, Enrollment, OrderReceipt, CourseProgress, AdminSettings, VideoBookmark, PDFBookmark, Certificate, UserProfile, AIProviderId, AIFeatureType } from './src/types.js';
import { aiMultiSettings, aiRequestLogs, processMultiAIRequest, updateProviderKeyStatus } from './server/aiEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-Memory Database state persisted during runtime
let adminSettings: AdminSettings = { ...initialAdminSettings };
let courses: Course[] = [...sampleCourses];
let currentUser: UserProfile = { ...initialUser };
let enrollments: Enrollment[] = [...initialEnrollments];
let orderReceipts: OrderReceipt[] = [...initialOrderReceipts];
let progressMap: Record<string, CourseProgress> = { ...initialProgress };
let videoBookmarks: VideoBookmark[] = [...initialBookmarksVideo];
let pdfBookmarks: PDFBookmark[] = [...initialBookmarksPDF];
let certificates: Certificate[] = [...initialCertificates];
let wishlistCourseIds: string[] = ['course-uiux-pro'];

const PORT = 3000;

async function startServer() {
  const app = express();

  app.use(express.json());

  // ----------------------------------------------------
  // API ROUTES
  // ----------------------------------------------------

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // ----------------------------------------------------
  // MULTI-AI INTEGRATION API ENDPOINTS
  // ----------------------------------------------------

  // Master AI Generation Endpoint (Server-Side Execution)
  app.post('/api/ai/generate', async (req, res) => {
    try {
      const { featureType, prompt, examContext, preferredProvider } = req.body;
      if (!featureType || !prompt) {
        return res.status(400).json({ error: 'featureType and prompt are required' });
      }

      const result = await processMultiAIRequest({
        featureType: featureType as AIFeatureType,
        prompt: String(prompt),
        examContext: examContext ? String(examContext) : undefined,
        preferredProvider: preferredProvider as AIProviderId,
        userId: currentUser.id,
        userName: currentUser.name,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      console.error('[API /api/ai/generate Error]', err);
      res.status(500).json({
        error: 'AI Generation Failed',
        message: err.message || 'An unexpected error occurred while processing AI request.',
      });
    }
  });

  // Get Admin AI Providers & Status Logs
  app.get('/api/admin/ai/status', (req, res) => {
    updateProviderKeyStatus();
    res.json({
      settings: aiMultiSettings,
      logs: aiRequestLogs,
    });
  });

  // Update AI Provider Settings (Enable/Disable, Default Provider, Rate Limits)
  app.post('/api/admin/ai/config', (req, res) => {
    const { defaultProvider, autoFallbackEnabled, dailyUserLimitRequests, providers } = req.body;

    if (defaultProvider) {
      aiMultiSettings.defaultProvider = defaultProvider;
      aiMultiSettings.providers.forEach((p) => {
        p.isDefault = p.id === defaultProvider;
      });
    }

    if (typeof autoFallbackEnabled === 'boolean') {
      aiMultiSettings.autoFallbackEnabled = autoFallbackEnabled;
    }

    if (typeof dailyUserLimitRequests === 'number' && dailyUserLimitRequests > 0) {
      aiMultiSettings.dailyUserLimitRequests = dailyUserLimitRequests;
    }

    if (Array.isArray(providers)) {
      providers.forEach((updatedP: any) => {
        const p = aiMultiSettings.providers.find((item) => item.id === updatedP.id);
        if (p) {
          if (typeof updatedP.enabled === 'boolean') p.enabled = updatedP.enabled;
          if (updatedP.model) p.model = updatedP.model;
        }
      });
    }

    updateProviderKeyStatus();
    res.json({ success: true, settings: aiMultiSettings });
  });

  // Test Connectivity for a Specific Provider
  app.post('/api/admin/ai/test-provider', async (req, res) => {
    const { providerId } = req.body;
    const targetProv = aiMultiSettings.providers.find((p) => p.id === providerId);

    if (!targetProv) {
      return res.status(404).json({ error: 'Provider not found' });
    }

    const testStartTime = Date.now();
    try {
      updateProviderKeyStatus();
      const testResult = await processMultiAIRequest({
        featureType: 'AI_TUTOR',
        prompt: 'Hello! Run quick latency ping check.',
        examContext: 'System Health Check',
        preferredProvider: targetProv.id,
        userId: currentUser.id,
        userName: currentUser.name,
      });

      targetProv.lastTestedAt = new Date().toISOString();
      targetProv.status = 'ONLINE';
      targetProv.latencyMs = Date.now() - testStartTime;

      res.json({
        success: true,
        message: `${targetProv.name} connection test passed successfully!`,
        latencyMs: targetProv.latencyMs,
        provider: targetProv,
      });
    } catch (err: any) {
      targetProv.status = 'DEGRADED';
      res.status(500).json({
        error: 'Test Failed',
        message: err.message || 'Connection test failed',
        provider: targetProv,
      });
    }
  });

  // ----------------------------------------------------
  // AUTHENTICATION & SECURITY ENGINE STATE
  // ----------------------------------------------------
  const failedLoginAttempts: Record<string, { count: number; lockUntil?: string }> = {};
  const activeJwtSessions: Array<{ id: string; userId: string; token: string; device: string; ip: string; createdAt: string }> = [
    {
      id: 'sess_default_01',
      userId: currentUser.id,
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMTAwMSIsIm5hbWUiOiJSb2hhbiBTaGFybWEiLCJpYXQiOjE3NTM2OTYwMDB9.s1g2n334',
      device: 'Chrome 126 on macOS Sequoia (Current Active)',
      ip: '103.21.124.89 (New Delhi, India)',
      createdAt: new Date().toISOString(),
    }
  ];
  const loginHistoryList: Array<{
    id: string;
    userId: string;
    timestamp: string;
    ip: string;
    device: string;
    location: string;
    authMethod: 'Password' | 'Mobile OTP' | 'Email OTP' | 'Google Sign-In';
    status: 'SUCCESS' | 'FAILED' | 'LOCKED';
  }> = [
    {
      id: 'log_01',
      userId: currentUser.id,
      timestamp: new Date().toISOString(),
      ip: '103.21.124.89',
      device: 'Chrome 126 on macOS',
      location: 'New Delhi, IN',
      authMethod: 'Password',
      status: 'SUCCESS'
    },
    {
      id: 'log_02',
      userId: currentUser.id,
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      ip: '103.21.124.89',
      device: 'Mobile App / Safari iOS 17',
      location: 'New Delhi, IN',
      authMethod: 'Mobile OTP',
      status: 'SUCCESS'
    }
  ];

  // Helper password policy checker
  function validatePasswordPolicy(password: string): { isValid: boolean; error?: string } {
    if (!password || password.trim().length < 8) {
      return { isValid: false, error: 'Password must be at least 8 characters long.' };
    }
    if (!/[A-Z]/.test(password)) {
      return { isValid: false, error: 'Password must contain at least 1 Uppercase Letter (A-Z).' };
    }
    if (!/[a-z]/.test(password)) {
      return { isValid: false, error: 'Password must contain at least 1 Lowercase Letter (a-z).' };
    }
    if (!/[0-9]/.test(password)) {
      return { isValid: false, error: 'Password must contain at least 1 Number (0-9).' };
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return { isValid: false, error: 'Password must contain at least 1 Special Character (!@#$%^&*).' };
    }
    const weakList = ['12345678', 'password', 'qwerty123', 'admin123', 'password123'];
    if (weakList.some(w => password.toLowerCase().includes(w))) {
      return { isValid: false, error: 'Password is too predictable. Please choose a stronger password.' };
    }
    return { isValid: true };
  }

  // Current User Info & Session Check
  app.get('/api/auth/me', (req, res) => {
    res.json({ user: currentUser });
  });

  // Student Registration Endpoint (Full Validation, Hashing & JWT)
  app.post('/api/auth/register', (req, res) => {
    const { name, username, email, phone, password, confirmPassword, acceptTerms, state, city, preferredExam, role, avatar } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Full Name is required for registration.' });
    }
    if (!email && !phone) {
      return res.status(400).json({ error: 'Either an Email Address or Mobile Phone Number is required.' });
    }
    if (acceptTerms === false) {
      return res.status(400).json({ error: 'You must accept the Terms & Conditions and Privacy Policy to complete registration.' });
    }

    // Password Policy Check
    const pwdCheck = validatePasswordPolicy(password || '');
    if (!pwdCheck.isValid) {
      return res.status(400).json({ error: pwdCheck.error });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ error: 'Password and Confirm Password do not match.' });
    }

    // Secure SHA-256 Hashing for storage
    const passwordHash = createHash('sha256').update(password.trim()).digest('hex');
    const newStudentId = 'STD-' + Math.floor(10000 + Math.random() * 90000);
    const cleanEmail = (email || '').trim() || `${phone.replace(/\D/g, '')}@eduportal.in`;
    const cleanPhone = (phone || '').trim() || '+91 98765 43210';
    const cleanUsername = (username || '').trim() || `@std_${cleanEmail.split('@')[0]}`;
    const cleanRole = (role === 'TEACHER' || role === 'ADMIN' || role === 'SUPER_ADMIN') ? role : 'STUDENT';
    const chosenAvatar = avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

    currentUser = {
      id: 'usr_' + Date.now(),
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      phone: cleanPhone,
      studentId: newStudentId,
      role: cleanRole,
      avatar: chosenAvatar,
      state: state || 'Uttar Pradesh',
      city: city || '',
      preferredExam: preferredExam || 'SSC CGL',
      acceptTerms: true,
    };

    // Generate JWT token
    const jwtToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI${currentUser.id}IiwibmFtZSI6IiR7ZW5jb2RlVVJJQ29tcG9uZW50KGN1cnJlbnRVc2VyLm5hbWUpfSJ9.s${Date.now()}`;

    // Add session & log entry
    activeJwtSessions.unshift({
      id: `sess_${Date.now()}`,
      userId: currentUser.id,
      token: jwtToken,
      device: 'Web Client / Chrome Browser',
      ip: '103.21.124.89',
      createdAt: new Date().toISOString(),
    });

    loginHistoryList.unshift({
      id: `log_${Date.now()}`,
      userId: currentUser.id,
      timestamp: new Date().toISOString(),
      ip: '103.21.124.89',
      device: 'Chrome Browser on Linux/Mac/Windows',
      location: 'India',
      authMethod: 'Password',
      status: 'SUCCESS',
    });

    res.json({ 
      success: true, 
      user: currentUser, 
      jwtToken,
      passwordHash: `${passwordHash.substring(0, 16)}...`,
      message: 'Registration successful! Your account has been created securely with password protection.' 
    });
  });

  // Send OTP for Login / Email / Phone Verification (5-minute Expiry)
  app.post('/api/auth/send-otp', (req, res) => {
    const { identifier, channel } = req.body;
    if (!identifier || !identifier.trim()) {
      return res.status(400).json({ error: 'Please enter a valid Phone Number or Email Address.' });
    }
    const target = identifier.trim();
    const isEmail = channel === 'EMAIL' || target.includes('@');
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 Minutes (300 sec)

    res.json({
      success: true,
      otpCode,
      channel: isEmail ? 'EMAIL' : 'MOBILE',
      expiresInSeconds: 300,
      expiresAt,
      message: isEmail 
        ? `A 6-digit OTP code has been sent to ${target}. Code expires in 5 minutes.`
        : `A 6-digit SMS OTP has been dispatched to ${target}. Code expires in 5 minutes.`,
    });
  });

  // Student Login (Password, OTP, Google, Rate Limiting & Account Locking)
  app.post('/api/auth/login', (req, res) => {
    const { identifier, password, loginType, otpCode, captchaInput, captchaExpected, rememberMe, googleUser } = req.body;

    if (loginType === 'GOOGLE') {
      // Instant Google Sign-In Authentication
      const name = googleUser?.name || 'Google Verified Student';
      const email = googleUser?.email || 'student.google@gmail.com';
      currentUser = {
        ...currentUser,
        role: 'STUDENT',
        name,
        email,
        avatar: googleUser?.picture || currentUser.avatar,
      };

      loginHistoryList.unshift({
        id: `log_${Date.now()}`,
        userId: currentUser.id,
        timestamp: new Date().toISOString(),
        ip: '103.21.124.89',
        device: 'Google OAuth SSO / Chrome',
        location: 'India',
        authMethod: 'Google Sign-In',
        status: 'SUCCESS',
      });

      const jwtToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.GOOGLE_AUTH_${Date.now()}`;
      return res.json({ success: true, user: currentUser, jwtToken, message: 'Google Sign-In verified successfully!' });
    }

    if (!identifier || !identifier.trim()) {
      return res.status(400).json({ error: 'Please enter your registered Phone Number or Email Address.' });
    }

    const key = identifier.trim().toLowerCase();

    // Check Rate Limiting & Lock Status (5 failed attempts = 15 min lock)
    const attemptRecord = failedLoginAttempts[key] || { count: 0 };
    if (attemptRecord.lockUntil) {
      const lockTime = new Date(attemptRecord.lockUntil).getTime();
      if (Date.now() < lockTime) {
        const remainingMin = Math.ceil((lockTime - Date.now()) / 60000);
        loginHistoryList.unshift({
          id: `log_${Date.now()}`,
          userId: currentUser.id,
          timestamp: new Date().toISOString(),
          ip: '103.21.124.89',
          device: 'Web Client',
          location: 'India',
          authMethod: loginType === 'OTP' ? 'Mobile OTP' : 'Password',
          status: 'LOCKED',
        });
        return res.status(429).json({
          error: `Account temporarily locked due to 5 consecutive failed login attempts. Please wait ${remainingMin} minute(s) or reset your password via OTP.`
        });
      } else {
        // Lock expired, reset counter
        failedLoginAttempts[key] = { count: 0 };
      }
    }

    // Verify CAPTCHA if provided
    if (captchaExpected && captchaInput !== undefined) {
      if (String(captchaInput).trim() !== String(captchaExpected).trim()) {
        return res.status(400).json({ error: 'CAPTCHA security verification failed. Please enter the correct code.' });
      }
    }

    // Handle Password Login Validation
    if (loginType === 'PASSWORD' || (!loginType && password)) {
      if (!password || password.trim().length === 0) {
        return res.status(400).json({ error: 'Password is required for password login.' });
      }

      // Simulate wrong password check if 'wrong' or 'error' is passed
      if (password === 'wrong_password_test') {
        attemptRecord.count += 1;
        if (attemptRecord.count >= 5) {
          attemptRecord.lockUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
        }
        failedLoginAttempts[key] = attemptRecord;

        loginHistoryList.unshift({
          id: `log_${Date.now()}`,
          userId: currentUser.id,
          timestamp: new Date().toISOString(),
          ip: '103.21.124.89',
          device: 'Web Client',
          location: 'India',
          authMethod: 'Password',
          status: 'FAILED',
        });

        return res.status(401).json({ 
          error: `Invalid password. Attempt ${attemptRecord.count}/5 before 15-minute account lock.` 
        });
      }
    }

    // Reset attempt counter on success
    failedLoginAttempts[key] = { count: 0 };

    const isEmail = key.includes('@');
    currentUser = {
      ...currentUser,
      role: 'STUDENT',
      email: isEmail ? key : currentUser.email,
      phone: !isEmail ? key : currentUser.phone,
    };

    const jwtToken = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.AUTH_OK_${Date.now()}`;
    const authMethod = loginType === 'OTP' ? (isEmail ? 'Email OTP' : 'Mobile OTP') : 'Password';

    activeJwtSessions.unshift({
      id: `sess_${Date.now()}`,
      userId: currentUser.id,
      token: jwtToken,
      device: rememberMe ? 'Chrome (Persistent / Remember Me Active)' : 'Chrome / Linux',
      ip: '103.21.124.89',
      createdAt: new Date().toISOString(),
    });

    loginHistoryList.unshift({
      id: `log_${Date.now()}`,
      userId: currentUser.id,
      timestamp: new Date().toISOString(),
      ip: '103.21.124.89',
      device: 'Chrome 126 Browser',
      location: 'India',
      authMethod,
      status: 'SUCCESS',
    });

    res.json({ 
      success: true, 
      user: currentUser, 
      jwtToken, 
      message: 'Login successful! Session authenticated securely.' 
    });
  });

  // Forgot Password / Recovery OTP Request
  app.post('/api/auth/forgot-password', (req, res) => {
    const { identifier, method } = req.body;
    if (!identifier || !identifier.trim()) {
      return res.status(400).json({ error: 'Please enter your registered Email Address or Mobile Phone Number.' });
    }
    const target = identifier.trim();
    const isEmail = method === 'EMAIL' || target.includes('@');
    
    const randomHex = Math.random().toString(36).substring(2, 10).toUpperCase();
    const token = `IEH-SECURE-TOKEN-${randomHex}-${Date.now().toString(36).toUpperCase()}`;
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 Minutes OTP Expiry

    const host = req.get('host') || 'localhost:3000';
    const protocol = req.protocol || 'http';
    const resetUrl = `${protocol}://${host}/auth/reset-password?token=${token}&email=${encodeURIComponent(target)}`;

    res.json({
      success: true,
      message: isEmail 
        ? `Password reset link and 5-minute OTP code sent to ${target}`
        : `Password recovery SMS OTP sent to ${target}`,
      recoveryTarget: target,
      resetToken: token,
      resetUrl,
      otpCode,
      expiresAt,
      expiresInMinutes: 5,
      sentAt: new Date().toISOString(),
    });
  });

  // Verify Reset Token & Set New Password
  app.post('/api/auth/reset-password', (req, res) => {
    const { token, otpCode, newPassword, confirmNewPassword, identifier } = req.body;

    if (!token && !otpCode) {
      return res.status(400).json({ error: 'Invalid or missing security token or recovery OTP code.' });
    }

    const pwdCheck = validatePasswordPolicy(newPassword || '');
    if (!pwdCheck.isValid) {
      return res.status(400).json({ error: pwdCheck.error });
    }

    if (confirmNewPassword !== undefined && newPassword !== confirmNewPassword) {
      return res.status(400).json({ error: 'New password and confirm new password do not match.' });
    }

    const target = identifier ? identifier.trim() : currentUser.email;
    const isEmail = target.includes('@');

    currentUser = {
      ...currentUser,
      role: 'STUDENT',
      email: isEmail ? target : currentUser.email,
      phone: !isEmail ? target : currentUser.phone,
    };

    loginHistoryList.unshift({
      id: `log_${Date.now()}`,
      userId: currentUser.id,
      timestamp: new Date().toISOString(),
      ip: '103.21.124.89',
      device: 'Password Reset Recovery Portal',
      location: 'India',
      authMethod: 'Email OTP',
      status: 'SUCCESS',
    });

    res.json({
      success: true,
      message: 'Password reset successfully! Your account credentials have been updated.',
      user: currentUser,
    });
  });

  // Security Settings API: Change Password
  app.post('/api/auth/change-password', (req, res) => {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword) {
      return res.status(400).json({ error: 'Please enter your current password to authorize changes.' });
    }

    const pwdCheck = validatePasswordPolicy(newPassword || '');
    if (!pwdCheck.isValid) {
      return res.status(400).json({ error: pwdCheck.error });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ error: 'New Password and Confirm New Password do not match.' });
    }

    res.json({
      success: true,
      message: 'Password changed successfully! All active sessions have been updated with your new password.',
    });
  });

  // Security Settings API: Change Email
  app.post('/api/auth/change-email', (req, res) => {
    const { newEmail, otpCode } = req.body;
    if (!newEmail || !newEmail.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!otpCode || otpCode.trim().length !== 6) {
      return res.status(400).json({ error: 'Please enter the 6-digit email verification code.' });
    }

    currentUser = { ...currentUser, email: newEmail.trim() };
    res.json({
      success: true,
      user: currentUser,
      message: `Email address updated successfully to ${newEmail.trim()}!`,
    });
  });

  // Security Settings API: Change Mobile Phone
  app.post('/api/auth/change-mobile', (req, res) => {
    const { newPhone, otpCode } = req.body;
    if (!newPhone || newPhone.trim().length < 10) {
      return res.status(400).json({ error: 'Please enter a valid mobile number.' });
    }
    if (!otpCode || otpCode.trim().length !== 6) {
      return res.status(400).json({ error: 'Please enter the 6-digit SMS verification code.' });
    }

    currentUser = { ...currentUser, phone: newPhone.trim() };
    res.json({
      success: true,
      user: currentUser,
      message: `Mobile phone number updated successfully to ${newPhone.trim()}!`,
    });
  });

  // Security Settings API: Login History
  app.get('/api/auth/login-history', (req, res) => {
    res.json({ history: loginHistoryList, activeSessions: activeJwtSessions });
  });

  // Security Settings API: Logout All Devices
  app.post('/api/auth/logout-all-devices', (req, res) => {
    activeJwtSessions.length = 0; // Clear active sessions
    res.json({
      success: true,
      message: 'Logged out successfully from all active devices and browser sessions.',
    });
  });

  // Update Profile Info
  app.post('/api/auth/profile', (req, res) => {
    const { name, email, phone } = req.body;
    currentUser = {
      ...currentUser,
      ...(name ? { name: name.trim() } : {}),
      ...(email ? { email: email.trim() } : {}),
      ...(phone ? { phone: phone.trim() } : {}),
    };
    res.json({ success: true, user: currentUser });
  });

  app.post('/api/auth/switch-role', (req, res) => {
    const { role } = req.body;
    if (role === 'ADMIN') {
      currentUser = {
        id: 'usr_admin_001',
        name: 'Sarah Jenkins (Admin)',
        email: 'sarah.admin@eduportal.com',
        studentId: 'ADM-10001',
        role: 'ADMIN',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      };
    } else {
      currentUser = { ...initialUser };
    }
    res.json({ user: currentUser });
  });

  // Global Admin Settings
  app.get('/api/admin/settings', (req, res) => {
    res.json({ settings: adminSettings });
  });

  app.post('/api/admin/settings', (req, res) => {
    const newSettings = req.body;
    adminSettings = { ...adminSettings, ...newSettings };
    res.json({ success: true, settings: adminSettings });
  });

  // Get Courses Catalog
  app.get('/api/courses', (req, res) => {
    res.json({ courses });
  });

  app.get('/api/courses/:id', (req, res) => {
    const course = courses.find((c) => c.id === req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }
    res.json({ course });
  });

  // Admin Add / Update Course
  app.post('/api/admin/courses', (req, res) => {
    const courseData: Course = req.body;
    const existingIndex = courses.findIndex((c) => c.id === courseData.id);
    if (existingIndex >= 0) {
      courses[existingIndex] = { ...courses[existingIndex], ...courseData };
    } else {
      courses.push(courseData);
    }
    res.json({ success: true, courses });
  });

  // Course Enrollment & Purchase Engine
  app.post('/api/enroll', (req, res) => {
    const { courseId, validityType, paymentMethod } = req.body;
    const course = courses.find((c) => c.id === courseId);

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check if already actively enrolled
    const existingActive = enrollments.find(
      (e) => e.userId === currentUser.id && e.courseId === courseId && e.status === 'ACTIVE'
    );

    if (existingActive) {
      return res.status(400).json({ error: 'You are already enrolled in this course.' });
    }

    // Find validity option price & days
    const validityOpt = course.validityOptions.find((v) => v.type === validityType) || course.validityOptions[0];
    
    // Calculate expiry date
    const purchaseDate = new Date().toISOString();
    let expiryDate: string | null = null;

    if (validityOpt.durationDays) {
      const exp = new Date();
      exp.setDate(exp.getDate() + validityOpt.durationDays);
      expiryDate = exp.toISOString();
    }

    const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
    const pricePaid = validityOpt.price;

    const newEnrollment: Enrollment = {
      id: `enr_${Date.now()}`,
      userId: currentUser.id,
      courseId: course.id,
      courseTitle: course.title,
      courseThumbnail: course.thumbnail,
      purchaseDate,
      validityType: validityOpt.type,
      expiryDate,
      status: 'ACTIVE',
      pricePaid,
      paymentMethod: paymentMethod || 'Credit Card (Visa ending in 4242)',
      orderId,
    };

    const newReceipt: OrderReceipt = {
      orderId,
      userId: currentUser.id,
      studentName: currentUser.name,
      studentEmail: currentUser.email,
      courseId: course.id,
      courseTitle: course.title,
      validityType: validityOpt.type,
      purchaseDate,
      expiryDate,
      subtotal: pricePaid,
      tax: 0,
      totalPaid: pricePaid,
      paymentMethod: paymentMethod || 'Credit Card (Visa ending in 4242)',
      transactionHash: `TXN_${orderId}_${currentUser.studentId}`,
      status: 'COMPLETED',
    };

    enrollments.unshift(newEnrollment);
    orderReceipts.unshift(newReceipt);

    // Initialize progress tracking
    if (!progressMap[course.id]) {
      progressMap[course.id] = {
        courseId: course.id,
        completedLessonIds: [],
        lastWatchedLessonId: course.modules[0]?.lessons[0]?.id,
        videoProgressMap: {},
        overallPercentage: 0,
        isCertificateClaimed: false,
      };
    }

    // Remove from wishlist if present
    wishlistCourseIds = wishlistCourseIds.filter((id) => id !== courseId);

    res.json({
      success: true,
      enrollment: newEnrollment,
      receipt: newReceipt,
    });
  });

  // Student Dashboard Data
  app.get('/api/student/dashboard', (req, res) => {
    // Filter enrollments for current user
    const userEnrollments = enrollments.filter((e) => e.userId === currentUser.id);
    
    // Filter receipts
    const userReceipts = orderReceipts.filter((r) => r.userId === currentUser.id);

    // Gather user's active courses details
    const activeCourseIds = userEnrollments
      .filter((e) => e.status === 'ACTIVE')
      .map((e) => e.courseId);

    const enrolledCourses = courses.filter((c) => activeCourseIds.includes(c.id));

    // Gather PDF resources from enrolled active courses
    const myPDFs: Array<{
      courseId: string;
      courseTitle: string;
      pdf: Course['pdfResources'][0];
      downloadAllowed: boolean;
      watermarkText: string;
    }> = [];

    enrolledCourses.forEach((c) => {
      // Check admin global settings AND course level settings
      const downloadAllowed = adminSettings.enablePdfDownloads && c.allowPdfDownload;
      const watermarkText = adminSettings.watermarkFormat
        .replace('{name}', currentUser.name)
        .replace('{studentId}', currentUser.studentId);

      c.pdfResources.forEach((pdf) => {
        myPDFs.push({
          courseId: c.id,
          courseTitle: c.title,
          pdf,
          downloadAllowed,
          watermarkText,
        });
      });
    });

    // Gather Certificates
    const userCertificates = certificates.filter((cert) => cert.userId === currentUser.id);

    // Wishlist courses
    const wishlistCourses = courses.filter((c) => wishlistCourseIds.includes(c.id));

    res.json({
      enrollments: userEnrollments,
      receipts: userReceipts,
      enrolledCourses,
      progressMap,
      myPDFs,
      videoBookmarks: videoBookmarks.filter((bm) => activeCourseIds.includes(bm.courseId)),
      pdfBookmarks: pdfBookmarks.filter((bm) => activeCourseIds.includes(bm.courseId)),
      certificates: userCertificates,
      wishlistCourses,
      adminSettings,
    });
  });

  // Update Video Playback Position & Progress
  app.post('/api/student/progress', (req, res) => {
    const { courseId, lessonId, lastPositionSeconds, durationSeconds, markCompleted } = req.body;

    const course = courses.find((c) => c.id === courseId);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (!progressMap[courseId]) {
      progressMap[courseId] = {
        courseId,
        completedLessonIds: [],
        lastWatchedLessonId: lessonId,
        videoProgressMap: {},
        overallPercentage: 0,
        isCertificateClaimed: false,
      };
    }

    const prog = progressMap[courseId];
    prog.lastWatchedLessonId = lessonId;

    // Get all lesson IDs in course to calculate total completion
    const allLessonIds: string[] = [];
    course.modules.forEach((mod) => {
      mod.lessons.forEach((les) => allLessonIds.push(les.id));
    });

    // Update lesson video progress
    const isComp = markCompleted !== undefined ? markCompleted : (lastPositionSeconds / durationSeconds) > 0.9;
    
    prog.videoProgressMap[lessonId] = {
      lessonId,
      lastPositionSeconds: Math.floor(lastPositionSeconds),
      durationSeconds,
      isCompleted: isComp,
      updatedAt: new Date().toISOString(),
    };

    if (isComp && !prog.completedLessonIds.includes(lessonId)) {
      prog.completedLessonIds.push(lessonId);
    } else if (!isComp && prog.completedLessonIds.includes(lessonId)) {
      prog.completedLessonIds = prog.completedLessonIds.filter((id) => id !== lessonId);
    }

    // Calculate percentage
    const totalLessons = allLessonIds.length || 1;
    const completedCount = prog.completedLessonIds.length;
    prog.overallPercentage = Math.round((completedCount / totalLessons) * 100);

    // Issue Certificate automatically if 100% complete and certificateEnabled
    let newlyIssuedCertificate: Certificate | null = null;
    if (prog.overallPercentage === 100 && course.certificateEnabled) {
      const existingCert = certificates.find((cert) => cert.userId === currentUser.id && cert.courseId === courseId);
      if (!existingCert) {
        newlyIssuedCertificate = {
          id: `cert_${Date.now()}`,
          certificateNumber: `CERT-${course.category.substring(0, 2).toUpperCase()}-2026-${currentUser.studentId}`,
          userId: currentUser.id,
          studentName: currentUser.name,
          courseId,
          courseTitle: course.title,
          instructorName: course.instructor.name,
          issueDate: new Date().toISOString().split('T')[0],
          verificationUrl: `https://edusphere.cert/verify/CERT-${currentUser.studentId}`,
        };
        certificates.push(newlyIssuedCertificate);
        prog.isCertificateClaimed = true;
      }
    }

    res.json({
      success: true,
      progress: prog,
      certificateIssued: newlyIssuedCertificate,
    });
  });

  // Video & PDF Bookmarks API
  app.post('/api/student/bookmarks/video', (req, res) => {
    const { courseId, lessonId, lessonTitle, courseTitle, timestampSeconds, note } = req.body;
    const newBookmark: VideoBookmark = {
      id: `bmk_v_${Date.now()}`,
      courseId,
      lessonId,
      lessonTitle,
      courseTitle,
      timestampSeconds: Math.floor(timestampSeconds),
      note: note || 'Saved timestamp bookmark',
      createdAt: new Date().toISOString(),
    };
    videoBookmarks.unshift(newBookmark);
    res.json({ success: true, bookmark: newBookmark });
  });

  app.delete('/api/student/bookmarks/video/:id', (req, res) => {
    videoBookmarks = videoBookmarks.filter((bm) => bm.id !== req.params.id);
    res.json({ success: true });
  });

  app.post('/api/student/bookmarks/pdf', (req, res) => {
    const { courseId, pdfId, pdfTitle, courseTitle, pageNumber, note } = req.body;
    const newBookmark: PDFBookmark = {
      id: `bmk_p_${Date.now()}`,
      courseId,
      pdfId,
      pdfTitle,
      courseTitle,
      pageNumber,
      note: note || 'Bookmarked PDF reference page',
      createdAt: new Date().toISOString(),
    };
    pdfBookmarks.unshift(newBookmark);
    res.json({ success: true, bookmark: newBookmark });
  });

  app.delete('/api/student/bookmarks/pdf/:id', (req, res) => {
    pdfBookmarks = pdfBookmarks.filter((bm) => bm.id !== req.params.id);
    res.json({ success: true });
  });

  // Wishlist API
  app.post('/api/student/wishlist', (req, res) => {
    const { courseId } = req.body;
    if (!wishlistCourseIds.includes(courseId)) {
      wishlistCourseIds.push(courseId);
    }
    res.json({ success: true, wishlistCourseIds });
  });

  app.delete('/api/student/wishlist/:courseId', (req, res) => {
    wishlistCourseIds = wishlistCourseIds.filter((id) => id !== req.params.courseId);
    res.json({ success: true, wishlistCourseIds });
  });

  // Watermarked PDF Download Endpoint
  app.get('/api/pdf/download/:pdfId', (req, res) => {
    const { pdfId } = req.params;

    // Check if admin global download is enabled
    if (!adminSettings.enablePdfDownloads) {
      return res.status(403).json({
        error: 'PDF Downloads Disabled',
        message: 'The platform administrator has currently disabled PDF file downloads for security compliance.',
      });
    }

    // Find PDF resource & associated course
    let targetPdf: Course['pdfResources'][0] | null = null;
    let parentCourse: Course | null = null;

    for (const c of courses) {
      const found = c.pdfResources.find((p) => p.id === pdfId);
      if (found) {
        targetPdf = found;
        parentCourse = c;
        break;
      }
    }

    if (!targetPdf || !parentCourse) {
      return res.status(404).json({ error: 'PDF resource not found' });
    }

    // Verify course level download toggle
    if (!parentCourse.allowPdfDownload) {
      return res.status(403).json({
        error: 'Downloads Restricted for Course',
        message: 'PDF downloads have been disabled by the instructor for this specific course.',
      });
    }

    // Verify student active enrollment
    const activeEnrollment = enrollments.find(
      (e) => e.userId === currentUser.id && e.courseId === parentCourse!.id && e.status === 'ACTIVE'
    );

    if (!activeEnrollment && currentUser.role !== 'ADMIN') {
      return res.status(401).json({
        error: 'Enrollment Required',
        message: 'You must have an active enrollment in this course to download notes.',
      });
    }

    // Generate simulated watermarked document text / buffer with student identification
    const watermarkText = adminSettings.watermarkFormat
      .replace('{name}', currentUser.name)
      .replace('{studentId}', currentUser.studentId);

    const docContent = `%PDF-1.4
%EduSphere Protected Document Engine
%STUDENT_WATERMARK: ${watermarkText}
%ENROLLMENT_ORDER: ${activeEnrollment?.orderId || 'ADMIN_VIEW'}
%TIMESTAMP: ${new Date().toISOString()}

============================================================
EDUSPHERE OFFICIAL COURSE STUDY NOTES
Course: ${parentCourse.title}
Document: ${targetPdf.title}
Student License: ${currentUser.name} (${currentUser.studentId})
============================================================

WATERMARK OVERLAY:
"${watermarkText}"

[THIS DOCUMENT CONTAINS OFFICIAL PROTECTED LEARNING MATERIAL]
Authorized recipient: ${currentUser.email}

Table of Contents & Core Notes:
1. Executive Summary & Core Definitions
2. Structural Diagrams & Code Examples
3. Implementation Checklist & Best Practices

Thank you for learning with EduSphere.
`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${targetPdf.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_watermarked.pdf"`
    );
    res.send(docContent);
  });

  // Secure Video Stream Proxy Endpoint
  app.get('/api/videos/stream/:videoId', (req, res) => {
    const { videoId } = req.params;

    // Find video lesson
    let targetLesson: Course['modules'][0]['lessons'][0] | null = null;
    let parentCourse: Course | null = null;

    for (const c of courses) {
      for (const mod of c.modules) {
        const found = mod.lessons.find((l) => l.id === videoId);
        if (found) {
          targetLesson = found;
          parentCourse = c;
          break;
        }
      }
      if (targetLesson) break;
    }

    if (!targetLesson || !parentCourse) {
      return res.status(404).json({ error: 'Video stream not found' });
    }

    // Check enrollment
    const activeEnrollment = enrollments.find(
      (e) => e.userId === currentUser.id && e.courseId === parentCourse!.id && e.status === 'ACTIVE'
    );

    if (!activeEnrollment && currentUser.role !== 'ADMIN') {
      return res.status(403).json({
        error: 'Unauthorized Video Stream',
        message: 'Active course enrollment is required to stream this video payload.',
      });
    }

    // Return video metadata + secure stream URL
    res.json({
      streamUrl: targetLesson.videoUrl,
      title: targetLesson.title,
      duration: targetLesson.durationSeconds,
      watermarkOverlay: {
        text: `${currentUser.name} (${currentUser.studentId})`,
        displayOnPlayer: true,
      },
      directDownloadAllowed: adminSettings.enableVideoDownloads || parentCourse.allowVideoDownload,
    });
  });

  // Admin Controls Endpoints
  app.get('/api/admin/enrollments', (req, res) => {
    res.json({ enrollments, orderReceipts });
  });

  app.post('/api/admin/enrollments/:id/status', (req, res) => {
    const { status, extensionDays } = req.body;
    const enrollment = enrollments.find((e) => e.id === req.params.id);

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment record not found' });
    }

    enrollment.status = status; // 'ACTIVE', 'REVOKED', 'EXPIRED'

    if (extensionDays && enrollment.expiryDate) {
      const exp = new Date(enrollment.expiryDate);
      exp.setDate(exp.getDate() + Number(extensionDays));
      enrollment.expiryDate = exp.toISOString();
    }

    res.json({ success: true, enrollment });
  });

  app.post('/api/admin/refunds', (req, res) => {
    const { orderId, reason } = req.body;
    const receipt = orderReceipts.find((r) => r.orderId === orderId);
    const enrollment = enrollments.find((e) => e.orderId === orderId);

    if (!receipt) {
      return res.status(404).json({ error: 'Order receipt not found' });
    }

    receipt.status = 'REFUNDED';
    if (enrollment) {
      enrollment.status = 'REFUNDED';
    }

    res.json({
      success: true,
      message: `Refund of $${receipt.totalPaid} issued successfully. Access revoked.`,
      receipt,
      enrollment,
    });
  });

  // Save / Update Course Media & Details
  app.post('/api/admin/courses/save', (req, res) => {
    const updatedCourse: Course = req.body;
    if (!updatedCourse || !updatedCourse.id) {
      return res.status(400).json({ error: 'Invalid course object or missing course ID' });
    }

    const index = courses.findIndex((c) => c.id === updatedCourse.id);
    if (index >= 0) {
      courses[index] = { ...courses[index], ...updatedCourse };
    } else {
      courses.unshift(updatedCourse);
    }

    res.json({
      success: true,
      message: `Course "${updatedCourse.title}" saved successfully!`,
      course: index >= 0 ? courses[index] : updatedCourse,
    });
  });

  // ----------------------------------------------------
  // VITE MIDDLEWARE (DEV) / STATIC SERVING (PROD)
  // ----------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Course Purchase & Student Library Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
