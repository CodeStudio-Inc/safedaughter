const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    return;
  }

  const contents = fs.readFileSync(envPath, "utf8");
  for (const line of contents.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const equalsIndex = trimmed.indexOf("=");
    if (equalsIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, equalsIndex).trim();
    let value = trimmed.slice(equalsIndex + 1).trim();
    value = value.replace(/^"|"$/g, "");
    value = value.replace(/^'|'$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const ProgramSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    summary: { type: String, required: true },
    objectives: [{ type: String }],
  },
  { timestamps: true }
);

const ModuleSchema = new mongoose.Schema(
  {
    programId: { type: mongoose.Schema.Types.ObjectId, ref: "Program", required: true },
    title: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

ModuleSchema.index({ programId: 1, title: 1 }, { unique: true });

const LessonSchema = new mongoose.Schema(
  {
    moduleId: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
    title: { type: String, required: true },
    content: { type: String },
    videoUrl: { type: String },
    pdfUrl: { type: String },
    quiz: {
      question: { type: String },
      options: [{ type: String }],
      answerIndex: { type: Number },
    },
  },
  { timestamps: true }
);

LessonSchema.index({ moduleId: 1, title: 1 }, { unique: true });

const Program = mongoose.model("Program", ProgramSchema);
const Module = mongoose.model("Module", ModuleSchema);
const Lesson = mongoose.model("Lesson", LessonSchema);

async function seedNewCourses() {
  loadEnvFile();

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("MONGODB_URI not found in environment");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");

    // Clear existing new courses
    await Program.deleteMany({ slug: { $in: ["digital-literacy", "reproductive-health", "financial-literacy", "career-readiness"] } });
    console.log("Cleared existing new courses");

    // Create Digital Literacy Program
    const digitalLiteracy = await Program.create({
      slug: "digital-literacy",
      title: "Digital Literacy",
      summary: "Master essential digital skills and stay safe online.",
      objectives: [
        "Develop proficiency with common digital tools and platforms",
        "Learn digital citizenship and online safety practices",
        "Understand data privacy and security basics",
        "Build confidence with technology for daily tasks",
      ],
    });
    console.log("Created Digital Literacy program");

    // Digital Literacy Modules and Lessons
    const dlModule1 = await Module.create({
      programId: digitalLiteracy._id,
      title: "Getting Started with Technology",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: dlModule1._id,
        title: "Understanding Computers and Devices",
        content: "Learn the basics of how computers, tablets, and smartphones work. Understand different operating systems and what hardware means.",
        videoUrl: "https://example.com/videos/intro-computers",
        quiz: {
          question: "Which of these is a type of operating system?",
          options: ["Windows", "Chrome", "Safari", "Microsoft Office"],
          answerIndex: 0,
        },
      },
      {
        moduleId: dlModule1._id,
        title: "Internet Basics",
        content: "Discover how the internet works, the difference between WiFi and mobile data, and how to stay connected safely.",
        videoUrl: "https://example.com/videos/internet-basics",
        quiz: {
          question: "What does WiFi stand for?",
          options: ["Wide Fidelity", "Wireless Fidelity", "Wide Firmware", "Wireless Framework"],
          answerIndex: 1,
        },
      },
    ]);

    const dlModule2 = await Module.create({
      programId: digitalLiteracy._id,
      title: "Online Safety and Privacy",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: dlModule2._id,
        title: "Protecting Your Personal Information",
        content: "Learn what personal information is, why it needs protection, and how to share safely online. Understand privacy settings.",
        videoUrl: "https://example.com/videos/protecting-info",
        quiz: {
          question: "Which of these should you never share online?",
          options: ["Your name", "Your password", "Your interests", "Your location"],
          answerIndex: 1,
        },
      },
      {
        moduleId: dlModule2._id,
        title: "Recognizing Online Risks",
        content: "Identify common online scams, cyberbullying, and dangerous encounters. Learn how to respond and get help.",
        videoUrl: "https://example.com/videos/online-risks",
        quiz: {
          question: "What should you do if someone online asks for your personal information?",
          options: ["Give it to them", "Tell a trusted adult", "Ignore them and continue", "Block them immediately"],
          answerIndex: 1,
        },
      },
    ]);

    // Create Reproductive Health Program
    const reproductiveHealth = await Program.create({
      slug: "reproductive-health",
      title: "Reproductive Health",
      summary: "Age-appropriate health education and wellness.",
      objectives: [
        "Understand physical and emotional changes during puberty",
        "Learn about reproductive health and hygiene",
        "Develop healthy relationship skills and boundaries",
        "Know how to seek health information and support",
      ],
    });
    console.log("Created Reproductive Health program");

    const rhModule1 = await Module.create({
      programId: reproductiveHealth._id,
      title: "Understanding Puberty and Development",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: rhModule1._id,
        title: "Physical Changes During Puberty",
        content: "Learn about the normal physical changes that happen during puberty. Understand that these changes vary from person to person.",
        videoUrl: "https://example.com/videos/puberty-changes",
        quiz: {
          question: "What is puberty?",
          options: ["A disease", "The time of life when your body matures", "A mental condition", "An infection"],
          answerIndex: 1,
        },
      },
      {
        moduleId: rhModule1._id,
        title: "Emotional Health During Puberty",
        content: "Understand emotional changes during puberty. Learn healthy ways to manage feelings and when to seek support.",
        videoUrl: "https://example.com/videos/emotional-health",
        quiz: {
          question: "Is it normal to have mood swings during puberty?",
          options: ["No, never", "Yes, it's very normal", "Only for some people", "Only before age 12"],
          answerIndex: 1,
        },
      },
    ]);

    const rhModule2 = await Module.create({
      programId: reproductiveHealth._id,
      title: "Reproductive Health and Hygiene",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: rhModule2._id,
        title: "Menstrual Health",
        content: "Comprehensive information about menstruation, products, hygiene, and managing periods at school and work.",
        videoUrl: "https://example.com/videos/menstrual-health",
        quiz: {
          question: "Which of these is a healthy practice during menstruation?",
          options: ["Skip school", "Change hygiene products regularly", "Avoid water", "Never talk about it"],
          answerIndex: 1,
        },
      },
      {
        moduleId: rhModule2._id,
        title: "Sexual and Reproductive Health",
        content: "Accurate information about sexual health, contraception options, STI prevention, and creating healthy relationships.",
        videoUrl: "https://example.com/videos/sexual-health",
        pdfUrl: "https://example.com/pdfs/reproductive-health-guide.pdf",
        quiz: {
          question: "What is the most effective way to prevent STIs and unwanted pregnancy?",
          options: ["Abstinence", "Using protection", "Regular testing", "All of the above"],
          answerIndex: 3,
        },
      },
    ]);

    // Create Financial Literacy Program
    const financialLiteracy = await Program.create({
      slug: "financial-literacy",
      title: "Financial Literacy",
      summary: "Learn money management and financial independence.",
      objectives: [
        "Understand basic financial concepts and money management",
        "Learn budgeting and saving strategies",
        "Develop consumer awareness and smart spending habits",
        "Build financial independence and security",
      ],
    });
    console.log("Created Financial Literacy program");

    const flModule1 = await Module.create({
      programId: financialLiteracy._id,
      title: "Understanding Money and Earning",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: flModule1._id,
        title: "Money Basics",
        content: "Learn about different forms of money, currency, exchange rates, and how money works in an economy.",
        videoUrl: "https://example.com/videos/money-basics",
        quiz: {
          question: "What is currency?",
          options: ["A type of bank", "A form of money used in a country", "An investment", "A savings account"],
          answerIndex: 1,
        },
      },
      {
        moduleId: flModule1._id,
        title: "Income and Earning Opportunities",
        content: "Explore different ways to earn money including jobs, entrepreneurship, and side hustles appropriate for your age.",
        videoUrl: "https://example.com/videos/earning-money",
        quiz: {
          question: "Which is a legitimate way to earn money as a young person?",
          options: ["Gambling", "Part-time work", "Scams", "Theft"],
          answerIndex: 1,
        },
      },
    ]);

    const flModule2 = await Module.create({
      programId: financialLiteracy._id,
      title: "Budgeting and Saving",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: flModule2._id,
        title: "Creating a Budget",
        content: "Learn how to create a personal budget, track expenses, and make a plan for your money.",
        videoUrl: "https://example.com/videos/budgeting",
        pdfUrl: "https://example.com/pdfs/budget-template.pdf",
        quiz: {
          question: "What is a budget?",
          options: ["A bank account", "A plan for how you spend your money", "A credit card", "An investment"],
          answerIndex: 1,
        },
      },
      {
        moduleId: flModule2._id,
        title: "Saving and Financial Goals",
        content: "Understand the importance of saving, different savings goals, and strategies to achieve them.",
        videoUrl: "https://example.com/videos/saving",
        quiz: {
          question: "What is a financial goal?",
          options: ["Something you want to save or achieve with money", "A bank requirement", "Interest on savings", "A type of investment"],
          answerIndex: 0,
        },
      },
    ]);

    // Create Career Readiness Program
    const careerReadiness = await Program.create({
      slug: "career-readiness",
      title: "Career Readiness",
      summary: "Prepare for employment and develop professional skills.",
      objectives: [
        "Explore career options and match them to your interests",
        "Develop job search and interview skills",
        "Learn professional communication and workplace etiquette",
        "Build a resume and prepare for employment",
      ],
    });
    console.log("Created Career Readiness program");

    const crModule1 = await Module.create({
      programId: careerReadiness._id,
      title: "Exploring Careers and Skills",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: crModule1._id,
        title: "Understanding Your Interests and Skills",
        content: "Take inventory of your strengths, interests, and skills. Learn how to match these to potential career paths.",
        videoUrl: "https://example.com/videos/skills-assessment",
        quiz: {
          question: "What is the first step in career planning?",
          options: ["Get a job", "Understand your interests and skills", "Write a resume", "Go to interviews"],
          answerIndex: 1,
        },
      },
      {
        moduleId: crModule1._id,
        title: "Exploring Career Options",
        content: "Learn about different careers, required education, salary ranges, and growth opportunities.",
        videoUrl: "https://example.com/videos/career-exploration",
        quiz: {
          question: "Where can you find information about different careers?",
          options: ["Career websites", "School counselor", "Informational interviews", "All of the above"],
          answerIndex: 3,
        },
      },
    ]);

    const crModule2 = await Module.create({
      programId: careerReadiness._id,
      title: "Job Applications and Interviews",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: crModule2._id,
        title: "Creating an Effective Resume",
        content: "Learn how to write a professional resume that highlights your skills, experience, and education.",
        videoUrl: "https://example.com/videos/resume-writing",
        pdfUrl: "https://example.com/pdfs/resume-template.pdf",
        quiz: {
          question: "What should your resume include?",
          options: ["Your photo", "Contact info, education, skills, experience", "Your personal life", "Your social media"],
          answerIndex: 1,
        },
      },
      {
        moduleId: crModule2._id,
        title: "Interview Preparation and Success",
        content: "Prepare for job interviews with practical advice on how to present yourself professionally and answer tough questions.",
        videoUrl: "https://example.com/videos/interview-prep",
        quiz: {
          question: "What should you do before a job interview?",
          options: ["Research the company", "Practice answering questions", "Plan your outfit", "All of the above"],
          answerIndex: 3,
        },
      },
    ]);

    console.log("\n✅ Successfully seeded all new courses!");
    console.log("Created 4 programs with 8 modules and 16 lessons");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding courses:", error);
    process.exit(1);
  }
}

seedNewCourses();
