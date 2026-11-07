// Single source of truth for STEM Space's site-wide content.
// Every string here was taken from https://www.thestemspace.org (pages, footer,
// flyers and hidden pages) unless it is marked `// new copy` — those are short
// labels/microcopy written for the redesign.

export const org = {
  name: 'STEM Space',
  url: 'https://www.thestemspace.org',
  tagline: "Enhance Your Child's Learning",
  welcome: 'Welcome to the STEM Space',
  keywords: 'engineering camp, stem summer camp, stem courses, stem night, pasadena md, technology education, engineering for kids',
  email: 'information@thestemspace.org',
  fllEmail: 'FLLHelp@thestemspace.org',
  phone: '443-475-0784',
  tel: '+14434750784',
  instagram: { url: 'https://www.instagram.com/stem_space_learning_center/', handle: '@stem_space_learning_center' },
  linkedin: { url: 'https://www.linkedin.com/company/the-stem-space', handle: 'The STEM Space' },
  home: {
    name: 'Jenkins Memorial Church', street: '133 Riviera Dr', locality: 'Pasadena', region: 'MD', postal: '21122',
    lat: 39.1595703, lng: -76.5144684,
  },
  links: {
    volunteerForm: 'https://forms.gle/9LxNkXLv4XhgY75G6',
    setmore: 'https://stemspace.setmore.com',
    spaceTeamStore: 'https://www.thestemspace.org/store/p8/spaceteam.html',
    donateLive: 'https://www.thestemspace.org/donate.html',
    // Online giving page (Zeffy, Givebutter, PayPal Giving Fund, a Stripe Payment Link…).
    // Empty until STEM Space sets one up: the Donate page then offers giving by email.
    donateOnline: '',
    // "Design Before You Build" (FLL Berman Scrimmage Day), moved off Weebly with the site
    roboticsPdf: 'assets/files/design-before-you-build.pdf',
    msj: 'https://www.msjnet.edu/summer-enrichment-opportunities',
  },
  // Where the contact and newsletter forms send submissions: any service that takes a
  // form POST and answers 2xx (Formspree, Basin, Web3Forms…). Left empty, a form opens
  // the visitor's email app with the message addressed to `email` — no service needed.
  forms: { contact: '', newsletter: '' },
  // About copy from the 2026 Summer Enrichment flyer (back side).
  about: 'STEM Space is dedicated to providing high-quality, accessible technology education for kids in Anne Arundel County and nearby communities. Our camps are all about learning by doing, building confidence, and having fun with friends.',
  why: [
    { icon: 'users', text: 'Small group learning with a 1:4 staff-to-student ratio' },
    { icon: 'award', text: 'Led by award-winning educators and industry professionals' },
    { icon: 'cog', text: 'Focus on process-driven, hands-on projects—not just the end result' },
    { icon: 'robot', text: 'Students collaborate on hands-on robotics and engineering challenges—building real skills and friendships' },
  ],
  joinLine: 'Ready to join us? Scan the code on the front or visit thestemspace.org to save your spot today!',
  instructors: 'All of our instructors have experience in, or are pursuing education in, engineering, sciences, math, technology or teaching, including college and high school students with strong STEM backgrounds. Our team is passionate about inspiring the next generation and creating a supportive, engaging learning environment.',
  missionShort: 'At STEM Space, we are dedicated to providing high-quality STEM and technology education in a hands-on, small-group environment.',
  // From the IRS exempt-organization record (EIN 33-4321438, ruling June 2025) — confirm before launch.
  nonprofit: { status: '501(c)(3) nonprofit', ein: '33-4321438' },
};

