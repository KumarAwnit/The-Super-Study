import { Course, Enrollment, OrderReceipt, CourseProgress, AdminSettings, VideoBookmark, PDFBookmark, Certificate, UserProfile } from '../types';

export interface StudentDashboardResponse {
  enrollments: Enrollment[];
  receipts: OrderReceipt[];
  enrolledCourses: Course[];
  progressMap: Record<string, CourseProgress>;
  myPDFs: Array<{
    courseId: string;
    courseTitle: string;
    pdf: Course['pdfResources'][0];
    downloadAllowed: boolean;
    watermarkText: string;
  }>;
  videoBookmarks: VideoBookmark[];
  pdfBookmarks: PDFBookmark[];
  certificates: Certificate[];
  wishlistCourses: Course[];
  adminSettings: AdminSettings;
}

export const api = {
  // Auth
  async getCurrentUser(): Promise<UserProfile> {
    const res = await fetch('/api/auth/me');
    const data = await res.json();
    return data.user;
  },

  async registerStudent(data: {
    name: string;
    username?: string;
    email: string;
    phone: string;
    password?: string;
    confirmPassword?: string;
    state?: string;
    city?: string;
    preferredExam?: string;
    role?: 'STUDENT' | 'TEACHER' | 'ADMIN' | 'SUPER_ADMIN';
    avatar?: string;
    acceptTerms?: boolean;
  }): Promise<{ user: UserProfile; jwtToken: string; message: string }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Registration failed');
    return result;
  },

  async sendOTP(identifier: string, channel: 'EMAIL' | 'MOBILE'): Promise<{
    success: boolean;
    otpCode: string;
    channel: string;
    expiresInSeconds: number;
    expiresAt: string;
    message: string;
  }> {
    const res = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, channel }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to send OTP code');
    return result;
  },

  async loginStudent(params: {
    identifier?: string;
    password?: string;
    loginType?: 'PASSWORD' | 'OTP' | 'GOOGLE';
    otpCode?: string;
    captchaInput?: string;
    captchaExpected?: string;
    rememberMe?: boolean;
    googleUser?: { name: string; email: string; picture?: string };
  }): Promise<{ user: UserProfile; jwtToken: string; message: string }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Login failed');
    return result;
  },

  async requestPasswordReset(identifier: string, method?: 'EMAIL' | 'MOBILE'): Promise<{ 
    success: boolean; 
    message: string; 
    recoveryTarget: string;
    resetToken?: string;
    resetUrl?: string;
    otpCode?: string;
    expiresInMinutes?: number;
  }> {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, method }),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Password reset request failed');
    return result;
  },

  async resetPasswordWithToken(data: { token?: string; otpCode?: string; newPassword: string; confirmNewPassword?: string; identifier?: string }): Promise<{ success: boolean; message: string; user: UserProfile }> {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Password reset failed');
    return result;
  },

  async changePassword(data: { currentPassword: string; newPassword: string; confirmNewPassword: string }): Promise<{ success: boolean; message: string }> {
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to change password');
    return result;
  },

  async changeEmail(data: { newEmail: string; otpCode: string }): Promise<{ success: boolean; user: UserProfile; message: string }> {
    const res = await fetch('/api/auth/change-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to update email');
    return result;
  },

  async changeMobile(data: { newPhone: string; otpCode: string }): Promise<{ success: boolean; user: UserProfile; message: string }> {
    const res = await fetch('/api/auth/change-mobile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Failed to update mobile number');
    return result;
  },

  async getLoginHistory(): Promise<{ history: any[]; activeSessions: any[] }> {
    const res = await fetch('/api/auth/login-history');
    const result = await res.json();
    return result;
  },

  async logoutAllDevices(): Promise<{ success: boolean; message: string }> {
    const res = await fetch('/api/auth/logout-all-devices', { method: 'POST' });
    const result = await res.json();
    return result;
  },

  async updateProfile(data: { name?: string; email?: string; phone?: string }): Promise<UserProfile> {
    const res = await fetch('/api/auth/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || 'Profile update failed');
    return result.user;
  },

  async switchRole(role: 'STUDENT' | 'ADMIN'): Promise<UserProfile> {
    const res = await fetch('/api/auth/switch-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    const data = await res.json();
    return data.user;
  },

  // Admin Settings
  async getAdminSettings(): Promise<AdminSettings> {
    const res = await fetch('/api/admin/settings');
    const data = await res.json();
    return data.settings;
  },

  async updateAdminSettings(settings: Partial<AdminSettings>): Promise<AdminSettings> {
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    return data.settings;
  },

  // Courses
  async getCourses(): Promise<Course[]> {
    const res = await fetch('/api/courses');
    const data = await res.json();
    return data.courses;
  },

  async getCourse(id: string): Promise<Course> {
    const res = await fetch(`/api/courses/${id}`);
    const data = await res.json();
    return data.course;
  },

  async saveCourse(course: Course): Promise<Course> {
    const res = await fetch('/api/admin/courses/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(course),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to save course');
    }
    const data = await res.json();
    return data.course;
  },

  // Enroll
  async enrollCourse(courseId: string, validityType: string, paymentMethod?: string): Promise<{ enrollment: Enrollment; receipt: OrderReceipt }> {
    const res = await fetch('/api/enroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, validityType, paymentMethod }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to enroll course');
    }
    return res.json();
  },

  // Student Dashboard
  async getStudentDashboard(): Promise<StudentDashboardResponse> {
    const res = await fetch('/api/student/dashboard');
    if (!res.ok) {
      throw new Error('Failed to load dashboard data');
    }
    return res.json();
  },

  // Update Video Watch Position & Lesson Completion Progress
  async updateProgress(params: {
    courseId: string;
    lessonId: string;
    lastPositionSeconds: number;
    durationSeconds: number;
    markCompleted?: boolean;
  }): Promise<{ progress: CourseProgress; certificateIssued: Certificate | null }> {
    const res = await fetch('/api/student/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return res.json();
  },

  // Video Bookmarks
  async addVideoBookmark(params: {
    courseId: string;
    lessonId: string;
    lessonTitle: string;
    courseTitle: string;
    timestampSeconds: number;
    note: string;
  }): Promise<VideoBookmark> {
    const res = await fetch('/api/student/bookmarks/video', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    return data.bookmark;
  },

  async deleteVideoBookmark(id: string): Promise<void> {
    await fetch(`/api/student/bookmarks/video/${id}`, { method: 'DELETE' });
  },

  // PDF Bookmarks
  async addPDFBookmark(params: {
    courseId: string;
    pdfId: string;
    pdfTitle: string;
    courseTitle: string;
    pageNumber: number;
    note: string;
  }): Promise<PDFBookmark> {
    const res = await fetch('/api/student/bookmarks/pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    return data.bookmark;
  },

  async deletePDFBookmark(id: string): Promise<void> {
    await fetch(`/api/student/bookmarks/pdf/${id}`, { method: 'DELETE' });
  },

  // Wishlist
  async toggleWishlist(courseId: string, isWishlisted: boolean): Promise<string[]> {
    const method = isWishlisted ? 'DELETE' : 'POST';
    const url = isWishlisted ? `/api/student/wishlist/${courseId}` : '/api/student/wishlist';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: !isWishlisted ? JSON.stringify({ courseId }) : undefined,
    });
    const data = await res.json();
    return data.wishlistCourseIds;
  },

  // Video Streaming Proxy Fetch
  async getVideoStream(videoId: string): Promise<{
    streamUrl: string;
    title: string;
    duration: number;
    watermarkOverlay: { text: string; displayOnPlayer: boolean };
    directDownloadAllowed: boolean;
  }> {
    const res = await fetch(`/api/videos/stream/${videoId}`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || 'Stream restricted');
    }
    return res.json();
  },

  // Admin Enrollments Management
  async getAdminEnrollments(): Promise<{ enrollments: Enrollment[]; orderReceipts: OrderReceipt[] }> {
    const res = await fetch('/api/admin/enrollments');
    return res.json();
  },

  async updateEnrollmentStatus(id: string, status: string, extensionDays?: number): Promise<Enrollment> {
    const res = await fetch(`/api/admin/enrollments/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, extensionDays }),
    });
    const data = await res.json();
    return data.enrollment;
  },

  async processRefund(orderId: string, reason: string): Promise<{ message: string; receipt: OrderReceipt }> {
    const res = await fetch('/api/admin/refunds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, reason }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Refund failed');
    }
    return res.json();
  }
};
