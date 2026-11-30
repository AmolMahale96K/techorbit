import type { ComponentType } from "react";
import { BookOpenCheck, Braces, Cloud, Cpu, Database, Network, ShieldCheck, Sparkles } from "lucide-react";

export type LearningModule = {
  title: string;
  description: string;
  lessons: string[];
};

export type CourseItem = {
  slug: string;
  title: string;
  category: string;
  level: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  price_cents: number;
  popularity: number;
  icon: ComponentType<{ size?: number }>;
  tone: string;
  lessonCount: number;
  description: string;
  overview: string;
  prerequisites: string;
  outcomes: string[];
  modules: LearningModule[];
};

export const learningPaths: CourseItem[] = [
  {
    slug: "python-programming",
    title: "Python Programming",
    category: "Programming",
    level: "Beginner friendly",
    difficulty: "beginner",
    price_cents: 0,
    popularity: 96,
    icon: Braces,
    tone: "violet",
    lessonCount: 24,
    description: "Build a confident foundation with clear explanations and hands-on examples.",
    overview: "Start from your first Python statement and work toward small, useful programs. This path introduces the language in a practical order, with time to understand each building block before combining them.",
    prerequisites: "No prior programming experience required.",
    outcomes: [
      "Write and run readable Python programs.",
      "Use variables, collections, conditions, loops and functions.",
      "Organize code into modules and work with files.",
      "Plan and debug a small command-line project.",
    ],
    modules: [
      { title: "Get set up and write your first program", description: "Meet the tools and the basic shape of a Python program.", lessons: ["Install Python and choose an editor", "Run a script from the terminal", "Variables, values and naming", "Print, input and useful comments"] },
      { title: "Work with Python's core types", description: "Represent common information and transform it safely.", lessons: ["Numbers and arithmetic", "Strings and formatting", "Booleans and comparisons", "Convert between common types", "Operators and expressions"] },
      { title: "Make decisions and repeat work", description: "Control what your program does as its input changes.", lessons: ["Conditions with if and elif", "Combine conditions clearly", "Repeat work with for loops", "Use while loops safely", "Write and call functions"] },
      { title: "Collections, files and errors", description: "Handle groups of data and work with information beyond the screen.", lessons: ["Lists and common operations", "Tuples and sets", "Dictionaries and lookups", "Read and write text files", "Handle expected errors"] },
      { title: "Put the pieces together", description: "Practice the habits that make small programs easier to maintain.", lessons: ["Import modules and reuse code", "Use a virtual environment", "Debug a program step by step", "Structure a command-line tool", "Plan a small Python project"] },
    ],
  },
  {
    slug: "sql-database-design",
    title: "SQL & Database Design",
    category: "Databases",
    level: "Beginner to intermediate",
    difficulty: "beginner",
    price_cents: 79900,
    popularity: 91,
    icon: Database,
    tone: "cyan",
    lessonCount: 18,
    description: "Learn to model data and write the queries used in real applications.",
    overview: "Learn to shape information into a relational model, then retrieve and update it with clear SQL. The path moves from tables and simple queries to joins, aggregation and practical schema decisions.",
    prerequisites: "Comfort using a computer; no database experience required.",
    outcomes: [
      "Read and write common SELECT, INSERT, UPDATE and DELETE queries.",
      "Connect related tables with keys and joins.",
      "Summarize data with grouping and aggregate functions.",
      "Design a small relational schema with integrity in mind.",
    ],
    modules: [
      { title: "Database foundations", description: "Understand tables, rows and the relationships between records.", lessons: ["What a relational database stores", "Tables, rows and columns", "Primary keys and unique identity", "Plan a small data model"] },
      { title: "Query the data you need", description: "Build clear queries and narrow results with confidence.", lessons: ["SELECT and choose columns", "Filter with WHERE", "Sort and limit results", "Use NULL and basic expressions"] },
      { title: "Relate and summarize data", description: "Combine records and answer questions across tables.", lessons: ["Foreign keys and relationships", "INNER and LEFT JOIN", "Aggregate functions", "GROUP BY and HAVING"] },
      { title: "Change data safely", description: "Make data changes carefully and understand transaction basics.", lessons: ["INSERT rows", "UPDATE selected records", "DELETE with care"] },
      { title: "Design for real use", description: "Improve schema quality and practice with a small database.", lessons: ["Normalization essentials", "Constraints and indexes", "Build a database mini-project"] },
    ],
  },
  {
    slug: "cloud-computing-essentials",
    title: "Cloud Computing Essentials",
    category: "Cloud & DevOps",
    level: "All levels",
    difficulty: "intermediate",
    price_cents: 99900,
    popularity: 88,
    icon: Cloud,
    tone: "blue",
    lessonCount: 20,
    description: "Make sense of cloud concepts, infrastructure and deployment workflows.",
    overview: "Build a clear mental model of cloud services and how applications use them. Explore responsibility, architecture, compute, storage, networking and the deployment lifecycle without locking the concepts to a single provider.",
    prerequisites: "Basic computer and web familiarity is helpful; no cloud account required.",
    outcomes: [
      "Explain cloud service models and shared responsibility.",
      "Choose appropriate compute and storage concepts for a workload.",
      "Describe how networking and identity protect cloud resources.",
      "Understand the stages of a dependable deployment workflow.",
    ],
    modules: [
      { title: "Cloud foundations", description: "Learn the vocabulary behind modern cloud platforms.", lessons: ["What cloud computing means", "Regions, zones and availability", "IaaS, PaaS and SaaS", "Shared responsibility"] },
      { title: "Design a cloud workload", description: "Connect application needs to the right building blocks.", lessons: ["Scale up and scale out", "Availability and resilience", "Choose a service model", "Sketch a simple architecture"] },
      { title: "Compute and storage", description: "Compare common ways to run code and keep data.", lessons: ["Virtual machines and containers", "Serverless concepts", "Object, block and file storage", "Backups and data durability"] },
      { title: "Networking and security", description: "Understand boundaries, traffic and identity.", lessons: ["Virtual networks and subnets", "DNS and load balancing", "Identity and least privilege", "Protect data in transit and at rest"] },
      { title: "Deploy and operate", description: "Follow an application from release through ongoing care.", lessons: ["Configuration and secrets", "Build and deployment pipelines", "Logging, metrics and alerts", "Cost awareness"] },
    ],
  },
  {
    slug: "computer-networks",
    title: "Computer Networks",
    category: "Networking",
    level: "Beginner friendly",
    difficulty: "beginner",
    price_cents: 0,
    popularity: 84,
    icon: Network,
    tone: "amber",
    lessonCount: 16,
    description: "Understand how devices connect, communicate and move data.",
    overview: "Follow a request as it moves from an application through a network and back again. This path explains core networking ideas with practical examples rather than assuming a command-line background.",
    prerequisites: "No networking background required.",
    outcomes: [
      "Describe how packets move across local and wide-area networks.",
      "Explain the roles of IP, TCP, UDP, DNS and HTTP.",
      "Recognize common network devices and addressing concepts.",
      "Use a structured approach to reason about basic connection issues.",
    ],
    modules: [
      { title: "How networks fit together", description: "Build a vocabulary for the devices and links that connect systems.", lessons: ["What a network does", "LAN, WAN and the internet", "Switches, routers and access points", "Client-server communication"] },
      { title: "Addressing and delivery", description: "Understand how data finds its destination.", lessons: ["MAC addresses and local delivery", "IPv4 addresses and subnets", "Gateways and routing", "Ports and sockets"] },
      { title: "Protocols in everyday use", description: "See how common protocols cooperate to deliver an application.", lessons: ["TCP and reliable delivery", "UDP and lightweight transport", "DNS name resolution", "HTTP and HTTPS requests"] },
      { title: "Troubleshoot with a plan", description: "Trace common symptoms from the local device toward a service.", lessons: ["Read basic connection symptoms", "Use ping and traceroute concepts", "Check DNS and ports", "Document a useful network diagnosis"] },
    ],
  },
  {
    slug: "operating-systems",
    title: "Operating Systems",
    category: "Computer Science",
    level: "All levels",
    difficulty: "intermediate",
    price_cents: 0,
    popularity: 81,
    icon: Cpu,
    tone: "cyan",
    lessonCount: 14,
    description: "Get to grips with processes, memory, files and the systems beneath.",
    overview: "Explore what an operating system does between your applications and the hardware. This path connects processes, memory, files and permissions to the behavior you see on everyday computers.",
    prerequisites: "Basic computer literacy; no systems programming required.",
    outcomes: [
      "Explain the purpose of an operating system and its kernel.",
      "Compare processes, threads and scheduling at a high level.",
      "Describe virtual memory, filesystems and permissions.",
      "Recognize how operating systems manage devices and resources.",
    ],
    modules: [
      { title: "The operating system's role", description: "Meet the core responsibilities that make applications possible.", lessons: ["From hardware to applications", "Kernel and user space", "System calls at a glance"] },
      { title: "Processes and concurrency", description: "Understand how running programs share a machine.", lessons: ["Programs and processes", "Process states and scheduling", "Threads and shared work", "Coordination and race conditions"] },
      { title: "Memory and storage", description: "Follow data from working memory to persistent files.", lessons: ["Memory hierarchy", "Virtual memory and pages", "Filesystems and directories", "Files, metadata and permissions"] },
      { title: "Devices and protection", description: "See how systems handle hardware and isolate work.", lessons: ["Device drivers and input/output", "Users, groups and permissions", "Resource limits and isolation"] },
    ],
  },
  {
    slug: "ai-concepts-clearly",
    title: "AI Concepts, Clearly",
    category: "Artificial Intelligence",
    level: "Beginner friendly",
    difficulty: "beginner",
    price_cents: 0,
    popularity: 89,
    icon: Sparkles,
    tone: "violet",
    lessonCount: 12,
    description: "A human-friendly introduction to modern AI and machine learning.",
    overview: "Build a grounded understanding of what AI systems can and cannot do. Start with data and learning, then explore model evaluation, generative systems and responsible use.",
    prerequisites: "Curiosity is enough to begin; mathematics and coding are optional.",
    outcomes: [
      "Distinguish AI, machine learning and deep learning.",
      "Describe how data and training shape a model.",
      "Recognize common evaluation limits and sources of bias.",
      "Use generative AI thoughtfully and verify its outputs.",
    ],
    modules: [
      { title: "A map of artificial intelligence", description: "Separate the broad field from the techniques within it.", lessons: ["What people mean by AI", "Rules, search and learning systems", "Machine learning and deep learning"] },
      { title: "How models learn", description: "Understand the role of examples, training and evaluation.", lessons: ["Features, labels and datasets", "Training and inference", "Test data and model evaluation"] },
      { title: "Generative AI", description: "Explore what language and image generation systems do.", lessons: ["Tokens and language models", "Prompts and generated responses", "Hallucinations and verification"] },
      { title: "Use AI responsibly", description: "Balance usefulness with limitations and human judgment.", lessons: ["Bias, privacy and data care", "Human review and accountability", "Choose a task that fits AI"] },
    ],
  },
  {
    slug: "cyber-security-foundations",
    title: "Cyber Security Foundations",
    category: "Cyber Security",
    level: "Beginner friendly",
    difficulty: "beginner",
    price_cents: 0,
    popularity: 86,
    icon: ShieldCheck,
    tone: "blue",
    lessonCount: 12,
    description: "Build safer digital habits and understand the foundations of security.",
    overview: "Learn the language of cyber security, recognize common risks, and understand practical ways to protect accounts, devices, and information.",
    prerequisites: "No security experience required. Curiosity and care are enough to begin.",
    outcomes: [
      "Explain basic security concepts such as risk, threat, and vulnerability.",
      "Use stronger authentication and safer account practices.",
      "Recognize common social engineering and malware warning signs.",
      "Understand how updates, backups, and least privilege reduce risk.",
    ],
    modules: [
      { title: "Security essentials", description: "Build a practical vocabulary for everyday digital safety.", lessons: ["Security goals: confidentiality, integrity and availability", "Threats, vulnerabilities and risk", "Think in layers of protection"] },
      { title: "Protect accounts and devices", description: "Reduce the most common risks with safer defaults.", lessons: ["Passphrases and password managers", "Multi-factor authentication", "Updates, backups and device locks"] },
      { title: "Spot and respond to risk", description: "Recognize common warning signs and respond thoughtfully.", lessons: ["Phishing and social engineering", "Safer browsing and downloads", "Report, recover and learn"] },
    ],
  },
];