// Quotes from the live site. `role` and `alt` are new copy: a one-line factual
// descriptor and alt text for the public-domain portrait (src/data/portraits.json).
export const quotes = {
  tesla: { text: 'I do not think there is any thrill that can go through the human heart like that felt by the inventor as he sees some creation of the brain unfolding to success.', by: 'Nikola Tesla', role: 'Inventor and electrical engineer', alt: 'Nikola Tesla sits reading in his Colorado Springs laboratory while huge electrical discharges arc from his magnifying transmitter overhead' },
  edison: { text: "I have not failed 10,000 times — I've just found 10,000 ways that won't work.", by: 'Thomas Edison', role: 'Inventor', alt: 'A young Thomas Edison seated beside his tinfoil phonograph' },
  archimedes: { text: 'Give me a lever long enough and a fulcrum on which to place it, and I shall move the world.', by: 'Archimedes', role: 'Mathematician and inventor, c. 287–212 BC', alt: 'Painting of Archimedes deep in thought at a desk with a globe, books and geometry instruments' },
  wiles: { text: "Just because we can't find a solution, it doesn't mean there isn't one.", by: 'Andrew Wiles', role: 'Mathematician who proved Fermat’s Last Theorem' },
  davinci: { text: 'Learning never exhausts the mind.', by: 'Leonardo Da Vinci', role: 'Artist, engineer and inventor', alt: 'Red chalk drawing believed to be a self-portrait of Leonardo da Vinci in old age' },
  descartes: { text: 'It is not enough to have a good mind; the main thing is to use it well.', by: 'René Descartes', role: 'Philosopher and mathematician', alt: 'Portrait of René Descartes in a black coat with a white collar' },
  jackson: { text: 'We have to do something like this to get them interested in science. Sometimes they don’t think they can do it, but they can.', by: 'Mary Jackson', role: 'NASA’s first Black female engineer', alt: 'Mary Jackson examines a model inside a wind tunnel at NASA Langley Research Center' },
  hypatia: { text: 'Reserve your right to think, for even to think wrongly is better than not to think at all.', by: 'Hypatia', role: 'Mathematician and astronomer of Alexandria', alt: 'Drawing of Hypatia of Alexandria in profile, her hair gathered in a band' },
};

// Partners and venues named on the live site (role lines are new copy).
export const partners = [
  { name: 'Maryland Space Grant Consortium', role: 'Partner on the Space Team’s research-balloon mission', href: 'space-team.html' },
  { name: 'Anne Arundel Community College', site: 'aacc', role: 'Space Team home base, CALT Building', href: 'space-team.html' },
  { name: 'FIRST LEGO League', role: 'Discover, Explore and Challenge teams', href: 'programs.html?type=fll' },
  { name: 'Mount Saint Joseph High School', site: 'msj', role: 'Host of the Gael Robotics Workshop', href: 'summer-programs.html' },
  { name: 'Jenkins Memorial Church', site: 'jenkins', role: 'Home base in Pasadena: classes and FLL teams', href: 'contact.html' },
  { name: 'Severna Park United Methodist Church', site: 'spumc', role: 'Summer camp location', href: 'summer-programs.html' },
  { name: 'Mt. Zion United Methodist Church', site: 'mtzion', role: 'Summer camp location in Highland', href: 'summer-programs.html' },
  { name: 'Executive Office Building, Rockville', site: 'eob', role: 'Rockville Robotics Scrimmage venue', href: 'fll-scrimmage-and-workshop.html' },
];

// Homepage slideshow on the live site (artwork has the text baked in).
export const banners = [
  { img: 'banner-everyone', text: 'STEM is for Everyone!', href: 'programs.html', cta: 'Explore programs' },
  { img: 'banner-register', text: 'Register for an Enrichment Program Today!', href: 'register.html', cta: 'Register' },
  { img: 'banner-stem-day', text: 'Join Us For a Local STEM Day!', href: 'stem-events.html', cta: 'See events' },
];

