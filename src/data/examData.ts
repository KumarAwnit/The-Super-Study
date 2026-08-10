import { ExamCategory, ExamDetail, MockTest, CurrentArticle, ExamNotification, StudyPlanItem } from '../types';

export const EXAM_CATEGORIES: ExamCategory[] = [
  {
    id: 'cat_ssc',
    code: 'SSC',
    title: 'SSC Exams',
    description: 'Staff Selection Commission (Tier 1, Tier 2, Skill Tests)',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-800',
    bannerImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'BookOpen',
    storageProvider: 'Cloudinary',
    imageResolution: '1920x1080',
    subExams: [
      'SSC CGL',
      'SSC CHSL',
      'SSC CPO',
      'SSC MTS',
      'SSC GD Constable',
      'SSC JE',
      'SSC Stenographer',
      'SSC Selection Post',
      'SSC JHT',
    ],
  },
  {
    id: 'cat_gate',
    code: 'GATE',
    title: 'GATE Examination',
    description: 'Graduate Aptitude Test in Engineering for PSU & M.Tech',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800',
    bannerImage: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'Cpu',
    storageProvider: 'Cloudinary',
    imageResolution: '1920x1080',
    subExams: [
      'GATE CSE',
      'GATE ECE',
      'GATE EE',
      'GATE ME',
      'GATE CE',
      'GATE IN',
      'GATE CH',
      'GATE BT',
      'GATE DA & AI',
      'GATE Mathematics',
      'GATE Physics',
      'GATE Chemistry',
      'All GATE Papers',
    ],
  },
  {
    id: 'cat_upsc',
    code: 'UPSC',
    title: 'UPSC Services',
    description: 'Union Public Service Commission (Prelims, Mains & Interview)',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800',
    bannerImage: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'Landmark',
    storageProvider: 'AWS S3',
    imageResolution: '1920x1080',
    subExams: [
      'Civil Services (IAS)',
      'IPS',
      'IFS',
      'CDS',
      'CAPF',
      'NDA',
      'EPFO',
      'Engineering Services (ESE)',
    ],
  },
  {
    id: 'cat_state_psc',
    code: 'STATE_PSC',
    title: 'State PSC Exams',
    description: 'Public Service Commissions across all 28 States & UTs',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800',
    bannerImage: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'Building2',
    storageProvider: 'Firebase Storage',
    imageResolution: '1920x1080',
    subExams: [
      'UPPSC',
      'BPSC',
      'MPPSC',
      'RPSC',
      'HPSC',
      'JPSC',
      'CGPSC',
      'UKPSC',
      'OPSC',
      'APPSC',
      'TSPSC',
      'GPSC',
      'MPSC',
      'KPSC',
      'TNPSC',
      'WBPSC',
      'APSC',
      'JKPSC',
      'HPPSC',
      'PPSC (Punjab)',
      'All State PSC Exams',
    ],
  },
  {
    id: 'cat_railway',
    code: 'RAILWAY',
    title: 'Railway (RRB)',
    description: 'Railway Recruitment Board Non-Technical & Technical Posts',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/80 dark:text-rose-300 dark:border-rose-800',
    bannerImage: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'Train',
    storageProvider: 'Cloudinary',
    imageResolution: '1920x1080',
    subExams: [
      'RRB NTPC',
      'RRB Group D',
      'RRB ALP',
      'RRB Technician',
      'RRB JE',
      'RPF SI',
      'RPF Constable',
    ],
  },
  {
    id: 'cat_banking',
    code: 'BANKING',
    title: 'Banking & Insurance',
    description: 'SBI, IBPS, RBI, NABARD & Public Sector Insurance',
    badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-950/80 dark:text-cyan-300 dark:border-cyan-800',
    bannerImage: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1601597111158-2fceff292cdc?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'Building',
    storageProvider: 'AWS S3',
    imageResolution: '1920x1080',
    subExams: [
      'SBI PO',
      'SBI Clerk',
      'IBPS PO',
      'IBPS Clerk',
      'IBPS RRB',
      'RBI Grade B',
      'NABARD',
      'LIC AAO',
      'NIACL AO',
    ],
  },
  {
    id: 'cat_teaching',
    code: 'TEACHING',
    title: 'Teaching Eligibility',
    description: 'CTET, TET & School Teacher Recruitment Tests',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/80 dark:text-indigo-300 dark:border-indigo-800',
    bannerImage: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'GraduationCap',
    storageProvider: 'Cloudinary',
    imageResolution: '1920x1080',
    subExams: [
      'CTET',
      'UPTET',
      'DSSSB',
      'KVS',
      'NVS',
      'SUPER TET',
      'Bihar STET',
      'Bihar TRE',
    ],
  },
  {
    id: 'cat_police',
    code: 'POLICE',
    title: 'Police & Paramilitary',
    description: 'State Police Sub-Inspector, Constable & CAPF Forces',
    badgeColor: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/80 dark:text-orange-300 dark:border-orange-800',
    bannerImage: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'ShieldAlert',
    storageProvider: 'Firebase Storage',
    imageResolution: '1920x1080',
    subExams: [
      'UP Police',
      'Bihar Police',
      'Delhi Police',
      'Rajasthan Police',
      'MP Police',
      'CRPF',
      'CISF',
      'BSF',
      'ITBP',
      'SSB',
    ],
  },
  {
    id: 'cat_defence',
    code: 'DEFENCE',
    title: 'Defence Forces',
    description: 'Tri-Services Officer & Agniveer Recruitment',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800',
    bannerImage: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1579965342575-16428a7c8881?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'Shield',
    storageProvider: 'Cloudinary',
    imageResolution: '1920x1080',
    subExams: [
      'NDA',
      'CDS',
      'AFCAT',
      'Air Force Agniveer',
      'Army Agniveer',
      'Navy Agniveer',
      'Indian Coast Guard',
    ],
  },
  {
    id: 'cat_eng_med',
    code: 'ENG_MED',
    title: 'Engineering & Medical Entrance',
    description: 'National Level Entrance Exams for UG & PG Professional Degrees',
    badgeColor: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200 dark:bg-fuchsia-950/80 dark:text-fuchsia-300 dark:border-fuchsia-800',
    bannerImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'Stethoscope',
    storageProvider: 'AWS S3',
    imageResolution: '1920x1080',
    subExams: [
      'JEE Main',
      'JEE Advanced',
      'NEET',
      'CUET UG',
      'CUET PG',
    ],
  },
  {
    id: 'cat_higher_edu',
    code: 'HIGHER_EDU',
    title: 'UGC & Higher Education',
    description: 'Assistant Professorship, JRF & Postgraduate Entrance Exams',
    badgeColor: 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950/80 dark:text-violet-300 dark:border-violet-800',
    bannerImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'BookOpenCheck',
    storageProvider: 'Cloudinary',
    imageResolution: '1920x1080',
    subExams: [
      'UGC NET',
      'CSIR NET',
      'GATE',
      'IIT JAM',
    ],
  },
  {
    id: 'cat_state_exams',
    code: 'STATE_EXAMS',
    title: 'State Govt Subordinate Exams',
    description: 'Lekhpal, Daroga, Patwari, VDO & Subordinate Services',
    badgeColor: 'bg-slate-200 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    bannerImage: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1920&q=80',
    logoUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=512&q=80',
    categoryIcon: 'FileCheck',
    storageProvider: 'Cloudinary',
    imageResolution: '1920x1080',
    subExams: [
      'Bihar Daroga',
      'BSSC',
      'BTSC',
      'Bihar Civil Court',
      'Bihar Lekhpal',
      'UP Lekhpal',
      'UPSSSC PET',
      'VDO',
      'Patwari',
      'Forest Guard',
      'Excise Constable',
      'Gram Panchayat Officer',
      'Junior Assistant',
      'Clerk',
      'All State Govt Recruitment Exams',
    ],
  },
];

