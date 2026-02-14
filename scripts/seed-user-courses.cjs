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

async function seedUserRequestedCourses() {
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
    await Program.deleteMany({ 
      slug: { $in: [
        "safeguarding-women-girls", 
        "digital-rights-women-girls", 
        "human-rights-women-girls", 
        "business-human-rights",
        "migrant-worker-safety"
      ] } 
    });
    console.log("Cleared existing new courses");

    // 1. Safeguarding for Women and Girls Program
    const safeguarding = await Program.create({
      slug: "safeguarding-women-girls",
      title: "Safeguarding for Women and Girls",
      summary: "Protection, prevention, and response strategies for women and girls.",
      objectives: [
        "Understand safeguarding principles and best practices",
        "Learn about protection mechanisms and support systems",
        "Develop skills to identify and report abuse",
        "Build resilience and safety networks",
      ],
    });
    console.log("Created Safeguarding program");

    const sg1 = await Module.create({
      programId: safeguarding._id,
      title: "Understanding Safeguarding",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: sg1._id,
        title: "What is Safeguarding?",
        content: "Safeguarding means protecting women and girls from harm, abuse, and exploitation. Learn the core principles and why safeguarding matters.",
        videoUrl: "https://example.com/videos/safeguarding-intro",
        quiz: {
          question: "What is the primary goal of safeguarding?",
          options: ["Punishment only", "Prevention and protection from harm", "Legal action", "Secrecy"],
          answerIndex: 1,
        },
      },
      {
        moduleId: sg1._id,
        title: "Types of Abuse and Harm",
        content: "Recognize different forms of abuse including physical, emotional, sexual, and economic abuse. Understanding these helps identify and respond to harm.",
        videoUrl: "https://example.com/videos/types-of-abuse",
        quiz: {
          question: "Which of these is NOT a form of abuse?",
          options: ["Physical harm", "Emotional manipulation", "Encouraging education", "Sexual harassment"],
          answerIndex: 2,
        },
      },
    ]);

    const sg2 = await Module.create({
      programId: safeguarding._id,
      title: "Response and Support Systems",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: sg2._id,
        title: "Reporting and Getting Help",
        content: "Learn how to safely report abuse and access support services. Know your rights and the resources available to you.",
        videoUrl: "https://example.com/videos/reporting-abuse",
        pdfUrl: "https://example.com/pdfs/helpline-directories.pdf",
        quiz: {
          question: "What should you do if you experience abuse?",
          options: ["Keep silent", "Tell someone you trust and seek help", "Handle it alone", "Blame yourself"],
          answerIndex: 1,
        },
      },
      {
        moduleId: sg2._id,
        title: "Building Safety Networks",
        content: "Create support networks and safety plans. Learn how to build protective relationships and community support systems.",
        videoUrl: "https://example.com/videos/safety-networks",
        quiz: {
          question: "What is a safety network?",
          options: ["A group of supportive people you trust", "Security guards", "Police only", "Internet forums"],
          answerIndex: 0,
        },
      },
    ]);

    // 2. Digital Rights for Women and Girls Program
    const digitalRights = await Program.create({
      slug: "digital-rights-women-girls",
      title: "Digital Rights for Women and Girls",
      summary: "Understand and protect your rights in the digital world.",
      objectives: [
        "Understand digital rights and freedoms",
        "Protect yourself from online abuse and harassment",
        "Know your data privacy and security rights",
        "Advocate for digital equality and safety",
      ],
    });
    console.log("Created Digital Rights program");

    const dr1 = await Module.create({
      programId: digitalRights._id,
      title: "Your Digital Rights",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: dr1._id,
        title: "Understanding Digital Rights",
        content: "Learn about your fundamental rights in digital spaces including freedom of expression, privacy, and access to information.",
        videoUrl: "https://example.com/videos/digital-rights-intro",
        quiz: {
          question: "Which is a digital right?",
          options: ["Right to privacy online", "Right to be tracked", "No privacy rights", "Limited rights only"],
          answerIndex: 0,
        },
      },
      {
        moduleId: dr1._id,
        title: "Gender and Online Safety",
        content: "Women and girls face unique online harassment and abuse. Learn specific strategies for protection in digital spaces.",
        videoUrl: "https://example.com/videos/gender-online-safety",
        quiz: {
          question: "Why is online safety especially important for women and girls?",
          options: ["All users face same risks", "Higher rates of harassment and abuse", "Less important than for men", "Not a concern"],
          answerIndex: 1,
        },
      },
    ]);

    const dr2 = await Module.create({
      programId: digitalRights._id,
      title: "Preventing Online Abuse",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: dr2._id,
        title: "Cyberbullying and Online Harassment",
        content: "Recognize and respond to cyberbullying, hate speech, and online harassment. Learn blocking, reporting, and support options.",
        videoUrl: "https://example.com/videos/cyberbullying-response",
        pdfUrl: "https://example.com/pdfs/online-harassment-guide.pdf",
        quiz: {
          question: "What should you do if someone harasses you online?",
          options: ["Ignore completely", "Report to platform, block, tell trusted adult", "Respond aggressively", "Leave all social media"],
          answerIndex: 1,
        },
      },
      {
        moduleId: dr2._id,
        title: "Privacy and Data Protection",
        content: "Understand how your data is used, privacy settings on platforms, and how to protect your personal information online.",
        videoUrl: "https://example.com/videos/data-privacy",
        quiz: {
          question: "Who owns your personal data?",
          options: ["Always the platform", "You own your data", "The government", "Hackers"],
          answerIndex: 1,
        },
      },
    ]);

    // 3. Human Rights for Women and Girls Program
    const humanRights = await Program.create({
      slug: "human-rights-women-girls",
      title: "Human Rights for Women and Girls",
      summary: "Know your fundamental rights and how to advocate for them.",
      objectives: [
        "Understand universal human rights principles",
        "Know rights specific to women and girls",
        "Learn advocacy and activism strategies",
        "Access legal and institutional support",
      ],
    });
    console.log("Created Human Rights program");

    const hr1 = await Module.create({
      programId: humanRights._id,
      title: "Universal Human Rights",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: hr1._id,
        title: "What are Human Rights?",
        content: "All humans have inherent rights just by being human. Learn about universal rights that protect dignity, freedom, and equality.",
        videoUrl: "https://example.com/videos/human-rights-basics",
        quiz: {
          question: "Are human rights universal?",
          options: ["Only for some people", "Yes, for all humans", "Only for certain countries", "Only for the wealthy"],
          answerIndex: 1,
        },
      },
      {
        moduleId: hr1._id,
        title: "Women's and Girls' Rights",
        content: "Women and girls have specific rights including freedom from discrimination, right to education, and right to bodily autonomy.",
        videoUrl: "https://example.com/videos/womens-rights",
        quiz: {
          question: "What is a fundamental right of all girls?",
          options: ["Limited education", "Access to quality education", "Early marriage", "No voice in decisions"],
          answerIndex: 1,
        },
      },
    ]);

    const hr2 = await Module.create({
      programId: humanRights._id,
      title: "Advocacy and Activism",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: hr2._id,
        title: "Speaking Up for Your Rights",
        content: "Learn how to advocate for your rights and the rights of others. Understand activism, collective action, and peaceful advocacy.",
        videoUrl: "https://example.com/videos/speaking-up",
        pdfUrl: "https://example.com/pdfs/advocacy-guide.pdf",
        quiz: {
          question: "What is advocacy?",
          options: ["Staying silent", "Speaking up and taking action for rights", "Following all rules", "Accepting injustice"],
          answerIndex: 1,
        },
      },
      {
        moduleId: hr2._id,
        title: "Accessing Justice and Support",
        content: "Know how to access legal support, complaint mechanisms, and justice systems when your rights are violated.",
        videoUrl: "https://example.com/videos/accessing-justice",
        quiz: {
          question: "What should you do if your rights are violated?",
          options: ["Give up", "Seek support and pursue justice", "Blame yourself", "Tell no one"],
          answerIndex: 1,
        },
      },
    ]);

    // 4. Business & Human Rights for Women and Girls Program
    const businessRights = await Program.create({
      slug: "business-human-rights",
      title: "Business & Human Rights for Women and Girls",
      summary: "Learn how human rights apply to businesses and workplaces.",
      objectives: [
        "Understand corporate human rights responsibilities",
        "Know labor rights and workplace safety",
        "Recognize workplace discrimination and exploitation",
        "Learn advocacy in business contexts",
      ],
    });
    console.log("Created Business & Human Rights program");

    const br1 = await Module.create({
      programId: businessRights._id,
      title: "Business and Human Rights",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: br1._id,
        title: "Corporate Responsibility for Human Rights",
        content: "Businesses have a responsibility to respect human rights. Learn what this means and how it protects workers, especially women.",
        videoUrl: "https://example.com/videos/corporate-responsibility",
        quiz: {
          question: "Do businesses have responsibility for human rights?",
          options: ["No responsibility", "Voluntary only", "Yes, required to respect rights", "Only if profitable"],
          answerIndex: 2,
        },
      },
      {
        moduleId: br1._id,
        title: "Women in the Workplace",
        content: "Women have rights in employment including equal pay, safe working conditions, and freedom from harassment and discrimination.",
        videoUrl: "https://example.com/videos/women-workplace",
        quiz: {
          question: "What is a basic workplace right for women?",
          options: ["No rights", "Equal pay for equal work", "Accept any conditions", "No protection"],
          answerIndex: 1,
        },
      },
    ]);

    const br2 = await Module.create({
      programId: businessRights._id,
      title: "Recognizing and Addressing Issues",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: br2._id,
        title: "Identifying Workplace Problems",
        content: "Recognize wage theft, unsafe conditions, sexual harassment, discrimination, and other human rights issues in workplaces.",
        videoUrl: "https://example.com/videos/workplace-issues",
        pdfUrl: "https://example.com/pdfs/workplace-rights-checklist.pdf",
        quiz: {
          question: "What is wage theft?",
          options: ["Not paying agreed salary", "Regular payment", "Legal deduction", "Benefits provision"],
          answerIndex: 0,
        },
      },
      {
        moduleId: br2._id,
        title: "Demanding Action and Accountability",
        content: "Learn how to report violations, file complaints, organize collectively, and hold businesses accountable for rights violations.",
        videoUrl: "https://example.com/videos/accountability",
        quiz: {
          question: "How can workers advocate for their rights?",
          options: ["Stay silent", "Report, organize, demand change", "Accept violations", "Leave silently"],
          answerIndex: 1,
        },
      },
    ]);

    // 5. Safety For Migrant Workers Program
    const migrantSafety = await Program.create({
      slug: "migrant-worker-safety",
      title: "Safety For Migrant Workers",
      summary: "Essential safety information and support for migrant workers.",
      objectives: [
        "Know your rights as a migrant worker",
        "Understand common exploitation and abuse",
        "Access safe migration and support services",
        "Build community and worker protection networks",
      ],
    });
    console.log("Created Migrant Worker Safety program");

    const ms1 = await Module.create({
      programId: migrantSafety._id,
      title: "Understanding Migration and Rights",
      order: 1,
    });

    await Lesson.create([
      {
        moduleId: ms1._id,
        title: "Migrant Worker Rights",
        content: "Migrant workers have fundamental rights including fair wages, safe conditions, freedom of movement, and protection from abuse.",
        videoUrl: "https://example.com/videos/migrant-rights",
        pdfUrl: "https://example.com/pdfs/migrant-rights-card.pdf",
        quiz: {
          question: "Do migrant workers have the same rights as other workers?",
          options: ["No rights", "Limited rights", "Yes, same fundamental rights", "Depends on country"],
          answerIndex: 2,
        },
      },
      {
        moduleId: ms1._id,
        title: "Safe Migration Planning",
        content: "Plan your migration safely: research employers, understand contracts in your language, know documentation requirements, and have emergency contacts.",
        videoUrl: "https://example.com/videos/safe-migration",
        quiz: {
          question: "What should you do before migrating for work?",
          options: ["Leave immediately", "Research and plan carefully", "Trust without checking", "Ignore contracts"],
          answerIndex: 1,
        },
      },
    ]);

    const ms2 = await Module.create({
      programId: migrantSafety._id,
      title: "Exploitation and Support",
      order: 2,
    });

    await Lesson.create([
      {
        moduleId: ms2._id,
        title: "Recognizing Exploitation",
        content: "Learn signs of exploitation including debt bondage, wage theft, passport confiscation, isolation, and trafficking. Know how to protect yourself.",
        videoUrl: "https://example.com/videos/exploitation-signs",
        pdfUrl: "https://example.com/pdfs/exploitation-warning-signs.pdf",
        quiz: {
          question: "What is a sign of worker exploitation?",
          options: ["Fair wages", "Passport confiscation and debt", "Safe housing", "Days off"],
          answerIndex: 1,
        },
      },
      {
        moduleId: ms2._id,
        title: "Getting Help and Support",
        content: "Know where to get help: embassies, NGOs, labor organizations, hotlines, and community groups. You are not alone.",
        videoUrl: "https://example.com/videos/migrant-support",
        quiz: {
          question: "Where can migrant workers get help?",
          options: ["Employers only", "Embassies, NGOs, hotlines", "Nowhere available", "Only other migrants"],
          answerIndex: 1,
        },
      },
    ]);

    console.log("\n✅ Successfully seeded all user-requested courses!");
    console.log("Created 5 programs with 10 modules and 20 lessons");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding courses:", error);
    process.exit(1);
  }
}

seedUserRequestedCourses();
