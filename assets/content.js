/* =========================================================================
   Manoj Pawar — site content
   Edit CONFIG to add links. An empty string shows a "coming soon" note
   instead of a broken link.
   ========================================================================= */
window.CONFIG = {
  email: 'manojpawr123@gmail.com',
  linkedin: 'https://www.linkedin.com/in/maaannoj/',
  instagram: 'https://www.instagram.com/mannersmakethmanoj/',
  x: 'https://x.com/maaannoj',
  github: 'https://github.com/Maaannoj',
  steam: 'https://steamcommunity.com/id/repulsionsyke/',
  discord: 'repulsionstreams',   // a username, not a link: the chip copies it
  resumePdf: 'assets/Manoj-Pawar-Resume.pdf',
  links: {
    '1440':   { primary: 'https://maaannoj.github.io/1440/?demo', secondary: 'https://github.com/Maaannoj/1440' },  // demo mode uses fake data
    phantom:  {},  // no public download yet: the page offers a demo by email
    lumiere:  { primary: '', secondary: '' },  // primary: APK download
    mafia:    {},  // no public download: the page offers a demo by email
    filthy:   {},  // no public download: the page offers a demo by email
    fintrack: { primary: '', secondary: '' },  // primary: live app link, secondary: code (only if the repo is public)
    helm:     { primary: '', secondary: '' }
  }
};

/* ---------- device frames ---------- */
const dev = {
  phone: (ui, cls = '') => `<div class="dev phone ${cls}"><div class="scr"><div class="ui">${ui}</div></div></div>`,
  tv: (ui, cls = '') => `<div class="dev tv ${cls}"><div class="scr"><div class="ui">${ui}</div></div></div>`,
  shot: (s, cls = '') => `<div class="dev phone shot ${cls}" style="--bar:${s.bar};--bink:${s.ink || '#fff'}"><div class="scr"><div class="sbar"><b>9:41</b><span><i></i><i></i><i></i></span></div><img src="${s.img}" alt="${s.alt || ''}" loading="lazy" decoding="async"></div></div>`,
  tvshot: (s, cls = '') => `<div class="dev tv shot ${cls}"><div class="scr"><img src="${s.img}" alt="${s.alt || ''}" loading="lazy" decoding="async"></div></div>`,
  winshot: (s, cls = '') => `<div class="dev win shot ${cls}"><div class="wbar"><b>${s.title || ''}</b><span class="mn"></span><span class="mx"></span><span class="cl"></span></div><div class="scr" style="aspect-ratio:${s.ar || '16/10'}"><img src="${s.img}" alt="${s.alt || ''}" loading="lazy" decoding="async"></div></div>`,
  win: (ui, title, cls = '') => `<div class="dev win ${cls}"><div class="wbar"><b>${title}</b><span class="mn"></span><span class="mx"></span><span class="cl"></span></div><div class="scr"><div class="ui">${ui}</div></div></div>`
};

