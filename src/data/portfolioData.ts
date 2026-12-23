export type StationId =
  | 'overview'
  | 'computer'
  | 'about'
  | 'projects'
  | 'competitions'
  | 'publications'
  | 'experience'
  | 'contact';

export interface StationConfig {
  id: StationId;
  label: string;
  shortLabel: string;
  objectName: string;
  subtitle: string;
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
  hotspotPos?: [number, number, number];
  accent: string;
}

export const STATIONS: Record<StationId, StationConfig> = {
  overview: {
    id: 'overview',
    label: 'Studio Room',
    shortLabel: 'Studio',
    objectName: 'First-Person View',
    subtitle: 'Walk with WASD · Drag to Look 360°',
    cameraPos: [0.0, 1.65, 2.25],
    targetPos: [0.0, 1.48, -1.6],
    accent: '#3b82f6',
  },
  computer: {
    id: 'computer',
    label: 'Website Portfolio',
    shortLabel: 'Website',
    objectName: 'Ultrawide Monitor',
    subtitle: 'Interactive Website / CV Mode',
    cameraPos: [-0.34, 1.66, -0.78],
    targetPos: [-0.34, 1.66, -2.14],
    accent: '#10b981',
  },
  about: {
    id: 'about',
    label: 'About & Skills',
    shortLabel: 'About',
    objectName: 'Portrait Frame',
    subtitle: 'Mechatronics & AI · GPA 3.89/4.00',
    cameraPos: [-1.25, 1.72, -0.28],
    targetPos: [-3.08, 1.98, -0.32],
    hotspotPos: [-2.95, 2.74, -0.32],
    accent: '#0ea5e9',
  },
  projects: {
    id: 'projects',
    label: 'Projects',
    shortLabel: 'Projects',
    objectName: 'Robotics & IoT Workbench',
    subtitle: '13 Technical & 4 Media Projects',
    cameraPos: [0.48, 1.62, 0.7],
    targetPos: [2.22, 1.25, 0.45],
    hotspotPos: [2.15, 2.08, 0.45],
    accent: '#2563eb',
  },
  competitions: {
    id: 'competitions',
    label: 'Awards & Certificates',
    shortLabel: 'Awards',
    objectName: 'Certificates & Trophy Shelf',
    subtitle: '8 Verified Awards · Plaques & Proof Gallery',
    cameraPos: [-1.95, 1.72, -0.65],
    targetPos: [-2.22, 2.05, -2.86],
    hotspotPos: [-2.22, 3.05, -2.65],
    accent: '#b45309',
  },
  publications: {
    id: 'publications',
    label: 'Research & Talks',
    shortLabel: 'Research',
    objectName: 'ICSMech Poster',
    subtitle: 'Radar-LiDAR CNN-LSTM & 8x MC',
    cameraPos: [1.55, 1.85, -0.75],
    targetPos: [1.98, 2.32, -2.85],
    hotspotPos: [1.95, 3.25, -2.7],
    accent: '#7c3aed',
  },
  experience: {
    id: 'experience',
    label: 'Experience',
    shortLabel: 'Experience',
    objectName: 'Leadership Pinboard',
    subtitle: 'Startup, Google Ambassador & Campus',
    cameraPos: [-1.05, 1.75, 1.25],
    targetPos: [-3.08, 2.15, 1.28],
    hotspotPos: [-2.95, 3.02, 1.28],
    accent: '#059669',
  },
  contact: {
    id: 'contact',
    label: 'Contact',
    shortLabel: 'Contact',
    objectName: 'Hologram Comms Unit',
    subtitle: 'Let’s Build Something Great',
    cameraPos: [-0.82, 1.5, -0.1],
    targetPos: [-1.42, 1.44, -1.24],
    hotspotPos: [-1.42, 1.98, -1.24],
    accent: '#06b6d4',
  },
};

export const STATION_ORDER: StationId[] = [
  'overview',
  'about',
  'projects',
  'competitions',
  'publications',
  'experience',
  'contact',
];

export const ROOM_IMAGES = {
  profile: '/images/profile.jpg',
  monitorMain: '/images/monitor-main.jpg',
  monitorSide: '/images/monitor-side.jpg',
  posterIcsmech: '/images/poster-icsmech.jpg',
  pinboard: [
    '/images/pinboard-1.jpg',
    '/images/pinboard-2.jpg',
    '/images/pinboard-3.jpg',
    '/images/pinboard-4.jpg',
    '/images/pinboard-5.jpg',
  ],
};