// Meaningful alt text (the live site labels almost every image "Picture").
export const alt = {
  'banner-everyone': 'Students and families crowd around a robotics competition table, with the words “STEM is for Everyone!”',
  'banner-register': 'A student-built robot with omni-wheels, with the words “Register for an Enrichment Program Today!”',
  'banner-stem-day': 'Hands building structures from toothpicks and clay, with the words “Join Us For a Local STEM Day!”',
  'mission-payload-red': 'A red research payload enclosure, wired with electronics, on a launch tarp',
  'mission-payload-gold': 'A research payload wrapped in gold insulation foil',
  'mission-fll-event': 'Students gather around a FIRST LEGO League competition field at a robotics event',
  'mission-trophy': 'Ryan Rich (left) and Kit Kellam (right) holding a FIRST LEGO League trophy',
  'mission-team': 'STEM Space team members standing together inside a university engineering building',
  'lunar-arena': 'A camper watches robots navigate a moon-crater arena during Robotics Camp: Lunar Logistics',
  'cardboard-rocket': 'A young camper builds a cardboard rocket at Maker Camp',
  'robot-wide': 'A student-built robot with green and orange beams and rubber wheels',
  'robot-close': 'Close-up of a student-built robot with green and orange beams',
  'fll-table-laptop': 'Students program their robot on a laptop beside a FIRST LEGO League practice table',
  'spike-mat': 'A LEGO SPIKE Prime robot on a FIRST LEGO League mission mat',
  'printed-robot': 'A purple and blue 3D-printed robot figure',
  'skylab-payload': 'A flight-ready research payload wrapped in gold foil, tagged “Critical Space Item”',
  'balloon-launch': 'A high-altitude research balloon being inflated for launch on a blue tarp',
  'contract-classroom': 'A STEM Space instructor leads students through a hands-on building activity in a classroom',
  'fll-workshop': 'Students gather around a FIRST LEGO League table to test their robot',
  'fll-award-crowd': 'A crowd of students and families watches a robot match at a FIRST LEGO League competition',
  'fll-challenge-laptop': 'A student codes a robot on a laptop next to a FIRST LEGO League competition table',
  'fll-explore-kids': 'Young students look closely at a LEGO model they built together',
  'wedo-tablet': 'A young student programs a LEGO robot using a tablet',
  'gael-breadboard': 'A breadboard circuit with sensors, wires and an LCD display',
  'game-dev-art': 'Isometric illustration of game development: consoles, controllers, computers and code',
  'fll-cheer': 'FIRST LEGO League students cheer at a robotics competition',
  'fll-robot-build': 'A student-built LEGO robot with green and orange beams',
  'fll-spike-build': 'Students assemble a LEGO SPIKE Prime robot from a parts tray',
  'camp2025-lunar': 'A LEGO robot built for the 2025 Lunar Logistics robotics camp',
  'camp2025-jungle': 'A LEGO robot built for the 2025 Jungle Rescue robotics camp',
  'staff-ryan': 'Portrait of Ryan Rich',
  'staff-owen': 'Portrait of Owen Coffee',
  'staff-kit': 'Portrait of Kit Kellam',
  'staff-nevaeh': 'Portrait of Nevaeh Schreiber',
  'staff-colby': 'Portrait of Colby Rich',
  'staff-peter': 'Portrait of Peter Damico',
  'staff-rajit': 'Portrait of Rajit Rath',
  'coach-owen': 'Portrait of FLL coach Owen Coffee',
  'coach-kit': 'Portrait of FLL coach Kit Kellam holding a trophy',
  'coach-ryan': 'Portrait of FLL coach Ryan Rich',
  'flyer-summer-front': 'STEM Space Summer Enrichment Programs 2026 flyer: technology camps for students in grades 1–8, 8:30am to 4:00pm daily in Pasadena and Severna Park — Makers Camp, Robotics Camp Jr., Lunar Logistics Robotics Camp, Engineering Camp, LEGO Robotics Camp and 3D Printing Camp',
  'flyer-summer-back': 'Back of the 2026 Summer Enrichment flyer: About STEM Space, Why Choose STEM Space, and Meet Our Leadership and Staff',
  'flyer-cad': 'CAD & 3D Modeling class flyer: Grades 7–12, instructor Kit Kellam, Saturdays 3–4 PM for 6 sessions, 100% virtual via Google Meet, $125 full season tuition',
  'flyer-gamedev': 'Game Development class flyer: Grades 8–12, instructor Peter Damico, Saturdays 1–3 PM for 6 sessions starting February 27, 2027, bring your own device, $250 full season tuition',
  'flyer-math': 'Math Tutoring flyer: Grades 2–12, all levels, SAT/ACT math prep, live one-on-one video sessions, $55 per session',
  'flyer-fll-challenge': 'FIRST Robotics Program flyer for students ages 9–14: Saturdays 1PM to 3PM, season September to competition day, $500 per student',
  'flyer-fll-discover': 'FLL Discover flyer for ages 4–6: Saturdays 3–4 PM for 6 sessions starting Feb 27, 2027, $170 for the season, at Jenkins Memorial Church',
  'flyer-fll-explore': 'FLL Explore Robotics flyer for grades 1–3: Saturdays for 6 sessions starting Feb 27, 2027, festival April/May 2027, $225 for the season',
  'flyer-rockville': '3rd Annual Rockville Robotics Scrimmage & Workshop flyer: Sunday, November 22, 2026, 9:00 AM to 3:00 PM at the Executive Office Building, 101 Monroe St, Rockville, MD — $65 per team',
  'flyer-space-team': 'Space Research Team flyer for students in grades 9–12: Saturdays 1PM to 4PM, $500 per student, starting June 6, 2026',
  'flyer-camp2025-front': '2025 Kids Robotics Camp flyer: Robotics Camp Lunar Logistics (August 4–8) and Jungle Rescue (August 11–15) for ages 10–14',
  'flyer-camp2025-back': 'Back of the 2025 Kids Robotics Camp flyer: About STEM Space, Why Choose STEM Space, and Meet Our Leadership and Staff',
  'flyer-fll-info-night': 'FIRST Robotics Program flyer for ages 9–14 announcing information nights on August 25th and September 8th at 6:30PM at Jenkins Memorial Church',
};

