export type ValidityType = 'LIFETIME' | '1_YEAR' | '6_MONTHS' | '3_MONTHS';

export interface PDFResource {
  id: string;
  title: string;
  fileUrl: string;
  fileSizeBytes: number;
  pageCount: number;
  description: string;
  allowDownloadOverride?: boolean; // course specific override if needed
}

export interface VideoLesson {
  id: string;
  title: string;
  description: string;
  durationSeconds: number;
  videoUrl: string; // secure stream url
  thumbnailUrl: string;
  moduleTitle: string;
  order: number;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: VideoLesson[];
}

export interface ValidityOption {
  type: ValidityType;
  label: string;
  price: number;
  durationDays: number | null; // null for Lifetime
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  instructor: {
    name: string;
    title: string;
    avatar: string;
    bio?: string;
    subjectIcon?: string;
    totalStudents?: number;
    rating?: number;
    courseCount?: number;
  };
  thumbnail: string;
  bannerImage?: string;
  coverImage?: string;
  subjectIcon?: string;
  categoryIcon?: string;
  watermarkPromotional?: boolean;
  storageProvider?: 'Cloudinary' | 'AWS S3' | 'Firebase Storage';
  rating: number;
  totalReviews: number;
  totalStudents?: number;
  language?: string;
  validityOptions: ValidityOption[];
  modules: CourseModule[];
  pdfResources: PDFResource[];
  allowPdfDownload: boolean; // default course level toggle
  allowVideoDownload: boolean;
  certificateEnabled: boolean;
  isOldBatchFree?: boolean;
  batchYear?: string;
  createdAt: string;
}

export type MediaAssetType = 
  | 'THUMBNAIL' 
  | 'BANNER' 
  | 'INSTRUCTOR_PHOTO' 
  | 'COVER' 
  | 'SUBJECT_ICON' 
  | 'CATEGORY_ICON' 
  | 'CHAPTER_THUMBNAIL' 
  | 'LESSON_THUMBNAIL';

export interface MediaAsset {
  id: string;
  type: MediaAssetType;
  title: string;
  url: string;
  originalName: string;
  fileSizeBytes: number;
  dimensions: { width: number; height: number };
  format: string;
  storageProvider: 'Cloudinary' | 'AWS S3' | 'Firebase Storage';
  watermarked: boolean;
  uploadedAt: string;
  courseId?: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  courseThumbnail: string;
  purchaseDate: string;
  validityType: ValidityType;
  expiryDate: string | null; // null for lifetime
  status: 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'REFUNDED';
  pricePaid: number;
  paymentMethod: string;
  orderId: string;
}

export interface OrderReceipt {
  orderId: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  validityType: ValidityType;
  purchaseDate: string;
  expiryDate: string | null;
  subtotal: number;
  tax: number;
  totalPaid: number;
  paymentMethod: string;
  transactionHash: string;
  status: 'COMPLETED' | 'REFUNDED';
}

export interface VideoProgress {
  lessonId: string;
  lastPositionSeconds: number;
  durationSeconds: number;
  isCompleted: boolean;
  updatedAt: string;
}

export interface CourseProgress {
  courseId: string;
  completedLessonIds: string[];
  lastWatchedLessonId?: string;
  videoProgressMap: Record<string, VideoProgress>; // lessonId -> VideoProgress
  overallPercentage: number;
  isCertificateClaimed: boolean;
}

export interface VideoBookmark {
  id: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  courseTitle: string;
  timestampSeconds: number;
  note: string;
  createdAt: string;
}

export interface PDFBookmark {
  id: string;
  courseId: string;
  pdfId: string;
  pdfTitle: string;
  courseTitle: string;
  pageNumber: number;
  note: string;
  createdAt: string;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  userId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  instructorName: string;
  issueDate: string;
  verificationUrl: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username?: string;
  email: string;
  phone?: string;
  studentId: string;
  role: 'STUDENT' | 'TEACHER' | 'ADMIN' | 'SUPER_ADMIN';
  avatar: string;
  state?: string;
  city?: string;
  preferredExam?: string;
  acceptTerms?: boolean;
}

export interface LoginHistoryItem {
  id: string;
  userId: string;
  timestamp: string;
  ip: string;
  device: string;
  location: string;
  authMethod: 'Password' | 'Mobile OTP' | 'Email OTP' | 'Google Sign-In';
  status: 'SUCCESS' | 'FAILED' | 'LOCKED';
}

export interface WatermarkConfig {
  enabled: boolean;
  text: string; // Default: "The Super Study (TSS)"
  type: 'STATIC' | 'DYNAMIC'; // STATIC = text only, DYNAMIC = text + student details
  opacity: number; // 0.05 to 0.5 (e.g. 0.15 = 15%)
  color: string; // e.g. "#3b82f6" (Light Blue) or "#94a3b8" (Light Gray)
  fontSize: number; // e.g. 20
  rotationAngle: number; // e.g. -45
  position: 'CENTER_DIAGONAL' | 'GRID_REPEAT' | 'TOP_HEADER' | 'BOTTOM_FOOTER';
  includeStudentName: boolean;
  includeStudentId: boolean;
  includeStudentEmail: boolean;
  includeDownloadTimestamp: boolean;
  applyToPdfNotes: boolean;
  applyToPracticeSheets: boolean;
  applyToMockTests: boolean;
  applyToCertificates: boolean;
  applyToQuestionPapers: boolean;
  applyToAnswerKeys: boolean;
}

