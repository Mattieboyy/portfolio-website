/* ============================================================
   MATTHEW HACKER — ENGINEERING ARCHIVE
   ------------------------------------------------------------
   This file is the entire content of the site. To add a new
   project / skill / role as you grow, add an object to ITEMS
   below and refresh the page. Everything else (constellation,
   timeline, filters, connections) updates automatically.

   Fields:
     id       unique string, no spaces (used for connections)
     title    display name
     type     "project" | "research" | "leadership" | "work" | "education"
     year     first year (number) — drives timeline position
     endYear  last year (number) or "present" or null (single year)
     date     free-text date range shown in the detail panel
     org      organization / context line
     summary  one-sentence card blurb
     details  array of bullet points for the detail panel
     tags     skills used — matching tags auto-connect items to
              shared skill nodes in the constellation
     links    array of { label, url } (optional)
     image    "assets/<file>.jpg" or null (optional thumbnail)
   ============================================================ */

const PROFILE = {
  name: "Matthew Hacker",
  tagline: "Electrical Engineering · UC Riverside",
  goal:
    "Electrical Engineering undergraduate at UC Riverside with hands-on " +
    "cosmology instrumentation research experience and a foundation in " +
    "signals, systems, and embedded hardware. Experienced in data acquisition, " +
    "hardware debugging, PCB design, CAD, and hardware-software integration " +
    "across research labs and student engineering teams.",
  interests:
    "Interested in signal processing, scientific instrumentation, power " +
    "systems, circuits, and aerospace.",
  email: "hackermatthew7@gmail.com",
  phone: "(626) 219-3349",
  location: "Murrieta, CA",
  linkedin: "https://www.linkedin.com/in/matthew-hacker-069b092b6",
};