export const SAMPLE_EXAM_DETAILS: Record<string, ExamDetail> = {
  'SSC CGL': {
    id: 'ex_ssc_cgl',
    name: 'SSC CGL',
    categoryCode: 'SSC',
    fullName: 'Staff Selection Commission Combined Graduate Level Examination',
    conductingBody: 'Staff Selection Commission (SSC)',
    eligibility: 'Bachelor\'s Degree in any discipline from a recognized University. Age limit: 18–32 years.',
    selectionProcess: ['Tier-I (Computer Based Test)', 'Tier-II (Computer Based Test & DEST/Module Test)', 'Document Verification'],
    pattern: {
      totalMarks: 200,
      durationMinutes: 60,
      negativeMarking: '0.50 marks per incorrect answer',
      sectionsCount: 4,
    },
    syllabus: [
      {
        id: 's1',
        subjectName: 'General Intelligence & Reasoning',
        weightageMarks: 50,
        topics: [
          { topicName: 'Analogies & Classification', subtopics: ['Semantic Analogy', 'Symbolic/Number Analogy', 'Figural Analogy'], importance: 'HIGH' },
          { topicName: 'Coding-Decoding', subtopics: ['Letter Coding', 'Number Coding', 'Substitutional Coding'], importance: 'HIGH' },
          { topicName: 'Non-Verbal Reasoning', subtopics: ['Paper Folding', 'Mirror Images', 'Embedded Figures'], importance: 'MEDIUM' },
        ],
      },
      {
        id: 's2',
        subjectName: 'General Awareness',
        weightageMarks: 50,
        topics: [
          { topicName: 'Indian History & Culture', subtopics: ['Ancient India', 'Medieval India', 'Modern Freedom Struggle'], importance: 'HIGH' },
          { topicName: 'Indian Polity & Governance', subtopics: ['Constitution', 'Fundamental Rights', 'Panchayati Raj'], importance: 'HIGH' },
          { topicName: 'Static GK & Current Affairs', subtopics: ['National Parks', 'Awards & Honors', 'Monthly Current Affairs'], importance: 'HIGH' },
        ],
      },
      {
        id: 's3',
        subjectName: 'Quantitative Aptitude',
        weightageMarks: 50,
        topics: [
          { topicName: 'Number Systems & Arithmetic', subtopics: ['HCF & LCM', 'Percentages', 'Profit & Loss', 'Ratio & Proportion'], importance: 'HIGH' },
          { topicName: 'Algebra & Geometry', subtopics: ['Linear Equations', 'Triangles', 'Circles & Chords'], importance: 'HIGH' },
          { topicName: 'Trigonometry & Mensuration', subtopics: ['Heights & Distances', '3D Mensuration Cylinders/Cones'], importance: 'MEDIUM' },
        ],
      },
      {
        id: 's4',
        subjectName: 'English Comprehension',
        weightageMarks: 50,
        topics: [
          { topicName: 'Grammar & Usage', subtopics: ['Spotting Errors', 'Fill in the Blanks', 'Sentence Improvement'], importance: 'HIGH' },
          { topicName: 'Vocabulary', subtopics: ['Synonyms & Antonyms', 'One Word Substitutions', 'Idioms & Phrases'], importance: 'HIGH' },
          { topicName: 'Reading Comprehension', subtopics: ['Cloze Test', 'Passage Comprehension'], importance: 'HIGH' },
        ],
      },
    ],
    cutoffTrends: [
      { year: '2025 Tier-1', category: 'UR', cutoffMarks: 137.5 },
      { year: '2025 Tier-1', category: 'OBC', cutoffMarks: 132.0 },
      { year: '2025 Tier-1', category: 'EWS', cutoffMarks: 128.5 },
      { year: '2025 Tier-1', category: 'SC', cutoffMarks: 114.0 },
      { year: '2025 Tier-1', category: 'ST', cutoffMarks: 105.0 },
    ],
  },
  'GATE CSE': {
    id: 'ex_gate_cse',
    name: 'GATE CSE',
    categoryCode: 'GATE',
    fullName: 'Graduate Aptitude Test in Engineering - Computer Science & Information Technology',
    conductingBody: 'IITs (Rotational) / IISc Bengaluru',
    eligibility: 'B.E./B.Tech/M.Sc in Relevant Branch or final year students.',
    selectionProcess: ['Computer Based Test (65 Questions)', 'COAP / CCMT Counselling for M.Tech/PSU'],
    pattern: {
      totalMarks: 100,
      durationMinutes: 180,
      negativeMarking: '1/3 mark for 1-mark MCQ, 2/3 mark for 2-mark MCQ. No negative for NAT/MSQ',
      sectionsCount: 3,
    },
    syllabus: [
      {
        id: 'g1',
        subjectName: 'Data Structures & Algorithms',
        weightageMarks: 16,
        topics: [
          { topicName: 'Trees & Graphs', subtopics: ['AVL Trees', 'B-Trees', 'Dijkstra', 'BFS/DFS'], importance: 'HIGH' },
          { topicName: 'Dynamic Programming', subtopics: ['Knapsack', 'LCS', 'Matrix Chain Multiplication'], importance: 'HIGH' },
        ],
      },
      {
        id: 'g2',
        subjectName: 'Operating Systems & Networks',
        weightageMarks: 18,
        topics: [
          { topicName: 'Process Management & Deadlocks', subtopics: ['Scheduling', 'Semaphores', 'Banker Algorithm'], importance: 'HIGH' },
          { topicName: 'Computer Networks', subtopics: ['TCP/IP', 'Subnetting', 'Routing Algorithms', 'Congestion Control'], importance: 'HIGH' },
        ],
      },
      {
        id: 'g3',
        subjectName: 'DBMS & Compiler Design',
        weightageMarks: 15,
        topics: [
          { topicName: 'Relational Algebra & SQL', subtopics: ['Joins', 'Normalization (3NF, BCNF)', 'Transactions'], importance: 'HIGH' },
          { topicName: 'Parsers & Syntax Trees', subtopics: ['LL(1)', 'LALR(1)', 'Intermediate Code'], importance: 'MEDIUM' },
        ],
      },
    ],
    cutoffTrends: [
      { year: '2025', category: 'General', cutoffMarks: 27.6 },
      { year: '2025', category: 'OBC-NCL/EWS', cutoffMarks: 24.8 },
      { year: '2025', category: 'SC/ST/PwD', cutoffMarks: 18.4 },
    ],
  },
  'Civil Services (IAS)': {
    id: 'ex_upsc_ias',
    name: 'Civil Services (IAS)',
    categoryCode: 'UPSC',
    fullName: 'UPSC Civil Services Examination (IAS/IPS/IFS)',
    conductingBody: 'Union Public Service Commission (UPSC)',
    eligibility: 'Graduate in any discipline. Age: 21–32 years (Relaxations applicable).',
    selectionProcess: ['Preliminary Examination (GS 1 & CSAT)', 'Mains Written Examination (9 Papers)', 'Personality Test / Interview'],
    pattern: {
      totalMarks: 2025,
      durationMinutes: 120,
      negativeMarking: '0.66 marks per wrong answer in Prelims GS-I',
      sectionsCount: 2,
    },
    syllabus: [
      {
        id: 'u1',
        subjectName: 'GS Paper I - History & Polity',
        weightageMarks: 100,
        topics: [
          { topicName: 'Indian Polity & Governance', subtopics: ['Preamble', 'Executive & Judiciary', 'Constitutional Bodies'], importance: 'HIGH' },
          { topicName: 'Modern Indian History', subtopics: ['1857 Revolt', 'Freedom Movement', 'Post-Independence Integration'], importance: 'HIGH' },
        ],
      },
      {
        id: 'u2',
        subjectName: 'GS Paper II - Economy & Environment',
        weightageMarks: 100,
        topics: [
          { topicName: 'Indian Economy & Fiscal Policy', subtopics: ['Inflation', 'RBI Monetary Policy', 'Union Budget & Economic Survey'], importance: 'HIGH' },
          { topicName: 'Ecology & Biodiversity', subtopics: ['Climate Change Conventions', 'Biosphere Reserves', 'Wildlife Protection Act'], importance: 'HIGH' },
        ],
      },
    ],
    cutoffTrends: [
      { year: '2024 Prelims', category: 'General', cutoffMarks: 75.41 },
      { year: '2024 Prelims', category: 'EWS', cutoffMarks: 68.02 },
      { year: '2024 Prelims', category: 'OBC', cutoffMarks: 74.75 },
    ],
  },
  'UPPSC': {
    id: 'ex_uppsc_pcs',
    name: 'UPPSC',
    categoryCode: 'UPPSC',
    fullName: 'Uttar Pradesh Combined State / Upper Subordinate Services (PCS)',
    conductingBody: 'Uttar Pradesh Public Service Commission (UPPSC), Prayagraj',
    eligibility: 'Bachelor\'s Degree from a recognized university. Age: 21–40 years.',
    selectionProcess: ['Prelims Exam (GS I & CSAT)', 'Mains Written Exam (8 Papers)', 'Personal Interview'],
    pattern: {
      totalMarks: 200,
      durationMinutes: 120,
      negativeMarking: '0.33 marks deduction for wrong response',
      sectionsCount: 2,
    },
    syllabus: [
      {
        id: 'up1',
        subjectName: 'General Studies Paper I (UP Special & GS)',
        weightageMarks: 200,
        topics: [
          { topicName: 'History & Culture of Uttar Pradesh', subtopics: ['Freedom Movement in UP', 'Fairs, Festivals & Monuments of UP'], importance: 'HIGH' },
          { topicName: 'Indian Polity & Governance', subtopics: ['Panchayati Raj in UP', 'State Executive & Assembly'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2024 Prelims', category: 'General', cutoffMarks: 112.5 },
      { year: '2024 Prelims', category: 'OBC', cutoffMarks: 111.0 },
    ],
  },
  'BPSC': {
    id: 'ex_bpsc_cce',
    name: 'BPSC',
    categoryCode: 'BPSC',
    fullName: 'Bihar Public Service Commission Combined Competitive Exam (BPSC CCE)',
    conductingBody: 'Bihar Public Service Commission (BPSC), Patna',
    eligibility: 'Graduate in any discipline from a recognized University. Age: 20–37 years.',
    selectionProcess: ['Preliminary Test (150 MCQs)', 'Mains Exam (GS 1, GS 2, Essay & Optional)', 'Interview (120 Marks)'],
    pattern: {
      totalMarks: 150,
      durationMinutes: 120,
      negativeMarking: '0.33 mark negative marking for wrong options',
      sectionsCount: 1,
    },
    syllabus: [
      {
        id: 'bp1',
        subjectName: 'General Studies & Bihar Special',
        weightageMarks: 150,
        topics: [
          { topicName: 'History of Bihar & National Movement', subtopics: ['Role of Bihar in 1857 & Quit India', 'Champaran Satyagraha'], importance: 'HIGH' },
          { topicName: 'Geography & Economy of Bihar', subtopics: ['Rivers of Bihar (Ganga & Kosi)', 'Agriculture & Bihar Budget'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2024 70th CCE', category: 'General', cutoffMarks: 91.5 },
      { year: '2024 70th CCE', category: 'BC', cutoffMarks: 87.2 },
    ],
  },
  'RRB NTPC': {
    id: 'ex_rrb_ntpc',
    name: 'RRB NTPC',
    categoryCode: 'RAILWAY',
    fullName: 'Indian Railways Non-Technical Popular Categories (RRB NTPC)',
    conductingBody: 'Railway Recruitment Control Board (RRB)',
    eligibility: '12th Pass / Graduate depending on Post. Age limit: 18–33 years.',
    selectionProcess: ['CBT Stage-1', 'CBT Stage-2', 'CBAT/Typing Skill Test', 'Document Verification & Medical'],
    pattern: {
      totalMarks: 100,
      durationMinutes: 90,
      negativeMarking: '1/3rd negative mark for each wrong answer',
      sectionsCount: 3,
    },
    syllabus: [
      {
        id: 'r1',
        subjectName: 'Mathematics & Reasoning',
        weightageMarks: 60,
        topics: [
          { topicName: 'Speed, Time & Distance (Trains)', subtopics: ['Train relative speed', 'Platforms & Tunnels'], importance: 'HIGH' },
          { topicName: 'General Intelligence', subtopics: ['Syllogism', 'Blood Relations', 'Venn Diagrams'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2024 CBT-1', category: 'UR', cutoffMarks: 72.8 },
      { year: '2024 CBT-1', category: 'OBC', cutoffMarks: 68.4 },
    ],
  },
  'SBI PO': {
    id: 'ex_sbi_po',
    name: 'SBI PO',
    categoryCode: 'BANKING',
    fullName: 'State Bank of India Probationary Officer Examination',
    conductingBody: 'State Bank of India (SBI Central Recruitment)',
    eligibility: 'Graduation in any discipline. Age limit: 21–30 years.',
    selectionProcess: ['Phase-I Prelims', 'Phase-II Mains & Descriptive Test', 'Phase-III Psychometric & Interview'],
    pattern: {
      totalMarks: 100,
      durationMinutes: 60,
      negativeMarking: '0.25 marks deducted for wrong response',
      sectionsCount: 3,
    },
    syllabus: [
      {
        id: 'bk1',
        subjectName: 'Reasoning & Data Interpretation',
        weightageMarks: 70,
        topics: [
          { topicName: 'Puzzles & Seating Arrangement', subtopics: ['Floor Puzzles', 'Box Puzzles', 'Parallel Rows'], importance: 'HIGH' },
          { topicName: 'Data Interpretation', subtopics: ['Pie Charts', 'Radar Graphs', 'Caselet DI'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2024 Prelims', category: 'UR', cutoffMarks: 59.25 },
      { year: '2024 Prelims', category: 'OBC', cutoffMarks: 58.00 },
    ],
  },
  'CTET': {
    id: 'ex_ctet',
    name: 'CTET',
    categoryCode: 'TEACHING',
    fullName: 'Central Teacher Eligibility Test (Paper 1 & Paper 2)',
    conductingBody: 'Central Board of Secondary Education (CBSE)',
    eligibility: 'D.El.Ed / B.Ed / D.Ed with 50% marks in 10+2 / Graduation.',
    selectionProcess: ['Computer Based Test (150 MCQs)', 'Certificate Validity: Lifetime'],
    pattern: {
      totalMarks: 150,
      durationMinutes: 150,
      negativeMarking: 'No Negative Marking',
      sectionsCount: 5,
    },
    syllabus: [
      {
        id: 't1',
        subjectName: 'Child Development & Pedagogy',
        weightageMarks: 30,
        topics: [
          { topicName: 'Concept of Development', subtopics: ['Piaget, Vygotsky & Kohlberg theories', 'Inclusive Education'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2025', category: 'General (60%)', cutoffMarks: 90 },
      { year: '2025', category: 'Reserved (55%)', cutoffMarks: 82 },
    ],
  },
  'UP Police SI': {
    id: 'ex_uppolice_si',
    name: 'UP Police SI',
    categoryCode: 'POLICE',
    fullName: 'Uttar Pradesh Police Sub-Inspector (Daroga) Recruitment',
    conductingBody: 'UP Police Recruitment and Promotion Board (UPPRPB)',
    eligibility: 'Graduate in any stream from recognized University. Age: 21–28 years.',
    selectionProcess: ['Written Online Exam (400 Marks)', 'Physical Standard Test (PST) & Running', 'Medical Test'],
    pattern: {
      totalMarks: 400,
      durationMinutes: 120,
      negativeMarking: 'Qualifying 35% in each subject required',
      sectionsCount: 4,
    },
    syllabus: [
      {
        id: 'p1',
        subjectName: 'General Hindi, Constitution & Law',
        weightageMarks: 200,
        topics: [
          { topicName: 'Mool Vidhi & Constitution', subtopics: ['IPC, CrPC, Human Rights Act', 'Traffic Rules & IT Act'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2024', category: 'Unreserved', cutoffMarks: 316.2 },
      { year: '2024', category: 'OBC', cutoffMarks: 305.5 },
    ],
  },
  'NDA': {
    id: 'ex_nda',
    name: 'NDA',
    categoryCode: 'DEFENCE',
    fullName: 'National Defence Academy & Naval Academy Examination',
    conductingBody: 'Union Public Service Commission (UPSC)',
    eligibility: '12th Pass (Physics & Maths for Air Force/Navy). Unmarried candidates aged 16.5–19.5.',
    selectionProcess: ['Written Exam (Maths 300 + GAT 600 = 900 Marks)', '5-Day SSB Interview Board', 'Medical Board'],
    pattern: {
      totalMarks: 900,
      durationMinutes: 300,
      negativeMarking: '0.83 marks for Maths, 1.33 marks for GAT',
      sectionsCount: 2,
    },
    syllabus: [
      {
        id: 'd1',
        subjectName: 'Mathematics & General Ability Test (GAT)',
        weightageMarks: 900,
        topics: [
          { topicName: 'Calculus & Vector Algebra', subtopics: ['Differentiation', 'Matrices & Determinants'], importance: 'HIGH' },
          { topicName: 'Physics, Chemistry & English', subtopics: ['Ohm\'s Law, Optics', 'Grammar & Vocabulary'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2024 Written', category: 'General', cutoffMarks: 301.0 },
      { year: '2024 Final', category: 'General', cutoffMarks: 664.0 },
    ],
  },
  'JEE Main': {
    id: 'ex_jee_main',
    name: 'JEE Main',
    categoryCode: 'JEE',
    fullName: 'Joint Entrance Examination Main (UG Engineering Entrance)',
    conductingBody: 'National Testing Agency (NTA)',
    eligibility: 'Class 12th Pass with Physics, Chemistry & Mathematics.',
    selectionProcess: ['CBT Mode (Paper 1 B.E./B.Tech)', 'JEE Advanced Qualification for Top 2.5 Lakh Students'],
    pattern: {
      totalMarks: 300,
      durationMinutes: 180,
      negativeMarking: '-1 mark for wrong answer in MCQs & Numericals',
      sectionsCount: 3,
    },
    syllabus: [
      {
        id: 'j1',
        subjectName: 'Physics, Chemistry & Mathematics',
        weightageMarks: 300,
        topics: [
          { topicName: 'Mechanics & Electrodynamics', subtopics: ['Laws of Motion', 'Rotational Dynamics', 'Electrostatics'], importance: 'HIGH' },
          { topicName: 'Organic & Physical Chemistry', subtopics: ['Thermodynamics', 'Chemical Bonding', 'GOC'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2025 NTA Score', category: 'General', cutoffMarks: 93.2 },
      { year: '2025 NTA Score', category: 'OBC-NCL', cutoffMarks: 79.6 },
    ],
  },
  'NEET': {
    id: 'ex_neet_ug',
    name: 'NEET',
    categoryCode: 'NEET',
    fullName: 'National Eligibility cum Entrance Test Undergraduate (NEET UG)',
    conductingBody: 'National Testing Agency (NTA)',
    eligibility: '10+2 with Physics, Chemistry, Biology/Biotechnology with 50% aggregate. Age: Min 17 Years.',
    selectionProcess: ['Pen & Paper OMR Test (720 Marks)', 'MCC / State Counselling for MBBS/BDS/BAMS'],
    pattern: {
      totalMarks: 720,
      durationMinutes: 200,
      negativeMarking: '+4 for correct, -1 for wrong answer',
      sectionsCount: 4,
    },
    syllabus: [
      {
        id: 'n1',
        subjectName: 'Biology (Botany & Zoology)',
        weightageMarks: 360,
        topics: [
          { topicName: 'Human Physiology & Genetics', subtopics: ['Circulation & Respiration', 'Molecular Basis of Inheritance'], importance: 'HIGH' },
          { topicName: 'Ecology & Cell Biology', subtopics: ['Ecosystems', 'Cell Cycle & Division'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2025 Qualifying', category: 'UR/EWS', cutoffMarks: 164 },
      { year: '2025 Qualifying', category: 'OBC/SC/ST', cutoffMarks: 129 },
    ],
  }
};

export const MOCK_TESTS: MockTest[] = [
  {
    id: 'mt_ssc_cgl_01',
    examId: 'ex_ssc_cgl',
    examName: 'SSC CGL',
    title: 'SSC CGL Tier-1 Full Mock Test #01 (Latest Pattern 2026)',
    totalQuestions: 10,
    timeLimitMinutes: 15,
    questions: [
      {
        id: 'q1',
        questionText: 'Select the related word from the given alternatives: Book : Author :: Statue : ?',
        options: ['Painter', 'Sculptor', 'Mason', 'Architect'],
        correctOptionIndex: 1,
        explanation: 'An author creates a book, and a sculptor creates a statue.',
        subject: 'General Intelligence',
        difficulty: 'Easy',
      },
      {
        id: 'q2',
        questionText: 'Which Article of the Constitution of India deals with the Fundamental Rights?',
        options: ['Articles 12 to 35', 'Articles 36 to 51', 'Articles 51A', 'Articles 1 to 4'],
        correctOptionIndex: 0,
        explanation: 'Part III of the Indian Constitution contains Fundamental Rights under Articles 12 to 35.',
        subject: 'General Awareness',
        difficulty: 'Easy',
      },
      {
        id: 'q3',
        questionText: 'If 15 men can complete a project in 20 days, how many days will 25 men take to finish the same work?',
        options: ['10 days', '12 days', '14 days', '16 days'],
        correctOptionIndex: 1,
        explanation: 'Work = Men x Days. 15 x 20 = 300 man-days. Days required by 25 men = 300 / 25 = 12 days.',
        subject: 'Quantitative Aptitude',
        difficulty: 'Medium',
      },
      {
        id: 'q4',
        questionText: 'Choose the antonym of the word "EPHEMERAL":',
        options: ['Transient', 'Eternal', 'Fleeting', 'Brief'],
        correctOptionIndex: 1,
        explanation: 'Ephemeral means short-lived; its opposite is Eternal (lasting forever).',
        subject: 'English Comprehension',
        difficulty: 'Medium',
      },
      {
        id: 'q5',
        questionText: 'Who was the founder of the Maurya Empire in India?',
        options: ['Ashoka', 'Chandragupta Maurya', 'Bindusara', 'Brihadratha'],
        correctOptionIndex: 1,
        explanation: 'Chandragupta Maurya founded the Maurya Empire with Chanakya\'s guidance in 322 BCE.',
        subject: 'General Awareness',
        difficulty: 'Easy',
      },
    ],
  },
  {
    id: 'mt_gate_cse_01',
    examId: 'ex_gate_cse',
    examName: 'GATE CSE',
    title: 'GATE CSE AI-Powered Adaptive Speed Test',
    isAiGenerated: true,
    totalQuestions: 5,
    timeLimitMinutes: 10,
    questions: [
      {
        id: 'gq1',
        questionText: 'What is the worst-case time complexity of QuickSelect algorithm for finding the k-th smallest element?',
        options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
        correctOptionIndex: 2,
        explanation: 'Worst case happens when bad pivots are chosen repeatedly, leading to O(n²). Average time is O(n).',
        subject: 'Algorithms',
        difficulty: 'Hard',
      },
      {
        id: 'gq2',
        questionText: 'In IPv4 subnetting, how many usable host IP addresses are available in a /28 subnet?',
        options: ['16', '14', '30', '62'],
        correctOptionIndex: 1,
        explanation: '2^(32-28) = 16 IPs total. Subtract 1 network ID and 1 broadcast address = 14 usable host IPs.',
        subject: 'Computer Networks',
        difficulty: 'Medium',
      },
    ],
  },
];

export const DAILY_CURRENT_AFFAIRS: CurrentArticle[] = [
  {
    id: 'ca_101',
    title: 'Union Budget Highlights: Key Allocations for Defence & Infrastructure',
    category: 'Economy & National Affairs',
    date: '2026-07-28',
    summary: 'Key policy reforms, capital expenditure increases in Railways, Defence, and Green Energy sectors.',
    content: 'The government announced a 11.1% boost in capital expenditure targeting high-speed railway corridors, national highway expansion, and indigenous defence manufacturing. Important for UPSC, SSC CGL & State PSC exams.',
    relatedExams: ['UPSC', 'SSC CGL', 'RRB NTPC', 'UPPSC', 'BPSC'],
  },
  {
    id: 'ca_102',
    title: 'ISRO Successfully Launches New Climate Monitoring Satellite',
    category: 'Science & Technology',
    date: '2026-07-27',
    summary: 'GSLV-F14 mission places next-gen weather observation payload into Geostationary Orbit.',
    content: 'ISRO achieved a flawless orbital insertion of the weather payload, aiding disaster management and cyclone tracking across the Indian Ocean Region.',
    relatedExams: ['UPSC', 'SSC CGL', 'GATE', 'NDA', 'CDS'],
  },
];

export const EXAM_NOTIFICATIONS: ExamNotification[] = [
  {
    id: 'notif_01',
    examName: 'SSC CGL 2026',
    title: 'Official Tier-1 Exam Dates Out & Admit Card Region Wise Download',
    date: '2026-07-28',
    type: 'ADMIT_CARD',
    details: 'SSC has released the Tier-1 examination schedule. Download admit cards via regional website portals.',
  },
  {
    id: 'notif_02',
    examName: 'RRB NTPC 2026',
    title: 'RRB NTPC CBT-1 Revised Answer Key & Cut-off Marks Published',
    date: '2026-07-26',
    type: 'CUTOFF',
    details: 'Check zone-wise category cutoff marks for Station Master & Goods Guard posts.',
  },
  {
    id: 'notif_03',
    examName: 'UPSC Civil Services 2026',
    title: 'UPSC CSE Mains Detailed Application Form (DAF-1) Open',
    date: '2026-07-25',
    type: 'NOTIFICATION',
    details: 'Candidates qualified in Prelims must submit DAF-1 online before August 10.',
  },
  {
    id: 'notif_04',
    examName: 'BPSC 71st CCE',
    title: 'BPSC Prelims Official Final Answer Key Released',
    date: '2026-07-24',
    type: 'RESULT',
    details: 'Download final answer key and view merit list PDF on bpsc.bih.nic.in.',
  },
];

export const INITIAL_STUDY_PLAN: StudyPlanItem[] = [
  {
    id: 'sp_01',
    dayNumber: 1,
    title: 'Quantitative Aptitude - Percentage & Ratio Fundamentals',
    subject: 'Maths',
    targetDurationMinutes: 120,
    tasks: ['Watch Video Lecture 1.1', 'Solve 30 Practice PYQ Questions', 'Download Formula PDF Notes'],
    completed: true,
  },
  {
    id: 'sp_02',
    dayNumber: 2,
    title: 'Indian Polity - Preamble & Fundamental Rights Articles 12-35',
    subject: 'General Awareness',
    targetDurationMinutes: 90,
    tasks: ['Read Polity PDF Chapter 3', 'Take 15-minute Chapter Test', 'Revise Landmark Supreme Court Judgments'],
    completed: false,
  },
  {
    id: 'sp_03',
    dayNumber: 3,
    title: 'Reasoning - Coding Decoding & Syllogism Venn Diagrams',
    subject: 'Reasoning',
    targetDurationMinutes: 90,
    tasks: ['Watch Reasoning Tricks Video', 'Attempt Speed Test #02', 'Note Down Tricky Questions'],
    completed: false,
  },
];

export const getExamDetailByName = (examName: string): ExamDetail => {
  if (SAMPLE_EXAM_DETAILS[examName]) {
    return SAMPLE_EXAM_DETAILS[examName];
  }

  // Look for partial match in SAMPLE_EXAM_DETAILS keys
  const keys = Object.keys(SAMPLE_EXAM_DETAILS);
  const matchedKey = keys.find(k => k.toLowerCase().includes(examName.toLowerCase()) || examName.toLowerCase().includes(k.toLowerCase()));
  if (matchedKey) {
    return SAMPLE_EXAM_DETAILS[matchedKey];
  }

  // Construct dynamic detail with fallback
  const nameUpper = examName.toUpperCase();
  let categoryCode = 'SSC';
  if (nameUpper.includes('GATE')) categoryCode = 'GATE';
  else if (nameUpper.includes('IAS') || nameUpper.includes('UPSC') || nameUpper.includes('CIVIL')) categoryCode = 'UPSC';
  else if (nameUpper.includes('UPPSC') || nameUpper.includes('PCS')) categoryCode = 'UPPSC';
  else if (nameUpper.includes('BPSC')) categoryCode = 'BPSC';
  else if (nameUpper.includes('RAILWAY') || nameUpper.includes('RRB') || nameUpper.includes('NTPC')) categoryCode = 'RAILWAY';
  else if (nameUpper.includes('BANK') || nameUpper.includes('SBI') || nameUpper.includes('IBPS')) categoryCode = 'BANKING';
  else if (nameUpper.includes('TEACH') || nameUpper.includes('CTET') || nameUpper.includes('TET')) categoryCode = 'TEACHING';
  else if (nameUpper.includes('POLICE') || nameUpper.includes('SI')) categoryCode = 'POLICE';
  else if (nameUpper.includes('DEFENCE') || nameUpper.includes('NDA') || nameUpper.includes('CDS')) categoryCode = 'DEFENCE';
  else if (nameUpper.includes('JEE') || nameUpper.includes('IIT')) categoryCode = 'JEE';
  else if (nameUpper.includes('NEET') || nameUpper.includes('MEDICAL')) categoryCode = 'NEET';

  return {
    id: 'ex_' + Date.now(),
    name: examName,
    categoryCode,
    fullName: `${examName} Competitive Examination 2026`,
    conductingBody: `${categoryCode} Official Recruitment Board`,
    eligibility: 'Graduate / 10+2 from recognized board. Age limit: 18–32 years.',
    selectionProcess: ['Tier-I Computer Based Test', 'Tier-II Mains Examination', 'Document Verification & Interview'],
    pattern: {
      totalMarks: 200,
      durationMinutes: 120,
      negativeMarking: '0.25 marks per wrong answer',
      sectionsCount: 4,
    },
    syllabus: [
      {
        id: 'dyn_s1',
        subjectName: 'General Intelligence & Core Subjects',
        weightageMarks: 100,
        topics: [
          { topicName: `${examName} Fundamental Core Topics`, subtopics: ['Conceptual Theory', 'Formulae & Shortcuts', 'High Yield PYQs'], importance: 'HIGH' },
        ],
      }
    ],
    cutoffTrends: [
      { year: '2025 Tier-1', category: 'General', cutoffMarks: 128.5 },
      { year: '2025 Tier-1', category: 'OBC/EWS', cutoffMarks: 122.0 },
    ],
  };
};

