
const services = [
  {
    id: "software",
    number: "01",
    eyebrow: "ENGINEERING / 01",
    title: "Software & Data Engineering",
    description:
      "We engineer robust digital products, scalable applications and data systems designed to solve complex business challenges.",
    sideNote: "ENGINEERING WHAT'S NEXT",
    keywords: [
      {
        label: "Application Development",
        image:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85",
        description:
          "Building reliable digital applications with modern engineering practices.",
      },
      {
        label: "Distributed Systems",
        image:
          "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85",
        description:
          "Architecting resilient systems designed to scale across services and infrastructure.",
      },
      {
        label: "Data Engineering",
        image:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85",
        description:
          "Transforming raw data into meaningful, structured and actionable intelligence.",
      },
      {
        label: "API Architecture",
        image:
          "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85",
        description:
          "Connecting applications and services through dependable API architecture.",
      },
    ],
    gallery: [
      {
        title: "Digital Engineering",
        image:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1800&q=90",
      },
      {
        title: "Distributed Infrastructure",
        image:
          "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1800&q=90",
      },
      {
        title: "Data Intelligence",
        image:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1800&q=90",
      },
    ],
  },

  {
    id: "cloud",
    number: "02",
    eyebrow: "INFRASTRUCTURE / 02",
    title: "Cloud & DevOps",
    description:
      "Modern cloud infrastructure, automation and delivery practices that help organizations move faster with confidence.",
    sideNote: "BUILT TO SCALE",
    keywords: [
      {
        label: "Cloud Architecture",
        image:
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=85",
        description:
          "Designing flexible cloud architecture for modern digital platforms.",
      },
      {
        label: "Cloud Migration",
        image:
          "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=85",
        description:
          "Moving applications and workloads towards modern cloud infrastructure.",
      },
      {
        label: "DevOps & CI/CD",
        image:
          "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=1200&q=85",
        description:
          "Automating development, testing and deployment workflows.",
      },
      {
        label: "Infrastructure Automation",
        image:
          "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=85",
        description:
          "Managing infrastructure through automation and repeatable processes.",
      },
    ],
    gallery: [
      {
        title: "Cloud Infrastructure",
        image:
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1800&q=90",
      },
      {
        title: "Deployment Systems",
        image:
          "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=1800&q=90",
      },
      {
        title: "Infrastructure",
        image:
          "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1800&q=90",
      },
    ],
  },

  {
    id: "ai",
    number: "03",
    eyebrow: "INTELLIGENCE / 03",
    title: "AI, Automation & Copilots",
    description:
      "We bring intelligence into business workflows through AI-powered systems, automation and contextual digital assistants.",
    sideNote: "INTELLIGENCE IN ACTION",
    keywords: [
      {
        label: "AI Agents",
        image:
          "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=85",
        description:
          "Intelligent agents designed to assist with complex and multi-step workflows.",
      },
      {
        label: "Generative AI",
        image:
          "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1200&q=85",
        description:
          "Using generative AI to create intelligent experiences and solutions.",
      },
      {
        label: "Workflow Automation",
        image:
          "https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&w=1200&q=85",
        description:
          "Connecting processes and reducing repetitive manual tasks.",
      },
      {
        label: "Intelligent Assistants",
        image:
          "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=85",
        description:
          "Context-aware assistants that help people work with information more effectively.",
      },
    ],
    gallery: [
      {
        title: "Artificial Intelligence",
        image:
          "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1800&q=90",
      },
      {
        title: "Generative Intelligence",
        image:
          "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1800&q=90",
      },
      {
        title: "Automation",
        image:
          "https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&w=1800&q=90",
      },
    ],
  },

  {
    id: "enterprise",
    number: "04",
    eyebrow: "ENTERPRISE / 04",
    title: "Enterprise & Digital Solutions",
    description:
      "Connecting enterprise platforms, business applications and people through integrated digital ecosystems.",
    sideNote: "CONNECTED ENTERPRISE",
    keywords: [
      {
        label: "Microsoft 365",
        image:
          "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85",
        description:
          "Enterprise collaboration and productivity solutions built around modern work.",
      },
      {
        label: "Power Platform",
        image:
          "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85",
        description:
          "Building business applications and workflow automation solutions.",
      },
      {
        label: "Enterprise Integration",
        image:
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=85",
        description:
          "Connecting enterprise systems, data and business processes.",
      },
      {
        label: "Digital Transformation",
        image:
          "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85",
        description:
          "Modernizing business experiences through connected digital solutions.",
      },
    ],
    gallery: [
      {
        title: "Enterprise Ecosystem",
        image:
          "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1800&q=90",
      },
      {
        title: "Digital Transformation",
        image:
          "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=90",
      },
      {
        title: "Connected Systems",
        image:
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1800&q=90",
      },
    ],
  },
];

export default services;
