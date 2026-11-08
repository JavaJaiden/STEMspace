// Every page of thestemspace.org, transcribed from the live site (Nov 2026).
// File names (slugs) match the live URLs 1:1 so links and SEO carry over.
// `new copy` marks short framing lines written for the redesign.
import { org, scrimmage } from './site.mjs';

const CAMP_BRING = 'Nut-free lunch, nut-free snack, water bottle, closed-toe shoes';
const CAMP_INCLUDED = 'All materials provided';
const CAMP_SIZE = 'Small group sizes with a low staff-to-student ratio';
const campDetails = (grades, extra = []) => [
  ['Grades', grades], ['Time', '8:30am–4:00pm'], ['Price', '$325/week'],
  ['What to Bring', CAMP_BRING], ['What’s Included', CAMP_INCLUDED], ['Class Size', CAMP_SIZE], ...extra,
];

// Week/location sessions from the Summer Programs page, attached to each camp.
const V = {
  jenkins: { venue: 'Jenkins Memorial Church', address: '133 Riviera Dr, Pasadena, MD 21122', town: 'Pasadena' },
  spumc: { venue: 'Severna Park United Methodist Church', address: '731 Benfield Rd, Severna Park, MD 21146', town: 'Severna Park' },
  mtzion: { venue: 'Mt. Zion United Methodist Church', address: '12430 Scaggsville Rd, Highland, MD 20777', town: 'Highland' },
  msj: { venue: 'Mount Saint Joseph High School', address: '4403 Frederick Avenue, Baltimore, MD 21229', town: 'Baltimore' },
};

const ROBOTICS_LEARN = ['Building and programming robots using block-based coding', 'How motors and sensors work together', 'Problem-solving through the engineering design process', 'Teamwork and collaboration'];
const ROBOTICS_OVERVIEW = 'Blast off into robotics! Build and program LEGO-style robots to complete space-themed missions, solve lunar engineering challenges, and work as a team. No experience needed, just curiosity and a sense of adventure.';
const ROBOTICS_EXPECT = 'Each day, students will build and program robots to tackle new missions inspired by real lunar exploration. They’ll design lunar bases, navigate terrain challenges, and work together to solve engineering problems. The week ends with a final team challenge where students put all their skills to the test.';
const ENG_OVERVIEW = 'Think like an engineer! Students tackle hands-on challenges across mechanical, civil, aerospace, and electrical engineering. Build catapults, construct bridges, launch rockets, and put it all together in a final team design challenge.';
const ENG_LEARN = ['Different types of engineering (mechanical, civil, aerospace, electrical)', 'The engineering design process', 'How to build structures, circuits, and simple machines', 'Teamwork and collaboration'];
const ENG_EXPECT = 'Each day focuses on a different engineering discipline with hands-on projects. Students will design, build, test, and improve their creations. The week ends with a team challenge where students combine everything they’ve learned.';

const camp = (o) => ({ type: 'camp', section: 'summer', questions: true, ...o });

