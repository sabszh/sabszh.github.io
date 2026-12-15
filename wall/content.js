// Layouts are [x, y, width, height, rotation, layer, scale?] in world pixels.
export const composition = {
  desktop: { width: 1440, height: 1190, openingHeight: 890 },
  mobile: { width: 390, height: 3350 }
};

export const artefacts = [
  {
    id: 'welcome', type: 'intro', title: 'Curious',
    desktop: [164, 85, 525, 123, -5, 3], mobile: [30, 122, 336, 104, -4, 3]
  },
  {
    id: 'hello', type: 'welcome-note', title: 'Sabrina Zaki Hansen', greeting: 'Hey, I’m',
    description: 'A corner of the internet for experiments, questions, songs, research, and other human things.',
    desktop: [284, 220, 201, 186, 0, 5], mobile: [188, 231, 173, 169, 3, 5]
  },
  {
    id: 'portrait', type: 'photo', title: 'Sabrina Zaki Hansen',
    image: '../assets/images/profile_pic.jpg', alt: 'Portrait of Sabrina Zaki Hansen',
    desktop: [487, 205, 235, 274, -8, 6], mobile: [30, 237, 153, 217, -7, 6]
  },
  {
    id: 'now', type: 'note', title: 'Right now',
    description: 'I’m doing a PhD at Aarhus University.',
    checklist: ['Researching friction and AI', 'Making experiments', 'Learning when to slow down'],
    desktop: [1185, 105, 208, 220, 3, 7], mobile: [165, 842, 191, 182, 5, 7]
  },
  {
    id: 'sing', type: 'landmark', title: 'SING', target: 'playground',
    desktop: [705, 104, 338, 139, 3, 3], mobile: [170, 462, 169, 90, 6, 3]
  },
  {
    id: 'research', type: 'research', title: '(Don’t) Make Me Think',
    description: 'What happens to our thinking when technology removes every obstacle?',
    body: [
      'My PhD at Aarhus University explores reflective friction, epistemic engagement and reliance in LLM-mediated knowledge work.',
      'I want to understand which moments of effort help people stay involved in their own thinking, when those moments get in the way, and what it would mean to design for the difference.'
    ],
    questions: ['When does a pause encourage reflection?', 'What helps someone decide how much to rely on an AI answer?', 'How do we design for involvement without making work unnecessarily burdensome?'],
    links: [{ label: 'Slowdown notes', href: '../writing.html' }, { label: 'Experience and education', href: '../index.html#journey' }],
    desktop: [797, 351, 439, 252, -2, 7], mobile: [34, 1070, 318, 254, 3, 7]
  },
  {
    id: 'make', type: 'landmark', title: 'MAKE', target: 'projects',
    desktop: [788, 669, 380, 169, -8, 3], mobile: [41, 1381, 264, 111, -6, 3]
  },
  {
    id: 'bigswitch', type: 'browser', title: 'BigSwitch.eu',
    description: 'A directory of European alternatives to Big Tech.',
    body: ['A community-driven directory for finding GDPR-compliant, European-owned alternatives to Big Tech. The project includes a community hub, blog and a way to contribute.'],
    image: '../assets/images/project-bigswitch.svg',
    links: [{ label: 'Visit BigSwitch.eu', href: 'https://bigswitch.eu' }, { label: 'Original project page', href: '../projects/bigswitch.html' }],
    tags: ['project'],
    desktop: [253, 435, 326, 172, -3, 6], mobile: [34, 1483, 322, 175, -3, 6]
  },
  {
    id: 'radio', type: 'radio', title: 'Scrap FM',
    desktop: [531, 485, 267, 151, 2, 9], mobile: [39, 566, 309, 151, 1, 7]
  },
  {
    id: 'play', type: 'landmark', title: 'TRY', target: 'playground',
    desktop: [47, 566, 249, 150, -11, 3], mobile: [37, 1844, 260, 102, -7, 3]
  },
  {
    id: 'challenge', type: 'challenge', title: 'The challenge jar',
    desktop: [222, 650, 222, 193, -5, 7], mobile: [125, 1944, 223, 174, 4, 7]
  },
  {
    id: 'collaborate', type: 'envelope', title: 'Let’s make something.',
    description: 'Have an idea, a question, or a strange little problem?',
    body: ['I love making experiences with other people. If something on the wall made you want to try an idea together, send me a note. Unexpected questions are welcome, too.'],
    links: [{ label: 'Write to Sabrina', href: 'mailto:szhsabrina@gmail.com' }],
    desktop: [523, 738, 221, 128, 5, 6], mobile: [63, 1698, 263, 112, -4, 6]
  },
  {
    id: 'improv', type: 'link', title: 'Make up a song ↗', description: 'Three words are enough to start.',
    href: '#playground', desktop: [1227, 791, 185, 56, -4, 6], mobile: [22, 2010, 91, 67, -7, 6]
  },
  {
    id: 'archive', type: 'archive', title: 'Photo & memory drawer',
    description: 'Pull open the drawer',
    desktop: [75, 936, 253, 108, -5, 6], mobile: [43, 2300, 298, 96, 2, 6]
  },
  {
    id: 'syntag', type: 'sticker', title: 'Syntag.eu', description: 'Add an AI disclosure label without uploading your file.',
    body: ['A browser-based tool for adding AI disclosure labels to images, video, audio, PDFs and ZIP files. The file stays in your browser.'],
    image: '../assets/images/project-syntag.svg',
    links: [{ label: 'Visit Syntag.eu', href: 'https://syntag.eu' }, { label: 'Original project page', href: '../projects/syntag.html' }],
    tags: ['project'],
    desktop: [373, 950, 220, 115, -5, 6], mobile: [57, 2438, 254, 121, -5, 6]
  },
  {
    id: 'human-things', type: 'diagram', title: 'Human Things', description: 'What makes two things feel alike?',
    body: ['Can human similarity judgements improve machine-vision embeddings? This project explores that question by fine-tuning ResNet-50 using THINGS object images and human odd-one-out judgments.'],
    image: '../assets/images/project-human-things.svg', links: [{ label: 'Human Things on GitHub', href: 'https://github.com/sabszh/human-things' }],
    tags: ['project'],
    desktop: [662, 946, 228, 129, 5, 6], mobile: [83, 2583, 247, 137, 2, 6]
  },
  {
    id: 'dataswipe', type: 'deck', title: 'DataSwipe', description: 'Find a dataset worth getting lost in.',
    body: ['A card deck for browsing the Data Is Plural archive. Swipe through datasets to find a shortlist of ten you might want to explore.'],
    image: '../assets/images/project-dataswipe.svg', links: [{ label: 'DataSwipe on GitHub', href: 'https://github.com/sabszh/DataSwipe' }],
    tags: ['project'],
    desktop: [996, 982, 236, 117, -4, 6], mobile: [52, 2751, 259, 126, 5, 6]
  },
  {
    id: 'guestbook', type: 'guestbook', title: 'Guestbook', description: 'Leave a little trace.',
    desktop: [1241, 609, 163, 165, -5, 6], mobile: [39, 2160, 175, 102, -4, 6]
  },
  {
    id: 'things-i-like', type: 'list', title: 'Things I like to make',
    checklist: ['Experiments', 'Games', 'Songs on the spot', 'Ways to bring people together'],
    desktop: [792, 807, 196, 124, 3, 5], mobile: [85, 3082, 228, 129, -3, 5]
  },
  {
    id: 'curiosity', type: 'cabinet', title: 'Curiosity cabinet', description: 'Found anything fascinating?',
    desktop: [1004, 861, 214, 113, 5, 6], mobile: [131, 2915, 222, 132, 2, 6]
  },
  {
    id: 'hamilton', type: 'postcard', title: 'Hamilton', description: 'Flip the ticket',
    body: ['A musical I love. “Wait for It” is the first track pinned to the radio.'],
    desktop: [783, 236, 256, 98, 8, 7], mobile: [48, 754, 250, 59, -5, 7]
  },
  {
    id: 'slowdown', type: 'link', title: 'Slowdown ↗', description: 'Notes on AI, pain and pace.',
    href: '../writing.html', desktop: [1243, 889, 159, 87, 1, 6], mobile: [40, 3260, 230, 47, 3, 6]
  }
];

export const challenges = [
  'Ask someone what made them smile today.',
  'Try something you’re comfortably bad at.',
  'Listen to music in a language you don’t understand.',
  'Ask a friend a question you’ve never asked them before.',
  'Make something small without worrying whether it’s good.',
  'Notice one sound you usually tune out.',
  'Describe an ordinary object as if you’d just found it on another planet.',
  'Send someone a recommendation and tell them why you thought of them.'
];

export const favourite = {
  state: 'favourite', track: 'Wait for It', artist: 'Leslie Odom Jr. & Original Broadway Cast of Hamilton',
  album: 'Hamilton (Original Broadway Cast Recording)',
  url: 'https://open.spotify.com/track/7EqpEBPOohgk7NnKvBGFWo'
};

// Set to a deployed, read-only JSON endpoint when a server-side adapter is available.
export const listeningEndpoint = '';
