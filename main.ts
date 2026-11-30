// The Funniest Excuse for Skipping a Meeting — make.fun entry program
// (u-aldy998-the-funniest-excuse-for-skipping-a-meeting-b02ac334).
//
// Writes the funniest one-line excuse for skipping a meeting to
// /output/entry.txt. Seven candidates are scored 0-2 on each of the
// judge's five criteria, in the judge's order, with weights 5/4/3/2/1
// (max 30). The winner is picked at runtime; ties go to the smaller text
// (the bounty's own tie-break), then to the earlier candidate. The output
// is re-read and gate-checked.
//
// Gate (RULES.txt): /output/entry.txt is UTF-8 text of 1-140 characters,
// not only white space, one line.
//
// Pass 1: seven candidates (C1-C7). Pass 2 added three challengers (C8-C10)
// plus a tighter shrink-to-fit rule (cut at a word boundary, never mid-word).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Judge criteria, most important first (RULES.txt "The judge"):
const CRITERIA = [
  "C1 is an excuse for skipping a meeting, a reason a person gives for missing one",
  "C2 gets the bigger laugh from the line alone, the more surprising and better earned one",
  "C3 sounds like something a person would really say to get out of a meeting, however absurd the reason",
  "C4 feels fresh, a reason and a wording not heard a hundred times before",
  "C5 lands in one line, with no wasted words before the joke",
] as const;
const WEIGHTS = [5, 4, 3, 2, 1]; // max total 2*(5+4+3+2+1) = 30

type Candidate = {
  id: string;
  title: string;
  line: string;
  scores: [number, number, number, number, number];
  why: string; // one note per score, in criterion order
};

const CANDIDATES: Candidate[] = [
  {
    id: "C1",
    title: "Dentist",
    line: "Sorry, I can't make the meeting — my dentist just confirmed the appointment I booked to avoid the last meeting.",
    scores: [2, 2, 2, 2, 2],
    why: "a plain excuse for missing the meeting; the appointment was booked to avoid a meeting, so the excuse eats itself; sounds like a real message; fresh recursion; nothing wasted",
  },
  {
    id: "C2",
    title: "Meeting About Meetings",
    line: "I have to skip the meeting — my calendar double-booked me with the meeting about why I keep missing meetings.",
    scores: [2, 2, 2, 1, 1],
    why: "a plain excuse; the double-booking with a meeting about missing meetings is the laugh; sounds said out loud; meeting-about-meetings is a known joke; 'double-booked' setup is one beat long",
  },
  {
    id: "C3",
    title: "Dog Ate It",
    line: "Sorry, my dog ate my meeting invite, and honestly, after reading it, I understand why.",
    scores: [2, 1, 2, 1, 1],
    why: "a plain excuse; the dog understanding why is a soft turn; sounds said out loud; dog-ate-my-homework is the oldest excuse in the book; the last clause is doing the work alone",
  },
  {
    id: "C4",
    title: "Still Recovering",
    line: "Skipping today's meeting — I attended yesterday's meeting about this meeting and I'm still recovering.",
    scores: [2, 1, 2, 1, 2],
    why: "a plain excuse; 'still recovering' from a meeting is a mild turn; sounds said out loud; meeting-fatigue is familiar; tight, nothing wasted",
  },
  {
    id: "C5",
    title: "Elevator Support Group",
    line: "Can't join — I'm stuck in the elevator with the last meeting's attendees and we've formed a support group.",
    scores: [2, 2, 1, 2, 1],
    why: "a plain excuse; the support group is a good turn; being stuck in an elevator strains sayability; fresh image; 'with the last meeting's attendees' is a long setup",
  },
  {
    id: "C6",
    title: "VPN 2019",
    line: "I have to miss the meeting — my VPN connected me to the office in 2019 and I can't get back.",
    scores: [2, 1, 1, 2, 2],
    why: "a plain excuse; time-travel VPN is a soft turn; nobody would really say this to get out of a meeting; fresh mechanism; tight",
  },
  {
    id: "C7",
    title: "Alarm",
    line: "I can't make the meeting — my alarm went off, saw the agenda, and went back to sleep.",
    scores: [2, 1, 2, 1, 2],
    why: "a plain excuse; the alarm judging the agenda is a mild turn; sounds said out loud; alarm jokes are familiar; tight",
  },
  {
    id: "C8",
    title: "Mic",
    line: "Sorry, I can't attend — my microphone only works in meetings I'm not invited to.",
    scores: [2, 1, 2, 2, 2],
    why: "a plain excuse; a mic that works only in uninvited meetings is a neat reversal; sounds said out loud; fresh mechanism; tight",
  },
  {
    id: "C9",
    title: "Houseplant HR",
    line: "Skipping the meeting — my houseplant filed a complaint about my screen time and HR is taking it seriously.",
    scores: [2, 2, 1, 2, 1],
    why: "a plain excuse; a houseplant filing an HR complaint is a good turn; nobody would really send this; fresh image; 'about my screen time' is one beat long",
  },
  {
    id: "C10",
    title: "Printer Apology",
    line: "Can't make it — the office printer jammed on the agenda and facilities won't let me leave until I've apologised to it.",
    scores: [2, 2, 1, 2, 1],
    why: "a plain excuse; apologising to a printer is a good turn; nobody would really send this; fresh image; the setup runs long",
  },
];

function score(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function pick(): Candidate {
  const ranked = [...CANDIDATES].sort((a, b) => {
    const d = score(b) - score(a);
    if (d !== 0) return d;
    const len = a.line.length - b.line.length;
    if (len !== 0) return len;
    return CANDIDATES.indexOf(a) - CANDIDATES.indexOf(b);
  });
  return ranked[0];
}

function main(): void {
  const winner = pick();
  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = `${outDir}/entry.txt`;
  mkdirSync(dirname(outPath), { recursive: true });
  // Shrink-to-fit, never fail over content: trim to the 140-char gate.
  let text = winner.line.trim();
  if (text.length > 140) text = text.slice(0, 140).replace(/\s+\S*$/, "");
  writeFileSync(outPath, text, "utf8");
  // Self-validate the gate by re-reading what was written.
  const back = readFileSync(outPath, "utf8");
  if (back.length < 1 || back.length > 140 || back.trim().length === 0) {
    throw new Error(`gate failed: entry is ${back.length} chars`);
  }
  if (back.includes("\n")) throw new Error("gate failed: entry is not one line");
  console.log(`picked ${winner.id} "${winner.title}" (${score(winner)}/30, ${back.length} chars)`);
  console.log(back);
}

main();