const ITEMS = [
  {
    id: "ucr-ee",
    title: "B.S. Electrical Engineering",
    type: "education",
    year: 2022,
    endYear: 2027,
    date: "Expected graduation 2027",
    org: "University of California, Riverside — Bourns College of Engineering",
    summary:
      "EE undergraduate — Dean's Honors List, 201 units completed.",
    details: [
      "Dean's Honors List: Winter 2023 and Winter 2026. 201 units completed.",
      "Circuits & electronics: Signals & Systems (EE 110A/B), Fundamentals of Circuits (EE 030A/B), Logic Design (EE 120A), Embedded Systems (EE 120B), Sensing & Actuation (EE 128).",
      "Data & signals: Data Analysis in Engineering Applications (EE 016), Probability, Random Variables & Processes (EE 114).",
      "Computer engineering: CS 010A/B, Assembly (CS 061), Embedded Systems (CS 120B); math through Calculus I–III, Differential Equations, and Linear Algebra.",
      "Upcoming: Electronic Circuits (EE 100A/B), Electromagnetics (EE 116/117), Machine Learning & Data Mining (EE 142), Senior Design (EE 175A).",
    ],
    tags: ["MATLAB & Simulink", "SPICE", "Python", "C/C++"],
    links: [],
    image: null,
  },
  {
    id: "eagle-scout",
    title: "Eagle Scout",
    type: "leadership",
    year: 2016,
    endYear: 2022,
    date: "August 2016 – October 2022",
    org: "Boy Scouts of America",
    summary:
      "Led a 150+ hour Eagle Scout project managing 15+ volunteers.",
    details: [
      "Led a 150+ hour Eagle Scout project with 15+ volunteers, designing and constructing library seating for Rail Ranch Elementary School.",
      "Coordinated budgets, vendor sponsorships, community support, and full project execution.",
      "Funded both Troop and Eagle Scout projects through vendor sponsorships and community events.",
    ],
    tags: ["Team Leadership"],
    links: [],
    image: null,
  },
  {
    id: "choi-lab",
    title: "Cosmology Researcher — Choi Cosmology Lab",
    type: "research",
    year: 2023,
    endYear: 2024,
    date: "April 2023 – September 2024",
    org: "Choi Cosmology Lab, UC Riverside — under Dr. Steve Choi",
    summary:
      "Helped establish a new cosmology lab from the ground up — CCAT and Simons Observatory testbed systems.",
    details: [
      "Worked directly under Dr. Steve Choi to establish a new cosmology research lab from the ground up, contributing to CCAT and Simons Observatory testbed systems.",
      "Designed mechanical and electrical components for cryogenic instrumentation; performed material volume calculations, device installations, and safety system implementation.",
      "Assisted in the installation of a Bluefors dilution refrigerator alongside the cold load hardware.",
      "Debugged Python-based data acquisition software, cleaning and validating raw sensor output for downstream experimental analysis.",
      "Developed technical notes and documentation detailing experimental setup, component design, and system reliability.",
      "Fabricated structural parts, installed electrical components, and maintained lab standards while collaborating across physics and engineering disciplines.",
    ],
    tags: ["Python", "SolidWorks", "Hardware Debugging", "Technical Writing", "Power Systems"],
    links: [],
    image: null,
  },
  {
    id: "cold-load",
    title: "Black Body Cold Load",
    type: "project",
    year: 2024,
    endYear: null,
    date: "2024",
    org: "Choi Cosmology Lab, UC Riverside",
    summary:
      "Redesigned and fabricated a cylindrical array for black-body radiometric calibration.",
    details: [
      "Redesigned and fabricated a cylindrical array for a black body cold load system used for radiometric calibration — inferring light behavior through heat transfer.",
      "Used SolidWorks for the mechanical redesign along with thermal and volume calculations.",
      "Debugged the Python-based data acquisition software to improve system accuracy.",
    ],
    tags: ["SolidWorks", "Python", "CAD", "Hardware Debugging"],
    links: [],
    image: null,
  },
  {
    id: "rise-symposium",
    title: "NSF RISE Summer Research Symposium",
    type: "research",
    year: 2024,
    endYear: null,
    date: "June 2024 – September 2024",
    org: "National Science Foundation / UC Riverside",
    summary:
      "Presented cosmology research findings to NSF researchers, faculty, and the public.",
    details: [
      "Presented cosmology research findings to NSF-affiliated researchers, faculty, and the general public.",
      "Communicated advanced technical concepts in an accessible, interdisciplinary format.",
    ],
    tags: ["Technical Writing", "Cross-Functional Communication"],
    links: [],
    image: null,
  },
  {
    id: "starbucks",
    title: "Barista",
    type: "work",
    year: 2024,
    endYear: "present",
    date: "July 2024 – Present",
    org: "Starbucks — Murrieta, CA",
    summary:
      "High-volume customer service, team communication, and multitasking under pressure.",
    details: [
      "Delivered high-volume customer service and maintained store workflow under pressure.",
      "Strengthened multitasking and team-communication skills, valuable in engineering teams.",
    ],
    tags: ["Cross-Functional Communication"],
    links: [],
    image: null,
  },
  {
    id: "dino-run",
    title: "Endless Runner Handheld",
    type: "project",
    year: 2025,
    endYear: null,
    date: "2025",
    org: "Embedded Systems Project",
    summary:
      "Retro-style “Dino Run” game written in C on an Arduino Uno.",
    details: [
      "Programmed a microcontroller-based “Dino Run” game using C on an Arduino Uno.",
      "Implemented display control, collision detection, timing loops, and button input handling.",
      "Worked within strict memory and timing constraints typical of low-resource systems — foundational for interrupt-driven signal acquisition.",
    ],
    tags: ["C/C++", "Arduino / Microcontrollers", "Hardware Debugging"],
    links: [],
    image: null,
  },
  {
    id: "combat-robot",
    title: "Combat Robot — Bot Design",
    type: "project",
    year: 2025,
    endYear: null,
    date: "2025",
    org: "Combat Robotics",
    summary:
      "Designed and 3D printed an impact-resistant chassis for a competitive battle robot.",
    details: [
      "Designed and 3D-printed a chassis optimized for impact resistance.",
      "Integrated motors, wiring, and electrical protection systems for safe combat performance.",
      "Troubleshot electrical systems to ensure robust and safe operation during testing.",
    ],
    tags: ["CAD", "Motors & Wiring", "Power Systems"],
    links: [],
    image: null,
  },
  {
    id: "chem-e-car",
    title: "AIChE Chem-E Car — Electrical Team Lead",
    type: "leadership",
    year: 2025,
    endYear: "present",
    date: "September 2025 – Present",
    org: "AIChE, UC Riverside — UCSB Competition",
    summary:
      "Team lead for the car's electrical system — PCB design and light-sensor motor control.",
    details: [
      "Took over as electrical team lead; represented UCR at the UCSB competition.",
      "Aided in the design and implementation of the PCB in a multidisciplinary car project — the car's motor function is controlled by a light sensor's reading.",
      "Reviewed and revised PCB designs in Altium/KiCAD for the team's needs, improving sensor integration across team-built subsystems.",
    ],
    tags: ["PCB Design (Altium/KiCad)", "Team Leadership", "Hardware Debugging"],
    links: [],
    image: null,
  },
  {
    id: "keyboard-synth",
    title: "Keyboard Synthesizer",
    type: "project",
    year: 2026,
    endYear: null,
    date: "2026 · EE 128 (Sensing & Actuation) — team of 4",
    org: "UC Riverside — NXP MK64F12",
    summary:
      "Real-time embedded synthesizer with 7 notes, chords, octave shifting, and dual PWM buzzers.",
    details: [
      "Designed and built a microcontroller-based keyboard synthesizer on the NXP MK64F12, supporting 7 musical notes, chord support, octave shifting, and dual buzzer outputs via PWM — exercising real-time signal generation and output filtering.",
      "Developed a complete hardware system including external power delivery, GPIO-based key inputs, and dedicated audio paths for notes and a metronome.",
      "Demonstrated a fully functional real-time instrument.",
    ],
    tags: ["C/C++", "Arduino / Microcontrollers", "Oscilloscope & Soldering"],
    links: [],
    image: null,
  },
];

/* Skills become their own nodes in the constellation; items that share a
   tag are automatically wired to that skill node. Add new skills here. */
const SKILLS = [
  "Python",
  "C/C++",
  "MATLAB & Simulink",
  "SolidWorks",
  "CAD",
  "PCB Design (Altium/KiCad)",
  "Arduino / Microcontrollers",
  "Oscilloscope & Soldering",
  "SPICE",
  "Git",
  "Hardware Debugging",
  "Motors & Wiring",
  "Power Systems",
  "Team Leadership",
  "Technical Writing",
  "Cross-Functional Communication",
];

const TYPE_META = {
  project:    { label: "Project",    color: "#5b8def" },
  research:   { label: "Research",   color: "#9b7bf7" },
  leadership: { label: "Leadership", color: "#f2a93b" },
  work:       { label: "Work",       color: "#4fbf8b" },
  education:  { label: "Education",  color: "#e85d75" },
  skill:      { label: "Skill",      color: "#7d8794" },
};
