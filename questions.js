/* ============================================================================
   THE 12 QUIZ QUESTIONS
   Each option names its primary archetype (3 points) and a secondary
   archetype (1 point). Every archetype is primary in exactly 4 options and
   secondary in exactly 4 options, and options are shuffled at quiz start.
   ============================================================================ */

const QUESTIONS = [
  {
    "number": 1,
    "kicker": "Monday, 9:04 AM",
    "prompt": "It's Monday morning. Your coworker's first move is:",
    "options": [
      {
        "archetype": "credit-thief",
        "secondary": "hype-politician",
        "text": "Posts a screenshot of last week's win in the big channel: “Proud of what I led!” You did most of it."
      },
      {
        "archetype": "silent-fixer",
        "secondary": "unbothered-minimalist",
        "text": "By 8:40 they've quietly cleared the issue you left open on Friday. No message, no fanfare — it's just fixed."
      },
      {
        "archetype": "hype-politician",
        "secondary": "meeting-hoarder",
        "text": "“Huge energy this week, team! Let's socialize the big picture!” — sent company-wide at 8:58 AM, before anyone's coffee."
      },
      {
        "archetype": "unbothered-minimalist",
        "secondary": "ghost",
        "text": "Declines the 9:30 sync with “Is this a meeting or an email?” — and honestly, they have a point."
      }
    ]
  },
  {
    "number": 2,
    "kicker": "Friday, 3:40 PM",
    "prompt": "A client asks for a last-minute change on Friday afternoon. What happens next?",
    "options": [
      {
        "archetype": "slack-sniper",
        "secondary": "chaos-improviser",
        "text": "4:58 PM: “Quick one 🙃 — can you turn this around before Monday? No pressure!!”"
      },
      {
        "archetype": "chaos-improviser",
        "secondary": "slack-sniper",
        "text": "Already rewrote the whole thing overnight because they “had a vision.” Nobody asked. It looks cool, actually."
      },
      {
        "archetype": "martyr",
        "secondary": "credit-thief",
        "text": "“I'll just stay late and handle it. I always do. Please don't ask how I am.”"
      },
      {
        "archetype": "spreadsheet-guardian",
        "secondary": "silent-fixer",
        "text": "Sends a 14-tab tracker titled FINAL_v7_ACTUALLY_FINAL and asks everyone to log changes by 4:15."
      }
    ]
  },
  {
    "number": 3,
    "kicker": "All-hands",
    "prompt": "Leadership praises your team's big win in the all-hands. Your coworker:",
    "options": [
      {
        "archetype": "credit-thief",
        "secondary": "hype-politician",
        "text": "Replies-all before the applause fades: “Grateful to have led this vision! More soon.”"
      },
      {
        "archetype": "martyr",
        "secondary": "credit-thief",
        "text": "Reminds everyone they worked through lunch for three weeks to make it happen. Twice. In separate channels."
      },
      {
        "archetype": "ghost",
        "secondary": "passive-aggressive-diplomat",
        "text": "Is on the call. Camera off. When pinged for a comment: “Sorry, was on mute — great work, everyone!”"
      },
      {
        "archetype": "hype-politician",
        "secondary": "meeting-hoarder",
        "text": "Drops a nine-slide “momentum recap,” uses the word “synergy” four times, and thanks themself."
      }
    ]
  },
  {
    "number": 4,
    "kicker": "Deadline: tomorrow",
    "prompt": "A project is due tomorrow at 9 AM. Your coworker's contribution right now is:",
    "options": [
      {
        "archetype": "micromanager",
        "secondary": "spreadsheet-guardian",
        "text": "A 9:47 PM check-in: “Just making sure we're aligned — can you send draft v4? And v5? No rush.”"
      },
      {
        "archetype": "passive-aggressive-diplomat",
        "secondary": "martyr",
        "text": "“Per my last email, the deadline was always tomorrow. Happy to help if you're struggling :)”"
      },
      {
        "archetype": "chaos-improviser",
        "secondary": "slack-sniper",
        "text": "Sends the final at 8:12 AM, completely different from the plan, plus a “bold new direction” doc."
      },
      {
        "archetype": "ghost",
        "secondary": "passive-aggressive-diplomat",
        "text": "Has been offline since Tuesday. Their Slack status still says “In a meeting.”"
      }
    ]
  },
  {
    "number": 5,
    "kicker": "One simple question",
    "prompt": "You ask a simple question in the team channel. The reply you get is:",
    "options": [
      {
        "archetype": "passive-aggressive-diplomat",
        "secondary": "martyr",
        "text": "“Per my last message (Tuesday, 11:42 AM), this was already covered in point 3.”"
      },
      {
        "archetype": "slack-sniper",
        "secondary": "chaos-improviser",
        "text": "An instant DM at 5:52 PM: “Hey! Quick thing!” — with no actual question until you answer."
      },
      {
        "archetype": "silent-fixer",
        "secondary": "unbothered-minimalist",
        "text": "A silent edit to the wiki that solves it. No message. It just… works now."
      },
      {
        "archetype": "spreadsheet-guardian",
        "secondary": "silent-fixer",
        "text": "A link to the master sheet, a screenshot of tab 4, and “Please don't rename the headers.”"
      }
    ]
  },
  {
    "number": 6,
    "kicker": "New tool rollout",
    "prompt": "Your team is asked to adopt a new tool. Your coworker's reaction is:",
    "options": [
      {
        "archetype": "spreadsheet-guardian",
        "secondary": "silent-fixer",
        "text": "Builds a 12-tab onboarding tracker before lunch and schedules a training for the training."
      },
      {
        "archetype": "meeting-hoarder",
        "secondary": "micromanager",
        "text": "Books a kickoff, a pre-kickoff, a weekly sync, and a recurring “alignment alignment” meeting."
      },
      {
        "archetype": "unbothered-minimalist",
        "secondary": "ghost",
        "text": "Asks one question: “How much of this is actually mandatory?” Then goes back to work."
      },
      {
        "archetype": "chaos-improviser",
        "secondary": "slack-sniper",
        "text": "Has already replaced it with another tool they found at midnight and wants you to “just try it.”"
      }
    ]
  },
  {
    "number": 7,
    "kicker": "35 minutes in",
    "prompt": "You're 35 minutes into a meeting that could have been an email. Your coworker:",
    "options": [
      {
        "archetype": "meeting-hoarder",
        "secondary": "micromanager",
        "text": "Is thriving. Proposes a follow-up meeting to “go deeper on the parking lot items.”"
      },
      {
        "archetype": "hype-politician",
        "secondary": "meeting-hoarder",
        "text": "Is presenting a slide titled “Where We Are” that recaps the previous meeting. No decision in sight."
      },
      {
        "archetype": "micromanager",
        "secondary": "spreadsheet-guardian",
        "text": "Interrupts to ask where the meeting notes will be stored and who will format them."
      },
      {
        "archetype": "unbothered-minimalist",
        "secondary": "ghost",
        "text": "Mutes themself and types: “It's a yes from me. Can we make this the last one?”"
      }
    ]
  },
  {
    "number": 8,
    "kicker": "Feedback, please",
    "prompt": "You ask three coworkers for feedback on your draft. What comes back?",
    "options": [
      {
        "archetype": "passive-aggressive-diplomat",
        "secondary": "martyr",
        "text": "No direct feedback. A forwarded thread from last month with “See item 4 (below).” The parentheses are doing a lot of work."
      },
      {
        "archetype": "credit-thief",
        "secondary": "hype-politician",
        "text": "No comments in the thread. Your draft shows up in the big meeting — under their name, “polished.”"
      },
      {
        "archetype": "silent-fixer",
        "secondary": "unbothered-minimalist",
        "text": "Sends a clean fix for the broken link and a one-liner: “Tightened the data section. Good to go.”"
      },
      {
        "archetype": "martyr",
        "secondary": "credit-thief",
        "text": "Rewrites the whole draft at 11 PM and replies: “It's fine! I re-did it. Don't worry about me.”"
      }
    ]
  },
  {
    "number": 9,
    "kicker": "“Who's owning this?”",
    "prompt": "The boss asks, “Who is owning this?” Your coworker:",
    "options": [
      {
        "archetype": "micromanager",
        "secondary": "spreadsheet-guardian",
        "text": "Immediately creates a RACI chart, a sub-task for every sentence, and asks you to update it every Friday."
      },
      {
        "archetype": "hype-politician",
        "secondary": "meeting-hoarder",
        "text": "Says “We are!” with both hands, then says “let's take ownership offline” and books a room."
      },
      {
        "archetype": "meeting-hoarder",
        "secondary": "micromanager",
        "text": "Schedules a 60-minute “ownership alignment workshop.” The meeting has a meeting."
      },
      {
        "archetype": "slack-sniper",
        "secondary": "chaos-improviser",
        "text": "Volunteers you right before you can speak: “I think [you] can turn it around by Monday, right?”"
      }
    ]
  },
  {
    "number": 10,
    "kicker": "Friday, 4:30 PM",
    "prompt": "It's Friday, 4:30 PM. Your coworker sends you a message. Which one is it?",
    "options": [
      {
        "archetype": "slack-sniper",
        "secondary": "chaos-improviser",
        "text": "“Quick one before the weekend 🙃 — could you just check this tonight? Shouldn't take long!”"
      },
      {
        "archetype": "passive-aggressive-diplomat",
        "secondary": "martyr",
        "text": "“Not sure if you saw my email from Tuesday. No worries if busy — I'll just note it as missed.”"
      },
      {
        "archetype": "ghost",
        "secondary": "passive-aggressive-diplomat",
        "text": "“Hey! Sorry for the late reply!” — on a message you sent three weeks ago."
      },
      {
        "archetype": "martyr",
        "secondary": "credit-thief",
        "text": "“I'll just do the whole thing this weekend. Again. You enjoy your evening though.”"
      }
    ]
  },
  {
    "number": 11,
    "kicker": "Something broke at 11 PM",
    "prompt": "Something breaks on a shared project overnight. In the morning, your coworker:",
    "options": [
      {
        "archetype": "chaos-improviser",
        "secondary": "slack-sniper",
        "text": "Says, “Honestly, I think my workaround is better anyway,” and ships it unannounced."
      },
      {
        "archetype": "silent-fixer",
        "secondary": "unbothered-minimalist",
        "text": "Fixed it at 11:40 PM. Mentioned nothing. Left a one-line commit note."
      },
      {
        "archetype": "spreadsheet-guardian",
        "secondary": "silent-fixer",
        "text": "Has already rebuilt the file with a new protection rule and a note titled “Lessons Learned (For Some).”"
      },
      {
        "archetype": "micromanager",
        "secondary": "spreadsheet-guardian",
        "text": "Asks for a timeline of exactly when you checked the file, and whether you told them before you touched it."
      }
    ]
  },
  {
    "number": 12,
    "kicker": "Kickoff",
    "prompt": "A new project kicks off. Your coworker's first contribution is:",
    "options": [
      {
        "archetype": "meeting-hoarder",
        "secondary": "micromanager",
        "text": "A calendar invite titled “Kickoff (pre-alignment)” with a 45-minute agenda item called “Misc.”"
      },
      {
        "archetype": "unbothered-minimalist",
        "secondary": "ghost",
        "text": "One question: “What does done look like, and when's the first check-in?” Then silence until it's done."
      },
      {
        "archetype": "credit-thief",
        "secondary": "hype-politician",
        "text": "Reserves the best meeting title and the speaking slot before anyone knows what the project is."
      },
      {
        "archetype": "ghost",
        "secondary": "passive-aggressive-diplomat",
        "text": "…appears on the invite three days after the kickoff. Their camera is off. It's still off."
      }
    ]
  }
];

/* Expose to the scoring tests (QuickJS) as well as the browser. */
if (typeof globalThis !== "undefined") { globalThis.QUESTIONS = QUESTIONS; }