// Navigation — same groups as the live site, plus the hidden pages surfaced.
export const nav = [
  {
    label: 'About', items: [
      { label: 'Mission', href: 'mission.html', desc: 'Why we teach the way we do' },
      { label: 'Our Staff and Leadership', href: 'our-staff-and-leadership.html', desc: 'Educators, engineers & mentors' },
      { label: 'Gallery', href: 'gallery.html', desc: 'Robots, camps and payloads in action' }, // new page
    ],
  },
  {
    label: 'Programs', mega: true, items: [
      { label: 'All Programs', href: 'programs.html', desc: 'Find the right fit by grade & type', feature: true },
      { label: 'Math Tutoring', href: 'math-tutoring.html', desc: 'Grades 2–12 · virtual one-on-one' },
      {
        label: 'After School Programs', children: [
          { label: 'Game Development Class', href: 'game-development-class.html' },
          { label: 'CAD Class', href: 'cad-class.html' },
          { label: 'FIRST LEGO League Competition Team', href: 'first-lego-league-competition-team.html' },
          { label: 'FIRST LEGO League Explore Team', href: 'first-lego-league-explore-team.html' },
          { label: 'FIRST LEGO League Discover Team', href: 'first-lego-league-discover-team.html' },
        ],
      },
      { label: 'Summer Programs', href: 'summer-programs.html', desc: 'Week-long camps, grades 1–9' },
      { label: 'STEM Events', href: 'stem-events.html', desc: 'Scrimmages, workshops & more' },
      { label: 'Space Team', href: 'space-team.html', desc: 'High school research balloon mission' },
      { label: 'Contract Services', href: 'contract-services.html', desc: 'Programs for schools & organizations' },
    ],
  },
  {
    label: 'Resources', items: [
      { label: 'FLL Team Support', href: 'fll-team-support.html', desc: 'Coaches’ office hours & resources' },
      { label: 'FAQ', href: 'faq.html', desc: 'Answers for families' },
    ],
  },
  { label: 'Volunteer', href: 'volunteer.html' },
  { label: 'Contact', href: 'contact.html' },
];

