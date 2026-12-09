/* All page copy lives here. */
window.CONTENT = {
  /* live leaderboard (Supabase project; the publishable key is meant to be public, it can only call the three leaderboard functions) */
  lb: { url: "https://muwzimbmknjpvtuoaumh.supabase.co", key: "sb_publishable_G4nfluIGiWdhVZBi9tTEMw_FMn6iu2e" },
  siteUrl: "/",
  shareUrl: "/",   /* every shared message, card and challenge link uses this, whichever address the page is opened from */

  hero: {
    l1: "Sachin Tendulkar",
    l2: "Joins Recykal’s mission",
    l3: "to bring behavioural change",
    l4pre: "for ",
    l4em: "1 Billion People",
    hashtag: "SachinWithRecykal"
  },

  /* Fold 1 oath button. Shortlist; pick one in the Review panel. */
  oathCtaOptions: [
    "Join Sachin’s team",
    "Be one in a billion",
    "Take the field with Sachin",
    "Join Sachin. Join the billion.",
    "Play your part with Sachin",
    "Join Sachin. Start your innings.",
    "Join Sachin. Make it a habit."
  ],
  /* Fold 1 game button. */
  gameCtaOptions: [
    "Warm up with a game",
    "Can you sort it out?",
    "Think you know waste?",
    "Play. Learn. Join.",
    "Game on",
    "60 seconds. Ready?"
  ],
  oathAfterLabel: "You’re in. Share the mission",

  /* YouTube film: paste the link and thumbnail path when ready. */
  video: {
    url: "https://www.instagram.com/reel/DfoUwdWMwob/?hl=en",   /* the Instagram collab reel */
    thumb: "",
    label: "Hear it from Sachin",
    sub: "Sachin’s new innings"
  },

  /* Shown at the top of the oath and the game picker for people who come straight from fold 1. */
  contextLine: "Sachin Tendulkar has joined Recykal’s mission to bring behavioural change for 1 billion people.",

  /* FINAL (from GPT, approved by user 2026-11-06). */
  fold2: {
    eyebrow: "The mission",
    heading: "One Billion People. One Shared Responsibility.",
    body: [
      "India generates 65 million tonnes of waste every year, but only 12 million tonnes are treated.",
      "This gap exists because the stakeholders operate in silos, leading to poor segregation, littering, and lost value."
    ],
    fix: "Fixing source segregation and littering can fundamentally change how the system works.",
    stats: [
      { n: "65", l: "Million MT generated every year" },
      { n: "43", l: "Million MT collected" },
      { n: "12", l: "Million MT treated" },
      { n: "31", l: "Million MT dumped in landfills" }
    ],
    bar: [
      { k: "treated", v: 12, l: "Treated" },
      { k: "landfill", v: 31, l: "Dumped in landfills" },
      { k: "uncollected", v: 22, l: "Never collected" }
    ],
    source: "Figures as used on recykal.com."
  },

  /* FINAL (user's copy, 2026-11-06). */
  fold3: {
    eyebrow: "The fix",
    heading: "Why it’s about behaviour",
    body: [
      "Every day, the way waste is disposed of shapes what happens next. Waste that is carelessly discarded can end up blocking drains, polluting rivers and reaching our streets, while responsibly disposed waste has a better chance of being collected, sorted and recovered.",
      "When responsible disposal becomes an everyday habit, the collective impact can go much further. It can help build cleaner surroundings and a more effective waste-management system."
    ],
    bins: [
      { k: "dry", t: "Dry", e: "Bottles, paper, glass, cans" },
      { k: "wet", t: "Wet", e: "Peels, leftovers, flowers" },
      { k: "haz", t: "Hazardous", e: "Batteries, bulbs, medicines" }
    ],
    binsNote: "Three bins to sort your waste at source."
  },


  oath: {
    eyebrow: "The oath",
    eyebrowJoin: "Join Sachin’s team",
    heading: "Four everyday promises",
    lead: "Small habits, kept by a billion people. Here’s the oath.",
    lines: [
      "I will keep my surroundings clean by disposing of waste responsibly.",
      "I will make waste segregation a habit at home.",
      "I will inspire those around me to make responsible waste choices.",
      "I will recognise and respect the people who help manage our waste."
    ],
    submit: "Take the oath",
    doneTitle: "You’re in",
    doneSub: "Welcome to the billion. Your card is ready."
  },

  /* Text for the older certificate drawing in app.js. The live pledge card is drawn by card.js; this is only its fallback if card.js fails to load. */
  certificate: {
    title: "One in a billion",
    intro: "This certifies that",
    body: "has joined Sachin Tendulkar and Recykal in the mission to bring behavioural change for 1 billion people, with four everyday promises:",
    line: "A new innings. A billion reasons to make a difference."
  },

  /* Share messages (approved). {link} is filled in. "long" goes to WhatsApp, Instagram, LinkedIn, Facebook and the phone share sheet; "short" goes to X.
     Single asterisks are WhatsApp bold; they are stripped for every other platform. */
  share: {
    game: {
      long: "I scored. Now it’s your turn! 🏏\n\nThink you know your waste segregation? Take the *Bin It for Six* challenge and see if you can beat my score.\n\nLet’s see what you’ve got! 👇\n{link}\n\n#SachinWithRecykal",
      short: "Think you can beat my Bin It for Six score? 🏏 Take the challenge 👇 {link} #SachinWithRecykal"
    },
    oath: {
      long: "I’ve taken the oath! 🌱\n\nSmall everyday actions can make a big difference when a billion people make them a habit.\n\nFrom keeping our surroundings clean to responsible waste management and respecting those who manage it, every action counts.\n\nTake the oath, get your badge and pass it on. Let’s make responsible choices a part of everyday life.\n\n*#SachinWithRecykal* ♻️\n\nTake the oath here: {link}",
      short: "I’ve taken the oath 🌱 Take it, get your badge and pass it on. {link} #SachinWithRecykal"
    }
  }
};