/* ---------- projects ---------- */
window.PROJECTS = [
  {
    id: '1440', name: '1440', kind: 'phone',
    color: '#E8263A', ink: '#0B0B0D', accent: '#0B0B0D',
    line: 'A habit tracker that treats every day like a game you can lose.',
    short: 'Habit tracker for iPhone',
    meta: [['Built for', 'Me, and friends I invite'], ['Runs on', 'iPhone, from the home screen'], ['Made with', 'Claude, Supabase, GitHub Pages'], ['Status', 'Live']],
    actions: [['primary', 'Try the demo'], ['secondary', 'View the code']],
    why: 'I wanted to get healthier, and every habit app I tried was too polite. Miss a day and nothing happens. I wanted the opposite: a strict app where anything not ticked by midnight counts as a miss, forever.',
    how: 'I don\'t own a Mac, so an App Store app was out. Claude and I built it as a web app that installs from Safari and runs full screen. The rules live in the database, so nobody, including me, can quietly tick yesterday. The first version was calm and minimal and I was bored of it in a week, so it became a game. Then ten games.',
    features: [
      ['The day as a dial', '1,440 minutes counting down to midnight. Quests fill the ring as you tick them off.', 0],
      ['No cheating', 'Only today can be ticked. Once midnight passes, a miss is sealed for good, and the log shows every day exactly as it went.', 1],
      ['Quests your way', 'Tick it, count it, time it or avoid it. Every quest pays XP and keeps its own streak.', 2],
      ['Ranks and shields', 'Climb from Rookie to Legend. Seven perfect days earn a shield that saves one bad day.', 4],
      ['Ten worlds', 'Cyberpunk, Pixel Quest, Bloom, Deep Sea and six more, each with its own art, words and live-generated music.', 5],
      ['A board for friends', 'A weekly and all-time leaderboard that shows only name, level and XP, worked out from real ticks so nobody can fake it.', 3]
    ],
    next: ['Getting more friends on the board. Each starts with an empty list and a short tutorial.'],
    screens: [
      { kind: 'phone', img: 'assets/shots/1440-today.jpg', bar: '#1b0408', alt: '1440 Today screen: a red dial showing minutes left in the day' },
      { kind: 'phone', img: 'assets/shots/1440-log.jpg', bar: '#200509', alt: '1440 Log: a month calendar of perfect and missed days' },
      { kind: 'phone', img: 'assets/shots/1440-quests.jpg', bar: '#210509', alt: '1440 Quests list with completion rates' },
      { kind: 'phone', img: 'assets/shots/1440-board.jpg', bar: '#210509', alt: '1440 weekly leaderboard' },
      { kind: 'phone', img: 'assets/shots/1440-me.jpg', bar: '#210509', alt: '1440 profile with rank and streak shields' },
      { kind: 'phone', img: 'assets/shots/1440-pixel.jpg', bar: '#0e1033', alt: '1440 in the Pixel Quest world' },
      { kind: 'phone', img: 'assets/shots/1440-bloom.jpg', bar: '#ffe1e9', ink: '#111', alt: '1440 in the Bloom world' }
    ],
    screenNames: ['Today', 'Log', 'Quests', 'Board', 'Me', 'Pixel Quest world', 'Bloom world']
  },
  {
    id: 'phantom', name: 'Phantom', kind: 'phone',
    color: '#141414', ink: '#F2F2F2', accent: '#E50914',
    line: 'My whole PC, controlled from my phone. From the couch, the bed, or another room.',
    short: 'PC remote for iPhone and Windows',
    meta: [['Built for', 'Me and my two flatmates'], ['Runs on', 'Windows app plus an iPhone remote'], ['Made with', 'Claude, Electron'], ['Status', 'In use at home']],
    actions: [['mail', 'Ask for a demo']],
    why: 'I watch films on my PC from across the room and got tired of walking over to pause. So I built a desktop app with a remote on my phone. Then I wanted the whole PC, not just the player.',
    how: 'The first version only controlled playback. Version 2 took over the whole PC, and then I cut it back hard: five themes, scenes, voice control and an apps page all went. What stayed is a minimal black-and-red remote with short, plain labels. The name stands for the three of us in the flat. It isn\'t public yet, so ask me for a demo.',
    features: [
      ['A real keyboard', 'Type into any app with Ctrl, Alt, Shift and Win, arrows and function keys, plus one-tap shortcuts like Alt+Tab and Task Manager.', 0],
      ['Everything else, one tap away', 'Open windows, screenshots, screen recording, files and clipboard both ways, a sleep timer and a panic button.', 1],
      ['Media and volume', 'Play, pause and skip whatever is playing, and set the PC volume from the couch.', 2],
      ['Power from bed', 'Lock, sleep, restart or shut down. Each one is hold-to-confirm, so nothing happens by accident.', 3],
      ['The screen is a trackpad', 'Under every sheet, the whole phone is a trackpad with gestures. Keyboard, Live screen, Media and More sit along the bottom.', 4],
      ['Pairs with a QR code or PIN', 'Phantom lives in the Windows tray. Scan its code or type its four-digit PIN once, and the phone is paired.', 6]
    ],
    next: ['Wake the PC from the phone', 'Face ID to unlock', 'Use it from anywhere, not just home Wi-Fi', 'An Android remote for my flatmate, with alerts when his PC turns on'],
    screens: [
      { kind: 'phone', img: 'assets/shots/phantom-keys.jpg', bar: '#000', alt: 'Phantom keyboard with modifier keys and shortcuts' },
      { kind: 'phone', img: 'assets/shots/phantom-more.jpg', bar: '#000', alt: 'Phantom More menu: windows, screenshot, record, files, clipboard, power' },
      { kind: 'phone', img: 'assets/shots/phantom-media.jpg', bar: '#000', alt: 'Phantom media controls and PC volume slider' },
      { kind: 'phone', img: 'assets/shots/phantom-power.jpg', bar: '#000', alt: 'Phantom power menu: lock, sleep, restart, shut down' },
      { kind: 'phone', img: 'assets/shots/phantom-trackpad.jpg', bar: '#000', alt: 'Phantom remote: a full-screen trackpad with a tab bar' },
      { kind: 'phone', img: 'assets/shots/phantom-pair.jpg', bar: '#000', alt: 'Phantom pairing: enter the PIN from your PC' },
      { kind: 'win', img: 'assets/shots/phantom-pc.jpg', title: 'Phantom', ar: '1600/836', alt: 'Phantom on Windows: pairing QR code, PIN and paired phones' }
    ],
    screenNames: ['Keyboard', 'More', 'Media', 'Power', 'Trackpad', 'Pairing', 'Windows app']
  },
  {
    id: 'fintrack', name: 'FinTrack', kind: 'phone',
    color: '#2E6B57', ink: '#F2F0E6', accent: '#F2F0E6',
    line: 'Where my money goes each month, without linking a bank account.',
    short: 'Expense tracker for phone and laptop',
    meta: [['Built for', 'Me, and anyone with an account'], ['Runs on', 'Any browser, phone or laptop'], ['Made with', 'Claude, Next.js, Postgres, Vercel'], ['Status', 'In use']],
    actions: [['primary', 'Open FinTrack'], ['secondary', 'View the code']],
    why: 'I wanted one calm place to see where my money goes each month, without giving an app my bank login or paying for one.',
    how: 'It\'s a real website with accounts. Claude and I built it on Next.js with a Postgres database, hosted on Vercel. You type in what you spend and earn, and it never touches a bank. It grew round by round: a calendar that shades each day by spend, an envelope budget planner, net worth, CSV import, bulk delete and a currency converter.',
    features: [
      ['The month at a glance', 'Spent, income, net and savings rate up top, with a budget bar that shows what\'s left.', 0],
      ['Every day on a calendar', 'Each day is shaded by how much went out. Tap one to see it and add to it.', 3],
      ['Charts you choose', 'A donut and bars for where it went. You pick which charts sit on your home screen.', 1],
      ['Honest stats', 'Twelve months of spent against earned, month over month, daily average and savings rate.', 4],
      ['Record in seconds', 'Amount, date and category, or import a whole bank statement as a CSV file.', 2],
      ['Phone or laptop, light or dark', 'One account on every device, in a light or dark theme.', 6]
    ],
    next: [],
    galNote: 'Real screens from the app, running with a made-up account.',
    screens: [
      { kind: 'phone', img: 'assets/shots/fintrack-dash.jpg', bar: '#edefe7', ink: '#16201b', alt: 'FinTrack home: spent, income, net and savings rate for the month' },
      { kind: 'phone', img: 'assets/shots/fintrack-charts.jpg', bar: '#141c1a', alt: 'FinTrack charts in dark mode: where the money went' },
      { kind: 'phone', img: 'assets/shots/fintrack-tx.jpg', bar: '#e9ece5', ink: '#16201b', alt: 'FinTrack Record screen: add an expense or income' },
      { kind: 'phone', img: 'assets/shots/fintrack-cal.jpg', bar: '#edeee7', ink: '#16201b', alt: 'FinTrack calendar with each day shaded by spend' },
      { kind: 'phone', img: 'assets/shots/fintrack-stats.jpg', bar: '#0d1412', alt: 'FinTrack insights in dark mode' },
      { kind: 'phone', img: 'assets/shots/fintrack-stats2.jpg', bar: '#f3f4ef', ink: '#16201b', alt: 'FinTrack spending by category' },
      { kind: 'win', img: 'assets/shots/fintrack-desk-dash.jpg', title: 'FinTrack', ar: '16/10', alt: 'FinTrack on a laptop: the monthly dashboard' },
      { kind: 'win', img: 'assets/shots/fintrack-desk-stats.jpg', title: 'FinTrack', ar: '16/10', alt: 'FinTrack on a laptop: insights in dark mode' }
    ],
    screenNames: ['Home', 'Charts', 'Record', 'Calendar', 'Insights', 'By category', 'Laptop', 'Laptop, dark']
  },
  {
    id: 'lumiere', name: 'Lumiere', kind: 'tv',
    color: '#F0D9A8', ink: '#2A1C0C', accent: '#2A1C0C',
    line: 'A home screen for a ₹7,000 projector that shipped full of ads.',
    short: 'Android TV home screen',
    meta: [['Built for', 'My projector'], ['Runs on', 'Android 13 projectors, and a Fire TV Stick'], ['Made with', 'Claude, Java'], ['Status', 'Live on my projector']],
    actions: [['primary', 'Download the APK'], ['secondary', 'Install guide']],
    why: 'I bought a budget projector and the stock home screen was mostly ads and apps I\'d never open. The firmware wouldn\'t even let me pick a different home screen. I wanted it to feel like an Apple TV: quiet, big type, only what I use.',
    how: 'Claude built a custom launcher in a style we called Spotlight: black screens that glow in the colour of whatever app is selected. The projector blocks third-party home screens, so we got around it with an accessibility service that brings Lumiere back whenever the stock launcher appears, set up over wireless ADB from my laptop.',
    features: [
      ['Spotlight', 'Black screens that glow in the colour of the app in focus, with big type, a clock and only the apps I use.', 0],
      ['Live football', 'Scores from the top five European leagues, my teams first, with a pop-up the moment someone scores.', 1],
      ['Every app, one grid', 'All Apps shows everything installed. Hold OK on a tile to pin it to Home, move it or uninstall it.', 2],
      ['Light, dark or auto', 'Auto turns light at sunrise and dark at sunset. Settings for Wi-Fi, sound, clock and more sit in one list.', 3],
      ['What\'s trending', 'Hover over Netflix, Prime, Hotstar or YouTube to see what\'s popular there, with trailers.', 4],
      ['Party games', 'Mafia Night runs on it too: the projector hosts, and friends join from their phones.', 2]
    ],
    next: ['More party games, starting with a bluffing trivia game'],
    galNote: 'Redrawn from the app\'s own layout code at 1920 by 1080, with made-up scores. App icons are shown as plain name tiles.',
    screens: [
      { kind: 'tv', img: 'assets/shots/lumiere-home.jpg', alt: 'Lumiere home: Netflix in focus, the screen glowing red' },
      { kind: 'tv', img: 'assets/shots/lumiere-football.jpg', alt: 'Lumiere with Football in focus and a live scores card' },
      { kind: 'tv', img: 'assets/shots/lumiere-apps.jpg', alt: 'Lumiere All Apps grid' },
      { kind: 'tv', img: 'assets/shots/lumiere-settings.jpg', alt: 'Lumiere settings in the light theme' },
      { kind: 'tv', img: 'assets/shots/lumiere-light.jpg', alt: 'Lumiere home in the light theme, YouTube in focus' }
    ],
    screenNames: ['Home', 'Football', 'All Apps', 'Settings', 'Light theme']
  },
  {
    id: 'mafia', name: 'Mafia Night', kind: 'tv',
    color: '#FFC93C', ink: '#120E17', accent: '#120E17',
    line: 'The party game Mafia, run by my projector. Everyone\'s phone is their secret card.',
    short: 'Party game for a projector and phones',
    meta: [['Built for', 'Game nights at home'], ['Runs on', 'My Android projector, plus everyone\'s phones'], ['Made with', 'Claude, HTML, a tiny Android server'], ['Status', 'Played at home']],
    actions: [['mail', 'Ask for a demo']],
    why: 'Mafia with paper chits is slow, and whoever narrates has to hold every secret in their head. I wanted the projector to run the whole game: deal the roles, run the night, count the votes and tell the story.',
    how: 'It runs inside Lumiere on the projector, which also serves a small web page to the phones. The big screen is the host: it keeps the rules, the timers and the narration. Each edition (India, London, Chicago, Paris, Tokyo) has its own roles, looks and soundtrack, and the host picks mild or graphic stories before the game starts.',
    features: [
      ['Scan to play', 'Friends scan the code on the wall, pick a look and a name, and they\'re in. Five to fifteen players.', 0],
      ['A secret role card', 'Press and hold to see your role, once: Gangster, Doctor, Inspector, Joker or Citizen.', 7],
      ['Night on the big screen', 'The city sleeps while the Gangsters, Doctor and Inspector act in secret on their phones.', 2],
      ['The Inspector\'s report', 'Check one player each night and find out if they\'re a Gangster.', 9],
      ['Every vote is public', 'Votes land live on the wall, and you can change yours until the last one is in.', 3],
      ['Awards at the end', 'Who was who, plus awards like Sharpest eye, Best liar and Guardian angel.', 4]
    ],
    next: [],
    galNote: 'Real screens from a test game with made-up players, on mild stories.',
    screens: [
      { kind: 'tv', img: 'assets/shots/mafia-lobby.jpg', alt: 'Mafia Night lobby on the projector, with players and a QR code to join' },
      { kind: 'tv', img: 'assets/shots/mafia-roles.jpg', alt: 'Check your phone: players look at their secret roles' },
      { kind: 'tv', img: 'assets/shots/mafia-night.jpg', alt: 'Night 1 on the projector while players act on their phones' },
      { kind: 'tv', img: 'assets/shots/mafia-vote.jpg', alt: 'The public vote, with a live feed of who voted for whom' },
      { kind: 'tv', img: 'assets/shots/mafia-end.jpg', alt: 'The city wins, with every role revealed and end-of-game awards' },
      { kind: 'tv', img: 'assets/shots/mafia-day.jpg', alt: 'Day 1 discussion with the vote count' },
      { kind: 'phone', img: 'assets/shots/mafia-ph-join.jpg', bar: '#120e17', alt: 'Joining on a phone: pick a look and a name' },
      { kind: 'phone', img: 'assets/shots/mafia-ph-roles.jpg', bar: '#120e17', alt: 'Your role: press and hold to look' },
      { kind: 'phone', img: 'assets/shots/mafia-ph-night-pick.jpg', bar: '#0b1030', alt: 'The Inspector picks who to check' },
      { kind: 'phone', img: 'assets/shots/mafia-ph-detective.jpg', bar: '#fefefe', ink: '#120e17', alt: 'The Inspector\'s report: Gangster' },
      { kind: 'phone', img: 'assets/shots/mafia-ph-vote.jpg', bar: '#120e17', alt: 'Voting on the phone' },
      { kind: 'phone', img: 'assets/shots/mafia-ph-end.jpg', bar: '#fed13f', ink: '#120e17', alt: 'You won: the end screen on a phone' }
    ],
    screenNames: ['Lobby', 'Roles', 'Night', 'Vote', 'The end', 'Day', 'Join', 'Your role', 'Night move', 'Inspector\'s report', 'Phone vote', 'You won']
  },
  {
    id: 'filthy', name: 'Filthy Friends', kind: 'tv',
    color: '#FF5C8A', ink: '#111111', accent: '#111111',
    line: 'An adults-only party game. The TV runs it, and phones are just a text box.',
    short: 'Party game for a TV and phones',
    meta: [['Built for', 'Friends, and strangers at parties'], ['Runs on', 'A laptop, a TV and phones on the same Wi-Fi'], ['Made with', 'Claude, Node.js'], ['Status', 'Ready for the next party']],
    actions: [['mail', 'Ask for a demo']],
    why: 'We love Evil Apples, but the answer cards run out and the jokes go stale. I wanted a version where everyone writes their own answer, so every round is new.',
    how: 'Claude and I built it as a small Node.js server with no dependencies that runs on a laptop. The TV shows the prompt, the timer and the reveal, and phones only need a text box and letter buttons. There are over 500 prompts: a friends mode that drops players\' names into them, and a strangers mode that sticks to ones anyone gets.',
    features: [
      ['The TV is the host', 'The prompt, the timer, who has answered and the scores, all on the big screen.', 0],
      ['Write your own answer', 'No answer cards. Type anything, or tap a name to drop a friend into it.', 4],
      ['Anonymous voting', 'Answers show up as A, B, C and D. Vote from your phone, but not for your own.', 1],
      ['The reveal', 'Then the TV shows who wrote what. Most votes takes the round, and the first to six wins.', 2],
      ['A host panel', 'Start, skip, kick, change the mode, timers and win score, and edit every prompt, behind a password.', 7],
      ['Friends or strangers', 'Friends mode uses names and inside jokes. Strangers mode keeps it to prompts anyone gets.', 0]
    ],
    next: [],
    galNote: 'Real screens from a test game. The prompts here are the clean ones.',
    screens: [
      { kind: 'tv', img: 'assets/shots/ff-lobby.jpg', alt: 'Filthy Friends lobby on the TV with the join address' },
      { kind: 'tv', img: 'assets/shots/ff-voting1.jpg', alt: 'Four anonymous answers on the TV' },
      { kind: 'tv', img: 'assets/shots/ff-reveal0.jpg', alt: 'The reveal: who wrote what, with votes and the winning point' },
      { kind: 'tv', img: 'assets/shots/ff-gameover.jpg', alt: 'Game over: Arjun wins' },
      { kind: 'phone', img: 'assets/shots/ff-ph-answer.jpg', bar: '#ffd84d', ink: '#111', alt: 'Writing an answer on the phone, with name chips' },
      { kind: 'phone', img: 'assets/shots/ff-ph-vote.jpg', bar: '#ffd84d', ink: '#111', alt: 'Voting with letter buttons on the phone' },
      { kind: 'phone', img: 'assets/shots/ff-ph-reveal0.jpg', bar: '#ffd84d', ink: '#111', alt: 'You won it, on the phone' },
      { kind: 'phone', img: 'assets/shots/ff-ph-host.jpg', bar: '#ffd84d', ink: '#111', alt: 'The host panel on a phone' }
    ],
    screenNames: ['Lobby', 'Voting', 'Reveal', 'Game over', 'Your answer', 'Your vote', 'You won', 'Host panel']
  },
  {
    id: 'helm', name: 'Helm', kind: 'win',
    color: '#2A2D33', ink: '#ECEDEF', accent: '#7AA2FF',
    line: 'The project tracker I built for my own job: what\'s due, what\'s stuck and who owns it.',
    short: 'Project tracker for a leadership office',
    meta: [['Built for', 'My work in the CTO Office'], ['Runs on', 'One HTML file, synced through OneDrive'], ['Made with', 'Claude'], ['Status', 'In use at work']],
    actions: [['mail', 'Ask for a walkthrough']],
    why: 'My job is keeping a lot of projects moving at once. They lived in decks, mail threads and spreadsheets, and nothing survived the week. I wanted one place that shows what\'s due, what\'s stuck and who owns it.',
    how: 'It started as an Excel workbook, then became a web app in a single HTML file that saves to OneDrive, so it needs no server and no IT ticket. Over a dozen rounds I cut what I didn\'t use, including the whole meetings module, and made every number and tag clickable. It\'s a work tool, so there\'s no public download, and the screens here use made-up projects.',
    features: [
      ['Projects at a glance', 'Every project with its status, owner, category and next due date, on one screen.', 0],
      ['Click anything to filter', 'Click a number, a status or a name and the page filters to it. One Reset clears it.', 0],
      ['What\'s due next', 'A side panel shows tasks due today and tomorrow, with a slider to look further ahead.', 1],
      ['Working days only', 'Due dates skip weekends and holidays automatically.', 2],
      ['Make it yours', 'A Design tab changes colours, fonts and layout with a live preview.', 0]
    ],
    next: ['Claude inside it, drafting updates and chasing owners', 'A Windows app version'],
    screens: [],  // real screenshots go here, for example { kind: 'phone', img: 'assets/shots/phantom-1.jpg', bar: '#000' }
    screenNames: []
  }
];