export const PROFILE = {
  fullName: 'Reifana Muhamad Al Kindi',
  shortName: 'Kindi',
  avatar: '/images/profile.jpg',
  cvUrl: '/CV-Reifana-Muhamad-Al-Kindi.pdf',
  role: 'Mechatronics & AI Engineer · IoT & Embedded Systems',
  university: 'Universitas Pendidikan Indonesia (UPI), Purwakarta Campus',
  degree: 'Bachelor of Engineering: Mechatronics and Artificial Intelligence',
  gpa: '3.89 / 4.00',
  period: '2024 – Present',
  location: 'Purwakarta, West Java, Indonesia',
  email: 'mrkinnn7@gmail.com',
  phone: '+62 877-1930-3729',
  whatsappUrl: 'https://wa.me/6287719303729',
  linkedin: 'https://linkedin.com/in/raalkindi',
  linkedinHandle: 'linkedin.com/in/raalkindi',
  instagram: 'https://instagram.com/raalkindi',
  instagramHandle: '@raalkindi',
  summary:
    'Mechatronics and Artificial Intelligence undergraduate at Universitas Pendidikan Indonesia (GPA 3.89 / 4.00) with hands-on experience in IoT and embedded projects using Arduino, ESP32, and Raspberry Pi, ongoing research on MQTT and HTTP data communication, LoRa alarm networks, Python sensor analytics, pneumatics/PLC, and a co-authored paper presented at ICSMech 2026. Led a team to Top 2 in the ITCC 2026 IoT competition.',
  highlights: [
    { label: 'GPA', value: '3.89 / 4.00' },
    { label: 'Projects', value: '17+' },
    { label: 'Awards', value: '8 Honors' },
    { label: 'F1 Score', value: '0.9533' },
  ],
};

export const SKILL_GROUPS = [
  {
    title: 'IoT & Embedded Systems',
    accent: 'cyan',
    items: ['Arduino', 'ESP32', 'Raspberry Pi', 'MQTT (QoS 0/1/2)', 'HTTP', 'LoRa Wireless', 'Sensors (PPG, BMP280, SHT31, INA219, Ultrasonic)'],
  },
  {
    title: 'Programming & Data',
    accent: 'blue',
    items: ['Python (pandas, matplotlib)', 'C', 'Java (NetBeans)', 'CSS', 'Web Development (Basic)', 'Machine Learning (Basic)', 'Google Colab'],
  },
  {
    title: 'Mechanical Design & Fabrication',
    accent: 'amber',
    items: ['Fusion 360', 'SolidWorks (Basic)', 'AutoCAD', 'SketchUp', '3D Printing', 'Technical Drawing', 'Pneumatics & Hydraulics'],
  },
  {
    title: 'Automation & Control',
    accent: 'emerald',
    items: ['PLC (CX-Programmer Basic)', 'Fuzzy Logic Control', 'Double-Acting Pneumatic Systems', 'Off-Grid Solar / MPPT'],
  },
  {
    title: 'Design & Productivity',
    accent: 'violet',
    items: ['Figma (UI/UX)', 'Canva', 'CapCut & Video Editing', 'Microsoft Office Suite', 'Technical Documentation'],
  },
];

export const COURSEWORK = [
  {
    area: 'Electrical & Control',
    courses: ['Electrical Circuits', 'Electronics', 'Digital Systems & Devices', 'Sensors & Embedded Systems', 'PLC (Basics)'],
  },
  {
    area: 'Mechanical',
    courses: ['Engineering Kinematics & Dynamics', 'Engineering Drawing & Planning', 'Pneumatics & Hydraulics', 'Thermodynamics', 'Electric Vehicles'],
  },
  {
    area: 'Software & AI',
    courses: ['Algorithms & Programming', 'Advanced Programming', 'Information Management & Databases', 'AI & Data Analytics', 'Interaction Design'],
  },
];

export const SOFT_SKILLS = [
  'Team Leadership',
  'Project Management',
  'Technical Documentation',
  'Public Speaking & MC',
  'Critical Thinking',
  'Problem Solving',
  'Event Management',
];

export const LANGUAGES = [
  { name: 'Indonesian', level: 'Native', pct: 100 },
  { name: 'English', level: 'C1 (EF SET & PTESOL 517)', pct: 92 },
  { name: 'Arabic', level: 'Beginner', pct: 35 },
];