export const footerNav = [
  {
    title: 'Programs', links: [
      ['All Programs', 'programs.html'], ['Summer Programs', 'summer-programs.html'], ['Math Tutoring', 'math-tutoring.html'],
      ['Game Development Class', 'game-development-class.html'], ['CAD Class', 'cad-class.html'], ['Space Team', 'space-team.html'],
    ],
  },
  {
    title: 'FIRST LEGO League', links: [
      ['Competition Team', 'first-lego-league-competition-team.html'], ['Explore Team', 'first-lego-league-explore-team.html'],
      ['Discover Team', 'first-lego-league-discover-team.html'], ['FLL Team Support', 'fll-team-support.html'],
      ['Rockville Robotics Scrimmage', 'fll-scrimmage-and-workshop.html'],
    ],
  },
  {
    title: 'STEM Space', links: [
      ['Mission', 'mission.html'], ['Our Staff and Leadership', 'our-staff-and-leadership.html'], ['Gallery', 'gallery.html'], ['STEM Events', 'stem-events.html'],
      ['FAQ', 'faq.html'], ['Contract Services', 'contract-services.html'], ['Volunteer', 'volunteer.html'], ['Donate', 'donate.html'],
      ['Contact', 'contact.html'],
    ],
  },
];

// The featured upcoming event (from the Rockville scrimmage flyer).
export const scrimmage = {
  slug: 'fll-scrimmage-and-workshop.html',
  register: 'fllscrimmageregister.html',
  edition: '3rd Annual',
  title: 'Rockville Robotics Scrimmage & Workshop',
  shortTitle: '3rd Annual Rockville Robotics Scrimmage',
  presentedBy: 'Presented by STEM Space',
  tagline: 'Get match-ready, judge-ready, and season-ready.',
  audience: 'Open to all Maryland FLL teams',
  dayLabel: 'Sunday',
  date: 'November 22, 2026',
  hours: '9:00 AM to 3:00 PM',
  start: '2026-11-22T09:00:00-05:00',
  end: '2026-11-22T15:00:00-05:00',
  venue: 'Executive Office Building',
  address: '101 Monroe St, Rockville, MD 20850',
  price: '$65', priceUnit: 'per team', scarcity: 'Limited Slots',
  reserve: 'Reserve your spot or ask questions',
  gets: [
    { icon: 'star', title: 'Robot Match Gameplay', text: 'Scheduled matches on full tournament fields, in a low-stakes setting.' },
    { icon: 'triangle', title: 'Practice with Judges', text: 'Friendly pit interviews. Judges come to your team for a low-key first conversation.' },
    { icon: 'circle', title: 'Workshops, Guest Speakers, Experts', text: 'Learn from experienced coaches, mentors, and a season-theme expert.' },
    { icon: 'star', title: 'Robot and Innovation Project Help', text: 'Bring your robot, your questions, or something that isn’t working.' },
    { icon: 'triangle', title: 'Meet Other Teams and Coaches', text: 'Swap ideas and build connections with coaches and teams from across the state.' },
    { icon: 'circle', title: 'Judged Awards', text: 'An opportunity for your team to share their success with others.' },
  ],
};

