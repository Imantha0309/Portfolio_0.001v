// Exactly one project should have featured: true.
// Replace the image paths with real screenshots in /public/images.
export const projects = [
  {
    id: "p1",
    title: "Portfolio Maker",
    category: "Web Application",
    year: "2026",
    summary:
      "POLION lets you build a professional portfolio in just 1 minute. No coding skills, no subscription fees, completely free. You customize every detail yourself, so the result looks like you, not a generic template.",
    stack: ["HTML", "CSS", "JavaScript", "Python"],
    image: "/projects/polion.png",
    imageAlt:
      "POLION promo graphic: make your portfolio in 1 minute, with three portfolio template previews",
    screenshots: [
      { src: null, alt: "Screenshot not added yet" },
      { src: null, alt: "Screenshot not added yet" },
      { src: null, alt: "Screenshot not added yet" },
    ],
    liveUrl: "https://imantha0309.github.io/Polion.github.io/#/",
    repoUrl: "https://github.com/Imantha0309/Polion.github.io",
    featured: false,
  },
  {
    id: "p2",
    title: "Windows Software Updater",
    category: "Web Application",
    year: "",
    summary:
      "A tool that makes app updates simple for non-technical users. They run a small helper on their Windows PC, which scans installed apps using winget. Available updates then appear in a web dashboard, where the user selects what to update and installs it safely.",
    stack: [
      "Python",
      "Flask",
      "SQLite",
      "HTML",
      "CSS",
      "JavaScript",
      "winget",
      "Vercel",
    ],
    image: "/projects/updater.png",
    imageAlt:
      "Software Updater dashboard with a five-step guide, download and refresh buttons, and status cards for installed apps, updates available, updated and failed",
    screenshots: [
      { src: null, alt: "Screenshot not added yet" },
      { src: null, alt: "Screenshot not added yet" },
      { src: null, alt: "Screenshot not added yet" },
    ],
    howItWorks: [
      "Download and run a small helper on your Windows PC",
      "The helper scans installed apps using winget",
      "Available updates appear in the web dashboard",
      "Select the updates and install them safely",
    ],
    liveUrl: "https://software-updater.vercel.app/",
    repoUrl: "https://github.com/Imantha0309/software-updater_deploy",
    featured: false,
  },
  {
    id: "p3",
    title: "My Music Box",
    category: "Web Application",
    year: "",
    role: "Full-stack developer",
    summary:
      "A minimalist web app that turns any YouTube video into an uninterrupted listening experience and a calm, ambient screensaver. Paste a long mix, leave your desk, and let the visuals run without ads interrupting an hour later.",
    stack: ["HTML", "CSS", "JavaScript", "YouTube IFrame API", "Vercel"],
    image: "/projects/player.png",
    imageAlt:
      "My Music Box player with a vinyl record and tonearm, playback controls, volume slider and the song library",
    screenshots: [
      { src: null, alt: "Screenshot not added yet" },
      { src: null, alt: "Screenshot not added yet" },
      { src: null, alt: "Screenshot not added yet" },
    ],
    liveUrl: "https://musicplayer-app-omega.vercel.app/",
    repoUrl: "https://github.com/Imantha0309/music_player-app",
    featured: true,
  },
  {
    id: "p4",
    title: "To-Do-List web app",
    category: "Web Application",
    year: "",
    summary:
      "A personal productivity app designed to make daily tasks and focus sessions more engaging. It includes a calm music feature with ambient sounds to help create a relaxing, distraction-free space for studying or working. Built while exploring UI/UX design and web development.",
    stack: ["JavaScript", "Python", "SQL", "Figma"],
    image: "/projects/dolist.png",
    imageAlt:
      "To-Do-List dashboard with a daily plan, progress ring, up-next card and task search",
    screenshots: [
      { src: null, alt: "Screenshot not added yet" },
      { src: null, alt: "Screenshot not added yet" },
      { src: null, alt: "Screenshot not added yet" },
    ],
    liveUrl: "https://brain-rott.vercel.app/",
    repoUrl: "https://github.com/Imantha0309/Brain_Rot",
    featured: false,
  },
  {
    id: "p5",
    title: "Project Five",
    category: "Automation",
    year: "2025",
    role: "Developer",
    summary:
      "A short description of what this project does, the problem it solves and what you built.",
    stack: ["Python"],
    image: "/images/project-5.svg",
    liveUrl: "#",
    repoUrl: "#",
    featured: false,
  },
];
