import { Course, UserProfile, AdminSettings, Enrollment, OrderReceipt, CourseProgress, VideoBookmark, PDFBookmark, Certificate } from '../types';

export const initialUser: UserProfile = {
  id: 'usr_student_101',
  name: 'Alex Rivera',
  email: 'alex.rivera@eduportal.com',
  phone: '+91 98765 43210',
  studentId: 'STD-84920',
  role: 'STUDENT',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
};

export const initialAdminSettings: AdminSettings = {
  enablePdfDownloads: true,
  enableVideoDownloads: false, // Default videos are streaming only
  watermarkFormat: '{name} • ID: {studentId} • The Super Study (TSS)',
  defaultValidity: 'LIFETIME',
  platformName: 'The Super Study (TSS)',
  watermark: {
    enabled: true,
    text: 'The Super Study (TSS)',
    type: 'DYNAMIC',
    opacity: 0.15,
    color: '#3b82f6',
    fontSize: 20,
    rotationAngle: -45,
    position: 'CENTER_DIAGONAL',
    includeStudentName: true,
    includeStudentId: true,
    includeStudentEmail: true,
    includeDownloadTimestamp: true,
    applyToPdfNotes: true,
    applyToPracticeSheets: true,
    applyToMockTests: true,
    applyToCertificates: true,
    applyToQuestionPapers: true,
    applyToAnswerKeys: true,
  },
};