export type ProjectCategory =
  | 'All'
  | 'IoT & Embedded'
  | 'AI & Research'
  | 'Mechanical & 3D'
  | 'Software & UI/UX'
  | 'Media & Content';

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  year: string;
  category: Exclude<ProjectCategory, 'All'>;
  categories?: Exclude<ProjectCategory, 'All'>[];
  badge?: string;
  status?: 'Completed' | 'In Progress';
  image?: string;
  summary: string;
  bullets: string[];
  tags: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sukajalan',
    title: 'SukaJalan: Adaptive Smart Wheelchair with Edge AI (TinyML) & Multi-Protocol IoT',
    role: 'Team Member (3D CAD, Embedded Integration & TinyML Pipeline)',
    year: '2026',
    category: 'IoT & Embedded',
    categories: ['IoT & Embedded', 'AI & Research'],
    badge: '98.04% F1 · <0.05 ms',
    status: 'Completed',
    image: '/images/projects/sukajalan.jpg',
    summary:
      'ESP32-S3 FreeRTOS smart wheelchair using onboard C++ TinyML to detect road roughness and safely cap speed.',
    bullets: [
      'Co-developed an ESP32-S3 FreeRTOS wheelchair using ToF, IMU, and encoder sensors with onboard C++ TinyML (98.04% F1, < 0.05 ms) to cap speed safely on rough roads.',
      'Designed a 3-part Fusion 360 3D-printed remote casing and separated real-time control (ESP-NOW, WebSocket, MQTT) from Firebase sync with electronic short-braking.',
    ],
    tags: ['ESP32-S3', 'FreeRTOS', 'TinyML (C++)', 'ESP-NOW', 'WebSocket', 'MQTT', 'Firebase', 'Fusion 360'],
  },
  {
    id: 'fire-line-follower',
    title: 'Autonomous Vision-Triggered Fire-Fighting Line Follower Robot & Local IoT Control Studio',
    role: 'Web CV/ML Developer & Embedded Systems Contributor',
    year: '2026',
    category: 'AI & Research',
    categories: ['IoT & Embedded', 'AI & Research'],
    badge: '200 Hz PID · <10 ms',
    status: 'Completed',
    image: '/images/projects/fire-line-follower.jpg',
    summary:
      'Zero-internet Local IoT Control Studio with browser fire vision (MobileNet v2 TF.js) and 200 Hz PID ESP32-S2 robot.',
    bullets: [
      'Built a zero-internet Local IoT Control Studio (Mosquitto MQTT/HTTP, < 10 ms trigger) with browser-based fire vision (RGB/YCbCr + MobileNet v2 TensorFlow.js) and live PID tuning.',
      'Contributed to non-blocking ESP32-S2 C++ firmware featuring a 200 Hz PID controller, active reverse braking, 2.2 s re-ignition watchdog, and autonomous self-parking.',
    ],
    tags: ['ESP32-S2', '200 Hz PID', 'TensorFlow.js', 'MobileNet v2', 'Mosquitto MQTT', 'Computer Vision', 'C++'],
  },
  {
    id: 'inspira',
    title: 'INSPIRA: Intelligent Smart Portable Inhaler & Respiratory Assistant',
    role: 'Team Leader & System Designer',
    year: '2026',
    category: 'IoT & Embedded',
    badge: 'Top 2 ITCC 2026',
    status: 'Completed',
    summary: 'IoT asthma-monitoring concept and smart inhaler casing prototype powered by Fuzzy Logic.',
    bullets: [
      'Led the team building an IoT asthma-monitoring concept and smart inhaler casing prototype, reaching Top 2 Winner at ITCC 2026 (Udayana University).',
      'Designed the system architecture, workflow, use cases, fuzzy logic rules, and database powering real-time monitoring features.',
    ],
    tags: ['IoT', 'Fuzzy Logic', 'System Architecture', 'Database', 'Product Design'],
  },
  {
    id: 'zen-orb',
    title: 'Zen Orb: Early Burnout Detection Wearable',
    role: 'Data Collection & Analysis',
    year: '2026 – Present',
    category: 'AI & Research',
    badge: 'Ongoing Research',
    status: 'In Progress',
    summary: 'IoT wearable concept detecting early academic burnout via heart rate (PPG) and body temperature.',
    bullets: [
      'Contributed to an IoT wearable concept designed to detect early academic burnout from PPG heart rate and body temperature signals.',
      'Collected and cleaned morning & evening sensor datasets and ran exploratory data analysis in Python (pandas, matplotlib).',
    ],
    tags: ['Python', 'pandas', 'matplotlib', 'PPG Sensor', 'Wearable IoT'],
  },
  {
    id: 'rpi-rl',
    title: 'Raspberry Pi Network Reinforcement Learning Project',
    role: 'Researcher',
    year: '2026 – Present',
    category: 'AI & Research',
    badge: 'In Progress',
    status: 'In Progress',
    summary: 'Multi-sensor Raspberry Pi acquisition comparing HTTP vs MQTT (QoS 0, 1, 2) delivery performance.',
    bullets: [
      'Researching multi-sensor data acquisition on a Raspberry Pi integrating BMP280, SHT31, and INA219 sensors.',
      'Benchmarking HTTP against MQTT (QoS 0, 1, and 2) for reliable and efficient IoT data delivery.',
    ],
    tags: ['Raspberry Pi', 'MQTT QoS', 'HTTP', 'BMP280', 'SHT31', 'INA219'],
  },
  {
    id: 'jejakbaca',
    title: 'JejakBaca: IoT Reading Habit Improvement Product',
    role: 'Product Designer (3D Design & UI/UX)',
    year: '2026',
    category: 'Mechanical & 3D',
    badge: 'SDG 4 · N=59 Survey',
    status: 'Completed',
    summary: '3D-printed smart reading lamp & button hardware paired with a companion mobile app.',
    bullets: [
      'Designed and 3D-printed the module housing and adjustable mount in Fusion 360, and built a working lamp-and-button prototype.',
      'Surveyed 59 respondents to validate the concept (aligned with SDG 4) and designed the companion app screens in Figma.',
    ],
    tags: ['Fusion 360', '3D Printing', 'UI/UX', 'Figma', 'IoT Prototype'],
  },
  {
    id: 'pmki-solar',
    title: 'PMKI Off-Grid Solar Power Installation',
    role: 'Installation Team Member & Documentation',
    year: '2026',
    category: 'IoT & Embedded',
    badge: '~600 W Off-Grid',
    status: 'Completed',
    summary: 'Full two-day installation of a 600 W off-grid solar power system with MPPT, battery bank, and inverter.',
    bullets: [
      'Installed an off-grid solar power system (~600 W) over two days featuring MPPT charge control, battery bank, and inverter.',
      'Load-tested the live installation with a water pump and grinder, and produced full technical documentation.',
    ],
    tags: ['Solar PV', 'MPPT', 'Inverter', 'Power Systems', 'Field Engineering'],
  },
  {
    id: 'trisula-lora',
    title: 'Trisula Suaka Alarm System: LoRa Wireless Alarm Network',
    role: 'Hardware Developer & Implementation Lead',
    year: '2025',
    category: 'IoT & Embedded',
    badge: '3-Node Field Deploy',
    status: 'Completed',
    summary: 'Three-node LoRa wireless emergency alarm network deployed live at Trisula Suaka 2025.',
    bullets: [
      'Built a three-node LoRa wireless alarm network where pressing one button sounds all alarms and switching one off silences all nodes.',
      'Led on-site deployment at Trisula Suaka 2025 (UPI Purwakarta), where all three hardware units operated reliably.',
    ],
    tags: ['LoRa', 'ESP32/Arduino', 'Wireless Network', 'Hardware Deployment'],
  },
  {
    id: 'smart-tauge',
    title: 'Smart Tauge Monitoring: Soilless Bean Sprout Prototype',
    role: 'Developer',
    year: '2025',
    category: 'IoT & Embedded',
    status: 'Completed',
    summary: 'Automated climate-controlled soilless cultivation prototype with OLED live telemetry.',
    bullets: [
      'Built a soilless bean sprout prototype monitoring internal temperature and humidity in real time.',
      'Programmed automatic fan cooling to expel excess heat, paired with an OLED display for live sensor readings.',
    ],
    tags: ['Arduino', 'Temp & Humidity', 'OLED', 'Auto Cooling', 'AgriTech'],
  },
  {
    id: 'karakuri-pneumatic',
    title: 'Kinematics & Dynamics: Karakuri, Conveyor & Robotic Arm System',
    role: 'Team Member, Mechanical Design (Pneumatic Automation)',
    year: '2025',
    category: 'Mechanical & 3D',
    badge: 'Zero Electronics',
    status: 'Completed',
    summary: 'Purely pneumatic-driven automation line connecting a karakuri mechanism, conveyor, and robotic arm.',
    bullets: [
      'Co-designed a pneumatic-only automation line linking a karakuri mechanism, conveyor, and robotic arm with zero electronics.',
      'Used double-acting cylinders for all actuation, created a dimensioned 3D layout sketch, and built a working scale mock-up.',
    ],
    tags: ['Pneumatics', 'Karakuri', 'Kinematics', '3D CAD', 'Robotic Arm'],
  },
  {
    id: 'simak',
    title: 'Smart Inventory Management System (SIMAK)',
    role: 'Full-Stack Developer & UI/UX Designer',
    year: '2025',
    category: 'Software & UI/UX',
    status: 'Completed',
    summary: 'Desktop inventory & equipment lending application for campus organizations.',
    bullets: [
      'Designed the end-to-end UI/UX of a desktop application for managing and lending campus organization inventory.',
      'Built both front-end and back-end in Java (NetBeans) with CSS covering login, dashboard, borrowing workflow, reports, and catalogue.',
    ],
    tags: ['Java', 'NetBeans', 'CSS', 'UI/UX', 'Desktop App'],
  },
  {
    id: 'tangiblock',
    title: 'Tangiblock: Computational Thinking Learning Tool',
    role: 'Documentation & Coordinator',
    year: '2024 – 2025',
    category: 'Media & Content',
    status: 'Completed',
    summary: 'Tangible block-based learning kit introducing computational thinking to elementary school students.',
    bullets: [
      'Supported a block-based learning tool that makes computational thinking interactive and engaging for elementary students.',
      'Coordinated school implementation sessions and documented educational impact.',
    ],
    tags: ['EdTech', 'Computational Thinking', 'Coordination', 'Documentation'],
  },
  {
    id: 'smart-watering',
    title: 'Smart Watering Level: Automatic Water Level Control',
    role: 'Use Case & Hardware Developer',
    year: '2025',
    category: 'IoT & Embedded',
    status: 'Completed',
    summary: 'Ultrasonic + Arduino automatic shut-off system demonstrated on a scale-model diorama.',
    bullets: [
      'Defined the use case and engineered hardware that automatically halts water supply once the tank reaches a target threshold.',
      'Implemented using an ultrasonic sensor and Arduino, demonstrated on a bottle reservoir in a scale-model diorama.',
    ],
    tags: ['Arduino', 'Ultrasonic Sensor', 'Automation', 'Prototyping'],
  },
  {
    id: 'himatronika-media',
    title: 'HIMATRONIKA-AI Content & Branding (Instagram & TikTok)',
    role: 'Content Strategist',
    year: '2024 – 2025',
    category: 'Media & Content',
    badge: '7.2K Likes · 1.24K IG',
    status: 'Completed',
    summary: 'Video-first branding strategy and scriptwriting for the Mechatronics & AI Student Association.',
    bullets: [
      'Managed organizational content strategy, video scripts, and visual storytelling for Instagram and TikTok.',
      'Grew TikTok to 7,217 likes and Instagram to 1,240 followers.',
    ],
    tags: ['Content Strategy', 'Video Editing', 'Copywriting', 'Branding'],
  },
  {
    id: 'nilambara',
    title: 'Nilambara: Short Film (LIDM 2025)',
    role: 'Scriptwriter & Poster Designer',
    year: '2025',
    category: 'Media & Content',
    badge: 'National LIDM 2025',
    status: 'Completed',
    summary: 'Environmental awareness short film entered into the national LIDM 2025 competition.',
    bullets: [
      'Wrote the narrative script for a short film submitted to the national LIDM 2025 competition.',
      'Designed the official key-art promotional film poster.',
    ],
    tags: ['Scriptwriting', 'Poster Design', 'Storytelling', 'LIDM'],
  },
  {
    id: 'serdos-youtube',
    title: 'Lecturer Video Assistant, YouTube (UPI PDD-UKTPT)',
    role: 'Video Production Assistant',
    year: '2024 – 2025',
    category: 'Media & Content',
    badge: '3,100+ Views',
    status: 'Completed',
    summary: 'Educational video production for the SERDOS 2025 lecturer certification program.',
    bullets: [
      'Assisted in filming and producing educational videos for the SERDOS 2025 lecturer certification program at UPI.',
      'Published videos accumulated 3,100+ views on YouTube.',
    ],
    tags: ['Video Production', 'YouTube', 'CapCut', 'Educational Media'],
  },
  {
    id: 'manbase',
    title: 'Manbase Live Streaming',
    role: 'Live Streamer',
    year: '2025',
    category: 'Media & Content',
    status: 'Completed',
    summary: 'Interactive live broadcast host and audience engagement for Manbase.',
    bullets: ['Served as an on-air live streamer for Manbase, engaging viewers in real time.'],
    tags: ['Live Streaming', 'Public Speaking', 'Audience Engagement'],
  },
];

