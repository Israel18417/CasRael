export interface Project {
  id: number;
  title: string;
  category: string;
  image: string;
  description: string;
  fullDescription?: string;
  projectRole?: string;
  highlights: string[];
  techStack?: string[];
  color: string;
  status?: "Live" | "Under development";
  liveUrl: string;
}

export const projects: Project[] = [
  {
    id: 1,
    title: "All Rechargeable Plus",
    category: "E-commerce",
    image: "https://s.wordpress.com/mshots/v1/https://all-rechargeable.web.app?w=800",
    description: "An online shop for rechargeable products, with category browsing and WhatsApp enquiries.",
    fullDescription:
      "The store presents rechargeable products for homes, offices, and businesses in Nigeria. Visitors can browse categories, view selected products, and contact the team through WhatsApp.",
    highlights: ["Product categories", "Featured products powered by Firebase", "WhatsApp enquiries"],
    techStack: ["Next.js", "React", "TypeScript", "Firebase", "Tailwind CSS"],
    color: "#3b82f6",
    liveUrl: "https://all-rechargeable.web.app/",
  },
  {
    id: 2,
    title: "CasRael Portfolio",
    category: "Corporate Website",
    image: "https://s.wordpress.com/mshots/v1/https://casrael.vercel.app?w=800",
    description: "CasRael’s corporate website, bringing its business divisions, selected projects, and enquiries together.",
    fullDescription:
      "The site introduces CasRael Innovation Nexus Ltd and its work across technology, digital solutions, and commerce. It presents selected projects, services, and business contact options.",
    highlights: [
      "Company profile and business divisions",
      "Selected projects and services",
      "Contact and partnership enquiries",
    ],
    techStack: ["React", "TypeScript", "Vite", "Framer Motion"],
    color: "#8b5cf6",
    liveUrl: "https://casrael.vercel.app",
  },
  {
    id: 3,
    title: "PostyBridges",
    category: "Automotive Technology",
    image: "https://s.wordpress.com/mshots/v1/https://postybridges.com?w=800",
    description: "A web platform for automotive technology, including GPS trackers, dash cameras, and infotainment.",
    fullDescription:
      "PostyBridges presents connected vehicle products, from GPS tracking and dash cameras to infotainment systems and keyless push-starts.",
    projectRole: "Product & Web Development Lead",
    highlights: ["Automotive technology", "GPS tracking and dash cameras", "Infotainment and keyless push-starts"],
    techStack: ["HTML", "CSS", "JavaScript"],
    color: "#ec4899",
    liveUrl: "https://postybridges.com",
  },
  {
    id: 4,
    title: "CSC426 Project Portal",
    category: "Education",
    image: "https://s.wordpress.com/mshots/v1/https://csc426.vercel.app?w=800",
    description: "A portal for CSC426 practical work, including calculator and user-authentication projects.",
    fullDescription:
      "The portal gathers practical coursework and assignments for CSC426, including a premium calculator and a user-authentication project.",
    highlights: ["Coursework and practical assignments", "Calculator project", "User-authentication project"],
    techStack: ["HTML", "CSS", "JavaScript"],
    color: "#10b981",
    liveUrl: "https://csc426.vercel.app",
  },
  {
    id: 5,
    title: "CasRael Automobiles",
    category: "Automotive",
    image: "https://s.wordpress.com/mshots/v1/https://casrael-auto.vercel.app?w=800",
    description: "A digital showroom for curated luxury, performance, and electric vehicles.",
    fullDescription:
      "Visitors can search represented marques, browse available vehicles, review specifications, and send a sourcing enquiry.",
    highlights: ["Searchable marque directory", "Vehicle inventory and specifications", "Sourcing enquiry form"],
    techStack: ["HTML", "CSS", "JavaScript"],
    color: "#f59e0b",
    liveUrl: "https://casrael-auto.vercel.app",
  },
  {
    id: 6,
    title: "Bold Life Ladies Initiative",
    category: "Nonprofit",
    image: "https://s.wordpress.com/mshots/v1/https://blli.vercel.app?w=800",
    description: "A website for an initiative supporting women and girls through education, leadership, and mentorship.",
    fullDescription:
      "The site introduces the Bold Life Ladies Initiative and its work in education scholarships, leadership, and entrepreneurial mentorship.",
    highlights: ["Organisation and programme information", "Education and scholarships", "Leadership and entrepreneurship"],
    techStack: ["HTML", "CSS", "JavaScript"],
    color: "#06b6d4",
    liveUrl: "https://blli.vercel.app",
  },
  {
    id: 7,
    title: "My SIWES Project",
    category: "Education",
    image: "https://s.wordpress.com/mshots/v1/https://my-siwesproject.vercel.app?w=800",
    description: "A student portfolio for practical work completed during SIWES.",
    fullDescription: "A public portfolio collecting student projects and practical work from the SIWES programme.",
    highlights: ["Student project showcase", "Practical work from SIWES", "Hosted on Vercel"],
    color: "#f97316",
    liveUrl: "https://my-siwesproject.vercel.app",
  },
  {
    id: 8,
    title: "CasRael Business Manager",
    category: "Business Software",
    image: "",
    description: "A business management solution being developed to support structured operations and growth.",
    fullDescription:
      "CasRael Business Manager is currently under development. Further product details will be shared as the project progresses.",
    highlights: ["Business operations", "Software development", "Product development"],
    techStack: ["In development"],
    color: "#2563eb",
    status: "Under development",
    liveUrl: "",
  },
];

