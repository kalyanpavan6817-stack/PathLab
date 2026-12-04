import type {
  CareerCard,
  CareerId,
  CatalogActivity,
  CatalogResource,
} from '../../shared/types.js';

export const CATALOG_METADATA = {
  label: 'Reviewed Catalog · Government-Supported Career Pathways Reference',
  reviewedNote:
    'Curated for students who have completed Class 10 in India. Links point to official NCERT / Ministry of Education & UNICEF Career Pathways Career Cards. No eligibility rules, fees, salaries, courses, or deadlines are fabricated.',
  portalTitle: 'NCERT Career Guide — Career Cards Portal',
  portalUrl: 'https://ncert.nic.in/CareerGuide.php?ln=en',
  ncsTitle: 'National Career Service (Ministry of Labour & Employment)',
  ncsUrl: 'https://www.ncs.gov.in/',
};

export const CATALOG_RESOURCES: CatalogResource[] = [
  {
    id: 'res-ncert-vol2-web',
    careerId: 'web-development',
    title: 'Career Pathways — NCERT Career Cards Vol. 2 (IT & Engineering)',
    url: 'https://ncert.nic.in/pdf/CareerGuide/Exploring_Career_Cards_Volume2.pdf',
    portalTitle: 'NCERT Career Guide Portal',
    portalUrl: 'https://ncert.nic.in/CareerGuide.php?ln=en',
    description:
      'Government-supported NCERT & UNICEF career guide volume covering IT, software, and digital engineering pathways.',
  },
  {
    id: 'res-ncert-vol1-design',
    careerId: 'graphics-design',
    title: 'Career Pathways — NCERT Career Cards Vol. 1 (Arts, Media & Design)',
    url: 'https://ncert.nic.in/pdf/CareerGuide/Exploring_Career_Cards_Volume1.pdf',
    portalTitle: 'NCERT Career Guide Portal',
    portalUrl: 'https://ncert.nic.in/CareerGuide.php?ln=en',
    description:
      'Government-supported NCERT & UNICEF career guide volume covering visual arts, communication design, and media pathways.',
  },
  {
    id: 'res-ncert-vol2-data',
    careerId: 'data-analysis',
    title: 'Career Pathways — NCERT Career Cards Vol. 2 (IT, Data & Services)',
    url: 'https://ncert.nic.in/pdf/CareerGuide/Exploring_Career_Cards_Volume2.pdf',
    portalTitle: 'NCERT Career Guide Portal',
    portalUrl: 'https://ncert.nic.in/CareerGuide.php?ln=en',
    description:
      'Government-supported NCERT & UNICEF career guide volume covering analytical, statistical, and technical service roles.',
  },
  {
    id: 'res-ncert-portal',
    careerId: 'general',
    title: 'NCERT Career Guide Portal — Exploring Career Paths with Career Cards',
    url: 'https://ncert.nic.in/CareerGuide.php?ln=en',
    portalTitle: 'NCERT Career Guide Portal',
    portalUrl: 'https://ncert.nic.in/CareerGuide.php?ln=en',
    description: 'Official NCERT portal hosting English and Hindi Career Cards volumes.',
  },
  {
    id: 'res-ncs-portal',
    careerId: 'general',
    title: 'National Career Service (Ministry of Labour & Employment)',
    url: 'https://www.ncs.gov.in/',
    portalTitle: 'National Career Service Portal',
    portalUrl: 'https://www.ncs.gov.in/',
    description:
      'Ministry of Labour & Employment portal offering national career information and counseling centers.',
  },
];