export interface CompetitionItem {
  id: string;
  title: string;
  organizer: string;
  award: string;
  level: 'International' | 'National' | 'University';
  project: string;
  year: string;
  tier: 'gold' | 'silver' | 'bronze';
  image: string;
  proofImage?: string;
  certificateImage: string;
  certificateFileHint: string;
  highlights: string[];
  description: string;
}

export const COMPETITIONS: CompetitionItem[] = [
  {
    id: 'itcc',
    title: 'IoT ITCC 2026',
    organizer: 'Udayana University',
    award: 'Top 2 Winner',
    level: 'National',
    project: 'INSPIRA — Smart Portable Inhaler & Respiratory Assistant',
    year: '2026',
    tier: 'gold',
    image: '/images/competitions/itcc.jpg',
    proofImage: '/images/competitions/itcc-proof.jpg',
    certificateImage: '/images/certificates/itcc-cert.jpg',
    certificateFileHint: 'public/images/certificates/itcc-cert.jpg',
    highlights: ['2nd Place Nationally', 'Fuzzy Logic + IoT Prototype', 'Team Leader & System Architect'],
    description:
      'Led the workflow for INSPIRA — an IoT asthma-monitoring concept and smart inhaler casing prototype powered by Fuzzy Logic. Owned planning, architecture, use cases, fuzzy logic rules, and database design.',
  },
  {
    id: 'edutalk',
    title: 'Edutalk Fair Essay Competition 2026',
    organizer: 'Universitas Diponegoro (UNDIP)',
    award: 'Runner-Up & Gold Medal for Best Idea',
    level: 'National',
    project: 'AyoBikin — AI-Mentored Microcontroller Simulation Platform',
    year: '2026',
    tier: 'gold',
    image: '/images/competitions/edutalk.jpg',
    proofImage: '/images/competitions/edutalk-proof.jpg',
    certificateImage: '/images/certificates/edutalk-cert.jpg',
    certificateFileHint: 'public/images/certificates/edutalk-cert.jpg',
    highlights: ['Gold Medal: Best Idea', 'Runner-Up Trophy', 'UI/UX & Research Lead'],
    description:
      'Led team workflow for AyoBikin, a microcontroller simulation platform with AI mentorship to widen STEM access. Handled research, use cases, UI/UX, and full concept design.',
  },
  {
    id: 'nestle',
    title: 'Sustainability Business Case Competition',
    organizer: 'PT Nestlé Indonesia',
    award: 'Top 20 Finalist',
    level: 'National',
    project: 'NESSAVA — Sustainable Packaging Sub-Brand Concept',
    year: '2026',
    tier: 'silver',
    image: '/images/competitions/nestle.jpg',
    proofImage: '/images/competitions/nestle-proof.jpg',
    certificateImage: '/images/certificates/nestle-cert.jpg',
    certificateFileHint: 'public/images/certificates/nestle-cert.jpg',
    highlights: ['Top 20 National Teams', 'Sustainable Packaging Strategy', 'Persona & Use-Case Design'],
    description:
      'Created NESSAVA, a Nestlé sub-brand concept focused on circular and sustainable packaging. Led research, core ideation, use cases, customer persona journey, and visual presentation design.',
  },
  {
    id: 'ingenic',
    title: 'International Green Innovation Competition (INGENIC) 2026',
    organizer: 'Universitas Pendidikan Indonesia (UPI)',
    award: 'International Finalist',
    level: 'International',
    project: 'ZENITH — AI Last-Mile Waste-to-Energy System',
    year: '2026',
    tier: 'silver',
    image: '/images/competitions/ingenic.jpg',
    proofImage: '/images/competitions/ingenic-proof.jpg',
    certificateImage: '/images/certificates/ingenic-cert.jpg',
    certificateFileHint: 'public/images/certificates/ingenic-cert.jpg',
    highlights: ['International Exhibition Finalist', 'AI Waste-to-Energy', 'Poster & Storytelling Lead'],
    description:
      'Designed ZENITH, an AI-powered last-mile waste management and waste-to-energy architecture. Focused on site research, use cases, visual exhibition design, and narrative storytelling.',
  },
  {
    id: 'ecovation',
    title: 'EcoVation 2026 International Business Case Competition',
    organizer: 'BINUS DWDG',
    award: 'Semi-Finalist',
    level: 'International',
    project: 'Circular-Economy Strategy Proposal',
    year: '2026',
    tier: 'bronze',
    image: '/images/competitions/ecovation.jpg',
    certificateImage: '/images/certificates/ecovation-cert.jpg',
    certificateFileHint: 'public/images/certificates/ecovation-cert.jpg',
    highlights: ['PESTEL & Porter’s 5 Forces', 'Primary Survey (N=26)', 'International Track'],
    description:
      'Developed circular-economy business case proposals using PESTEL and Porter’s Five Forces, backed by customer segmentation analysis and a primary survey (N=26).',
  },
  {
    id: 'psyacelebrain',
    title: 'Psyacelebrain Speech Competition',
    organizer: 'Universitas Sumatera Utara (USU)',
    award: 'Runner-Up',
    level: 'National',
    project: 'Public Speaking & Rhetoric',
    year: '2026',
    tier: 'silver',
    image: '/images/competitions/psyacelebrain.jpg',
    certificateImage: '/images/certificates/psyacelebrain-cert.jpg',
    certificateFileHint: 'public/images/certificates/psyacelebrain-cert.jpg',
    highlights: ['2nd Place Speech', 'National University Track'],
    description: 'Secured Runner-Up in a competitive university-level national speech competition.',
  },
  {
    id: 'technocorner',
    title: 'Technocorner IoT Competition',
    organizer: 'Universitas Gadjah Mada (UGM)',
    award: 'Semi-Finalist',
    level: 'National',
    project: 'Connected IoT Innovation Track',
    year: '2026',
    tier: 'bronze',
    image: '/images/competitions/technocorner.jpg',
    certificateImage: '/images/certificates/technocorner-cert.jpg',
    certificateFileHint: 'public/images/certificates/technocorner-cert.jpg',
    highlights: ['National IoT Semi-Finalist', 'Hardware + Telemetry Architecture'],
    description: 'Advanced to the Semi-Finals in the national Technocorner IoT engineering track.',
  },
  {
    id: 'pospek',
    title: 'POSPEK 2024 — Dakwah Division',
    organizer: 'POSPEK',
    award: '3rd Winner',
    level: 'University',
    project: 'Oratory & Communication',
    year: '2024',
    tier: 'bronze',
    image: '/images/competitions/pospek.jpg',
    certificateImage: '/images/certificates/pospek-cert.jpg',
    certificateFileHint: 'public/images/certificates/pospek-cert.jpg',
    highlights: ['3rd Place Podium', 'Public Oratory'],
    description: 'Awarded 3rd place in the POSPEK 2024 Dakwah Division.',
  },
];