export const sampleCourses: Course[] = [
  // ================= ₹99 COURSES =================
  {
    id: 'course-ssc-cgl',
    title: 'SSC CGL Complete Preparation Batch 2026',
    slug: 'ssc-cgl-complete-prep',
    subtitle: 'Tier-1 & Tier-2 Math, Reasoning, English & General Awareness',
    description: 'Master all Tier-1 and Tier-2 concepts with shortcut tricks, HD video lectures, topic-wise PDF notes, previous year questions (PYQs 2018-2025), and AI-powered speed tests.',
    category: 'SSC Exams',
    level: 'All Levels',
    instructor: {
      name: 'Rakesh Sharma & Team',
      title: 'Senior Quant & Reasoning Faculty (Selected SSC CGL AAO)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
    rating: 4.95,
    totalReviews: 8420,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Access Batch', price: 99, durationDays: null },
      { type: '1_YEAR', label: '1 Year Access', price: 99, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-01-10T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-ssc-01',
        title: 'SSC CGL Tier 1 & 2 Quick Revision Formula Book (Quant & Math)',
        fileUrl: '/api/pdf/download/pdf-ssc-01',
        fileSizeBytes: 4200000,
        pageCount: 45,
        description: 'Complete algebra, geometry, trigonometry formulas and mental math shortcuts.',
      },
      {
        id: 'pdf-ssc-02',
        title: '10,000+ TCS Pattern PYQs Question Bank with Detailed Solutions',
        fileUrl: '/api/pdf/download/pdf-ssc-02',
        fileSizeBytes: 8500000,
        pageCount: 120,
        description: 'Sorted chapterwise from 2018 to 2025 TCS pattern exams.',
      }
    ],
    modules: [
      {
        id: 'mod-ssc-1',
        title: 'Quantitative Aptitude: Complete Algebra & Trigonometry Tricks',
        lessons: [
          {
            id: 'les-ssc-101',
            title: '1.1 Number System & Unit Digit Rapid Calculation Methods',
            description: 'Learn 5-second shortcuts for remainders, trailing zeros, and unit digit calculation.',
            durationSeconds: 1200,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'Quantitative Aptitude: Complete Algebra & Trigonometry Tricks',
            order: 1,
          },
          {
            id: 'les-ssc-102',
            title: '1.2 Geometry & Mensuration 3D Exam Special Tricks',
            description: 'Circles, triangles, centroids, and volume formulas simplified for CGL Tier-2.',
            durationSeconds: 1450,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'Quantitative Aptitude: Complete Algebra & Trigonometry Tricks',
            order: 2,
          }
        ]
      }
    ]
  },
  {
    id: 'course-ssc-chsl-mts',
    title: 'SSC CHSL, CPO, MTS & GD Target Foundation Batch',
    slug: 'ssc-chsl-cpo-mts-gd-target',
    subtitle: 'Comprehensive Coverage for CHSL, CPO, MTS, GD Constable & JE General Studies',
    description: 'Designed specifically for candidates targeting SSC CHSL, CPO, MTS, GD, and JE. Covers General Intelligence, Reasoning, Arithmetic, Basic English, and General Knowledge with mock tests.',
    category: 'SSC Exams',
    level: 'All Levels',
    instructor: {
      name: 'Anil Verma & Faculty',
      title: 'SSC General Studies & Reasoning Mentor',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
    rating: 4.91,
    totalReviews: 6150,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Full Access', price: 99, durationDays: null },
      { type: '1_YEAR', label: '1 Year Access', price: 99, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-01-20T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-chsl-01',
        title: 'SSC CHSL & MTS Static GK & Current Affairs Capsule 2026',
        fileUrl: '/api/pdf/download/pdf-chsl-01',
        fileSizeBytes: 3900000,
        pageCount: 50,
        description: 'Indian polity, geography, history notes with mindmaps.',
      }
    ],
    modules: [
      {
        id: 'mod-chsl-1',
        title: 'General Intelligence & Logical Reasoning Mastery',
        lessons: [
          {
            id: 'les-chsl-101',
            title: '1.1 Syllogism & Coding-Decoding Short Tricks',
            description: 'Venn diagram methods and matrix coding speed drills.',
            durationSeconds: 1100,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'General Intelligence & Logical Reasoning Mastery',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-railway-ntpc-groupd',
    title: 'Railway Exams Master Course (NTPC, Group D, ALP & Technician)',
    slug: 'railway-ntpc-group-d-alp-technician',
    subtitle: 'CBT-1 & CBT-2 Complete Syllabus with Science, Maths & Reasoning',
    description: 'Target RRB NTPC, Group D, ALP (Assistant Loco Pilot), Technician, and RRB JE. Includes special General Science (Physics, Chemistry, Biology) NCERT class notes and CBT full length mock tests.',
    category: 'Railway Exams',
    level: 'All Levels',
    instructor: {
      name: 'Er. Jitendra Kumar',
      title: 'Ex-Railway Senior Section Engineer (RRB Expert)',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800&auto=format&fit=crop&q=80',
    rating: 4.93,
    totalReviews: 9210,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Access', price: 99, durationDays: null },
      { type: '1_YEAR', label: '1 Year Access', price: 99, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-02-01T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-rrb-01',
        title: 'RRB NTPC & Group D NCERT General Science Special Handbook',
        fileUrl: '/api/pdf/download/pdf-rrb-01',
        fileSizeBytes: 5100000,
        pageCount: 65,
        description: 'Complete Class 9th & 10th Physics, Chemistry, Biology point-by-point notes.',
      }
    ],
    modules: [
      {
        id: 'mod-rrb-1',
        title: 'General Science NCERT Foundation (Physics & Chemistry)',
        lessons: [
          {
            id: 'les-rrb-101',
            title: '1.1 Physics Laws of Motion, Work, Energy & Power Numerical Tricks',
            description: 'Solve RRB ALP and Group D physics numerical problems in under 30 seconds.',
            durationSeconds: 1250,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'General Science NCERT Foundation (Physics & Chemistry)',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-banking-pro',
    title: 'Banking Exams Complete Victory Batch (SBI, IBPS, RBI)',
    slug: 'banking-exams-sbi-ibps-rbi-po-clerk',
    subtitle: 'SBI PO, IBPS PO, IBPS Clerk, RRB PO/Clerk & RBI Grade B Prelims + Mains',
    description: 'High-level Puzzles, Seating Arrangements, Data Interpretation (DI), Speed Maths, Financial Awareness, Banking Awareness, and Descriptive English guidance for all bank exams.',
    category: 'Banking Exams',
    level: 'All Levels',
    instructor: {
      name: 'Priyanka Sen',
      title: 'Ex-SBI PO & Senior Banking Mentor',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&auto=format&fit=crop&q=80',
    rating: 4.96,
    totalReviews: 5310,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Unlimited Access', price: 99, durationDays: null },
      { type: '1_YEAR', label: '1 Year Full Access', price: 99, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-02-10T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-bank-01',
        title: 'Banking Awareness & Current Financial Terms 2026 PDF',
        fileUrl: '/api/pdf/download/pdf-bank-01',
        fileSizeBytes: 4100000,
        pageCount: 55,
        description: 'RBI policies, monetary policy updates, inflation metrics, and banking jargon.',
      }
    ],
    modules: [
      {
        id: 'mod-bank-1',
        title: 'High-Level Data Interpretation & Mains Puzzles',
        lessons: [
          {
            id: 'les-bank-101',
            title: '1.1 Advanced Caselet DI & Radar Graph Shortcuts',
            description: 'Solving complex multi-statement caselet DI questions for SBI PO Mains.',
            durationSeconds: 1380,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'High-Level Data Interpretation & Mains Puzzles',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-police-defence',
    title: 'Police & Defence Exams Target Course (UP Police, Bihar Police, NDA, CDS)',
    slug: 'police-defence-up-police-bihar-police-nda-cds',
    subtitle: 'UP Sub Inspector, Constable, Bihar Police, NDA, CDS & AFCAT Special Batch',
    description: 'Comprehensive physical and written test prep. Includes GK, Hindi Grammar, Law & Constitution (Mool Vidhi), Mathematics, General Science, and Defence SSB orientation tips.',
    category: 'Police & Defence',
    level: 'All Levels',
    instructor: {
      name: 'Capt. Vikramaditya (Retd.)',
      title: 'Defence Officer & Physical Training Specialist',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&auto=format&fit=crop&q=80',
    rating: 4.88,
    totalReviews: 4120,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Access', price: 99, durationDays: null },
      { type: '1_YEAR', label: '1 Year Access', price: 99, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-02-15T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-pol-01',
        title: 'Mool Vidhi (Basic Law) & Indian Constitution PDF Notes',
        fileUrl: '/api/pdf/download/pdf-pol-01',
        fileSizeBytes: 3800000,
        pageCount: 42,
        description: 'IPC, CRPC sections and constitutional amendment summaries for SI & Police exams.',
      }
    ],
    modules: [
      {
        id: 'mod-pol-1',
        title: 'Samanya Hindi Grammar & Mool Vidhi Essentials',
        lessons: [
          {
            id: 'les-pol-101',
            title: '1.1 Hindi Vyakaran: Sandhi, Samas & Ras Alankar Rules',
            description: 'Master Hindi grammar rules for scoring 100% marks in UP Police and Constable exams.',
            durationSeconds: 1020,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoylikes.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'Samanya Hindi Grammar & Mool Vidhi Essentials',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-teaching-cuet-jee-neet',
    title: 'Teaching, CUET UG/PG, JEE Main & NEET Foundation Course',
    slug: 'teaching-cuet-jee-neet-foundation',
    subtitle: 'CTET, UPTET, KVS, Bihar TRE, CUET, JEE Main Math/Physics & NEET Biology',
    description: 'Covers CTET Paper 1 & 2 Child Development Pedagogy (CDP), KVS/TRE Teaching Methodology, CUET Domain Subjects, and JEE/NEET foundational concepts with mock test series.',
    category: 'Teaching & Entrance',
    level: 'All Levels',
    instructor: {
      name: 'Prof. S. N. Mishra & Dr. Rashmi',
      title: 'Senior Pedagogy & Entrance Exam Authors',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
    rating: 4.92,
    totalReviews: 3890,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Unlimited Access', price: 99, durationDays: null },
      { type: '1_YEAR', label: '1 Year Full Access', price: 99, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-02-20T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-tch-01',
        title: 'Child Development & Pedagogy (CDP) Complete Theory Notes',
        fileUrl: '/api/pdf/download/pdf-tch-01',
        fileSizeBytes: 4600000,
        pageCount: 50,
        description: 'Piaget, Vygotsky, Kohlberg theories and NEP 2020 teaching principles.',
      }
    ],
    modules: [
      {
        id: 'mod-tch-1',
        title: 'Child Psychology, Pedagogy & Teaching Methodology',
        lessons: [
          {
            id: 'les-tch-101',
            title: '1.1 Learning Theories & NEP 2020 Key Frameworks',
            description: 'Understanding CTET CDP repeated question patterns and pedagogy logic.',
            durationSeconds: 1150,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'Child Psychology, Pedagogy & Teaching Methodology',
            order: 1,
          }
        ]
      }
    ]
  },

  // ================= ₹199 PREMIUM COURSES =================
  {
    id: 'course-gate-all-branches',
    title: 'GATE 2027 Engineering Master Course (All Branches: CSE, ECE, EE, ME, CE, DA/AI)',
    slug: 'gate-engineering-master-all-branches',
    subtitle: 'Comprehensive Coverage for Computer Science, Electrical, Mechanical, Civil & Data Science',
    description: 'Complete GATE syllabus covered from basic concepts to advanced numerical problem solving. Includes Engineering Mathematics, General Aptitude, core technical subjects, subject tests, and full mock tests.',
    category: 'Engineering & GATE',
    level: 'Advanced',
    instructor: {
      name: 'Prof. K. V. Subramanian (IIT Alumni)',
      title: 'Top GATE Faculty with 18+ Years Experience (AIR 04 GATE)',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
    rating: 4.98,
    totalReviews: 11200,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Premium Access', price: 199, durationDays: null },
      { type: '1_YEAR', label: '1 Year Full Access', price: 199, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-01-05T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-gate-01',
        title: 'GATE Engineering Mathematics & Aptitude Formula Bible',
        fileUrl: '/api/pdf/download/pdf-gate-01',
        fileSizeBytes: 7200000,
        pageCount: 88,
        description: 'Linear algebra, calculus, probability, differential equations and numerical shortcuts.',
      },
      {
        id: 'pdf-gate-02',
        title: 'GATE 30 Years Subjectwise Solved Papers (1995-2025)',
        fileUrl: '/api/pdf/download/pdf-gate-02',
        fileSizeBytes: 14500000,
        pageCount: 210,
        description: 'Detailed step-by-step mathematical explanations for NAT, MSQ, and MCQ questions.',
      }
    ],
    modules: [
      {
        id: 'mod-gate-1',
        title: 'Engineering Mathematics & Aptitude High-Scoring Tricks',
        lessons: [
          {
            id: 'les-gate-101',
            title: '1.1 Linear Algebra: Eigenvalues, Eigenvectors & Diagonalization',
            description: 'Solve GATE 2-mark matrix questions in under 40 seconds without expanding determinants.',
            durationSeconds: 1520,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'Engineering Mathematics & Aptitude High-Scoring Tricks',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-upsc-civil-services',
    title: 'UPSC Civil Services (IAS / IPS) Complete Prelims + Mains Masterclass',
    slug: 'upsc-civil-services-ias-ips-prelims-mains',
    subtitle: 'GS Paper 1-4, CSAT, Essay Writing, Answer Writing & Current Affairs Analysis',
    description: 'Comprehensive preparation for IAS, IPS, IFS, and IRS exams. Includes Polity (Laxmikanth), History (Spectrum), Economy, Geography, Environment, Ethics (GS4), CSAT, and daily answer writing feedback.',
    category: 'Civil Services',
    level: 'Advanced',
    instructor: {
      name: 'Dr. Alok Nath IAS (Retd.) & Expert Team',
      title: 'Former Bureaucrat & UPSC CSE Mentor',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&auto=format&fit=crop&q=80',
    rating: 4.97,
    totalReviews: 14850,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Premium Access', price: 199, durationDays: null },
      { type: '1_YEAR', label: '1 Year Full Access', price: 199, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-01-01T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-upsc-01',
        title: 'UPSC Indian Polity & Constitution Mindmaps (Laxmikanth Summary)',
        fileUrl: '/api/pdf/download/pdf-upsc-01',
        fileSizeBytes: 9800000,
        pageCount: 110,
        description: 'Complete Articles, Fundamental Rights, Directive Principles, and Landmark Supreme Court judgments.',
      },
      {
        id: 'pdf-upsc-02',
        title: 'UPSC Mains GS Answer Writing Model Frameworks & Samples',
        fileUrl: '/api/pdf/download/pdf-upsc-02',
        fileSizeBytes: 8200000,
        pageCount: 95,
        description: 'Introduction, Body structure, Case studies, and Conclusion templates for GS1, GS2, GS3 & GS4.',
      }
    ],
    modules: [
      {
        id: 'mod-upsc-1',
        title: 'Indian Polity & Constitutional Governance Mastery',
        lessons: [
          {
            id: 'les-upsc-101',
            title: '1.1 Fundamental Rights vs DPSP: Landmark Supreme Court Cases',
            description: 'Deep analytical lecture on Kesavananda Bharati, Minerva Mills, and Basic Structure Doctrine.',
            durationSeconds: 1680,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutback2015.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'Indian Polity & Constitutional Governance Mastery',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-state-psc-all',
    title: 'State PSC Master Course (UPPSC, BPSC, MPPSC, RPSC & All State PSCs)',
    slug: 'state-psc-uppsc-bpsc-mppsc-rpsc-master-batch',
    subtitle: 'Combined Prelims + Mains Foundation for UP PCS, Bihar PCS, MP PCS & RAS',
    description: 'Target state public service commission officer rank posts. Covers State Special GK (UP GK, Bihar Special, MP Special, Rajasthan Special), Indian History, Economy, Polity, and Mains Essay Writing.',
    category: 'State PSC Exams',
    level: 'Advanced',
    instructor: {
      name: 'Mahendra Pratap Singh & Panel',
      title: 'State PSC Top Ranker & Chief GS Mentor',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80',
    rating: 4.94,
    totalReviews: 8940,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime Premium Access', price: 199, durationDays: null },
      { type: '1_YEAR', label: '1 Year Full Access', price: 199, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2026-01-12T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-psc-01',
        title: 'State Special GK Compendium (UP, Bihar, MP, Rajasthan, UK)',
        fileUrl: '/api/pdf/download/pdf-psc-01',
        fileSizeBytes: 6800000,
        pageCount: 85,
        description: 'State geography, culture, history, census data, and economic surveys.',
      }
    ],
    modules: [
      {
        id: 'mod-psc-1',
        title: 'State Special History, Geography & Economic Survey',
        lessons: [
          {
            id: 'les-psc-101',
            title: '1.1 State Budget Analysis & Local Governance Acts',
            description: 'Key schemes, budget allocations, and state administrative hierarchy.',
            durationSeconds: 1320,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80',
            moduleTitle: 'State Special History, Geography & Economic Survey',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-old-batch-ssc-2024',
    title: 'TSS Old Batch: SSC CGL, CHSL & CPO 2024-2025 Foundation Archive (100% FREE)',
    slug: 'tss-old-batch-ssc-cgl-chsl-cpo-2024-2025-free',
    subtitle: 'Recorded Masterclass Batch • 120+ Video Lectures, 45+ PDF Revision Notes & PYQs',
    description: 'Complete archived recorded batch from the 2024-2025 SSC foundation program. Covers Quantitative Aptitude, English Comprehension, Reasoning, and General Awareness. Fully accessible for ₹0 (100% FREE for all TSS aspirants).',
    category: 'Old Batches (FREE)',
    level: 'All Levels',
    isOldBatchFree: true,
    batchYear: '2024-2025 Archive',
    instructor: {
      name: 'Rakesh Sharma & Team TSS',
      title: 'TSS Senior SSC Mentor (Ex-Inspector)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
    rating: 4.97,
    totalReviews: 12450,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime 100% Free Access', price: 0, durationDays: null },
      { type: '1_YEAR', label: '1 Year Free Access', price: 0, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2025-06-01T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-old-ssc-01',
        title: 'TSS Old Batch: 2024 SSC CGL Tier-1 All Shifts Solved PYQ Compilation PDF',
        fileUrl: '/api/pdf/download/pdf-old-ssc-01',
        fileSizeBytes: 4800000,
        pageCount: 78,
        description: 'Complete shift-wise solution pdf with TSS short tricks for Quant and Reasoning.',
      }
    ],
    modules: [
      {
        id: 'mod-old-ssc-1',
        title: '2024-2025 Archive: Quantitative Aptitude Speed Drills',
        lessons: [
          {
            id: 'les-old-ssc-101',
            title: '1.1 Old Batch Special: Number System & Digital Sum Trick Masterclass',
            description: 'Archived lecture on solving complex SSC arithmetic problems using Digital Sum.',
            durationSeconds: 1520,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&auto=format&fit=crop&q=80',
            moduleTitle: '2024-2025 Archive: Quantitative Aptitude Speed Drills',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-old-batch-railway-banking-2024',
    title: 'TSS Old Batch: Railway NTPC, Group D & Bank PO Recorded Archive (100% FREE)',
    slug: 'tss-old-batch-railway-ntpc-banking-2024-free',
    subtitle: 'Free Recorded Revision Batch • General Science NCERT, High-Level Puzzles & Speed Maths',
    description: 'Archived lectures and PDF handbooks for Railway NTPC, ALP, Group D, SBI PO, and IBPS Clerk exams. Enjoy unlimited 100% free lifetime streaming and watermarked PDF downloads.',
    category: 'Old Batches (FREE)',
    level: 'All Levels',
    isOldBatchFree: true,
    batchYear: '2024-2025 Archive',
    instructor: {
      name: 'Er. Jitendra Kumar & Priyanka Sen',
      title: 'TSS Railway & Banking Senior Faculty',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=800&auto=format&fit=crop&q=80',
    rating: 4.95,
    totalReviews: 9820,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime 100% Free Access', price: 0, durationDays: null },
      { type: '1_YEAR', label: '1 Year Free Access', price: 0, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2025-05-15T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-old-rrb-01',
        title: 'TSS Old Batch: NCERT Science Class 9 & 10 One-Liner Notes PDF',
        fileUrl: '/api/pdf/download/pdf-old-rrb-01',
        fileSizeBytes: 5200000,
        pageCount: 60,
        description: 'Important Physics, Chemistry, Biology formulas and diagrams for Railway & SSC.',
      }
    ],
    modules: [
      {
        id: 'mod-old-rrb-1',
        title: '2024-2025 Archive: General Science & High-Speed DI',
        lessons: [
          {
            id: 'les-old-rrb-101',
            title: '1.1 Old Batch Special: Electricity & Magnetism Numerical Shortcut',
            description: 'Archived class on solving Ohm Law and Circuit resistance problems in 20 seconds.',
            durationSeconds: 1400,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?w=400&auto=format&fit=crop&q=80',
            moduleTitle: '2024-2025 Archive: General Science & High-Speed DI',
            order: 1,
          }
        ]
      }
    ]
  },
  {
    id: 'course-old-batch-upsc-statepsc-2024',
    title: 'TSS Old Batch: UPSC GS & State PSC Complete Foundation Archive (100% FREE)',
    slug: 'tss-old-batch-upsc-state-psc-gs-2024-free',
    subtitle: 'Free Recorded Lectures • Indian Polity, Modern History, Geography & State Special GK',
    description: 'Comprehensive recorded archive of previous session UPSC Civil Services and State PCS General Studies foundation classes. Designed for self-paced revision for ₹0.',
    category: 'Old Batches (FREE)',
    level: 'All Levels',
    isOldBatchFree: true,
    batchYear: '2024-2025 Archive',
    instructor: {
      name: 'Dr. Vivek Swaroop & Mahendra Singh',
      title: 'TSS Chief Civil Services Mentors',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
    thumbnail: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&auto=format&fit=crop&q=80',
    rating: 4.98,
    totalReviews: 11100,
    validityOptions: [
      { type: 'LIFETIME', label: 'Lifetime 100% Free Access', price: 0, durationDays: null },
      { type: '1_YEAR', label: '1 Year Free Access', price: 0, durationDays: 365 },
    ],
    allowPdfDownload: true,
    allowVideoDownload: false,
    certificateEnabled: true,
    createdAt: '2025-04-10T08:00:00Z',
    pdfResources: [
      {
        id: 'pdf-old-upsc-01',
        title: 'TSS Old Batch: Indian Constitution & Polity Articles 1 to 395 Mindmap PDF',
        fileUrl: '/api/pdf/download/pdf-old-upsc-01',
        fileSizeBytes: 6100000,
        pageCount: 92,
        description: 'Complete Indian Polity revision notes with Lakshmikanth summary diagrams.',
      }
    ],
    modules: [
      {
        id: 'mod-old-upsc-1',
        title: '2024-2025 Archive: Constitutional Amendments & Preamble Mastery',
        lessons: [
          {
            id: 'les-old-upsc-101',
            title: '1.1 Old Batch Special: Major Constitutional Amendments Summary',
            description: 'Archived lecture breaking down 42nd, 44th, 73rd, 74th, 86th & 105th Amendments.',
            durationSeconds: 1650,
            videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
            thumbnailUrl: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&auto=format&fit=crop&q=80',
            moduleTitle: '2024-2025 Archive: Constitutional Amendments & Preamble Mastery',
            order: 1,
          }
        ]
      }
    ]
  }
];

export const initialEnrollments: Enrollment[] = [
  {
    id: 'enr_001',
    userId: 'usr_student_101',
    courseId: 'course-ssc-cgl',
    courseTitle: 'SSC CGL Complete Preparation Batch 2026',
    courseThumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
    purchaseDate: '2026-06-10T10:15:00Z',
    validityType: 'LIFETIME',
    expiryDate: null, // Lifetime access
    status: 'ACTIVE',
    pricePaid: 99,
    paymentMethod: 'UPI (GPay - alex@okicici)',
    orderId: 'ORD-984021',
  },
  {
    id: 'enr_002',
    userId: 'usr_student_101',
    courseId: 'course-upsc-civil-services',
    courseTitle: 'UPSC Civil Services (IAS / IPS) Complete Prelims + Mains Masterclass',
    courseThumbnail: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&auto=format&fit=crop&q=80',
    purchaseDate: '2026-07-01T14:20:00Z',
    validityType: 'LIFETIME',
    expiryDate: null,
    status: 'ACTIVE',
    pricePaid: 199,
    paymentMethod: 'Razorpay / UPI',
    orderId: 'ORD-984099',
  }
];

export const initialOrderReceipts: OrderReceipt[] = [
  {
    orderId: 'ORD-984021',
    userId: 'usr_student_101',
    studentName: 'Alex Rivera',
    studentEmail: 'alex.rivera@eduportal.com',
    courseId: 'course-ssc-cgl',
    courseTitle: 'SSC CGL Complete Preparation Batch 2026',
    validityType: 'LIFETIME',
    purchaseDate: '2026-06-10T10:15:00Z',
    expiryDate: null,
    subtotal: 99.00,
    tax: 0.00,
    totalPaid: 99.00,
    paymentMethod: 'UPI (GPay)',
    transactionHash: 'TXN_984021_84920_CGL',
    status: 'COMPLETED',
  },
  {
    orderId: 'ORD-984099',
    userId: 'usr_student_101',
    studentName: 'Alex Rivera',
    studentEmail: 'alex.rivera@eduportal.com',
    courseId: 'course-upsc-civil-services',
    courseTitle: 'UPSC Civil Services (IAS / IPS) Complete Prelims + Mains Masterclass',
    validityType: 'LIFETIME',
    purchaseDate: '2026-07-01T14:20:00Z',
    expiryDate: null,
    subtotal: 199.00,
    tax: 0.00,
    totalPaid: 199.00,
    paymentMethod: 'Razorpay / UPI',
    transactionHash: 'TXN_984099_84920_UPSC',
    status: 'COMPLETED',
  }
];

export const initialProgress: Record<string, CourseProgress> = {
  'course-ssc-cgl': {
    courseId: 'course-ssc-cgl',
    completedLessonIds: ['les-ssc-101'],
    lastWatchedLessonId: 'les-ssc-102',
    videoProgressMap: {
      'les-ssc-101': {
        lessonId: 'les-ssc-101',
        lastPositionSeconds: 1200,
        durationSeconds: 1200,
        isCompleted: true,
        updatedAt: '2026-07-20T16:00:00Z'
      },
      'les-ssc-102': {
        lessonId: 'les-ssc-102',
        lastPositionSeconds: 350,
        durationSeconds: 1450,
        isCompleted: false,
        updatedAt: '2026-07-27T18:30:00Z'
      }
    },
    overallPercentage: 50,
    isCertificateClaimed: false,
  },
  'course-upsc-civil-services': {
    courseId: 'course-upsc-civil-services',
    completedLessonIds: ['les-upsc-101'],
    lastWatchedLessonId: 'les-upsc-101',
    videoProgressMap: {
      'les-upsc-101': {
        lessonId: 'les-upsc-101',
        lastPositionSeconds: 1680,
        durationSeconds: 1680,
        isCompleted: true,
        updatedAt: '2026-07-15T11:00:00Z'
      }
    },
    overallPercentage: 100,
    isCertificateClaimed: true,
  }
};

export const initialBookmarksVideo: VideoBookmark[] = [
  {
    id: 'bmk_vid_01',
    courseId: 'course-fullstack-pro',
    courseTitle: 'Full-Stack Modern Web Engineering 2026',
    lessonId: 'les-fs-102',
    lessonTitle: '1.2 TypeScript Deep Dive: Generics, Enums & Interfaces',
    timestampSeconds: 255, // 4:15
    note: 'Key explanation on how generic constraints prevent runtime type errors in backend handlers.',
    createdAt: '2026-07-27T18:31:00Z',
  }
];

export const initialBookmarksPDF: PDFBookmark[] = [
  {
    id: 'bmk_pdf_01',
    courseId: 'course-fullstack-pro',
    courseTitle: 'Full-Stack Modern Web Engineering 2026',
    pdfId: 'pdf-fs-01',
    pdfTitle: 'Full-Stack Architecture Cheat Sheet & Blueprint',
    pageNumber: 12,
    note: 'Database indexing strategies and JWT token invalidation flow chart.',
    createdAt: '2026-07-22T10:00:00Z',
  }
];

export const initialCertificates: Certificate[] = [
  {
    id: 'cert_ds_982',
    certificateNumber: 'CERT-DS-2026-84920',
    userId: 'usr_student_101',
    studentName: 'Alex Rivera',
    courseId: 'course-data-science',
    courseTitle: 'Data Science, AI & Machine Learning Masterclass',
    instructorName: 'Elena Rostova, Ph.D.',
    issueDate: '2026-07-18',
    verificationUrl: 'https://edusphere.cert/verify/CERT-DS-2026-84920',
  }
];