export const pages = [
  // ───────────────────────── Home ─────────────────────────
  {
    slug: 'index', type: 'home', section: 'home',
    seoTitle: 'STEM Space — Hands-on STEM programs in Pasadena, MD',
    title: org.welcome,
    description: "Enhance Your Child's Learning. Hands-on, small-group STEM: summer camps, after-school classes, FIRST LEGO League teams, math tutoring and a high school space research team in Pasadena, MD.",
    ogImage: 'banner-register',
    quote: 'tesla',
  },

  // ───────────────────────── About ─────────────────────────
  {
    slug: 'mission', type: 'mission', section: 'about',
    seoTitle: 'Our Mission — STEM Space',
    title: 'Our Mission',
    description: 'At STEM Space, we provide high-quality STEM and technology education in a hands-on, small-group environment that prioritizes the process over product.',
    slideshow: ['mission-payload-red', 'mission-payload-gold', 'mission-fll-event', 'mission-trophy', 'mission-team'],
    lead: 'Hands-on, small-group STEM that puts the process before the product.', // new copy
    body: 'At STEM Space, we are dedicated to providing high-quality STEM and technology education in a hands-on, small-group environment. Our approach prioritizes the **process over product**, fostering independence, creativity, and resilience in every learner. Through engaging, real-world challenges, we empower students to embrace experimentation, persevere through failure, and develop critical problem-solving skills. Guided by experienced instructors from diverse backgrounds, we create a supportive and innovative space where curiosity thrives, perseverance prevails, and future innovators are inspired.',
    ogImage: 'mission-payload-red',
    quote: 'edison',
  },
  {
    slug: 'our-staff-and-leadership', type: 'staff', section: 'about',
    seoTitle: 'Our Staff and Leadership — STEM Space',
    title: 'Our Staff and Leadership',
    description: 'Meet the educators, engineers and university students who lead STEM Space programs.',
    groups: [
      {
        title: 'Founders', people: [
          {
            name: 'Ryan Rich', role: 'Executive Director and President', img: 'staff-ryan', bio: [
              'Ryan Rich is a STEM educator, robotics coach, and maker passionate about hands-on learning and creating engaging spaces where students can grow through creativity, problem solving, and teamwork. He holds a Bachelor’s degree in Information Systems from UMBC and has experience teaching technology and mathematics, along with leading robotics teams, summer camps, and after-school STEM programs for K–12 students. He also has experience in space research through collaborative student payload projects and STEM research initiatives.',
              'Ryan has received multiple recognitions for his work in STEM education, including the 2022 Maryland Robotics Youth Mentor of the Year Award, the 2023 FIRST LEGO League Coach and Mentor Award, and international recognition in 2025 as a FIRST Inspire the Future: Educator Honoree. He has also been an invited speaker at STEM mentor conferences hosted by organizations including James Madison University, Johns Hopkins Applied Physics Lab, UMBC, and FIRST Robotics.',
            ],
          },
          {
            name: 'Owen Coffee', role: 'Engineering Advisor', img: 'staff-owen', bio: [
              'Owen Coffee is an aerospace engineer with a degree in Astronautical Engineering from Capitol Technology University. He currently works as an Orion Ground Operations Integration Engineer with ASRC Federal at Kennedy Space Center. His previous experience includes satellite engineering and mission operations for NOAA’s Joint Polar Satellite System, as well as systems engineering for NASA and ESA’s Laser Interferometer Space Antenna (LISA) mission.',
              'Owen has also participated in aerospace research involving high-altitude balloons, sounding rockets, and astronomical observations. He has experience coaching FIRST LEGO League teams, helping students develop engineering and career skills through hands-on robotics education.',
            ],
          },
          {
            name: 'Kit Kellam', role: 'Associate Director', img: 'staff-kit', bio: [
              'Kit Kellam is a mechanical engineering student at the University of Maryland, College Park, with experience in robotics coaching, tutoring, camp instruction, and youth mentorship. Passionate about hands-on STEM education, he enjoys helping students build confidence through engineering, creative problem-solving, and collaborative learning.',
              'As program lead for STEM Space’s High School Space Team at Anne Arundel Community College, Kit mentors students as they design, build, and test experiments for near-space flight. Through this work, he introduces students to authentic engineering, scientific research, and the process of developing complex projects from concept to launch. His commitment to STEM education and outreach has been recognized through the AFCEA Central Maryland Chapter Freedom STEM Scholarship.',
            ],
          },
        ],
      },
      {
        title: 'Staff', people: [
          {
            name: 'Nevaeh Schreiber', role: 'Lead Instructor', img: 'staff-nevaeh', bio: [
              'Nevaeh Schreiber is a student at the University of Maryland Eastern Shore pursuing a degree in Early Childhood Development. With experience in early childhood education, youth leadership, camp instruction, and training in Youth Mental Health First Aid, she is passionate about helping young learners develop confidence through hands-on exploration, creativity, and play.',
              'As Lead Instructor at STEM Space, Nevaeh oversees hands-on STEM programs and curriculum design for elementary-aged students, creating engaging learning experiences that encourage curiosity, collaboration, and problem-solving. She is dedicated to fostering safe, supportive, and inclusive spaces where every child can learn, grow, and thrive.',
            ],
          },
          {
            name: 'Colby Rich', role: 'Advancement Coordinator', img: 'staff-colby', bio: [
              'Colby Rich is a student at the University of Maryland, College Park pursuing a degree in Linguistics. With an interest in communication, organizational development, and strategic outreach, he is passionate about helping organizations build meaningful partnerships and expand access to educational opportunities.',
              'Colby supports marketing, communications, and fundraising initiatives that strengthen the organization’s mission and expand its impact. Through strategic communication and relationship building, he helps expand access to partnership and funding opportunities that enable STEM Space to serve more students and families.',
            ],
          },
          {
            name: 'Peter Damico', role: 'Instructor', img: 'staff-peter', bio: [
              'Peter Damico is a University of Maryland, College Park student majoring in Computer Science with a love for STEM. He’s been tutoring math and computer programming for two years, and he’s excited to help students of all grades build new skills and strengthen their understanding of core concepts. Outside of teaching, Peter enjoys developing games, hiking, and playing sports. He loves programming because it’s like one giant puzzle — there’s nothing better than watching the pieces click into place as you learn. He’s always happy to chat about ongoing STEM projects, or about any of his own.',
            ],
          },
          {
            name: 'Rajit Rath', role: 'Instructor', img: 'staff-rajit', bio: [
              'Rajit Rath is a senior at Mount Hebron High School. He believes that it is essential to teach the new generation about the wonders of STEM, and he believes that STEM education is a necessity, especially in areas where STEM programs are not as abundant. In his free time, he enjoys building computers and working with technology, and he wants to pursue electrical engineering in his higher education. He is also part of a FIRST Robotics Challenge team and a FIRST Tech Challenge team, and he believes that robotics is the future. He hopes to spread the importance of STEM through STEM Space.',
            ],
          },
        ],
      },
    ],
    ogImage: 'mission-team',
    quote: 'archimedes',
  },

  // ───────────────────────── Programs hub (new) ─────────────────────────
  {
    slug: 'programs', type: 'programs', section: 'programs',
    seoTitle: 'All Programs — STEM Space',
    title: 'Programs', // new copy
    description: 'Browse every STEM Space program by grade and type: summer camps, after-school classes, FIRST LEGO League teams, math tutoring and the high school Space Team.',
    ogImage: 'fll-workshop',
  },

  // ───────────────────────── Math ─────────────────────────
  {
    slug: 'math-tutoring', type: 'math', section: 'programs',
    seoTitle: 'Math Tutoring (Grades 2–12, SAT/ACT) — STEM Space',
    title: 'Math Tutoring',
    description: 'Virtual one-on-one math tutoring for grades 2–12 and SAT/ACT math prep with a STEM Space tutor. $55 per session, flexible scheduling.',
    lead: 'Whether it’s building confidence with the basics or tackling AP Calculus, our tutors meet students exactly where they are. We offer virtual one-on-one math tutoring for all grade levels and skill levels, plus focused SAT/ACT prep to help students walk into test day ready.',
    keyDetails: ['Grades 2–12 · All Levels', 'SAT/ACT Math Prep', 'One-on-One Sessions with a STEM Space Tutor', 'Flexible Scheduling', '$55 Per Session'],
    // From the flyer
    features: [
      { icon: 'cap', title: 'Grades 2–12 · All Levels', text: 'From building the basics to advanced coursework' },
      { icon: 'check', title: 'SAT / ACT Math Prep', text: 'Focused, test-ready practice with a real tutor' },
      { icon: 'monitor', title: 'Live, One-on-One Video Sessions', text: 'Meet from anywhere, on a schedule that works for you' },
    ],
    flyerNote: 'Personalized instruction from tutors who care about your success — wherever math class is headed next.',
    price: '$55', priceUnit: 'per session',
    book: { label: 'Book a Session', href: org.links.setmore, note: 'Book an appointment with STEM Space using Setmore' },
    flyer: 'flyer-math',
    ogImage: 'flyer-math',
    quote: 'wiles',
  },

  // ───────────────────────── After-school classes ─────────────────────────
  {
    slug: 'game-development-class', type: 'class', section: 'afterschool',
    seoTitle: 'Game Development Class (Grades 8–12) — STEM Space',
    title: 'Game Development Class',
    audience: 'Students in Grades 8 to 12',
    subtitle: 'Learn to code, then learn to build — with Godot 4',
    img: 'game-dev-art',
    description: 'Learn to code, then learn to build — with Godot 4. A 6-session Saturday class for grades 8–12 in Pasadena, MD. No programming experience required. $250.',
    body: [
      'Ever wanted to make your own video game but didn’t know where to start? This course starts at square one — no programming experience required. Students learn the building blocks of coding (variables, arrays, conditionals, functions, and more) using GDScript, the language built specifically for Godot 4, with every concept taught through the lens of game development from day one.',
      'From there, students put those fundamentals into practice by building a real project: a step-by-step platformer, learning how the scene tree works, how nodes and scripts tie a game together, and how signals let different parts of a game communicate. By the end, students take on a bigger, more ambitious project with multiple levels and a full save system — with room to design their own levels, add new mechanics, and make it their own.',
    ],
    keyDetails: [
      ['Grade Level', '8th to 12th Grade'],
      ['Instructor', 'Peter Damico — UMD Computer Science Student'],
      ['Full Season Tuition', '$250 per student'],
      ['Schedule', 'Saturdays, 1–3 PM · 6 sessions'],
      ['Season Starts', 'February 27, 2027'],
      ['Location', 'Jenkins Memorial Church\n133 Riviera Dr, Pasadena, MD 21122'],
      ['Format', 'Bring your own device'],
    ],
    requirementsTitle: 'Minimum Device Requirements:',
    requirements: ['Windows 10 or macOS 10.13 Minimum', '4GB RAM (8GB–16GB recommended if running other software in the background)', '400MB free storage (a flash drive works)', 'Dual-core CPU', 'Any graphics card'],
    requirementsNote: 'Not Chromebook-compatible.',
    price: '$250', priceUnit: 'full season tuition',
    register: 'afterschool-courses-register.html',
    flyer: 'flyer-gamedev',
    ogImage: 'game-dev-art',
  },
  {
    slug: 'cad-class', type: 'class', section: 'afterschool',
    seoTitle: '3D Modeling with Onshape — CAD Class (Grades 7–12) — STEM Space',
    title: '3D Modeling with Onshape Class',
    audience: 'Students in Grades 7 to 12',
    subtitle: 'An introduction to professional CAD with Onshape',
    img: 'printed-robot',
    description: 'An introduction to professional CAD with Onshape for grades 7–12. Six virtual Saturday sessions via Google Meet, taught by a UMD mechanical engineering student. $125.',
    body: [
      'Get hands-on with the same professional CAD software used by engineers in the real world. Students learn to design and build 3D parts and assemblies in Onshape, developing the skills to take an idea from concept to a fully modeled design. Along the way, students connect what they’re building to real-world engineering applications — seeing how the parts and assemblies they create relate to the products and systems around them.',
    ],
    keyDetails: [
      ['Grade Level', '7th to 12th Grade'],
      ['Instructor', 'Kit Kellam — Mechanical Engineering Student at UMD'],
      ['Full Season Tuition', '$125 per student'],
      ['Schedule', 'Saturdays, 3–4 PM · 6 sessions starting February 27th'],
      ['Format', '100% virtual via Google Meet'],
      ['Software', 'Onshape'],
    ],
    flyerExtras: ['Meets virtually, on your schedule', 'No software installation — Onshape runs in your browser'],
    price: '$125', priceUnit: 'full season tuition',
    register: 'afterschool-courses-register.html',
    flyer: 'flyer-cad',
    ogImage: 'printed-robot',
  },

  // ───────────────────────── FIRST LEGO League teams ─────────────────────────
  {
    slug: 'first-lego-league-competition-team', type: 'fll', section: 'afterschool',
    seoTitle: 'FIRST LEGO League Challenge Team (Grades 4–8) — STEM Space',
    eyebrow: 'After-School Programs',
    title: 'FIRST LEGO League Challenge Robotics Team',
    at: 'At Jenkins Memorial Church',
    img: 'fll-challenge-laptop', imgLarge: 'fll-table-laptop',
    description: 'Join the STEM Space FIRST LEGO League Challenge team for the 2026–2027 BIOGLOW season. Grades 4–8, Saturdays 1–3 PM in Pasadena, MD. $500 per student.',
    lead: 'Join our FIRST LEGO League robotics team for the 2026–2027 season BIOGLOW!',
    body: 'Get ready to build, code, and compete! Students will explore hands-on robotics, teamwork, and problem-solving while gaining real-world STEM skills.',
    register: 'jenkinsrobotics.html', registerNote: 'The live site’s Register Here button had no link; it now points to the FLL team registration form.',
    tuition: 'Full season tuition: $500 per student', price: '$500', priceUnit: 'full season',
    audience: 'Students in Grades 4-8',
    schedule: 'Meetings are on Saturdays 1PM to 3PM starting September 5th until the competition date in December/January',
    highlight: { img: 'fll-award-crowd', caption: 'Our FIRST LEGO League team at their first ever competition for the 2025-2026 Season UNEARTHED where they won the Robot Performance Award' },
    benefitsTitle: 'Program Benefits', benefits: ['Personalized Learning', 'Team and Communication Skills', 'Real-World Problem Solving', 'Fun and Engaging'],
    flyer: 'flyer-fll-challenge',
    ogImage: 'fll-award-crowd',
    quote: 'davinci',
  },
  {
    slug: 'first-lego-league-explore-team', type: 'fll', section: 'afterschool',
    seoTitle: 'FIRST LEGO League Explore Team (Grades 1–3) — STEM Space',
    eyebrow: 'After-School Programs',
    title: 'FIRST LEGO League Explore Robotics Team',
    at: 'At Jenkins Memorial Church',
    img: 'fll-explore-kids',
    description: 'FIRST LEGO League Explore for grades 1–3: six Saturday sessions starting February 27 at Jenkins Memorial Church, ending with a festival in April/May. $225.',
    lead: 'Join our FIRST LEGO League Explore robotics team for the 2026–2027 season BIOGLOW!',
    body: 'Get ready to build, code, and share! Students will explore hands-on robotics, teamwork, and problem-solving while gaining real-world STEM skills.',
    flyerBlurb: 'Robotics, coding, building, and real-world science — a season of hands-on exploration that culminates in a science-fair-style festival experience with other FLL Explore teams.',
    register: 'jenkinsrobotics.html',
    tuition: 'Full season tuition: $225 per student', price: '$225', priceUnit: 'full season',
    audience: 'Students in Grades 1-3',
    schedule: 'Meetings are on Saturdays 1PM to 2:30PM starting February 27th with 6 sessions until the festival date in April/May',
    facts: [['Season', 'Starts Feb 27, 2027'], ['Festival', 'April/May 2027 · date TBA']],
    flyer: 'flyer-fll-explore',
    ogImage: 'fll-explore-kids',
    quote: 'davinci',
  },
  {
    slug: 'first-lego-league-discover-team', type: 'fll', section: 'afterschool',
    seoTitle: 'FIRST LEGO League Discover Team (Ages 4–6) — STEM Space',
    eyebrow: 'After-School Programs',
    title: 'FIRST LEGO League Discover Robotics Team',
    at: 'At Jenkins Memorial Church',
    img: 'fll-explore-kids',
    description: 'FIRST LEGO League Discover for ages 4–6: a first hands-on taste of science, robotics and teamwork. Six Saturday sessions from February 27. $170 for the season.',
    lead: 'Join our FIRST LEGO League robotics team for the SUBMERGED season!',
    body: 'Get ready to build, design and share! Students will explore hands-on robotics, teamwork, and problem-solving while gaining real-world STEM skills.',
    flyerBlurb: 'An introduction to science, robotics, and working as a team — a first hands-on taste of building and exploring together, made just for our youngest learners. This season’s theme: SUBMERGED, an underwater adventure!',
    register: 'jenkinsrobotics.html',
    tuition: 'Full season tuition: $170 per student', price: '$170', priceUnit: 'full season',
    audience: 'Students ages 4-6 years old',
    schedule: 'Meetings are on Saturdays 3PM to 4PM starting February 27th with 6 sessions',
    facts: [['Season', 'Starts Feb 27, 2027'], ['Focus Areas', 'Science · Robotics · Teamwork']],
    flyer: 'flyer-fll-discover',
    ogImage: 'fll-explore-kids',
    quote: 'davinci',
  },

  // ───────────────────────── Summer ─────────────────────────
  {
    slug: 'summer-programs', type: 'summer', section: 'summer',
    seoTitle: 'STEM Summer Enrichment Camps — STEM Space',
    title: 'STEM Summer Enrichment',
    description: 'Week-long STEM summer camps and workshops for grades 1–9 in Pasadena, Severna Park, Highland and Baltimore, MD: robotics, engineering, maker, 3D printing and space research.',
    months: [
      {
        month: 'June Programs', weeks: [
          {
            ...V.jenkins, dates: 'June 22nd to 26th', camps: [
              { label: 'Maker Camp', grades: '1st-3rd Grade', img: 'cardboard-rocket', title: 'Maker Camp: Invent, Build, and Explore!', for: 'For Grades 1–3', text: 'Unlock creativity and hands-on fun! Young inventors will build, experiment, and create unique projects each day using simple machines, recycled materials, and safe tools. Perfect for curious minds ready to explore engineering through play!', href: 'maker-camp.html' },
              { label: 'Robotics Camp', grades: '4th-8th Grade', img: 'lunar-arena', title: 'Lunar Logistics: Robotics Camp', for: 'For Grades 4–8', text: 'Blast off into robotics! Build and program LEGO-style robots to complete space missions, solve lunar engineering challenges, and work as a team. No experience needed, just curiosity and a sense of adventure.', href: '48robotics-camp.html' },
            ],
          },
          {
            ...V.spumc, dates: 'June 29th to July 3rd', camps: [
              { label: 'Robotics Camp Jr.', grades: '1st-3rd Grade', img: 'wedo-tablet', title: 'Robotics Camp: Build Your First Robot!', for: 'For Grades 1–3', text: 'Blast off into robotics! Young engineers will build and program their first robots using kid-friendly kits and block-based coding. Learn how robots move, solve fun challenges, and discover the basics of engineering through play.', href: 'robotics-camp-jr.html' },
              { label: 'Engineering Camp', grades: '3rd-5th Grade', img: 'robot-wide', title: 'Engineering Camp: Design, Build, Test!', for: 'For Grades 3–5', text: ENG_OVERVIEW, href: 'engineering-camp.html' },
              { label: 'LEGO Robotics Camp', grades: '6th-8th Grade', img: 'fll-table-laptop', title: 'LEGO Robotics Camp', for: 'For Grades 6–8', text: 'Take robotics to the next level! Build and program LEGO Mindstorm robots to complete missions and solve challenges. Learn how sensors, motors, and code work together as you design, test, and refine your builds all week long.', href: 'lego-robotics-camp.html' },
            ],
          },
        ],
      },
      {
        month: 'July Programs', weeks: [
          {
            ...V.spumc, dates: 'July 6th to 10th', camps: [
              { label: 'Maker Camp', grades: '1st-3rd Grade', img: 'cardboard-rocket', title: 'Maker Camp: Invent, Build, and Explore!', for: 'For Grades 1–3', text: 'Unlock creativity and hands-on fun! Young inventors will build, experiment, and create unique projects each day using simple machines, recycled materials, and safe tools. Perfect for curious minds ready to explore engineering through play!', href: 'maker-camp.html' },
              { label: 'Robotics Camp', grades: '3rd-5th Grade', img: 'lunar-arena', title: 'Lunar Logistics: Robotics Camp', for: 'For Grades 3–5', text: 'Blast off into robotics! Build and program LEGO-style robots to complete space missions, solve lunar engineering challenges, and work as a team. No experience needed, just curiosity and a sense of adventure.', href: 'robotics-camp.html' },
              { label: '3D Printing Camp', grades: '6th-8th Grade', img: 'printed-robot', title: '3D Printing & Design Camp', for: 'For Grades 6-8', text: 'Bring ideas to life! Learn 3D modeling, design custom creations, and use real 3D printers to turn imagination into reality. Work with experienced instructors and come with a passion for building and creating.', href: '3d-printing-camp.html' },
            ],
          },
          {
            ...V.mtzion, dates: 'July 20th to 24th', camps: [
              { label: 'Robotics & Engineering Camp', grades: '4th-8th Grade', img: 'robot-wide', title: 'Robotics & Engineering Camp', for: 'For Grades 4–8', text: 'Blast off into robotics! Build and program LEGO-style robots to complete challenges, learn from real-world experts, and work as a team. No experience needed, just curiosity and a sense of adventure.', href: '48robotics-camp.html' },
            ],
          },
          {
            ...V.jenkins, dates: 'July 20th to 24th', camps: [
              { label: 'Robotics Camp Jr.', grades: '1st-3rd Grade', img: 'wedo-tablet', title: 'Robotics Camp: Build Your First Robot!', for: 'For Grades 1–3', text: 'Blast off into robotics! Young engineers will build and program their first robots using kid-friendly kits and block-based coding. Learn how robots move, solve fun challenges, and discover the basics of engineering through play.', href: 'robotics-camp-jr.html' },
              { label: 'Engineering Camp', grades: '4th-8th Grade', img: 'robot-close', title: 'Engineering Camp: Design, Build, Test!', for: 'For Grades 4–8', text: ENG_OVERVIEW, href: '48engineering-camp.html' },
            ],
          },
          {
            ...V.msj, dates: 'July 27 to July 31st', camps: [
              { label: 'Gael Robotics Workshop', grades: '6th-9th Grade', img: 'gael-breadboard', title: 'Gael Robotics Workshop', for: 'For Grades 6–9', text: 'Join STEM Space for a week of hands-on robotics at Mount St. Joseph High School! Students will build and program robots, tackle engineering challenges, and work as a team to complete missions. Throughout the week, campers will learn how sensors, motors, and code work together while developing problem-solving and critical thinking skills. Whether it’s their first time with robotics or they’re looking to level up, students will have a blast building, testing, and refining their creations.', href: org.links.msj, external: true, cta: 'Read More on Mt. St. Joseph’s Website!' },
            ],
          },
        ],
      },
      {
        month: 'August Programs', weeks: [
          {
            ...V.jenkins, dates: 'August 3rd-7th', camps: [
              { label: 'FIRST LEGO League Robotics Workshop', grades: '4th-8th Grade', img: 'spike-mat', title: 'FIRST LEGO League Robotics Workshop', for: 'For Grades 4–8', text: 'Get hands-on with LEGO robotics! Students will use LEGO Mindstorm kits to build and program robots that complete missions, solve challenges, and navigate obstacles. Using the same tools and technology as FIRST LEGO League teams, this workshop is perfect for students curious about competitive robotics or just looking to dive deeper into building and programming. With a 1:1 student-to-robot ratio and only 6 spots available, every student gets plenty of time to build, program, and experiment.', href: 'fllworkshop.html' },
            ],
          },
          {
            ...V.jenkins, dates: 'August 10th-14th', camps: [
              { label: 'Skylab Workshop', grades: '4th-8th Grade', img: 'skylab-payload', title: 'Skylab Workshop', for: 'For Grades 4–8', text: 'Explore real-world space research! Students will learn how suborbital science works, then design, build, and test components of a high-altitude balloon payload. Along the way, they’ll get to see, discuss, and even touch real payloads that have flown miles above the ground. The week culminates in a tethered balloon flight. Led by instructors with real payload experience, this small-group workshop offers a rare hands-on opportunity. Only 6 spots available.', href: 'skylab.html' },
            ],
          },
        ],
      },
    ],
    flyerTitle: 'STEM Space Summer Enrichment Flyer 2026',
    flyers: ['flyer-summer-front', 'flyer-summer-back'],
    flyerSummary: { headline: 'Fun & educational technology camps', hours: '8:30AM TO 4:00PM DAILY', towns: 'PASADENA - SEVERNA PARK', grades: 'Students Grades 1-8' },
    lead: 'Fun & educational technology camps for students in grades 1–8, 8:30AM to 4:00PM daily — in Pasadena, Severna Park, Highland and Baltimore.', // from the 2026 flyer
    ogImage: 'lunar-arena',
    quote: 'descartes',
  },
  camp({
    slug: 'maker-camp', seoTitle: 'Maker Camp (Grades 1–3) — STEM Space', title: 'Maker Camp: Invent, Build, and Explore!', grades: 'For Grades 1–3', img: 'cardboard-rocket',
    description: 'Maker Camp for grades 1–3: young inventors build, experiment and create with simple machines, recycled materials and safe tools. 8:30am–4:00pm, $325/week.',
    overview: 'Unlock creativity and hands-on fun! Young inventors will build, experiment, and create unique projects each day using simple machines, recycled materials, and safe tools. Perfect for curious minds ready to explore engineering through play.',
    learn: ['How to use simple machines and basic tools safely', 'Creative problem-solving and design thinking', 'Building with everyday and recycled materials', 'Turning ideas into real, hands-on projects'],
    expect: 'Each day brings a new building challenge. Students will design, create, and take home projects they’ve made with their own hands. Activities are beginner-friendly and encourage experimentation—there’s no wrong way to build!',
    details: campDetails('1–3'), register: 'campregistration.html',
    sessions: [{ dates: 'June 22nd to 26th', ...V.jenkins }, { dates: 'July 6th to 10th', ...V.spumc }],
  }),
  camp({
    slug: 'robotics-camp-jr', seoTitle: 'Robotics Camp Jr. (Grades 1–3) — STEM Space', title: 'Robotics Camp Jr.: Build Your First Robot!', grades: 'For Grades 1–3', img: 'wedo-tablet',
    description: 'Robotics Camp Jr. for grades 1–3: build and program a first robot with kid-friendly kits and block-based coding. 8:30am–4:00pm, $325/week.',
    overview: 'Blast off into robotics! Young engineers will build and program their first robots using kid-friendly kits and block-based coding. Learn how robots move, solve fun challenges, and discover the basics of engineering through play.',
    learn: ['How robots move and respond to commands', 'Basics of block-based coding', 'Problem-solving through trial and error', 'Working together to complete challenges'],
    expect: 'Each day, students will build and test their robots, learning new skills as they go. Activities are designed for beginners—no experience needed. Students will explore new challenges throughout the week.',
    details: campDetails('1–3'), register: 'campregistration.html',
    sessions: [{ dates: 'June 29th to July 3rd', ...V.spumc }, { dates: 'July 20th to 24th', ...V.jenkins }],
  }),
  camp({
    slug: 'robotics-camp', seoTitle: 'Robotics Camp: Lunar Logistics (Grades 3–5) — STEM Space', title: 'Robotics Camp: Lunar Logistics', grades: 'For Grades 3–5', img: 'lunar-arena',
    description: 'Robotics Camp: Lunar Logistics for grades 3–5 — build and program LEGO-style robots for space-themed missions. 8:30am–4:00pm, $325/week.',
    overview: ROBOTICS_OVERVIEW, learn: ROBOTICS_LEARN, expect: ROBOTICS_EXPECT,
    details: campDetails('3–5'), register: 'summerregistration.html',
    sessions: [{ dates: 'July 6th to 10th', ...V.spumc }],
  }),
  camp({
    slug: '48robotics-camp', seoTitle: 'Robotics Camp: Lunar Logistics (Grades 4–8) — STEM Space', title: 'Robotics Camp: Lunar Logistics', grades: 'For Grades 4–8', img: 'lunar-arena',
    description: 'Robotics Camp: Lunar Logistics for grades 4–8 — build and program LEGO-style robots for space-themed missions. 8:30am–4:00pm, $325/week.',
    overview: ROBOTICS_OVERVIEW, learn: ROBOTICS_LEARN, expect: ROBOTICS_EXPECT,
    details: campDetails('4–8'), register: 'summerregistration.html',
    sessions: [{ dates: 'June 22nd to 26th', ...V.jenkins }, { dates: 'July 20th to 24th (Robotics & Engineering Camp)', ...V.mtzion }],
  }),
  camp({
    slug: 'engineering-camp', seoTitle: 'Engineering Camp (Grades 3–5) — STEM Space', title: 'Engineering Camp: Design, Build, Test!', grades: 'For Grades 3–5', img: 'robot-wide',
    description: 'Engineering Camp for grades 3–5: mechanical, civil, aerospace and electrical engineering challenges — catapults, bridges and rockets. $325/week.',
    overview: ENG_OVERVIEW, learn: ENG_LEARN, expect: ENG_EXPECT,
    details: campDetails('3–5'), register: 'summerregistration.html',
    sessions: [{ dates: 'June 29th to July 3rd', ...V.spumc }],
  }),
  camp({
    slug: '48engineering-camp', seoTitle: 'Engineering Camp (Grades 4–8) — STEM Space', title: 'Engineering Camp: Design, Build, Test!', grades: 'For Grades 4–8', img: 'robot-close',
    description: 'Engineering Camp for grades 4–8: mechanical, civil, aerospace and electrical engineering challenges — catapults, bridges and rockets. $325/week.',
    overview: ENG_OVERVIEW, learn: ENG_LEARN, expect: ENG_EXPECT,
    details: campDetails('4–8'), register: 'summerregistration.html',
    sessions: [{ dates: 'July 20th to 24th', ...V.jenkins }],
  }),
  camp({
    slug: 'lego-robotics-camp', seoTitle: 'LEGO Robotics Camp (Grades 6–8) — STEM Space', title: 'LEGO Robotics Camp', grades: 'For Grades 6–8', img: 'fll-table-laptop',
    description: 'LEGO Robotics Camp for grades 6–8: build and program LEGO Mindstorm robots with sensors, motors and code. 8:30am–4:00pm, $325/week.',
    overview: 'Take robotics to the next level! Build and program LEGO Mindstorm robots to complete missions and solve challenges. Learn how sensors, motors, and code work together as you design, test, and refine your builds all week long.',
    learn: ['Building with LEGO Mindstorm kits', 'Programming robots using block-based code', 'How sensors (touch, color, distance) work', 'Debugging and improving designs'],
    expect: 'Students work in teams to build robots and tackle progressively harder missions. Each day introduces new sensors and programming concepts. By the end of the week, teams will compete in a final challenge using everything they’ve learned.',
    details: campDetails('6–8'), register: 'summerregistration.html',
    sessions: [{ dates: 'June 29th to July 3rd', ...V.spumc }],
  }),
  camp({
    slug: '3d-printing-camp', seoTitle: '3D Printing & Design Camp (Grades 6–8) — STEM Space', title: '3D Printing & Design Camp', grades: 'For Grades 6–8', img: 'printed-robot',
    description: '3D Printing & Design Camp for grades 6–8: learn 3D modeling and print your designs on real 3D printers. 8:30am–4:00pm, $325/week.',
    overview: 'Bring ideas to life! Learn 3D modeling, design custom creations, and use real 3D printers to turn imagination into reality. Work with experienced instructors and explore the world of digital design and rapid prototyping.',
    learn: ['3D modeling and digital design basics', 'How 3D printers work', 'The design-to-print process', 'Iterating and improving designs'],
    expect: 'Each day, students will learn new design skills and create projects using professional 3D modeling software. They’ll watch their designs come to life on real 3D printers and take home a portfolio of printed projects by the end of the week.',
    details: campDetails('6–8'), register: 'summerregistration.html',
    sessions: [{ dates: 'July 6th to 10th', ...V.spumc }],
  }),
  camp({
    slug: 'fllworkshop', seoTitle: 'FIRST LEGO League Robotics Workshop (Grades 4–8) — STEM Space', title: 'FIRST LEGO League Robotics Workshop', grades: 'For Grades 4–8', img: 'fll-workshop',
    description: 'A week-long FIRST LEGO League robotics workshop for ages 9–14 with a 1:1 student-to-robot ratio. August 3–7, 2026, 9:00am–3:00pm. $300.',
    overview: 'Get hands-on with LEGO robotics! Students will use LEGO Mindstorm kits to build and program robots that complete missions, solve challenges, and navigate obstacles. Learn how sensors, motors, and code work together as you design, test, and refine your builds all week long.',
    learn: ['Building with LEGO Mindstorm kits', 'Programming robots to complete missions', 'How sensors (touch, color, distance) work', 'Designing robots to solve challenges', 'Debugging and improving designs', 'Teamwork and collaboration'],
    expect: 'Students work in small groups to build robots and tackle progressively harder missions. With a 1:1 student-to-robot ratio, every student gets plenty of hands-on time to build, program, and experiment. Each day introduces new sensors and programming concepts. By the end of the week, students will put everything they’ve learned to the test in a final mission challenge.',
    details: [['Ages', '9–14'], ['Dates', 'August 3–7, 2026'], ['Time', '9:00am – 3:00pm'], ['Price', '$300'], ['What to Bring', CAMP_BRING], ['What’s Included', CAMP_INCLUDED]],
    register: 'summerregistration.html',
    sessions: [{ dates: 'August 3rd-7th', ...V.jenkins }],
  }),
  camp({
    slug: 'skylab', seoTitle: 'Skylab Workshop — Space Research (Grades 4–8) — STEM Space', title: 'Skylab Workshop', grades: 'For Grades 4–8', img: 'skylab-payload',
    description: 'Skylab Workshop for grades 4–8: design, build and test a high-altitude balloon payload, ending in a tethered balloon flight. August 10–14, 2026. 6 students max.',
    overview: 'Explore real-world space research! Students will learn how scientific payloads work and how researchers use high-altitude balloons to conduct suborbital experiments. Throughout the week, students will design, build, and test different components of a payload, culminating in a tethered balloon flight (weather permitting).',
    learn: ['How suborbital research and scientific payloads work', 'Designing and building payload components', 'Testing and troubleshooting experiments', 'Data collection and analysis', 'Real-world engineering and problem-solving'],
    expect: 'Students work in a small group to build toward a real flight experience. Each day focuses on a different aspect of payload design and testing. By the end of the week, students will see their work take flight in a tethered balloon launch. Led by instructors with hands-on experience in high-altitude balloon and sounding rocket research.',
    details: [['Grades', '4th–8th'], ['Dates', 'August 10–14, 2026'], ['Time', '9:00am – 3:00pm'], ['Price', '$300'], ['What to Bring', CAMP_BRING], ['What’s Included', CAMP_INCLUDED], ['Class Size', '6 students max']],
    register: 'summerregistration.html',
    sessions: [{ dates: 'August 10th-14th', ...V.jenkins }],
  }),

  // ───────────────────────── Space Team ─────────────────────────
  {
    slug: 'space-team', type: 'space', section: 'programs',
    seoTitle: 'Space Research Team for High School Students — STEM Space',
    title: 'Space Research Team for High School Students!',
    audience: 'Students Grades 9-12',
    img: 'balloon-launch',
    description: 'High school students design and build a payload for a Fall 2026 high-altitude research balloon mission in partnership with the Maryland Space Grant. Saturdays at AACC. $500.',
    overviewTitle: 'Program Overview',
    overview: [
      'Join a real aerospace project launching in Fall 2026 on a high-altitude research balloon led by experienced researchers and instructors.',
      'This summer, students will learn engineering skills such as 3D modeling, electronics, sensors, and payload design while working as a team to build a real scientific experiment. Participants will design and develop a payload that will fly on a research balloon in partnership with the Maryland Space Grant.',
      'Before flight, students will have the opportunity to present and defend their design to a panel of experts as part of the mission review process.',
      'This program is open to motivated high school students interested in space, engineering, and scientific research.',
    ],
    detailsTitle: 'Program Details',
    details: [
      ['Schedule', 'Saturdays, 1:00 PM – 4:00 PM'],
      ['Location', 'Anne Arundel Community College CALT Building'],
      ['Start Date', 'June 6, 2026'],
      ['Tuition', '$500 per student'],
      ['Launch', 'Fall 2026 High-Altitude Balloon Mission'],
    ],
    cta: 'Spots are limited. Click below to continue to registration and payment.',
    register: org.links.spaceTeamStore, registerLabel: 'Register & pay',
    gallery: ['mission-payload-red', 'skylab-payload', 'mission-payload-gold'],
    flyer: 'flyer-space-team',
    ogImage: 'balloon-launch',
  },

  // ───────────────────────── Events ─────────────────────────
  {
    slug: 'stem-events', type: 'events', section: 'events',
    seoTitle: 'STEM Events — STEM Space',
    title: 'STEM Events',
    description: 'Upcoming STEM Space events, including the 3rd Annual Rockville Robotics Scrimmage & Workshop for Maryland FIRST LEGO League teams.',
    featured: scrimmage.shortTitle,
    empty: 'No other events coming up, sign up for our email list for updates!',
    past: [
      { title: 'FIRST LEGO League Robotics Team Interest Night', when: 'August 25th and September 8th · 6:30 PM', where: 'Jenkins Memorial Church & Google Meet', href: 'first-lego-league-interest-night.html', img: 'flyer-fll-info-night' },
      { title: 'STEM Summer Camps 2025', when: 'August 4th–8th & August 11th–15th', where: 'Robotics Camp: Lunar Logistics and Jungle Rescue', href: 'summer-camps.html', img: 'camp2025-lunar' },
    ],
    ogImage: 'flyer-rockville',
    quote: 'jackson',
  },
  {
    slug: 'fll-scrimmage-and-workshop', type: 'event', section: 'events',
    seoTitle: '3rd Annual Rockville Robotics Scrimmage & Workshop — Nov 22, 2026 — STEM Space',
    title: scrimmage.title,
    description: 'Get match-ready, judge-ready, and season-ready. Open to all Maryland FLL teams — Sunday, November 22, 2026, 9:00 AM–3:00 PM in Rockville, MD. $65 per team.',
    register: 'fllscrimmageregister.html',
    flyer: 'flyer-rockville',
    ogImage: 'flyer-rockville',
  },

  // ───────────────────────── Resources ─────────────────────────
  {
    slug: 'fll-team-support', type: 'fllsupport', section: 'resources',
    seoTitle: 'FIRST LEGO League Coach & Team Support — STEM Space',
    title: 'FIRST LEGO League Challenge Support',
    presented: 'Presented by STEM Space',
    description: 'Free resources, office hours and experienced mentors for FIRST LEGO League Challenge coaches and teams, presented by STEM Space.',
    gallery: ['fll-cheer', 'fll-spike-build', 'fll-robot-build'],
    officeHours: {
      title: 'FIRST LEGO League Coaches’ Office Hours',
      text: 'Open office hours with our experienced FIRST Robotics mentors. Drop in to ask questions, get personalized guidance, and strengthen your team’s season!',
      status: 'Check Back Next Season!',
    },
    resourcesTitle: 'Team Resources',
    resources: [
      { label: 'FIRST LEGO League YouTube Channel', href: 'https://www.youtube.com/@FIRSTLEGOLeagueofficial', kind: 'video', featured: true },
      { label: 'Intro to Spike Prime Video', href: 'https://www.youtube.com/watch?v=ko_2Cl6w6aY', kind: 'video' },
      { label: 'IET YouTube Channel-The UK’s Program Delivery Partner', href: 'https://www.youtube.com/watch?v=mnOBCN4pM5I&list=PLtlC0J_-ClBt17OXEdJrYu0fQAsToxGUy', kind: 'video' },
      { label: 'Design Before You Build: How to Design a Robot', href: org.links.roboticsPdf, kind: 'pdf', size: '19 MB' },
      { label: 'Spike Prime 101 Coaches Kickoff 2025', href: 'https://docs.google.com/presentation/d/1gJlsrxXETMfnDpCgf1G8iP1ZBZoOA-30ctY3s6jLCkI/edit?slide=id.g3842a767ce6_0_302#slide=id.g3842a767ce6_0_302', kind: 'slides' },
      { label: 'Spike Prime 102 Coaches Kickoff 2025', href: 'https://docs.google.com/presentation/d/14qKzAZc4pZm6iMShfymuCM9X5HyRR6Hu9i1qYuiKEgU/edit?usp=sharing', kind: 'slides' },
      { label: 'Spike Prime 102 Workshop', href: 'https://docs.google.com/presentation/d/1OUaiVeQF7MoaQjWyPbAT-eGToT_wP7pCdq0NAacPlBs/edit?slide=id.g3031978b92c_0_296#slide=id.g3031978b92c_0_296', kind: 'slides' },
      { label: 'Line Following Tutorial on Spike Prime', href: 'https://docs.google.com/presentation/d/1oXNCR6jrst5eCLeqvNFSOF5ykl1duHwTeblbJPU81Iw/edit?usp=sharing', kind: 'slides' },
      { label: 'Transitioning from FLL to FTC', href: 'https://docs.google.com/presentation/d/1E5f_urkmL1piP9Qxn3jCANuuIJerS8aZZjo8ROfqu08/edit?usp=sharing', kind: 'slides' },
      { label: 'Innovation Project Tips', href: 'https://docs.google.com/presentation/d/19qJAHc1FFFGi7RG4B7ZGH41Kk71cof09liUIBGgJrCY/edit?usp=sharing', kind: 'slides' },
      { label: 'Working as a Team Workshop', href: 'https://docs.google.com/presentation/d/1EUb2qxlqlH967BZ5NfKnbgmN6E0tb5BYOgEMztKz5Z4/edit?slide=id.g3115cf678f1_0_90#slide=id.g3115cf678f1_0_90', kind: 'slides' },
      { label: 'Hosting FLL Events', href: 'https://docs.google.com/presentation/d/1dBk95-VlV7SM9v3lLvVFgg8a75VrEIE0RvL3-ySjJt8/edit?slide=id.p#slide=id.p', kind: 'slides' },
      { label: 'Gyroscope with MyBlock Tutorial', href: 'https://docs.google.com/presentation/d/1E4meAGiOuui3Ve8F9CtQak9yuWwzjURzIf-tVmCx1mY/edit?slide=id.p#slide=id.p', kind: 'slides' },
      { label: 'Code In Place by Stanford University', href: 'https://codeinplace.stanford.edu/', kind: 'course' },
      { label: 'Integrating Advanced Concepts Into FLL', href: 'https://docs.google.com/presentation/d/1gr4cwq4cTvLOUoVaqabFTEt1BPo6GjWnVsfjuEgqyCU/edit?slide=id.p#slide=id.p', kind: 'slides' },
      { label: 'LEGO Education', href: 'https://education.lego.com/en-us/products/lego-education-spike-prime-set/45678/', kind: 'link' },
    ],
    assist: { title: 'For More Assistance Contact Our Team!', email: org.fllEmail, button: 'Email Us' },
    coachesTitle: 'Our FLL Team Support Coaches',
    coaches: [
      { name: 'Owen Coffee', img: 'coach-owen', bio: 'Owen is a satellite engineer with more than four years of experience mentoring FLL teams. He coached for three seasons and continues to support the program as a technical mentor, drawing on his engineering background to guide students in programming and problem-solving. In addition to his coaching, Owen has contributed as a speaker at community events, where he has led programming tutorials and shared his expertise with coaches and students. He remains committed to helping teams build both technical confidence and collaborative problem-solving skills.' },
      { name: 'Kit Kellam', img: 'coach-kit', bio: 'Kit is a mechanical engineering student at the University of Maryland, College Park. He is in his second year coaching FLL, with a successful season last year that saw one of his teams advance to the state championship. Alongside coaching, he contributes to community events as a workshop leader on Core Values and team skills, helping teams strengthen both technical knowledge and collaboration. Kit continues to stay involved in the program, supporting students as they grow in robotics and STEM and encouraging them to explore engineering pathways.' },
      { name: 'Ryan Rich', img: 'coach-ryan', bio: 'Ryan has over seven years of experience mentoring FIRST® LEGO® League teams and volunteering with FIRST. His teams have reached the state championship three years in a row. In 2025, he was recognized internationally as an Inspire the Future: FIRST Educator Recognition Program Honoree, and he has also received several local FIRST LEGO League awards. Beyond competitions, Ryan is passionate about creating opportunities for students to discover their potential in STEM, and he works to make robotics an engaging and welcoming space for every participant.' },
    ],
    ogImage: 'fll-cheer',
  },
  {
    slug: 'faq', type: 'faq', section: 'resources',
    seoTitle: 'Frequently Asked Questions — STEM Space',
    title: 'FAQ',
    description: 'Answers for families: what STEM Space offers, where and when programs run, costs, what to bring, who the instructors are, and how registration works.',
    // Current answers are assembled from the live program pages; the original
    // (2025 Robotics Camp) FAQ follows verbatim in `archive`.
    items: [
      { q: 'What is STEM Space?', a: [org.about, org.missionShort], links: [['Read our mission', 'mission.html']] },
      { q: 'What programs do you offer?', a: ['Summer camps and workshops (grades 1–9), after-school classes in game development and CAD, FIRST LEGO League Discover, Explore and Challenge teams, virtual one-on-one math tutoring (grades 2–12), and a high school Space Research Team.'], links: [['Browse all programs', 'programs.html']] },
      { q: 'Where are programs held?', a: ['Most after-school programs and FIRST LEGO League teams meet at Jenkins Memorial Church, 133 Riviera Dr, Pasadena, MD 21122. Summer 2026 camps ran in Pasadena, Severna Park, Highland and Baltimore. The Space Team meets at the Anne Arundel Community College CALT Building, and CAD class and math tutoring are virtual.'], links: [['See the summer schedule', 'summer-programs.html']] },
      { q: 'How much does it cost?', a: ['Week-long summer camps are $325/week; the FIRST LEGO League Robotics Workshop and Skylab Workshop are $300. Math tutoring is $55 per session. Season tuition: Game Development $250, CAD $125, FLL Challenge $500, FLL Explore $225, FLL Discover $170, Space Team $500. All camp materials are included.'] },
      { q: 'What are camp hours and what should my child bring?', a: ['Summer camps run 8:30am–4:00pm; the FLL Robotics Workshop and Skylab Workshop run 9:00am – 3:00pm. Bring a nut-free lunch, nut-free snack, water bottle, and closed-toe shoes. All materials provided.'] },
      { q: 'Who are the instructors?', a: ['Our staff is made up of educators, engineers, and students with STEM and teaching backgrounds. College and high school student mentors have interests, hobbies or are pursuing education in STEM fields.'], links: [['Meet our staff', 'our-staff-and-leadership.html']] },
      { q: 'What will my child do?', list: ['Design and build robots individually and as a team', 'Complete engineering challenges', 'Work in teams on real-world inspired projects', 'Present and demo their creations to their peers and mentors'] },
      { q: 'What’s the staff-to-student ratio?', a: ['Small group learning with a 1:4 staff-to-student ratio. Some workshops are even smaller — the Skylab Workshop is capped at 6 students, and the FLL Robotics Workshop has a 1:1 student-to-robot ratio.'] },
      { q: 'Registration & payment', list: ['Register online: thestemspace.org', 'Pay securely via website', 'Forms (registration & medical) emailed after payment'], links: [['Start registration', 'register.html']] },
      // The next two answers restate the Program Rules & Policies and Refund Policy that every
      // STEM Space registration form (summer camps, FLL teams, after-school) asks families to sign.
      { q: 'What is your refund policy?', a: ['No refunds are issued for cancellations within 4 weeks of the session start date, for voluntary withdrawal, or for removal due to behavioral issues. Families agree to this policy on the registration form.'] },
      { q: 'What if my child is sick, takes medication, or is picked up by someone else?', list: ['If your child is sick, please keep them home. If they become unwell or there’s a behavior concern during the day, we’ll call you to pick them up promptly.', 'Staff don’t give medication. Children who are able may carry and take their own medication under staff supervision: hand it to the program director on the first day, in its original labeled container, and collect it at the end of the session. If your child can’t take it on their own, a parent, guardian or adult you authorize comes to give it.', 'Drop-off and pickup can include showing a photo ID, signing your child in and out, and proof of registration. List anyone else allowed to pick up your child on the registration form; children walk or bike to and from a program on their own only with your written permission.', 'Registering also gives consent for first aid and emergency treatment, and for photos and video taken during program activities.'], links: [['Start registration', 'register.html']] },
      { q: 'Why choose STEM Space?', list: ['Real, life changing educational enrichment', 'Excellent staff-to-student ratio', 'Unique tech/robotics focus in Anne Arundel County'] },
      { q: 'How do I contact you?', a: [`Email: ${org.email} · Phone: ${org.phone} · Instagram: ${org.instagram.handle}`], links: [['Contact us', 'contact.html']] },
    ],
    archive: {
      title: 'STEM Space Robotics Camp 2025 FAQ (archived)',
      qa: [
        ['What is STEM Space Robotics Camp?', ['Hands-on, small-group STEM summer camp for ages 10–14 focused on robotics and engineering using curriculum designed by STEM educators and engineering professionals.']],
        ['Where & When?', ['Location: Jenkins Memorial Church, Pasadena, MD', 'Dates: August 4th-8th, August 11th-15th', 'Hours: Mon–Fri, 9am–2pm']],
        ['What’s Included?', ['Access to High Quality Educational Robotics Equipment and Activities', 'Daily Afternoon Snack and Refrigeration for Lunch Storage', 'Low Staff-to-Student Ratio: 1:3', 'Guidance from High School and College Mentors']],
        ['How Much Does It Cost?', ['$275 Per Week (includes all materials & activities)']],
        ['Contact Us', [`Email: ${org.email}`, 'Website: thestemspace.org', `Instagram: ${org.instagram.handle}`]],
      ],
      flyerTitle: 'STEM Space Robotics Camp 2025 Flyer',
      flyers: ['flyer-camp2025-front', 'flyer-camp2025-back'],
    },
    ogImage: 'fll-workshop',
    quote: 'hypatia',
  },

  // ───────────────────────── Get involved ─────────────────────────
  {
    slug: 'volunteer', type: 'volunteer', section: 'involved',
    seoTitle: 'Volunteer — STEM Space',
    title: 'Volunteer with STEM Space',
    lead: 'Share your STEM skills with the next generation of innovators.', // new copy
    description: 'Volunteer with STEM Space and help inspire the next generation of engineers, scientists and makers in Anne Arundel County.',
    button: { label: 'Reach Out', href: org.links.volunteerForm },
    img: 'mission-team',
    ogImage: 'mission-team',
  },
  {
    slug: 'donate', type: 'donate', section: 'involved',
    seoTitle: 'Donate — STEM Space',
    title: 'Donate to STEM Space!',
    lead: 'Your gift helps make high-quality, hands-on STEM learning accessible to all kids in our community.', // from the flyer
    description: 'Support STEM Space, a 501(c)(3) nonprofit, and help make high-quality, hands-on STEM learning accessible to all kids in our community.',
    button: { label: 'Give online', href: org.links.donateOnline },
    // new copy: ways to give (facts only; no invented dollar-impact claims)
    ways: [
      { kicker: 'Give', title: org.links.donateOnline ? 'Give online' : 'Give by email', text: org.links.donateOnline ? 'A one-time or monthly gift, in a minute.' : 'Tell us how you’d like to give and we’ll reply with the details.', href: org.links.donateOnline || `mailto:${org.email}?subject=${encodeURIComponent('I’d like to donate to STEM Space')}`, cta: org.links.donateOnline ? 'Donate now' : 'Email us' },
      { kicker: 'Time', title: 'Volunteer', text: 'Mentor a team, help at a camp, or judge at the Rockville Robotics Scrimmage.', href: 'volunteer.html', cta: 'Reach Out' },
      { kicker: 'Partner', title: 'Sponsor or partner', text: 'Support an event or bring STEM Space programs to your school or organization.', href: 'contract-services.html', cta: 'Partner with us' },
      { kicker: 'Match', title: 'Double your gift', text: 'Many employers match gifts to 501(c)(3) organizations. Ask your HR team and use our EIN below.', href: 'contact.html', cta: 'Questions? Contact us' },
    ],
    img: 'mission-fll-event',
    ogImage: 'mission-fll-event',
  },
  {
    slug: 'contract-services', type: 'contract', section: 'programs',
    seoTitle: 'Contracted STEM Education Programs — STEM Space',
    title: 'Contracted STEM Education Programs',
    lead: 'Interested in bringing STEM Space programs to your school or organization?', // new copy
    description: 'Bring STEM Space’s hands-on STEM education programs to your school or organization.',
    img: 'contract-classroom',
    ogImage: 'contract-classroom',
  },
  {
    slug: 'contact', type: 'contact', section: 'contact',
    seoTitle: 'Contact Us — STEM Space',
    title: 'Contact Us',
    description: 'Contact STEM Space: email information@thestemspace.org or call 443-475-0784. Follow us on Instagram @stem_space_learning_center.',
    ogImage: 'banner-everyone',
  },

  // ───────────────────────── Gallery & policies (new pages) ─────────────────────────
  {
    slug: 'gallery', type: 'gallery', section: 'about',
    seoTitle: 'Photo Gallery — STEM Space',
    title: 'Gallery',
    description: 'Photos from STEM Space programs: FIRST LEGO League teams and competitions, summer camps, and high-altitude balloon research.',
    groups: [
      { title: 'FIRST LEGO League', ids: ['fll-award-crowd', 'fll-cheer', 'fll-table-laptop', 'fll-workshop', 'fll-spike-build', 'spike-mat', 'mission-fll-event', 'mission-trophy'] },
      { title: 'Summer camps & workshops', ids: ['lunar-arena', 'cardboard-rocket', 'wedo-tablet', 'robot-close', 'printed-robot', 'gael-breadboard'] },
      { title: 'Space research', ids: ['balloon-launch', 'mission-payload-red', 'mission-payload-gold'] },
      { title: 'In the classroom', ids: ['contract-classroom', 'mission-team'] },
    ],
    ogImage: 'fll-award-crowd',
  },
  {
    slug: 'privacy', type: 'policy', section: 'policy',
    seoTitle: 'Privacy — STEM Space',
    title: 'Website privacy notice',
    lead: 'What this website collects, why, and the choices you have.',
    description: 'How the STEM Space website handles the information you share through its contact and newsletter forms.',
    updated: 'November 2026',
    blocks: [
      { h: 'What we collect', p: ['When you contact us or subscribe to updates, we receive what you type: your name, email address and message, or just your email address for the newsletter. This website doesn’t ask for anything else.'] },
      { h: 'How we use it', p: ['To reply to you and, if you subscribed, to send program announcements and event updates. We don’t sell or rent your information, and we don’t share it except as needed to run our programs.'] },
      { h: 'Registration, booking and payment', p: ['Program registration forms are hosted by JotForm, math tutoring is booked through Setmore, the volunteer form is a Google Form, and Space Team payment goes through our online store. Information you enter there comes to STEM Space through those services and is also covered by their privacy policies.'] },
      { h: 'Cookies and analytics', p: ['This website doesn’t use advertising or analytics cookies. Pages with an embedded map load Google Maps, which may set its own cookies.'] },
      { h: 'Children', p: ['Our programs serve children, but this website isn’t designed to collect information from them: registration is completed by a parent or guardian. If you think a child has sent us personal information through this site, contact us and we’ll delete it.'] },
      { h: 'Your choices', p: [`You can unsubscribe at any time, or ask us to update or delete your information, by emailing ${org.email}.`] },
    ],
  },
  {
    slug: 'accessibility', type: 'policy', section: 'policy',
    seoTitle: 'Accessibility — STEM Space',
    title: 'Accessibility statement',
    lead: 'Every family should be able to find, understand and register for our programs.',
    description: 'STEM Space’s commitment to an accessible website, what we’ve done, known limitations and how to get help.',
    updated: 'November 2026',
    blocks: [
      { h: 'Our goal', p: ['This website is designed to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA.'] },
      { h: 'What we’ve done', list: ['Descriptive text for every photo, and the details from every flyer published as readable text', 'Menus, program filters, galleries and forms that work with a keyboard, with a visible focus outline', 'A “Skip to content” link, clear headings and landmarks for screen readers', 'Color contrast that meets AA, and layouts that reflow on small screens and when zoomed', 'Animation that switches off when your device asks for reduced motion'] },
      { h: 'Known limitations', p: ['Registration, booking and volunteer forms are provided by JotForm, Setmore and Google, and maps by Google Maps. We choose accessible options where we can, but we don’t control those services. Flyers are images; everything on them is also written out on the page.'] },
      { h: 'Get help or tell us about a problem', p: [`If anything on this site is hard to use, email ${org.email} or call ${org.phone}. We’ll get you the information another way and work on a fix.`] },
      { h: 'How we checked', p: ['Automated testing with axe-core on every page, plus keyboard and screen-size testing, in November 2026.'] },
    ],
  },
  {
    slug: '404', type: 'notfound', section: 'policy', noindex: true,
    seoTitle: 'Page not found — STEM Space',
    title: 'We can’t find that page',
    description: 'The page you were looking for isn’t here.',
  },

  // ───────────────────────── Registration ─────────────────────────
  {
    slug: 'register', type: 'register', section: 'register',
    seoTitle: 'Register — STEM Space',
    title: 'Register', // new copy
    lead: 'Pick a program to get started.', // new copy
    description: 'Register for STEM Space summer camps, after-school classes, FIRST LEGO League teams, the Space Team, math tutoring or the Rockville Robotics Scrimmage.',
    ogImage: 'banner-register',
  },
  { slug: 'summerregistration', type: 'form', section: 'register', seoTitle: 'Summer Enrichment Registration — STEM Space', title: 'STEM Space Summer Enrichment Registration', description: 'Register for STEM Space Summer Enrichment camps and workshops.', formId: '260111100363031', back: ['Summer Programs', 'summer-programs.html'] },
  { slug: 'campregistration', type: 'form', section: 'register', seoTitle: 'Summer Enrichment Registration — STEM Space', title: 'STEM Space Summer Enrichment Registration', description: 'Register for STEM Space Summer Enrichment camps and workshops.', formId: '260111100363031', back: ['Summer Programs', 'summer-programs.html'] },
  { slug: 'afterschool-courses-register', type: 'form', section: 'register', seoTitle: 'After-School Courses Registration — STEM Space', title: 'After-School Courses Registration', description: 'Register for STEM Space after-school courses: Game Development and 3D Modeling with Onshape.', formId: '262319440662153', back: ['Game Development Class', 'game-development-class.html'], back2: ['CAD Class', 'cad-class.html'] },
  { slug: 'jenkinsrobotics', type: 'form', section: 'register', seoTitle: 'FIRST LEGO League Team Registration — STEM Space', title: 'FIRST LEGO League Robotics Team Registration', sub: 'At Jenkins Memorial Church 133 Riviera Dr, Pasadena, MD 21122 in Pasadena, Maryland', description: 'Register for a STEM Space FIRST LEGO League robotics team at Jenkins Memorial Church in Pasadena, Maryland.', formId: '261701052759153', back: ['FLL Explore Team', 'first-lego-league-explore-team.html'], back2: ['FLL Discover Team', 'first-lego-league-discover-team.html'] },
  { slug: 'fllscrimmageregister', type: 'form', section: 'register', seoTitle: 'Rockville Robotics Scrimmage Registration — STEM Space', title: 'Rockville Robotics Scrimmage Registration', description: 'Register your FIRST LEGO League team for the 3rd Annual Rockville Robotics Scrimmage & Workshop.', formId: '262621636148054', back: ['Scrimmage details', 'fll-scrimmage-and-workshop.html'] },

  // ───────────────────────── Archived pages (hidden on the live site) ─────────────────────────
  {
    slug: 'first-lego-league-interest-night', type: 'archive-interest', section: 'archive',
    seoTitle: 'FIRST LEGO League Interest Night (past event) — STEM Space',
    title: 'FIRST LEGO League Robotics Team Interest Night',
    description: 'Past event: information nights for STEM Space FIRST LEGO League teams at Jenkins Memorial Church and on Google Meet.',
    intro: '🔍 Want to Learn More About Our FIRST LEGO League Teams? Come find out if our program is the right fit for your child!',
    when: 'Join us for an Information Night on:', dates: 'August 25th and/or September 8th', time: '6:30 PM',
    where: 'Jenkins Memorial Church, 133 Riviera Dr, Pasadena, MD 21122',
    meet: 'Meet our coaches, explore what the program offers, and discover how students ages 9 to 14 can benefit from hands-on STEM learning, teamwork, and robotics competition.',
    virtual: 'Can’t make it in person? Join us virtually via Google Meet.',
    buttons: [['August 25th Google Meet', 'http://meet.google.com/qkc-bmoi-tko'], ['September 8th Google Meet', 'http://meet.google.com/bqm-rtqx-npg']],
    flyer: 'flyer-fll-info-night',
    ogImage: 'flyer-fll-info-night',
  },
  {
    slug: 'summer-camps', type: 'archive-camps', section: 'archive',
    seoTitle: 'STEM Summer Camps 2025 (past programs) — STEM Space',
    title: 'STEM Summer Camps',
    description: 'Past programs: STEM Space Robotics Camp: Lunar Logistics and Robotics Camp: Jungle Rescue (August 2025).',
    camps: [
      { title: 'Robotics Camp: Lunar Logistics August 4th-8th', img: 'camp2025-lunar', text: 'Design, Build and Test your very own robot and compete against your friends in this week long robotics challenge themed around lunar cargo connections.', when: 'Join us for Robotics Camp August 4th to August 8th from 9AM to 2PM!', price: 'Admission: $275 Per Student-Ages 10-14' },
      { title: 'Robotics Camp: Jungle Rescue August 11th-15th', img: 'camp2025-jungle', text: 'Design, Build and Test your very own robot and compete against your friends in this week long robotics challenge themed around jungle environments.', when: 'Join us for Robotics Camp August 11th to August 15th from 9AM to 2PM!', price: 'Admission: $275 Per Student-Ages 10-14' },
    ],
    faqLink: { title: 'FAQ Page for More Information', label: 'Click Here', href: 'faq.html' },
    ogImage: 'camp2025-lunar',
    quote: 'descartes',
  },
];