window.renderPending = (p, cls = '') => {
  const ui = `<div class="pend" style="--pa:${p.accent === p.ink ? p.color : p.accent}"><b class="px">${p.name}</b><span class="px">Real screens loading</span><i class="pend-bar"><i></i></i></div>`;
  return p.kind === 'phone' ? dev.phone(ui, 'pending ' + cls) : p.kind === 'tv' ? dev.tv(ui, 'pending ' + cls) : dev.win(ui, p.name, 'pending ' + cls);
};

window.renderScreen = (s, cls = '') => s.img ? (s.kind === 'tv' ? dev.tvshot(s, cls) : s.kind === 'win' ? dev.winshot(s, cls) : dev.shot(s, cls)) : s.kind === 'phone' ? dev.phone(s.html(), cls) : s.kind === 'tv' ? dev.tv(s.html(), cls) : dev.win(s.html(), s.title || '', cls);

window.GAMES = [
  ['Dangerous Dave', 'The first one. Jump, die, try again, grab the trophy.'],
  ['Miniclip', 'A new game every afternoon. Learn the rules fast.'],
  ['Claw', 'Patience, and knowing where the treasure is hidden.'],
  ['Prince of Persia', 'Timing is everything.'],
  ['GTA', 'An open world. Nobody tells you where to go.'],
  ["Assassin's Creed", 'Climb high first and see the whole map.'],
  ['CS:GO', 'Comms and economy win rounds, not only aim.'],
  ['The Witcher 3', 'Every choice comes back three hours later.'],
  ['Red Dead Redemption 2', 'Detail is the difference between good and unforgettable.'],
  ['Elden Ring', 'You die, you learn the pattern, you go again.']
];