// Program catalog used by program finders and cards. `stages` drive filters.
// stage keys: little (ages 4–6), elem (grades 1–5), middle (6–8), high (9–12)
export const programs = [
  { id: 'math', href: 'math-tutoring.html', name: 'Math Tutoring', type: 'tutoring', audience: 'Grades 2–12', stages: ['elem', 'middle', 'high'], price: '$55', priceUnit: 'per session', when: 'Flexible scheduling', where: 'Virtual · one-on-one', img: 'flyer-math', graphic: 'math', blurb: 'Whether it’s building confidence with the basics or tackling AP Calculus, our tutors meet students exactly where they are.' },
  { id: 'gamedev', href: 'game-development-class.html', name: 'Game Development Class', type: 'afterschool', audience: 'Grades 8–12', stages: ['middle', 'high'], price: '$250', priceUnit: 'full season', when: 'Saturdays, 1–3 PM · 6 sessions', where: 'Jenkins Memorial Church', img: 'game-dev-art', blurb: 'Learn to code, then learn to build — with Godot 4. No programming experience required.' },
  { id: 'cad', href: 'cad-class.html', name: '3D Modeling with Onshape (CAD)', type: 'afterschool', audience: 'Grades 7–12', stages: ['middle', 'high'], price: '$125', priceUnit: 'full season', when: 'Saturdays, 3–4 PM · 6 sessions', where: '100% virtual via Google Meet', img: 'printed-robot', graphic: 'cad', blurb: 'Design 3D parts and assemblies with the same professional CAD software used by engineers.' },
  { id: 'fll-challenge', href: 'first-lego-league-competition-team.html', name: 'FIRST LEGO League Challenge Team', type: 'fll', audience: 'Grades 4–8', stages: ['elem', 'middle'], price: '$500', priceUnit: 'full season', when: 'Saturdays, 1–3 PM · from Sept 5', where: 'Jenkins Memorial Church', img: 'fll-award-crowd', blurb: 'Build, code, and compete in the 2026–2027 BIOGLOW season.' },
  { id: 'fll-explore', href: 'first-lego-league-explore-team.html', name: 'FIRST LEGO League Explore Team', type: 'fll', audience: 'Grades 1–3', stages: ['elem'], price: '$225', priceUnit: 'full season', when: 'Saturdays · 6 sessions from Feb 27', where: 'Jenkins Memorial Church', img: 'fll-robot-build', imgPos: '50% 45%', blurb: 'Build, code, and share — a season that ends in a festival with other Explore teams.' },
  { id: 'fll-discover', href: 'first-lego-league-discover-team.html', name: 'FIRST LEGO League Discover Team', type: 'fll', audience: 'Ages 4–6', stages: ['little'], price: '$170', priceUnit: 'full season', when: 'Saturdays, 3–4 PM · 6 sessions', where: 'Jenkins Memorial Church', img: 'fll-explore-kids', imgPos: '30% 50%', blurb: 'A first hands-on taste of science, robotics and teamwork for our youngest learners.' },
  { id: 'maker', href: 'maker-camp.html', name: 'Maker Camp', type: 'summer', audience: 'Grades 1–3', stages: ['elem'], price: '$325', priceUnit: 'per week', when: '8:30am–4:00pm', where: 'Pasadena & Severna Park', img: 'cardboard-rocket', blurb: 'Invent, build, and explore with simple machines, recycled materials, and safe tools.' },
  { id: 'robotics-jr', href: 'robotics-camp-jr.html', name: 'Robotics Camp Jr.', type: 'summer', audience: 'Grades 1–3', stages: ['elem'], price: '$325', priceUnit: 'per week', when: '8:30am–4:00pm', where: 'Severna Park & Pasadena', img: 'wedo-tablet', blurb: 'Build your first robot with kid-friendly kits and block-based coding.' },
  { id: 'robotics-35', href: 'robotics-camp.html', name: 'Robotics Camp: Lunar Logistics', type: 'summer', audience: 'Grades 3–5', stages: ['elem'], price: '$325', priceUnit: 'per week', when: '8:30am–4:00pm', where: 'Severna Park', img: 'lunar-arena', blurb: 'Program LEGO-style robots for space-themed missions and lunar engineering challenges.' },
  { id: 'robotics-48', href: '48robotics-camp.html', name: 'Robotics Camp: Lunar Logistics', type: 'summer', audience: 'Grades 4–8', stages: ['elem', 'middle'], price: '$325', priceUnit: 'per week', when: '8:30am–4:00pm', where: 'Pasadena & Highland', img: 'spike-mat', blurb: 'Program LEGO-style robots for space-themed missions and lunar engineering challenges.' },
  { id: 'engineering-35', href: 'engineering-camp.html', name: 'Engineering Camp', type: 'summer', audience: 'Grades 3–5', stages: ['elem'], price: '$325', priceUnit: 'per week', when: '8:30am–4:00pm', where: 'Severna Park', img: 'robot-wide', blurb: 'Design, build, test! Catapults, bridges, rockets and a final team design challenge.' },
  { id: 'engineering-48', href: '48engineering-camp.html', name: 'Engineering Camp', type: 'summer', audience: 'Grades 4–8', stages: ['elem', 'middle'], price: '$325', priceUnit: 'per week', when: '8:30am–4:00pm', where: 'Pasadena', img: 'robot-close', blurb: 'Design, build, test! Catapults, bridges, rockets and a final team design challenge.' },
  { id: 'lego-robotics', href: 'lego-robotics-camp.html', name: 'LEGO Robotics Camp', type: 'summer', audience: 'Grades 6–8', stages: ['middle'], price: '$325', priceUnit: 'per week', when: '8:30am–4:00pm', where: 'Severna Park', img: 'fll-table-laptop', blurb: 'Take robotics to the next level with LEGO Mindstorm robots, sensors and code.' },
  { id: '3d-printing', href: '3d-printing-camp.html', name: '3D Printing & Design Camp', type: 'summer', audience: 'Grades 6–8', stages: ['middle'], price: '$325', priceUnit: 'per week', when: '8:30am–4:00pm', where: 'Severna Park', img: 'printed-robot', imgPos: '50% 40%', blurb: 'Learn 3D modeling and turn imagination into reality on real 3D printers.' },
  { id: 'fll-workshop', href: 'fllworkshop.html', name: 'FIRST LEGO League Robotics Workshop', type: 'summer', audience: 'Grades 4–8 · Ages 9–14', stages: ['elem', 'middle'], price: '$300', priceUnit: 'per week', when: 'August 3–7, 2026 · 9:00am–3:00pm', where: 'Pasadena', img: 'fll-workshop', blurb: 'A 1:1 student-to-robot ratio and only 6 spots available.' },
  { id: 'skylab', href: 'skylab.html', name: 'Skylab Workshop', type: 'summer', audience: 'Grades 4–8', stages: ['elem', 'middle'], price: '$300', priceUnit: 'per week', when: 'August 10–14, 2026 · 9:00am–3:00pm', where: 'Pasadena', img: 'skylab-payload', blurb: 'Design and test a high-altitude balloon payload, ending in a tethered balloon flight.' },
  { id: 'gael', href: 'https://www.msjnet.edu/summer-enrichment-opportunities', external: true, name: 'Gael Robotics Workshop', type: 'summer', audience: 'Grades 6–9', stages: ['middle', 'high'], price: 'Partner', priceUnit: 'program · details on MSJ’s site', when: 'July 27–31', where: 'Mount Saint Joseph High School, Baltimore', img: 'gael-breadboard', blurb: 'A week of hands-on robotics at Mount St. Joseph High School.' },
  { id: 'space-team', href: 'space-team.html', name: 'Space Research Team', type: 'research', audience: 'High school · Grades 9–12', stages: ['high'], price: '$500', priceUnit: 'per student', when: 'Saturdays, 1:00–4:00 PM', where: 'Anne Arundel Community College', img: 'balloon-launch', imgPos: '50% 35%', blurb: 'Design a payload for a Fall 2026 high-altitude research balloon mission.' },
];

