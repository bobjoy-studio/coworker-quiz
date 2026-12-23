/* ============================================================================
   THE 12 COWORKER ARCHETYPES
   Each archetype carries the copy used on the free quiz site.
   traits are on a 1-5 scale across four axes: control, visibility, tempo,
   directness (see TRAIT_AXES in app.js). danger runs 1-5.
   Edit the text freely -- the scoring code only reads ids, traits, danger.
   ============================================================================ */

const ARCHETYPES = [
  {
    "id": "credit-thief",
    "name": "The Credit Thief",
    "shortName": "Credit Thief",
    "monogram": "CT",
    "emoji": "🏆",
    "accent": "#C8455A",
    "danger": 4,
    "tagline": "Your idea. Their slide deck.",
    "quote": "As I shared with leadership earlier this week...",
    "traits": {
      "control": 3,
      "visibility": 5,
      "tempo": 4,
      "directness": 3
    },
    "hiddenMotivation": "Being visible equals being safe. If their name is on the work, they believe they cannot be cut.",
    "biggestTrigger": "Being asked “who actually did this?” in front of other people.",
    "goldenRule": "Put your name on the artifact before the meeting, not after. Ownership starts in the doc.",
    "paidTeaser": "The exact 3-line Slack DM that reclaims credit without ever saying the word “credit.”",
    "previewLine": "Hey [Name] — saw the Q3 deck. Slide 4 should credit the pricing analysis to me, since I ran it and built the model. Can you add “analysis by [Your Name]” before it goes to leadership? Happy to send the source doc.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The paper-trail email (cc: your manager)"
      },
      {
        "channel": "Live meeting line",
        "label": "The live flag in the meeting"
      }
    ]
  },
  {
    "id": "micromanager",
    "name": "The Micromanager",
    "shortName": "Micromanager",
    "monogram": "MM",
    "emoji": "🔬",
    "accent": "#A86208",
    "danger": 4,
    "tagline": "Just checking in. And in. And in again.",
    "quote": "Quick pulse check — where does this stand? No rush, just need it in 10.",
    "traits": {
      "control": 5,
      "visibility": 4,
      "tempo": 4,
      "directness": 4
    },
    "hiddenMotivation": "If they cannot control the output, they cannot feel safe. Control is their anxiety management.",
    "biggestTrigger": "Not being CC'd, or finding out a decision was made without them in the room.",
    "goldenRule": "Send the update before they ask for it. A predictable two-line status buys more freedom than any pushback.",
    "paidTeaser": "The “proactive update” template that cuts check-in pings in half.",
    "previewLine": "Hi [Name] — quick status so you don't have to chase: [item 1] is done, [item 2] is in progress and lands Thursday 3 PM, and the only open decision is [X]. I'll send the next update Friday morning unless something changes. Flag me earlier if you'd rather adjust the plan.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The weekly status template (Tues + Thu)"
      },
      {
        "channel": "Live meeting line",
        "label": "Offering a standing two-line update"
      }
    ]
  },
  {
    "id": "meeting-hoarder",
    "name": "The Meeting Hoarder",
    "shortName": "Meeting Hoarder",
    "monogram": "MH",
    "emoji": "📅",
    "accent": "#2F6690",
    "danger": 3,
    "tagline": "Why send a two-line email when you could book 45 minutes?",
    "quote": "Let's take this offline and set up a quick 30 to align on the alignment.",
    "traits": {
      "control": 4,
      "visibility": 5,
      "tempo": 2,
      "directness": 2
    },
    "hiddenMotivation": "Meetings are where they feel most valuable. A full calendar is proof that they matter.",
    "biggestTrigger": "An empty calendar block, or a decision made in a chat they didn't see.",
    "goldenRule": "Ask for the decision and the owner in writing first. Half their meetings vanish when forced to name what they're for.",
    "paidTeaser": "A polite one-line reply that turns a 45-minute “sync” into a 5-line decision.",
    "previewLine": "Before I accept the 45-minute sync — what decision do we need to land? If it's just an update, I can send a 5-line written summary and save us the block. Happy to meet for 10 minutes if we really need to talk it through.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The update-in-4-lines email"
      },
      {
        "channel": "Live meeting line",
        "label": "The is-there-a-decision line"
      }
    ]
  },
  {
    "id": "ghost",
    "name": "The Ghost",
    "shortName": "Ghost",
    "monogram": "GH",
    "emoji": "👻",
    "accent": "#5F6F84",
    "danger": 2,
    "tagline": "Seen at standup. Believed to exist. Returns in 3–5 business days.",
    "quote": "Sorry for the delay — just seeing this! Will take a look today.",
    "traits": {
      "control": 1,
      "visibility": 1,
      "tempo": 1,
      "directness": 1
    },
    "hiddenMotivation": "Not replying is safer than saying no. Silence protects them from disappointing anyone — including themselves.",
    "biggestTrigger": "A public callout with a deadline and a named owner.",
    "goldenRule": "Put the question and the deadline in the same message, then follow up in a new thread. Never chase a ghost inside a long chain.",
    "paidTeaser": "The two-line nudge that gets a reply without sounding like a parent.",
    "previewLine": "Hi [Name] — I need your answer on [X] by Thursday 12:00 so I can send it to [client/boss]. A yes or no is enough. If I don't hear back by then, I'll go with [Plan A] and let [boss] know it was a one-person call. Can I count on that?",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The decision-needed-by-noon email"
      },
      {
        "channel": "Live meeting line",
        "label": "The settle-it-now meeting line"
      }
    ]
  },
  {
    "id": "slack-sniper",
    "name": "The Slack Sniper",
    "shortName": "Slack Sniper",
    "monogram": "SS",
    "emoji": "🎯",
    "accent": "#C2410C",
    "danger": 5,
    "tagline": "4:58 PM Friday. “Quick question…”",
    "quote": "Hey, quick thing — do you have a sec to turn this around before Monday? No pressure!",
    "traits": {
      "control": 2,
      "visibility": 2,
      "tempo": 5,
      "directness": 4
    },
    "hiddenMotivation": "Last-minute firefighting makes them feel indispensable. Your panic is their proof they're still in the game.",
    "biggestTrigger": "Being told “this could have been sent Monday morning.”",
    "goldenRule": "Never answer a Friday 4:58 PM bomb with a thumbs-up. Reply with a stated next step and a time you choose.",
    "paidTeaser": "The exact Friday 4:58 PM reply that deflects the bomb without a fight.",
    "previewLine": "Got it — I can look at this Monday morning and get it back to you by [time]. I'm offline after 5 today. If it truly can't wait until Monday, tell me now and I'll let [manager] know the current plan will slip.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The response-Monday-morning email"
      },
      {
        "channel": "Live meeting line",
        "label": "The hearing-this-first-time line"
      }
    ]
  },
  {
    "id": "passive-aggressive-diplomat",
    "name": "The Passive-Aggressive Diplomat",
    "shortName": "Passive-Aggressive Diplomat",
    "monogram": "PA",
    "emoji": "✉️",
    "accent": "#7B4EA3",
    "danger": 3,
    "tagline": "Per my last email. Again.",
    "quote": "Per my last email (sent Tuesday at 11:42 AM), I believe this was already addressed.",
    "traits": {
      "control": 2,
      "visibility": 3,
      "tempo": 3,
      "directness": 1
    },
    "hiddenMotivation": "They want to be polite and right at the same time. Conflict without fingerprints.",
    "biggestTrigger": "Being ignored, or being made to look like they were the confused one.",
    "goldenRule": "Answer the content, never the sting. Reply as if their message were perfectly friendly — it leaves them nowhere to escalate.",
    "paidTeaser": "The “kill them with clarity” reply for the next “per my last email.”",
    "previewLine": "Thanks for flagging this. I read your email as asking for [X] by [date] — that's what I'll do. If you meant something else, tell me in one line and I'll adjust.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The confirming-next-steps email"
      },
      {
        "channel": "Live meeting line",
        "label": "The say-it-directly meeting line"
      }
    ]
  },
  {
    "id": "chaos-improviser",
    "name": "The Chaos Improviser",
    "shortName": "Chaos Improviser",
    "monogram": "CI",
    "emoji": "🎲",
    "accent": "#D6336C",
    "danger": 3,
    "tagline": "Great news — I changed the whole plan this morning!",
    "quote": "Okay, hear me out — what if we scrapped it and did something way cooler?",
    "traits": {
      "control": 1,
      "visibility": 3,
      "tempo": 5,
      "directness": 3
    },
    "hiddenMotivation": "Boredom is the enemy and novelty is the drug. They're not trying to make your life hard; they're trying to make Tuesday interesting.",
    "biggestTrigger": "A process that requires them to wait for approval.",
    "goldenRule": "Let them pitch to a time box, not to your deadline. “Love it — write it up for Thursday's check-in” turns chaos into a choice.",
    "paidTeaser": "A friendly reply that parks their “better idea” without crushing their energy.",
    "previewLine": "Love the idea — let's park it properly: write it up in two lines and bring it to Thursday's check-in. For the rest of this week we're finishing [current scope], and I need your part [X] by Wednesday.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The what-we-agreed recap email"
      },
      {
        "channel": "Live meeting line",
        "label": "The hold-that-thought line"
      }
    ]
  },
  {
    "id": "martyr",
    "name": "The Martyr",
    "shortName": "Martyr",
    "monogram": "MT",
    "emoji": "🩹",
    "accent": "#9C6644",
    "danger": 2,
    "tagline": "No, no — I'll just do it myself. Again. It's fine.",
    "quote": "Don't worry about me, I'll stay late. I always do.",
    "traits": {
      "control": 2,
      "visibility": 4,
      "tempo": 3,
      "directness": 1
    },
    "hiddenMotivation": "Being indispensable is how they earn their place. Guilt is their currency, and they are always banking.",
    "biggestTrigger": "Being told to relax, or that someone else can handle it.",
    "goldenRule": "Thank them once, then give them a smaller job with a clear end time. Don't apologize; just close the loop.",
    "paidTeaser": "The one-line boundary that stops you from being drafted into their “fine, I'll do it” spiral.",
    "previewLine": "I saw you took the [task] — thank you, that genuinely helped. Let's keep it small: can you finish just [X] by Thursday, and I'll handle [Y] so you're not stuck doing both? Let me know if that works.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The split-it-fairly email"
      },
      {
        "channel": "Live meeting line",
        "label": "The what-can-I-take-back line"
      }
    ]
  },
  {
    "id": "spreadsheet-guardian",
    "name": "The Spreadsheet Guardian",
    "shortName": "Spreadsheet Guardian",
    "monogram": "SG",
    "emoji": "📊",
    "accent": "#0F766E",
    "danger": 2,
    "tagline": "Do not touch column C. I have a system.",
    "quote": "Who changed the header color? We need to talk about version control.",
    "traits": {
      "control": 5,
      "visibility": 2,
      "tempo": 2,
      "directness": 3
    },
    "hiddenMotivation": "Order equals safety. They are the last line of defense between the team and total chaos — as they'll remind you.",
    "biggestTrigger": "Someone editing the master sheet without a note or a heads-up.",
    "goldenRule": "Give them the first look and a tab of their own. Respect the system and they'll hand you the keys.",
    "paidTeaser": "The “rename a tab, not a war” message that gets you edit access without a lecture.",
    "previewLine": "Hi [Name] — I need to update [rows/tab] on the tracker for [reason]. I don't want to break your formulas: could you give me a tab to call my own, or tell me the right way to edit without touching column C? I'll log what I change in the notes.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The edit-plan email (needs your OK)"
      },
      {
        "channel": "Live meeting line",
        "label": "The right-way-to-update ask"
      }
    ]
  },
  {
    "id": "hype-politician",
    "name": "The Hype Politician",
    "shortName": "Hype Politician",
    "monogram": "HP",
    "emoji": "🎤",
    "accent": "#8C6A12",
    "danger": 3,
    "tagline": "Huge win, team! Let's circle back and socialize the big picture.",
    "quote": "Love the energy! Let's align on the north star and take this off to the side.",
    "traits": {
      "control": 3,
      "visibility": 5,
      "tempo": 4,
      "directness": 3
    },
    "hiddenMotivation": "Perception is reality, and momentum is capital. They need to be in the room where things get announced.",
    "biggestTrigger": "A detailed question that demands a number they don't have.",
    "goldenRule": "Ask for the first step and the date in the meeting. Concrete answers show who's actually carrying it.",
    "paidTeaser": "Three polite questions that turn a 20-minute speech into a decision.",
    "previewLine": "Following up on today's meeting — before we socialize this, what's the first concrete step, who owns it, and by when? I'll put it in the shared notes so we can track it.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The agree-or-correct-by-EOD email"
      },
      {
        "channel": "Live meeting line",
        "label": "The first-deliverable-and-date line"
      }
    ]
  },
  {
    "id": "silent-fixer",
    "name": "The Silent Fixer",
    "shortName": "Silent Fixer",
    "monogram": "SF",
    "emoji": "🔧",
    "accent": "#3F6B4F",
    "danger": 1,
    "tagline": "Fixed it. Don't worry about it. Don't mention it.",
    "quote": "It's already handled. Moving on.",
    "traits": {
      "control": 4,
      "visibility": 1,
      "tempo": 3,
      "directness": 2
    },
    "hiddenMotivation": "Quiet mastery and zero drama. They'd rather fix the problem than talk about it — and they hate being the center of attention.",
    "biggestTrigger": "Being volunteered to explain their work in a big meeting, or asked to “share best practices.”",
    "goldenRule": "Credit them in writing and in the room, briefly. Then protect their focus from meetings they don't need.",
    "paidTeaser": "The note that thanks them without making them present a slide deck about it.",
    "previewLine": "I saw you fixed [issue] — thank you. I'm noting it in the project log so it's on record. Is there anything you need from me to keep that area tidy, or want me to keep you out of the next [meeting]?",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The thank-you on the record (cc: manager)"
      },
      {
        "channel": "Live meeting line",
        "label": "The credit-in-the-room line"
      }
    ]
  },
  {
    "id": "unbothered-minimalist",
    "name": "The Unbothered Minimalist",
    "shortName": "Unbothered Minimalist",
    "monogram": "UM",
    "emoji": "☕",
    "accent": "#6B705C",
    "danger": 1,
    "tagline": "Is this a meeting or an email?",
    "quote": "What's the minimum viable version of this? Actually, do we even need it?",
    "traits": {
      "control": 1,
      "visibility": 1,
      "tempo": 1,
      "directness": 4
    },
    "hiddenMotivation": "Energy is finite. They protect their attention with a blunt “no” and no drama attached.",
    "biggestTrigger": "A vague request with no owner, no deadline, and no chance of being killed.",
    "goldenRule": "Bring them one decision, not a brainstorm. They'll respect you for having done the editing.",
    "paidTeaser": "The one-line ask that gets a straight yes or no — and no silent “later.”",
    "previewLine": "One decision for you: [A or B] — I need your pick by [time] so [X] can move. I've attached the two-line trade-off. No meeting needed unless you want one.",
    "previewChannel": "Slack / Teams DM",
    "lockedTeasers": [
      {
        "channel": "Email",
        "label": "The one-question, one-deadline email"
      },
      {
        "channel": "Live meeting line",
        "label": "The yes-or-no meeting line"
      }
    ]
  }
];

/* Expose to the scoring tests (QuickJS) as well as the browser. */
if (typeof globalThis !== "undefined") { globalThis.ARCHETYPES = ARCHETYPES; }