export interface ProfileExperience {
  title: string;
  organization: string;
  period: string;
}

export interface ProfileEducation {
  school: string;
  qualification: string;
  period: string;
}

export interface PersonalProfile {
  name: string;
  title: string;
  summary: string;
  github: string;
  linkedin: string;
  experience: ProfileExperience[];
  education: ProfileEducation[];
  skills: string[];
  languages: string[];
}

export const personalProfile: PersonalProfile = {
  name: "Israel Ogunnaike",
  title: "CEO, CasRael · Product & Web Development Lead",
  summary:
    "I’m Israel Ogunnaike, CEO of CasRael and a Computer Science student at Adekunle Ajasin University. My experience and skills span web development, product management, and digital strategy.",
  github: "https://github.com/Israel18417",
  linkedin: "https://linkedin.com/in/israelogunnaike",
  experience: [
    {
      title: "Product & Web Development Lead",
      organization: "PostyBridges",
      period: "2026–Present",
    },
    {
      title: "Intern",
      organization: "CITS, University of Lagos",
      period: "2025",
    },
    {
      title: "Junior Staff",
      organization: "Eman Print",
      period: "2022–2024",
    },
    {
      title: "Shop Assistant",
      organization: "Cyber Cafe",
      period: "2021",
    },
    {
      title: "Secretary",
      organization: "Tutelage Educational Services",
      period: "2018–2019",
    },
  ],
  education: [
    {
      school: "Adekunle Ajasin University",
      qualification: "B.Sc. Computer Science",
      period: "2023–2026",
    },
    {
      school: "National College",
      qualification: "SSCE",
      period: "2018–2021",
    },
    {
      school: "C.M.S Grammar School",
      qualification: "BECE",
      period: "2014–2017",
    },
  ],
  skills: [
    "Product management and strategy",
    "Web development",
    "Business and digital strategy",
    "Leadership and team management",
    "Critical thinking and problem-solving",
    "Project management",
    "Stakeholder communication",
    "Creativity and innovation",
  ],
  languages: ["English", "Yoruba"],
};

export interface Capability {
  title: string;
  problem: string;
  approach: string;
}

export interface Division {
  id: string;
  title: string;
  shortTitle: string;
  summary: string;
  accent: string;
  capabilities: Capability[];
}