export interface AdminSettings {
  enablePdfDownloads: boolean; // Global admin control
  enableVideoDownloads: boolean; // Global admin control
  watermarkFormat: string; // e.g., "{name} ({studentId})"
  defaultValidity: ValidityType;
  platformName: string;
  watermark: WatermarkConfig;
}

export interface WishlistItem {
  courseId: string;
  addedAt: string;
}

export interface SyllabusTopic {
  topicName: string;
  subtopics: string[];
  importance: 'HIGH' | 'MEDIUM' | 'LOW';
  videosCount?: number;
  pdfsCount?: number;
  mcqsCount?: number;
  hasPyqs?: boolean;
  hasAiNotes?: boolean;
  completed?: boolean;
}

export interface SyllabusSubject {
  id: string;
  subjectName: string;
  weightageMarks: number;
  iconName?: string;
  difficulty?: 'Easy' | 'Moderate' | 'Hard';
  studyHours?: number;
  completionPercentage?: number;
  topics: SyllabusTopic[];
}

export interface ExamDetail {
  id: string;
  name: string; // e.g. "SSC CGL", "GATE CSE", "UPSC Civil Services"
  categoryCode: string; // e.g. "SSC", "GATE", "UPSC"
  fullName: string;
  conductingBody: string;
  eligibility: string;
  ageLimit?: string;
  lastDate?: string;
  notificationPdfUrl?: string;
  applyNowUrl?: string;
  coursePrice?: number;
  originalCoursePrice?: number;
  bannerImage?: string;
  logoUrl?: string;
  selectionProcess: string[];
  pattern: {
    totalMarks: number;
    durationMinutes: number;
    negativeMarking: string;
    sectionsCount: number;
  };
  syllabus: SyllabusSubject[];
  cutoffTrends: {
    year: string;
    category: string;
    cutoffMarks: number;
  }[];
}

export interface ExamCategory {
  id: string;
  code: string; // "SSC", "GATE", "UPSC", "STATE_PSC", "RAILWAY", "BANKING", "TEACHING", "POLICE", "DEFENCE", "ENG_MED", "HIGHER_EDU", "STATE_EXAMS"
  title: string; // e.g. "SSC Exams"
  description: string;
  badgeColor: string;
  subExams: string[]; // e.g. ["SSC CGL", "SSC CHSL", "SSC CPO", ...]
  bannerImage: string; // High-quality 16:9 banner image
  logoUrl: string; // Exam logo URL (512x512)
  categoryIcon?: string; // Optional icon name
  storageProvider?: 'Cloudinary' | 'AWS S3' | 'Firebase Storage';
  imageResolution?: string;
}

export interface MockQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  subject: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface MockTest {
  id: string;
  examId: string;
  examName: string;
  title: string;
  isAiGenerated?: boolean;
  totalQuestions: number;
  timeLimitMinutes: number;
  questions: MockQuestion[];
}

export interface CurrentArticle {
  id: string;
  title: string;
  category: string;
  date: string;
  summary: string;
  content: string;
  relatedExams: string[];
}

export interface ExamNotification {
  id: string;
  examName: string;
  title: string;
  date: string;
  type: 'NOTIFICATION' | 'ADMIT_CARD' | 'RESULT' | 'CUTOFF' | 'DATE_EXTENDED';
  linkUrl?: string;
  details: string;
}

export interface StudyPlanItem {
  id: string;
  dayNumber: number;
  title: string;
  subject: string;
  targetDurationMinutes: number;
  tasks: string[];
  completed: boolean;
}

// ================= MULTI-AI INTEGRATION TYPES =================
export type AIProviderId = 'openai' | 'gemini' | 'anthropic' | 'xai' | 'deepseek' | 'openrouter';

export type AIFeatureType = 
  | 'AI_TUTOR'
  | 'AI_DOUBT_SOLVER'
  | 'AI_MOCK_TEST_GENERATOR'
  | 'AI_QUIZ_GENERATOR'
  | 'AI_NOTES_GENERATOR'
  | 'AI_PDF_SUMMARY'
  | 'AI_FLASHCARDS'
  | 'AI_STUDY_PLANNER'
  | 'AI_ROADMAP_GENERATOR'
  | 'AI_ANSWER_EXPLANATION'
  | 'AI_PERFORMANCE_ANALYSIS'
  | 'AI_PERSONALIZED_LEARNING';

export interface AIProviderConfig {
  id: AIProviderId;
  name: string;
  model: string;
  enabled: boolean;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  isDefault: boolean;
  apiKeyEnvVar: string;
  apiKeyConfigured: boolean;
  latencyMs: number;
  successRate: number;
  totalRequests: number;
  totalTokensUsed: number;
  estimatedCostUSD: number;
  errorCount: number;
  lastTestedAt?: string;
}

export interface AIRequestLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  featureType: AIFeatureType;
  primaryProvider: AIProviderId;
  actualProviderUsed: AIProviderId;
  isFallbackUsed: boolean;
  promptSnippet: string;
  status: 'SUCCESS' | 'FAILED' | 'RATE_LIMITED';
  latencyMs: number;
  tokensUsed: number;
  estimatedCostUSD: number;
  errorMessage?: string;
}

export interface AIMultiSettings {
  defaultProvider: AIProviderId;
  autoFallbackEnabled: boolean;
  dailyUserLimitRequests: number;
  providers: AIProviderConfig[];
}