window.XP = [
  { lvl: 'Tutorial', when: '2018 to 2021', role: 'Bachelor of Business Administration', where: 'SRM Institute of Science and Technology, Chennai',
    stats: [], pts: ['Picked business over engineering, on purpose.', 'Joined Olam Information Services straight after graduating.'] },
  { lvl: 'Level 1', when: 'Dec 2021 to Apr 2023', role: 'Analyst, People & Talent Services', where: 'Onboarding, Chennai',
    stats: [[150, '', '+', 'employees onboarded in six months']],
    pts: ['Onboarded 150+ employees in six months and standardised onboarding end to end.', 'Took on compliance-training rollouts alongside onboarding, which led to my promotion.'] },
  { lvl: 'Level 2', when: 'Apr 2023 to Jul 2025', role: 'Analyst (promoted), then Legal Ops', where: 'Compliance, Chennai',
    stats: [[14000, '', '+', 'employees trained in 50+ countries'], [90, '', '%+', 'completion, up from 40%']],
    pts: ['Owned legal-compliance training for 14,000+ employees and raised completion from 40% to over 90%.', 'Automated the weekly compliance report with VBA: one to two hours of work now runs in seconds.', 'Built a live compliance dashboard with AI, by country, region, role and seniority.', 'Won the company-wide Best Trailblazer Award.'] },
  { lvl: 'Level 3', when: 'Jul 2025 to Aug 2026', role: 'Executive, CEO Office', where: 'Key business initiatives, Chennai',
    stats: [[192, '', '', 'CEO action items closed'], [375, 'US$', 'M', 'acquisition supported in due diligence']],
    pts: ['Ran the CEO\'s key business initiatives across 17 leadership forums, closing 192 action items with 60+ owners.', 'Point of contact for Wipro\'s due-diligence data during its US$375M acquisition of Mindsprint.', 'Rebuilt the weekly sales pipeline report as a live AI-built dashboard that\'s presented to the CEO every week.'] },
  { lvl: 'Level 4', when: 'Aug 2026 to now', role: 'Executive, Organization Performance Management', where: 'CTO Office, Bengaluru',
    stats: [[12, '', '', 'recurring leadership reviews I run'], [190, '', '', 'people moved in a reporting redesign']],
    pts: ['Moved at the CEO\'s request to the CTO Office. I run the CTO\'s 12 recurring leadership reviews end to end, and built Helm, the office\'s project tracker.', 'Led the reporting-structure redesign for 13 teams: aligned 3 senior leaders and filed 22 changes with HR in 4 weeks.', 'Built the FY27 new-business margin model and ran the FY27 investment ask for a 1,600-person technology business.'] }
];

window.PROMPTS = [
  ['1440', 'Build me a habit tracker for my iPhone. Anything not ticked by midnight is a miss, forever. Make it feel like a game.'],
  ['phantom', 'I want to control my whole Windows PC from my phone: trackpad, keyboard, live screen and shut down.'],
  ['lumiere', 'Replace my projector\'s home screen. Only my apps, big type, a clock, no ads. It has to work with a TV remote.'],
  ['fintrack', 'A private expense tracker I can open on my phone or laptop. A calendar of what I spent each day, a budget and honest stats. No bank login.'],
  ['mafia', 'Turn my projector into the narrator for Mafia. Phones are secret role cards, the wall runs the night and counts the votes.'],
  ['filthy', 'A party game like Evil Apples, but everyone types their own answer on their phone and the TV runs the rounds.'],
  ['helm', 'One place for all my projects at work: owners, status and due dates that skip weekends.']
];