export const CATALOG_ACTIVITIES: CatalogActivity[] = [
  // Web Development activities
  {
    id: 'preview-web-notice-card',
    careerId: 'web-development',
    kind: 'preview',
    title: 'Fix & Style a School Club Notice Card',
    focus: 'Usability & HTML structure',
    description:
      'Adjust heading clarity, card spacing, action button wording, and semantic <h2> tag on a live mini web card.',
    recommendedMinutes: 2,
    offlineFriendly: false,
  },
  {
    id: 'act-web-page-boxes',
    careerId: 'web-development',
    kind: 'exploration',
    title: 'Map a helpful page into simple layout boxes',
    focus: 'Observation & layout',
    description:
      'Sketch the boxes of an educational webpage on paper (heading, card, button) and notice what makes it easy to scan.',
    recommendedMinutes: 25,
    offlineFriendly: true,
  },
  {
    id: 'act-web-paper-card',
    careerId: 'web-development',
    kind: 'exploration',
    title: 'Sketch a Class 10 study card wireframe',
    focus: 'Structure before code',
    description:
      'Draw a small 1-card layout on paper with one clear title, three short bullets, and one useful link.',
    recommendedMinutes: 25,
    offlineFriendly: true,
  },
  {
    id: 'act-web-read-ncert',
    careerId: 'web-development',
    kind: 'exploration',
    title: 'Review the NCERT Career Pathways IT cards',
    focus: 'Verified overview',
    description:
      'Open the linked NCERT Career Pathways Volume 2 guide and read the IT & Software roles with a parent or teacher.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },
  {
    id: 'act-web-plain-html',
    careerId: 'web-development',
    kind: 'exploration',
    title: 'Build a tiny local HTML notebook page',
    focus: 'Hands-on markup',
    description:
      'Use <h1>, <p>, and <ul> tags in a plain text file to turn your paper sketch into a local page in your browser.',
    recommendedMinutes: 30,
    offlineFriendly: true,
  },
  {
    id: 'act-web-css-spacing',
    careerId: 'web-development',
    kind: 'exploration',
    title: 'Test readable spacing on a narrow phone width',
    focus: 'Responsive visual clarity',
    description:
      'Add simple CSS rules for background, padding, and readable line height, then resize the browser window narrow.',
    recommendedMinutes: 30,
    offlineFriendly: true,
  },
  {
    id: 'act-web-debug-tweak',
    careerId: 'web-development',
    kind: 'exploration',
    title: 'Practice spotting and fixing one layout bug',
    focus: 'Logic & troubleshooting',
    description:
      'Change one spacing or button label rule, observe what breaks on screen, and fix it cleanly.',
    recommendedMinutes: 25,
    offlineFriendly: true,
  },
  {
    id: 'act-web-teacher-question',
    careerId: 'web-development',
    kind: 'exploration',
    title: 'Prepare two Class 11–12 subject questions',
    focus: 'Next-step reflection',
    description:
      'Write two notes on what felt fun and ask a school computer teacher which electives match building pages.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },

  // Graphics Design activities
  {
    id: 'preview-design-science-poster',
    careerId: 'graphics-design',
    kind: 'preview',
    title: 'Compose a Science Exhibition Poster',
    focus: 'Hierarchy, grid & contrast',
    description:
      'Test 2-column grid alignment, headline scale, and warm contrast on a live poster layout.',
    recommendedMinutes: 2,
    offlineFriendly: false,
  },
  {
    id: 'act-design-poster-hunt',
    careerId: 'graphics-design',
    kind: 'exploration',
    title: 'Compare three everyday posters or book covers',
    focus: 'Visual observation',
    description:
      'Pick three textbook covers or school notices and write which headline catches your eye first and why.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },
  {
    id: 'act-design-thumbnail-grids',
    careerId: 'graphics-design',
    kind: 'exploration',
    title: 'Draw four thumbnail layouts using geometric thirds',
    focus: 'Geometry & composition',
    description:
      'Divide four small rectangles in a sketchbook into halves or thirds and test placing a title and drawing cleanly.',
    recommendedMinutes: 30,
    offlineFriendly: true,
  },
  {
    id: 'act-design-read-ncert',
    careerId: 'graphics-design',
    kind: 'exploration',
    title: 'Review the NCERT Career Pathways Design cards',
    focus: 'Verified overview',
    description:
      'Read the Arts, Media & Design section in NCERT Career Pathways Volume 1 with a teacher or parent.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },
  {
    id: 'act-design-warm-palette',
    careerId: 'graphics-design',
    kind: 'exploration',
    title: 'Test a three-colour warm palette for readability',
    focus: 'Colour & contrast',
    description:
      'Test one light paper background, one charcoal ink colour, and one accent colour on paper or a free drawing app.',
    recommendedMinutes: 25,
    offlineFriendly: true,
  },
  {
    id: 'act-design-notice-redesign',
    careerId: 'graphics-design',
    kind: 'exploration',
    title: 'Redesign a crowded school notice on paper',
    focus: 'Information hierarchy',
    description:
      'Take a dense timetable or club announcement and redraw it with clean margins, aligned edges, and clear headings.',
    recommendedMinutes: 30,
    offlineFriendly: true,
  },
  {
    id: 'act-design-scan-test',
    careerId: 'graphics-design',
    kind: 'exploration',
    title: 'Run a 10-second scan check with a friend or family member',
    focus: 'Feedback & iteration',
    description:
      'Show your redesigned poster for 10 seconds, ask what stood out first, and adjust one alignment or size detail.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },
  {
    id: 'act-design-elective-notes',
    careerId: 'graphics-design',
    kind: 'exploration',
    title: 'Reflect on visual vs geometric enjoyment',
    focus: 'Next-step reflection',
    description:
      'Note whether you preferred sketching, grid geometry, or organizing text, and check school Fine/Applied Arts electives.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },

  // Data Analysis activities
  {
    id: 'preview-data-reading-log',
    careerId: 'data-analysis',
    kind: 'preview',
    title: 'Spot the Pattern in Class Reading Habits',
    focus: 'Tables, charts & hypotheses',
    description:
      'Inspect a 5-day Class 10 reading table, switch between chart views, and identify one trend and one anomaly.',
    recommendedMinutes: 2,
    offlineFriendly: false,
  },
  {
    id: 'act-data-personal-log',
    careerId: 'data-analysis',
    kind: 'exploration',
    title: 'Set up a tidy 5-row personal activity table',
    focus: 'Collecting structured data',
    description:
      'Draw a 3-column table in a notebook or spreadsheet (Day, Subject/Activity, Minutes) with consistent units.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },
  {
    id: 'act-data-messy-check',
    careerId: 'data-analysis',
    kind: 'exploration',
    title: 'Spot clean vs inconsistent entries in a scoreboard',
    focus: 'Data accuracy',
    description:
      'Inspect a school timetable or cricket scorecard and list how consistent labels and units prevent wrong comparisons.',
    recommendedMinutes: 25,
    offlineFriendly: true,
  },
  {
    id: 'act-data-read-ncert',
    careerId: 'data-analysis',
    kind: 'exploration',
    title: 'Review the NCERT Career Pathways Data cards',
    focus: 'Verified overview',
    description:
      'Read the analytical and IT career cards in NCERT Career Pathways Volume 2 to see how data spans many domains.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },
  {
    id: 'act-data-mean-range',
    careerId: 'data-analysis',
    kind: 'exploration',
    title: 'Calculate totals, averages, and range by hand',
    focus: 'Quantitative intuition',
    description:
      'Compute the sum, mean, highest, and lowest value from your mini log and write one plain-language takeaway.',
    recommendedMinutes: 25,
    offlineFriendly: true,
  },
  {
    id: 'act-data-bar-chart',
    careerId: 'data-analysis',
    kind: 'exploration',
    title: 'Draw a labelled bar chart on graph paper',
    focus: 'Visual storytelling',
    description:
      'Turn your table into a clean bar chart with clear axis labels and a descriptive title summarizing what changed.',
    recommendedMinutes: 30,
    offlineFriendly: true,
  },
  {
    id: 'act-data-outlier-test',
    careerId: 'data-analysis',
    kind: 'exploration',
    title: 'Compare weekday vs weekend patterns',
    focus: 'Critical questioning',
    description:
      'Check if one unusual day skewed your weekly average and explain why comparing median or subsets helps.',
    recommendedMinutes: 25,
    offlineFriendly: true,
  },
  {
    id: 'act-data-math-reflection',
    careerId: 'data-analysis',
    kind: 'exploration',
    title: 'Connect statistics questions to Class 11–12 options',
    focus: 'Next-step reflection',
    description:
      'Note whether you enjoyed spotting anomalies, calculating ratios, or charting visuals, and talk with your math teacher.',
    recommendedMinutes: 20,
    offlineFriendly: true,
  },
];

export const REVIEWED_CAREER_CATALOG: CareerCard[] = [
  {
    id: 'web-development',
    title: 'Web Development',
    tagline: 'Structure, style, and build pages and small tools that people use in a browser.',
    catalogLabel: 'Reviewed · Web',
    sourceResourceId: 'res-ncert-vol2-web',
    sourceTitle: 'Career Pathways — NCERT Career Cards Vol. 2 (IT & Engineering)',
    sourceUrl: 'https://ncert.nic.in/pdf/CareerGuide/Exploring_Career_Cards_Volume2.pdf',
    portalTitle: 'NCERT Career Guide Portal',
    portalUrl: 'https://ncert.nic.in/CareerGuide.php?ln=en',
    whatWorkInvolves: [
      'Turning rough sketches or notes into structured web pages using headings, cards, buttons, and clear text.',
      'Checking how a page looks and works on both a small phone screen and a wider laptop screen.',
      'Solving small logic problems—such as making a button respond, checking form inputs, or fixing broken layout alignment.',
    ],
    possibleExplorationRoutes: [
      'Review school subject options with your Class 11–12 advisor (such as Computer Science, Informatics Practices, or Mathematics, depending on what your school offers).',
      'Try building a single-page personal notebook or school club notice using plain HTML and CSS in any text editor.',
      'Read the relevant IT & Software career cards inside the official NCERT Career Pathways Volume 2 guide and ask a computer teacher how they approach problem-solving.',
    ],
    challenges: [
      'A tiny missing character or layout rule can break a page, which requires patient troubleshooting.',
      'Needs balancing how something looks visually with how clearly it reads on different screen sizes.',
      'Tools and conventions evolve frequently, so comfort with steady self-learning matters.',
    ],
    matchingInterests: [
      'Computers & Tech',
      'Mathematics',
      'Drawing',
      'Puzzles & Logic',
      'Building Things',
    ],
    matchingSubjects: ['Computer Applications', 'Mathematics', 'Art & Drawing', 'Science'],
    matchingActivities: [
      'Building interactive pages',
      'Solving step-by-step puzzles',
      'Sketching & visual layouts',
    ],
    previewActivity: {
      activityId: 'preview-web-notice-card',
      title: 'Fix & Style a School Club Notice Card',
      durationLabel: '2-minute preview',
      goal: 'Adjust heading clarity, button wording, and layout spacing on a live mini web card.',
      instructions:
        'Use the interactive controls to fix three usability issues on a Class 10 Eco Club notice card and check the live preview.',
    },
  },
  {
    id: 'graphics-design',
    title: 'Graphics Design',
    tagline: 'Communicate ideas visually through layout, typography, colour harmony, and illustration.',
    catalogLabel: 'Reviewed · Design',
    sourceResourceId: 'res-ncert-vol1-design',
    sourceTitle: 'Career Pathways — NCERT Career Cards Vol. 1 (Arts, Media & Design)',
    sourceUrl: 'https://ncert.nic.in/pdf/CareerGuide/Exploring_Career_Cards_Volume1.pdf',
    portalTitle: 'NCERT Career Guide Portal',
    portalUrl: 'https://ncert.nic.in/CareerGuide.php?ln=en',
    whatWorkInvolves: [
      'Planning where titles, images, and key messages sit on posters, book covers, diagrams, or digital screens so readers grasp the point quickly.',
      'Choosing colour palettes, font pairings, and geometric spacing that match the mood and purpose of a message.',
      'Iterating on rough paper thumbnails before refining clean shapes, icons, or illustrations.',
    ],
    possibleExplorationRoutes: [
      'Check if your school offers Fine Arts, Applied Arts, Multimedia, or Design-related electives alongside your chosen Class 11–12 subjects.',
      'Practice redrawing an existing school notice or science poster in your sketchbook using a 2-column grid and clear hierarchy.',
      'Explore the Arts, Media & Communication section of the official NCERT Career Pathways Volume 1 Career Cards with a parent or teacher.',
    ],
    challenges: [
      'Good design is rarely just decoration—it requires revising work when feedback shows viewers missed the main message.',
      'Balancing personal artistic taste with practical constraints like readability, contrast, and tight space.',
      'Requires patience to refine spacing, alignment, and tiny details until a layout feels effortless.',
    ],
    matchingInterests: ['Drawing', 'Writing & Storytelling', 'Mathematics', 'Building Things'],
    matchingSubjects: ['Art & Drawing', 'Mathematics', 'English'],
    matchingActivities: ['Sketching & visual layouts', 'Explaining ideas clearly'],
    previewActivity: {
      activityId: 'preview-design-science-poster',
      title: 'Compose a Science Exhibition Poster',
      durationLabel: '2-minute preview',
      goal: 'Test visual hierarchy, grid balance, and colour contrast on a live poster layout.',
      instructions:
        'Pick the title scale, alignment grid, and palette pairing on the interactive poster studio, then verify what makes the poster easiest to scan.',
    },
  },
  {
    id: 'data-analysis',
    title: 'Data Analysis',
    tagline: 'Examine tables and numbers to uncover clear patterns, comparisons, and honest stories.',
    catalogLabel: 'Reviewed · Data',
    sourceResourceId: 'res-ncert-vol2-data',
    sourceTitle: 'Career Pathways — NCERT Career Cards Vol. 2 (IT, Data & Services)',
    sourceUrl: 'https://ncert.nic.in/pdf/CareerGuide/Exploring_Career_Cards_Volume2.pdf',
    portalTitle: 'NCERT Career Guide Portal',
    portalUrl: 'https://ncert.nic.in/CareerGuide.php?ln=en',
    whatWorkInvolves: [
      'Organising messy lists of numbers (like attendance, reading logs, or survey answers) into clean rows and columns.',
      'Calculating totals, averages, and ratios to spot trends, unusual jumps, or missing entries.',
      'Turning findings into simple charts and plain-language summaries that help people make thoughtful decisions.',
    ],
    possibleExplorationRoutes: [
      'Notice how Mathematics, Statistics, Economics, or Accountancy topics in Class 11–12 connect to real-world tables and charts.',
      'Track a small personal dataset for a week—such as daily study minutes or local weather—and draw a simple bar or line chart on graph paper or a spreadsheet.',
      'Read the analytical and IT career cards in the official NCERT Career Pathways Volume 2 PDF to see how data work spans many fields.',
    ],
    challenges: [
      'Requires checking numbers carefully—one misread column or wrong unit can lead to the wrong conclusion.',
      'Real data is often incomplete or messy before any chart can be drawn.',
      'Explaining what numbers actually mean in simple, honest language takes as much practice as calculating them.',
    ],
    matchingInterests: [
      'Mathematics',
      'Puzzles & Logic',
      'Observing Patterns',
      'Computers & Tech',
      'Helping People',
    ],
    matchingSubjects: ['Mathematics', 'Economics & Commerce', 'Science', 'Computer Applications'],
    matchingActivities: [
      'Working with tables & charts',
      'Solving step-by-step puzzles',
      'Explaining ideas clearly',
    ],
    previewActivity: {
      activityId: 'preview-data-reading-log',
      title: 'Spot the Pattern in Class Reading Habits',
      durationLabel: '2-minute preview',
      goal: 'Compare a 5-day school library table, switch chart views, and identify one real trend.',
      instructions:
        'Inspect the fictional Class 10 reading log below, toggle between Minutes and Pages charts, and answer two quick pattern checks.',
    },
  },
];

export function getCareerCardById(id: string): CareerCard | undefined {
  return REVIEWED_CAREER_CATALOG.find((card) => card.id === id);
}

export function getCatalogActivityById(id: string): CatalogActivity | undefined {
  return CATALOG_ACTIVITIES.find((act) => act.id === id);
}

export function getCatalogActivitiesForCareer(careerId: CareerId): CatalogActivity[] {
  return CATALOG_ACTIVITIES.filter((act) => act.careerId === careerId);
}

export function getCatalogResourceById(id: string): CatalogResource | undefined {
  return CATALOG_RESOURCES.find((res) => res.id === id);
}
