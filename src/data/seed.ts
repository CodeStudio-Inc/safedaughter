export const seedPrograms = [
  {
    slug: "safety-rights",
    title: "Safety & Rights",
    summary: "Know your rights, stay safe, and get help fast.",
    objectives: [
      "Understand personal safety strategies",
      "Know where to report concerns",
      "Build a support network",
    ],
    modules: [
      {
        title: "Foundations of Safety",
        order: 1,
        lessons: [
          {
            title: "Staying Safe Every Day",
            content: "Practical tips for safe routines and boundaries.",
            videoUrl: "https://youtu.be/XP3AJx_Jb90",
            quiz: {
              question: "Which action helps keep you safe?",
              options: ["Share your location with trusted adults", "Ignore warning signs"],
              answerIndex: 0,
            },
          },
          {
            title: "Trusted Adults and Support",
            content: "How to identify trusted adults and ask for help.",
          },
        ],
      },
      {
        title: "Reporting and Response",
        order: 2,
        lessons: [
          {
            title: "When and How to Report",
            content: "Steps to report concerns safely and confidentially.",
          },
        ],
      },
    ],
    resources: [
      {
        title: "Safety Planning Checklist",
        type: "pdf",
        url: "placeholder-safety-checklist",
      },
      {
        title: "Trusted Help Directory",
        type: "link",
        url: "placeholder-help-directory",
      },
    ],
  },
  {
    slug: "learning-growth",
    title: "Learning & Growth",
    summary: "Age-appropriate learning paths with progress tracking.",
    objectives: [
      "Build foundational skills",
      "Track learning progress",
      "Celebrate milestones",
    ],
    modules: [
      {
        title: "Learning Basics",
        order: 1,
        lessons: [
          {
            title: "Setting Learning Goals",
            content: "How to choose learning goals that fit your interests.",
          },
          {
            title: "Building Consistent Study Habits",
            content: "Create a routine that helps you learn with confidence.",
          },
        ],
      },
      {
        title: "Growth Mindset",
        order: 2,
        lessons: [
          {
            title: "Handling Challenges",
            content: "Strategies to stay motivated and ask for support.",
          },
        ],
      },
    ],
    resources: [
      {
        title: "Learning Path Guide",
        type: "link",
        url: "placeholder-learning-path",
      },
      {
        title: "Study Planner Template",
        type: "pdf",
        url: "placeholder-study-planner",
      },
    ],
  },
  {
    slug: "mentorship",
    title: "Mentorship",
    summary: "Connect with trusted mentors and counselors.",
    objectives: [
      "Find a mentor who fits your goals",
      "Prepare for mentorship sessions",
      "Follow up with clear next steps",
    ],
    modules: [
      {
        title: "Finding the Right Mentor",
        order: 1,
        lessons: [
          {
            title: "What Mentors Can Help With",
            content: "Understand mentor roles and how they support growth.",
          },
          {
            title: "Setting Mentorship Goals",
            content: "Define clear goals to guide your mentorship journey.",
          },
        ],
      },
      {
        title: "Mentorship Sessions",
        order: 2,
        lessons: [
          {
            title: "Preparing Questions",
            content: "Get the most from sessions with thoughtful questions.",
          },
        ],
      },
    ],
    resources: [
      {
        title: "Mentorship Session Guide",
        type: "pdf",
        url: "placeholder-mentorship-session-guide",
      },
      {
        title: "Goal Setting Worksheet",
        type: "link",
        url: "placeholder-goal-setting",
      },
    ],
  },
  {
    slug: "community",
    title: "Community",
    summary: "Join supportive forums and local events.",
    objectives: [
      "Engage safely in community spaces",
      "Learn how moderation keeps spaces safe",
      "Build a positive support network",
    ],
    modules: [
      {
        title: "Community Basics",
        order: 1,
        lessons: [
          {
            title: "Community Guidelines",
            content: "Respectful communication and safety expectations.",
          },
          {
            title: "Sharing Your Story",
            content: "How to share and support others safely.",
          },
        ],
      },
      {
        title: "Support Networks",
        order: 2,
        lessons: [
          {
            title: "Building Peer Support",
            content: "Connect with peers and create a strong support circle.",
          },
        ],
      },
    ],
    resources: [
      {
        title: "Community Participation Tips",
        type: "link",
        url: "placeholder-community-tips",
      },
    ],
  },
];
