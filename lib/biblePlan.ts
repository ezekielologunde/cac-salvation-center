export interface BibleReadingWeek {
  week: number;
  theme: string;
  sun: string;
  mon: string;
  tue: string;
  wed: string;
  thu: string;
}

export const FRIDAY_REFLECTION =
  "Set aside time this Friday to reflect on how God's Word has spoken to you this week.";

/** Hope for Today — the weeks the Salvation Center has released so far.
 *  More weeks are added as they come in from the pulpit. */
export const bibleReadingPlan: BibleReadingWeek[] = [
  {
    week: 21,
    theme: "2 Samuel → Romans 1–4",
    sun: "2 Samuel 13–14; Acts 28",
    mon: "2 Samuel 15–17; Psalms 3, 63; Romans 1",
    tue: "2 Samuel 18–20; Psalm 34; Romans 2",
    wed: "2 Samuel 21–23; Psalm 18; Romans 3",
    thu: "2 Samuel 24; 1 Chronicles 21; Romans 4",
  },
  {
    week: 22,
    theme: "1 Chronicles & 1 Kings → Romans 5–9",
    sun: "1 Chronicles 22–25; Psalm 78; Romans 5",
    mon: "1 Kings 1; 1 Chronicles 26–28; Romans 6",
    tue: "1 Kings 2; 1 Chronicles 29; Romans 7",
    wed: "1 Kings 3; 2 Chronicles 1; Psalm 42; Romans 8",
    thu: "1 Kings 4; Proverbs 1–2; Psalm 43; Romans 9",
  },
  {
    week: 23,
    theme: "Proverbs 3–15 → Romans 10–14",
    sun: "Proverbs 3–5; Romans 10",
    mon: "Proverbs 6–7; Psalm 7; Romans 11",
    tue: "Proverbs 8–10; Psalm 144; Romans 12",
    wed: "Proverbs 11–13; Psalm 8; Romans 13",
    thu: "Proverbs 14–15; Romans 14",
  },
  {
    week: 24,
    theme: "Proverbs 16–28 → Romans 15–16, 1 Thess. 1–3",
    sun: "Proverbs 16–18; Romans 15",
    mon: "Proverbs 19–21; Psalm 40; Romans 16",
    tue: "Proverbs 22–23; Psalm 117; 1 Thessalonians 1",
    wed: "Proverbs 24–25; Psalm 41; 1 Thessalonians 2",
    thu: "Proverbs 26–28; 1 Thessalonians 3",
  },
  {
    week: 25,
    theme: "Proverbs 29–31 & Song of Solomon → 1 & 2 Thess.",
    sun: "Proverbs 29–31; 1 Thessalonians 4",
    mon: "Song of Solomon 1–3; Psalm 72; 1 Thessalonians 5",
    tue: "Song of Solomon 4–6; 2 Thessalonians 1",
    wed: "Song of Solomon 7–8; Psalm 127; 2 Thessalonians 2",
    thu: "1 Kings 5; 2 Chronicles 2; 2 Thessalonians 3",
  },
  {
    week: 26,
    theme: "One Fold, One Shepherd — John 10:16",
    sun: "1 Kings 6; 2 Chronicles 3; 1 Timothy 1",
    mon: "1 Kings 7; 2 Chronicles 4; Psalm 44; 1 Timothy 2",
    tue: "1 Kings 8; Psalm 30; 1 Timothy 3",
    wed: "2 Chronicles 5–7; Psalm 121; 1 Timothy 4",
    thu: "1 Kings 9; 2 Chronicles 8; 1 Timothy 5",
  },
  {
    week: 27,
    theme: "Ecclesiastes → 1 & 2 Timothy",
    sun: "1 Kings 10–11; 2 Chronicles 9; 1 Timothy 6",
    mon: "Ecclesiastes 1–3; Psalm 45; 2 Timothy 1",
    tue: "Ecclesiastes 4–6; Psalm 125; 2 Timothy 2",
    wed: "Ecclesiastes 7–9; Psalm 46; 2 Timothy 3",
    thu: "Ecclesiastes 10–12; 2 Timothy 4",
  },
  {
    week: 28,
    theme: "1 Kings & Chronicles → Titus, Philemon, Jude",
    sun: "1 Kings 12; 2 Chronicles 10–11; Titus 1",
    mon: "1 Kings 13–14; 2 Chronicles 12; Psalm 47; Titus 2",
    tue: "1 Kings 15; 2 Chronicles 13–14; Titus 3",
    wed: "2 Chronicles 15–16; 1 Kings 16; Philemon",
    thu: "1 Kings 17–18; Psalm 119; Jude",
  },
  {
    week: 29,
    theme: "1 & 2 Kings → Matthew 1–5",
    sun: "1 Kings 19–21; 2 Chronicles 17; Psalm 129; Matthew 1",
    mon: "1 Kings 22; 2 Chronicles 18; Matthew 2",
    tue: "2 Chronicles 19–20; 2 Kings 1; Psalm 20; Matthew 3",
    wed: "2 Kings 2–3; Psalm 48; Matthew 4",
    thu: "2 Kings 4–6; Matthew 5",
  },
  {
    week: 30,
    theme: "2 Kings & Joel → Matthew 6–10",
    sun: "2 Kings 7–8; 2 Chronicles 21; Matthew 6",
    mon: "2 Kings 9–10; Psalm 49; Matthew 7",
    tue: "2 Chronicles 22–23; 2 Kings 11; Psalm 131; Matthew 8",
    wed: "2 Chronicles 24; 2 Kings 12; Psalm 50; Matthew 9",
    thu: "Joel; Matthew 10",
  },
  {
    week: 31,
    theme: "Jonah & Amos → Matthew 11–15",
    sun: "Jonah; Matthew 11",
    mon: "2 Kings 13–14; 2 Chronicles 25; Psalm 53; Matthew 12",
    tue: "Amos 1–3; Matthew 13",
    wed: "Amos 4–6; Psalm 55; Matthew 14",
    thu: "Amos 7–9; Matthew 15",
  },
  {
    week: 32,
    theme: "Hosea → Matthew 16–20",
    sun: "Hosea 1–3; Matthew 16",
    mon: "Hosea 4–6; Psalm 58; Matthew 17",
    tue: "Hosea 7–10; Matthew 18",
    wed: "Hosea 11–13; Matthew 19",
    thu: "Hosea 14; 2 Chronicles 26–27; Psalm 61; Matthew 20",
  },
  {
    week: 33,
    theme: "2 Kings, Isaiah & Micah → Matthew 21–25",
    sun: "2 Kings 15–16; Matthew 21",
    mon: "Isaiah 1–3; Psalm 9; Matthew 22",
    tue: "Isaiah 4–6; Matthew 23",
    wed: "Micah 1–4; Psalm 10; Matthew 24",
    thu: "Micah 5–7; Matthew 25",
  },
  {
    week: 34,
    theme: "Isaiah → Matthew 26–28, 1 Corinthians 1–2",
    sun: "Isaiah 7–10; Psalm 22; Matthew 26",
    mon: "Isaiah 11–13; Psalm 118; Matthew 27",
    tue: "Isaiah 14–16; Matthew 28",
    wed: "Isaiah 17–19; Psalm 62; 1 Corinthians 1",
    thu: "Isaiah 20–22; 1 Corinthians 2",
  },
  // Week 35 is missing here -- not supplied when Week 36 was added
  // (2026-09-10). Add it if the reading card for that week turns up.
  {
    week: 36,
    theme: "2 Kings & Isaiah → 1 Corinthians 8–12",
    sun: "2 Chronicles 29–31; 1 Corinthians 8",
    mon: "2 Kings 18–19; 2 Chronicles 32; Psalm 67; 1 Corinthians 9",
    tue: "Isaiah 36–37; Psalm 123; 1 Corinthians 10",
    wed: "2 Kings 20; Isaiah 38–40; Psalm 68; 1 Corinthians 11",
    thu: "Isaiah 41–44; 1 Corinthians 12",
  },
  // Week 37 is missing here -- not supplied when Week 38 was added
  // (2026-09-20). Add it if the reading card for that week turns up.
  {
    week: 38,
    theme: "Isaiah, 2 Kings & Nahum → 2 Corinthians 2–6",
    sun: "Isaiah 64–66; 2 Corinthians 2",
    mon: "2 Kings 21; 2 Chronicles 33; Psalm 71; 2 Corinthians 3",
    tue: "Nahum; Psalm 149; 2 Corinthians 4",
    wed: "2 Kings 22–23; Psalm 73; 2 Corinthians 5",
    thu: "2 Chronicles 34–35; 2 Corinthians 6",
  },
  {
    week: 39,
    theme: "Habakkuk, Zephaniah & Jeremiah → 2 Corinthians 7–11",
    sun: "Habakkuk; 2 Corinthians 7",
    mon: "Zephaniah; Psalm 74; 2 Corinthians 8",
    tue: "Jeremiah 1–4; Psalm 130; 2 Corinthians 9",
    wed: "Jeremiah 5–7; Psalm 75; 2 Corinthians 10",
    thu: "Jeremiah 8–10; 2 Corinthians 11",
  },
  // Week 40 is missing here -- not supplied when Week 41 was added
  // (2026-10-18). Add it if the reading card for that week turns up.
  {
    week: 41,
    theme: "Jeremiah → James 4–5, 1 Peter 1–3",
    sun: "Jeremiah 27–29, 24; James 4",
    mon: "Jeremiah 37, 21, 34; Psalm 79; James 5",
    tue: "Jeremiah 30–33; 1 Peter 1",
    wed: "Jeremiah 38–39, 52; 1 Peter 2–3",
    thu: "2 Kings 24–25; 2 Chronicles 36; Psalm 126",
  },
  {
    week: 42,
    theme: "Lamentations, Obadiah & Jeremiah → 1–2 Peter",
    sun: "Lamentations; 1 Peter 4",
    mon: "Obadiah; Jeremiah 40–42; Psalms 137, 147; 1 Peter 4–5",
    tue: "Jeremiah 43–44, 46; 2 Peter 1",
    wed: "Jeremiah 47–49; Psalm 80; 2 Peter 2",
    thu: "Jeremiah 50–51; 2 Peter 3",
  },
  {
    week: 43,
    theme: "Ezekiel 1–15 → John 1–5",
    sun: "Ezekiel 1–3; John 1",
    mon: "Ezekiel 4–6; Psalm 82; John 2",
    tue: "Ezekiel 7–9; John 3",
    wed: "Ezekiel 10–12; Psalm 83; John 4",
    thu: "Ezekiel 13–15; Psalm 136; John 5",
  },
  {
    week: 44,
    theme: "Ezekiel 16–30 → John 6–10",
    sun: "Ezekiel 16–18; John 6",
    mon: "Ezekiel 19–21; Psalm 84; John 7",
    tue: "Ezekiel 22–24; Psalm 134; John 8",
    wed: "Ezekiel 25–27; Psalm 85; John 9",
    thu: "Ezekiel 28–30; John 10",
  },
  {
    week: 45,
    theme: "Ezekiel 31–45 → John 11–15",
    sun: "Ezekiel 31–33; John 11",
    mon: "Ezekiel 34–36; Psalm 86; John 12",
    tue: "Ezekiel 37–39; Psalm 87; John 13",
    wed: "Ezekiel 40–42; John 14",
    thu: "Ezekiel 43–45; Psalm 135; John 15",
  },
  {
    week: 48,
    theme: "Zechariah, Ezra & Esther → 1–3 John, Revelation 1–2",
    sun: "Zechariah 9–11; 1 John 5",
    mon: "Zechariah 12–14; Psalm 94; 2 John",
    tue: "Ezra 5–6; Psalm 95; 3 John",
    wed: "Esther 1–3; Psalm 139; Revelation 1",
    thu: "Esther 4–6; Revelation 2",
  },
  {
    week: 49,
    theme: "Esther, Ezra & Nehemiah → Revelation 3–7",
    sun: "Esther 7–10; Revelation 3",
    mon: "Ezra 7–10; Psalm 97; Revelation 4",
    tue: "Nehemiah 1–3; Revelation 5",
    wed: "Nehemiah 4–6; Psalm 98; Revelation 6",
    thu: "Nehemiah 7–9; Psalm 140; Revelation 7",
  },
];