export const pageBySlug = Object.fromEntries(pages.map((p) => [p.slug, p]));

// Registration hub entries (new page assembled from existing links).
export const registerOptions = [
  { title: 'Summer Enrichment camps & workshops', text: 'Maker, Robotics, Engineering, LEGO Robotics, 3D Printing, FLL Robotics Workshop and Skylab.', href: 'summerregistration.html', icon: 'sun', img: 'lunar-arena', meta: 'Grades 1–8 · $300–$325/week' },
  { title: 'After-school courses', text: 'Game Development Class and 3D Modeling with Onshape (CAD) Class.', href: 'afterschool-courses-register.html', icon: 'code', img: 'game-dev-art', meta: 'Grades 7–12 · from $125/season' },
  { title: 'FIRST LEGO League teams', text: 'Discover (ages 4–6), Explore (grades 1–3) and Challenge (grades 4–8) teams at Jenkins Memorial Church.', href: 'jenkinsrobotics.html', icon: 'robot', img: 'fll-spike-build', meta: 'Ages 4 – grade 8 · from $170/season' },
  { title: 'Space Research Team', text: 'High school payload team for the Fall 2026 high-altitude balloon mission.', href: org.links.spaceTeamStore, icon: 'rocket', img: 'balloon-launch', imgPos: '50% 30%', meta: 'Grades 9–12 · $500', external: true },
  { title: 'Math tutoring', text: 'Book a one-on-one virtual session with a STEM Space tutor.', href: org.links.setmore, icon: 'calc', graphic: 'math', meta: 'Grades 2–12 · $55/session', external: true },
  { title: 'Rockville Robotics Scrimmage', text: 'Register your FLL team for the 3rd Annual Rockville Robotics Scrimmage & Workshop — Nov 22, 2026.', href: 'fllscrimmageregister.html', icon: 'trophy', img: 'fll-cheer', meta: 'Maryland FLL teams · $65/team' },
];