export const PUBLICATION = {
  title: 'Enhancing Real-Time Object Detection via Early Fusion of Radar and LiDAR Using CNN-LSTM Networks',
  role: 'Co-author (4th author) & Presenter',
  venue: '2nd International Conference on Smart Mechatronics (ICSMech), Bandung',
  year: '2026',
  collaborators: 'Universitas Pendidikan Indonesia (UPI) & BRIN (National Research and Innovation Agency)',
  posterImage: '/images/poster-icsmech.jpg',
  photoImage: '/images/icsmech-photo.jpeg',
  paperImage: '/images/icsmech-paper.jpg',
  summary:
    'Co-authored and presented a published conference paper combining Radar and LiDAR modalities via early fusion inside a CNN-LSTM architecture for robust real-time object detection.',
  metrics: [
    { label: 'Radar + LiDAR Early Fusion (CNN-LSTM)', score: 0.9533, highlight: true },
    { label: 'Radar-Only Baseline', score: 0.5041, highlight: false },
    { label: 'LiDAR-Only Baseline', score: 0.3196, highlight: false },
  ],
  thresholdNote: 'Evaluated at detection threshold 0.6 — +8.33% to +16.26% gain over prior work.',
};

export const SPEAKING_EVENTS = [
  { event: '2nd International Conference on Smart Mechatronics (ICSMech)', role: 'Research Presenter (UPI Purwakarta)', year: '2026' },
  { event: 'Open Visit UPI', role: 'Representative of Mechatronics & AI Division', year: '2026' },
  { event: 'Trisula Suaka 2025', role: 'Master of Ceremony (MC)', year: '2025' },
  { event: 'METASTRO 2025', role: 'Master of Ceremony (MC)', year: '2025' },
  { event: 'UXPerience 2025', role: 'Master of Ceremony (MC)', year: '2025' },
  { event: 'KOMPAS', role: 'Master of Ceremony (MC)', year: '2025' },
  { event: 'General Lecture of Mechatronics & AI', role: 'Master of Ceremony (MC)', year: '2025' },
  { event: 'MOKAKU UPI Purwakarta 2025', role: 'Moderator', year: '2025' },
  { event: 'Sekolah Legislatif Kampus, UPI Purwakarta', role: 'Master of Ceremony (MC)', year: '2025' },
  { event: 'Algorithmia Fest', role: 'Master of Ceremony (MC)', year: '2024' },
];