export const programTypes = [
  { key: 'all', label: 'All programs' },
  { key: 'summer', label: 'Summer camps & workshops' },
  { key: 'afterschool', label: 'After-school classes' },
  { key: 'fll', label: 'FIRST LEGO League teams' },
  { key: 'tutoring', label: 'Math tutoring' },
  { key: 'research', label: 'Space research' },
];

export const stages = [
  { key: 'all', label: 'Any age' },
  { key: 'little', label: 'Ages 4–6' },
  { key: 'elem', label: 'Grades 1–5' },
  { key: 'middle', label: 'Grades 6–8' },
  { key: 'high', label: 'Grades 9–12' },
];

// Facts used for stat strips — each one traceable to a page on the live site.
export const facts = [
  { value: '4 → 12', label: 'From age 4 through 12th grade', src: 'FLL Discover (ages 4–6) · Math Tutoring & Space Team (to grade 12)' },
  { value: '1:4', label: 'Staff-to-student ratio', src: '2026 Summer Enrichment flyer' },
  { value: 'Fall 2026', label: 'High-altitude balloon mission', src: 'Space Team' },
  { value: '3rd', label: 'Annual Rockville Robotics Scrimmage', src: 'STEM Events' },
];

// Old addresses that moved when the site left Weebly. The launch build writes them to
// _redirects, which Netlify and Cloudflare Pages follow (GitHub Pages can't redirect).
export const redirects = [
  ['/uploads/1/1/9/6/119606850/robotics_presentation.pdf', '/assets/files/design-before-you-build.pdf'],
];