export const divisions: Division[] = [
  {
    id: "technology",
    title: "Technology & Software Solutions",
    shortTitle: "Technology & Software",
    summary: "Practical digital products and business systems built around real user and operational needs.",
    accent: "#0876b8",
    capabilities: [
      {
        title: "Software development",
        problem: "Manual or disconnected workflows make everyday work harder to manage.",
        approach: "We design and build fit-for-purpose software around business requirements.",
      },
      {
        title: "Website development",
        problem: "Customers need a clear, dependable way to understand and access an organisation online.",
        approach: "We create responsive websites and web platforms with clear information and useful functionality.",
      },
      {
        title: "Mobile applications",
        problem: "Customers and teams need important services and processes while on the move.",
        approach: "We develop mobile application experiences for defined user and business needs.",
      },
      {
        title: "IT consultancy",
        problem: "Unclear technology choices can lead to unnecessary complexity and cost.",
        approach: "We help assess requirements and identify practical technology options.",
      },
      {
        title: "Business software solutions",
        problem: "Generic tools may not reflect an organisation's processes.",
        approach: "We help scope and develop software that supports the way the organisation works.",
      },
    ],
  },
  {
    id: "digital",
    title: "Digital & Innovation Services",
    shortTitle: "Digital & Innovation",
    summary: "Technology integration and digital initiatives that help organisations improve how they operate.",
    accent: "#7c3aed",
    capabilities: [
      {
        title: "Digital transformation",
        problem: "Paper-based or fragmented processes can slow service and decision-making.",
        approach: "We help identify processes where digital tools can make work more accessible and manageable.",
      },
      {
        title: "Technology integration",
        problem: "Disconnected systems create repeated work and inconsistent information.",
        approach: "We plan integrations that help platforms and tools work together.",
      },
      {
        title: "Digital business solutions",
        problem: "Businesses need digital channels that support customer and operational needs.",
        approach: "We develop digital solutions around specific business goals and user journeys.",
      },
      {
        title: "Technical consultancy",
        problem: "Teams may need specialist guidance to plan or evaluate a technology initiative.",
        approach: "We provide technical input to clarify options, requirements, and implementation.",
      },
      {
        title: "Technology project development",
        problem: "Promising ideas need a clear route from concept to a usable solution.",
        approach: "We help shape project requirements and develop practical technology-led outcomes.",
      },
    ],
  },
  {
    id: "commerce",
    title: "Commerce & General Trading",
    shortTitle: "Commerce & Trading",
    summary: "Commercial support for sourcing, trade, and business-to-business opportunities.",
    accent: "#059669",
    capabilities: [
      {
        title: "Importation and general trading",
        problem: "Businesses need dependable ways to explore product and trading opportunities.",
        approach: "We engage in importation and general trading enquiries based on product and market requirements.",
      },
      {
        title: "Product sourcing",
        problem: "Finding suitable products and suppliers can require time and market coordination.",
        approach: "We support sourcing conversations to identify relevant products and commercial options.",
      },
      {
        title: "Business-to-business transactions",
        problem: "Commercial opportunities need clear communication between business parties.",
        approach: "We facilitate B2B discussions and trading enquiries with a focus on practical terms and fit.",
      },
    ],
  },
  {
    id: "media",
    title: "Media, Content & Event Coverage",
    shortTitle: "Media & Events",
    summary: "Event coverage and storytelling that help organisations document and communicate their work.",
    accent: "#db2777",
    capabilities: [
      {
        title: "Event and programme coverage",
        problem: "Important events and programmes can pass without a clear visual record.",
        approach: "We provide event coverage to document key moments and activities.",
      },
      {
        title: "Digital storytelling and content",
        problem: "Organisations may struggle to explain their work clearly across digital channels.",
        approach: "We shape and produce content that communicates people, work, and events.",
      },
      {
        title: "Media production",
        problem: "A message can be difficult to share without suitable media assets.",
        approach: "We support media production for organisational communication and digital use.",
      },
    ],
  },
];

export interface Profile {
  name: string;
  owner: string;
  location: string;
  description: string;
  brandStory: string;
  brandValues: string[];
  contactEmail: string;
  phone: string;
  whatsapp: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  website: string;
}

export const profile: Profile = {
  name: "CasRael Innovation Nexus Ltd",
  owner: "Israel Ogunnaike",
  location: "Lagos and Ondo State, Nigeria",
  description:
    "We combine technology, innovation, and enterprise to develop practical solutions, empower businesses, and create opportunities for sustainable growth.",
  brandStory:
    "Established in 2019, CasRael Innovation Nexus Ltd is a diversified innovation and business company operating across technology, digital solutions, commerce, and media. We focus on practical solutions, enterprise growth, and dependable partnerships in Nigeria and international markets.",
  brandValues: [
    "Practical innovation",
    "Reliability and integrity",
    "Sustainable business relationships",
  ],
  contactEmail: "mycasrael@gmail.com",
  phone: "+234 904 698 8683",
  whatsapp: "https://wa.me/2349046988683",
  linkedin: "https://linkedin.com/company/casrael-innovation-nexus-ltd",
  instagram: "https://instagram.com/casrael_in",
  facebook: "https://facebook.com/casraelinnovationnexus",
  website: "https://casrael.vercel.app",
};