export const PROFESSIONAL_EXPERIENCE = [
  {
    org: 'PT. DTECH Pusat Inovasi (Startup)',
    role: 'Chief of Finance',
    period: 'Sept 2026 – Present',
    bullets: [
      'Manage the startup’s administrative and financial operations with strong emphasis on structured documentation.',
      'Prepare business proposals, financial journals, and operational documents supporting company growth.',
    ],
  },
  {
    org: 'Google Indonesia',
    role: 'Google Student Ambassador',
    period: '2026',
    bullets: [
      'Led Google Gemini branding and hands-on awareness campaigns across campus.',
      'Acted as a campus tech ambassador educating peers on responsible and productive AI workflows.',
    ],
  },
  {
    org: 'Putra Putri UPI Purwakarta',
    role: 'Intelligence Campus Ambassador (Putra Intelegensia 2025)',
    period: '2026',
    bullets: [
      'Planned and delivered educational programs and creative content boosting student engagement.',
      'Served as MC and moderator across 8 university-level events and represented UPI at an international conference.',
    ],
  },
];

export const LEADERSHIP_EXPERIENCE = [
  {
    org: 'Purwakarta Education Festival 2026, UPI Purwakarta',
    role: 'Vice Chief of Event & Co-Leader',
    period: '2025 – 2026',
    bullets: [
      'Directed overall event operations and coordinated cross-functional divisions for seamless execution.',
      'Led structured planning and team management supporting large-scale festival delivery.',
    ],
  },
  {
    org: 'HIMATRONIKA-AI (Mechatronics & AI Student Association)',
    role: 'Staff of Communication & Information (Kominfo)',
    period: '2024 – 2025',
    bullets: [
      'Managed organizational communication and produced video-based branding content and scripts for Instagram and TikTok.',
      'Grew TikTok to 7,217 likes and Instagram to 1,240 followers.',
    ],
  },
  {
    org: 'Campus & Boarding School Organizations',
    role: 'Active Member & Secretary',
    period: '2023 – 2025',
    bullets: [
      'LEPPIM UPI Purwakarta — Member (2024 – 2025)',
      'Debate Community ULYMPUS, UPI Purwakarta — Member (2024 – 2025)',
      'Al Ihsan Boarding School — Secretary of Language (2023 – 2024)',
    ],
  },
];

export const COMMITTEE_EXPERIENCE = [
  { event: 'Trisula Suaka 2025 (UPI Purwakarta)', role: 'Staff of Architect', year: '2025' },
  { event: 'Metastro 2025 (UPI Purwakarta)', role: 'Staff of Event & Staff of Finance', year: '2025' },
  { event: 'UXPerience 2025', role: 'Staff of Event', year: '2025' },
  { event: 'Sekolah Legislatif Kampus (UPI Purwakarta)', role: 'Staff of Event', year: '2025' },
  { event: 'MOKAKU UPI Purwakarta 2025', role: 'Staff of Mentor', year: '2025' },
  { event: 'KOMPAS', role: 'Staff of Event', year: '2025' },
  { event: 'Algorithmia Fest', role: 'Staff of Event', year: '2024' },
  { event: 'SANFEST II (Al Ihsan Boarding School)', role: 'Staff of Event', year: '2024' },
  { event: 'MILENARIANS (Al Ihsan Boarding School)', role: 'Staff of Treasurer', year: '2024' },
];
