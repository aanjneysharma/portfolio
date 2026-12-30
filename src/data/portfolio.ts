/**
 * SINGLE SOURCE OF TRUTH FOR YOUR PORTFOLIO
 * -----------------------------------------
 * Whenever you finish a new project, internship, or certificate,
 * just add a new item to the lists below and push to GitHub.
 * Your live site will update automatically!
 */

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  period: string;
  score?: string;
  highlight?: string;
  status?: "current" | "completed";
}

export interface ExperienceItem {
  role: string;
  organization: string;
  location: string;
  period: string;
  summary: string;
  tech: string[];
  ref?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  status: string;
  venue?: string;
  description: string;
  highlights: string[];
  tech: string[];
  companionNote?: string;
  githubUrl?: string;
  liveUrl?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface CertificateItem {
  title: string;
  issuer: string;
  date: string;
  details?: string;
  category: "Technical" | "Workshop" | "Internship" | "Soft Skills";
}

export const profile = {
  name: "Aanjney Sharma",
  particleName: "AANJNEY SHARMA",
  shortHandle: "aanjney.dev",
  role: "BTech CSE Student · Web Developer",
  tagline:
    "Final-year Computer Science student building practical web applications and IoT prototypes. Learning by shipping, one project at a time.",
  seoDescription:
    "Portfolio of Aanjney Sharma — BTech CSE student at JECRC Jaipur, building web applications with React, Node.js, PHP, MySQL, and Arduino.",
  location: "Jaipur, India",
  availability: "Open to Internships & Roles",
  email: "aanjneysharma2004@gmail.com",
  languages: ["English", "Hindi"],
  hobbies: ["Coding", "Music", "Video Editing"],
  bio: [
    "I'm Aanjney Sharma, a Computer Science & Engineering student at Jaipur Engineering College and Research Centre (JECRC), Jaipur, after completing my Diploma in CSE with an 8.97 CGPA from Government Polytechnic College, Tonk.",
    "Through internships in React, Node.js, REST APIs, PHP/MySQL, and Python, I've built strong fundamentals in full-stack web development and database management. I also enjoy exploring how hardware and software connect—most notably presenting an Arduino-based alert system at the Rajasthan International Centre, Jaipur.",
  ],
  portraitImage: "/portrait.png",
  socials: {
    linkedin: "https://www.linkedin.com/in/aanjney-sharma-694612365/",
    github: "https://github.com/aanjneysharma",
  },
  // To enable direct form submissions without opening the user's email app,
  // create a free key at https://web3forms.com and paste it below.
  web3formsKey: "",
};

export const education: EducationItem[] = [
  {
    degree: "B.Tech in Computer Science & Engineering",
    institution: "Jaipur Engineering College and Research Centre (JECRC)",
    location: "Jaipur, Rajasthan",
    period: "2025 – 2028",
    highlight: "Currently pursuing Bachelor's degree with focus on software development and core CS.",
    status: "current",
  },
  {
    degree: "Diploma in Computer Science & Engineering",
    institution: "Government Polytechnic College, Tonk",
    location: "Tonk, Rajasthan",
    period: "Completed July 2025",
    score: "8.97 CGPA",
    highlight: "Strong foundation in programming, DBMS, web design, and computer fundamentals.",
    status: "completed",
  },
  {
    degree: "COPA (Computer Operator & Programming Assistant)",
    institution: "Government Industrial Training Institute, Tonk",
    location: "Tonk, Rajasthan",
    period: "Completed Sept 2022",
    score: "82.2%",
    status: "completed",
  },
  {
    degree: "Higher Secondary (Class XII)",
    institution: "Vivekanand Public School, Tonk",
    location: "Tonk, Rajasthan",
    period: "Completed July 2021",
    score: "88.2%",
    status: "completed",
  },
];

export const experience: ExperienceItem[] = [
  {
    role: "Internship / Training — Full-Stack Web",
    organization: "JLD Software Solutions LLP",
    location: "Jaipur, India",
    period: "May 2026 – July 2026",
    summary:
      "Completed practical hands-on training building modern web applications using React on the frontend and Node.js REST APIs on the backend.",
    tech: ["React", "Node.js", "REST API"],
    ref: "Ref: JLD/2026-27/TR-014",
  },
  {
    role: "Python Programming Intern",
    organization: "Centre for Electronic Governance (CEG)",
    location: "Jaipur, India",
    period: "Aug 2024 – Sept 2024",
    summary:
      "Learned Python programming fundamentals, logical problem solving, and script-based automation tasks.",
    tech: ["Python", "Problem Solving"],
  },
  {
    role: "Web Designing using PhpMySQL (Online Summer Internship)",
    organization: "Centre for Electronic Governance (CEG)",
    location: "Jaipur, India (Govt. of Rajasthan)",
    period: "July 2024 – Aug 2024",
    summary:
      "Built dynamic web pages connected to MySQL databases using PHP, HTML, and CSS under the Government of Rajasthan training programme.",
    tech: ["PHP", "MySQL", "HTML", "CSS"],
    ref: "Cert: CEG/CERT(1389)/2024/10100",
  },
];

export const projects: ProjectItem[] = [
  {
    id: "telecrm-web-app",
    title: "TeleCRM — Sales & Calling CRM Web Application",
    subtitle: "Internship Project · Full-Stack Frontend & REST API Integration",
    date: "May – July 2026",
    status: "Internship Project",
    venue: "JLD Software Solutions LLP, Jaipur",
    description:
      "Worked on a multi-tenant TeleCRM web application designed to help sales teams manage leads, calling campaigns, pipelines, and agent performance—featuring authenticated dashboards, Excel lead imports, reporting views, and a dedicated agent dialer workspace.",
    highlights: [
      "Built and worked on an authenticated dashboard (NextAuth) featuring Call Overview metrics, connected-call percentages, date-range filters, and Leads by Stage tracking.",
      "Contributed to Pipelines & Campaign modules including campaign CRUD modals, multi-filter search, lead editing, timelines, call logs, and bulk Excel upload with dynamic column mapping.",
      "Structured multi-page workflows for Agent Dialer (My Campaigns, My Leads, Walk-In Leads), Reports (Call & Login reports), Templates, and Settings (custom contact properties, lead priority, user management).",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "NextAuth", "REST API"],
    companionNote:
      "Built during internship at JLD Software Solutions LLP. Source code and live deployment are private to the organization.",
  },
  {
    id: "arduino-alert-system",
    title: "Arduino-Based Alert System for Prevention of Unavoidable Situations",
    subtitle: "Hardware + Companion Web Application",
    date: "May 2025",
    status: "Presented Live",
    venue: "Rajasthan International Centre, Jaipur",
    description:
      "An Arduino-powered proactive alert prototype designed to detect critical situations early and help prevent unavoidable incidents, paired with a companion web application interface built with PHP and Bootstrap.",
    highlights: [
      "Presented the working Arduino-based alert system at Rajasthan International Centre, Jaipur (May 2025).",
      "Designed a companion web application concept using PHP and Bootstrap to support monitoring and alerts.",
      "Focused on practical, accessible usability for timely intervention and response.",
    ],
    tech: ["Arduino", "PHP", "Bootstrap", "HTML/CSS"],
    companionNote:
      "The companion web app is currently not hosted online. Hardware prototype presented live at RIC Jaipur.",
  },
];

export const skillGroups: SkillGroup[] = [
  {
    category: "Frontend",
    items: ["HTML5", "CSS3", "Bootstrap", "Tailwind CSS", "React", "Next.js", "TypeScript"],
  },
  {
    category: "Backend & Languages",
    items: ["Node.js", "REST API", "PHP", "Python", "C", "C++"],
  },
  {
    category: "Database & Core",
    items: ["MySQL", "DBMS", "Problem Solving"],
  },
  {
    category: "Hardware & IoT",
    items: ["Arduino"],
  },
  {
    category: "Tools & Professional",
    items: [
      "Git",
      "GitHub",
      "Open Source Basics",
      "Communication",
      "Presentations",
      "Teamwork",
    ],
  },
];

export const certificates: CertificateItem[] = [
  {
    title: "DBMS Course — Master the Fundamentals and Advanced Concepts",
    issuer: "Scaler Topics",
    date: "March 2026",
    details: "74 video tutorials, 16 modules, and 16 hands-on challenges.",
    category: "Technical",
  },
  {
    title: "Effective Presentations",
    issuer: "HP LIFE · HP Foundation",
    date: "May 2026",
    details: "Structuring persuasive, audience-focused technical presentations.",
    category: "Soft Skills",
  },
  {
    title: "Business Communications",
    issuer: "HP LIFE · HP Foundation",
    date: "April 2026",
    details: "Professional communication channels and clear message delivery.",
    category: "Soft Skills",
  },
  {
    title: "AI for Beginners",
    issuer: "HP LIFE · HP Foundation",
    date: "August 2025",
    details: "Core AI concepts, data importance, business use cases, and ethics.",
    category: "Technical",
  },
  {
    title: "Hands-on Workshop: GitHub & Open Source Contribution",
    issuer: "10X Club – Coding Ninjas & JECRC Chapter",
    date: "Workshop",
    details: "Practical introduction to Git workflows and open-source collaboration.",
    category: "Workshop",
  },
  {
    title: "Web Designing using PhpMySQL (Online Summer Internship)",
    issuer: "CEG Jaipur (Govt. of Rajasthan)",
    date: "August 2024",
    details: "Government-certified summer training programme.",
    category: "Internship",
  },
];

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Education", href: "#education" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];
