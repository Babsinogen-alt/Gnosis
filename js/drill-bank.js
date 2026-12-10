/* Gnosis — Drill question bank.
 *
 * Every question is a short real-life situation with five possible answers. The questions and the
 * explanations are written in our own words; each one names the publication it was checked against
 * and the scriptures that support it, so nothing has to be taken on trust. No text is copied from
 * jw.org — the sources are linked so that the reader can read the official article.
 *
 * HOW TO ADD A QUESTION
 *   1. Add the source it was checked against to SOURCES (if it is not there yet), using a short key.
 *   2. Add an object to QUESTIONS: { id, topic, src, stem, options[5], answer, why, scriptures[] }.
 *      - id must be unique; topic and src must exist in TOPICS / SOURCES.
 *      - options are written in display order; answer is the index (0-4) of the correct one.
 *      - why is plain text; scripture references inside it become links automatically.
 *   3. Run the Drill page — a question that is malformed is skipped and reported in the console.
 */
const DrillBank = (() => {
  const UPDATED = '2026-12-10';

  /* the publications the questions are drawn from */
  const PUBS = {
    bh: {
      title: 'What Does the Bible Really Teach?',
      short: 'Bible Teach',
      kind: 'Book',
      url: 'https://www.jw.org/en/library/books/bible-teach/',
      about: 'A book of 19 chapters that explains the Bible’s basic teachings in plain language, with appendices on subjects such as God’s name, the Trinity, Michael, Babylon the Great and the cross.'
    },
    bhs: {
      title: 'What Can the Bible Teach Us?',
      short: 'Bible Teach Us',
      kind: 'Book',
      url: 'https://www.jw.org/en/library/books/bible-study/',
      about: 'A Bible study book of 19 chapters that teaches the Bible’s basic truths step by step, from God’s purpose for humans to baptism and staying close to God.'
    },
    fg: {
      title: 'Good News From God!',
      short: 'Good News',
      kind: 'Brochure',
      url: 'https://www.jw.org/en/library/brochures/good-news-from-god/',
      about: 'A 15-lesson brochure for people who are learning the Bible from the start. Each lesson answers a common question about God, Jesus, the Kingdom and true worship.'
    },
    it: {
      title: 'Insight on the Scriptures',
      short: 'Insight',
      kind: 'Reference work',
      url: 'https://www.jw.org/en/library/books/Insight-on-the-Scriptures/',
      about: 'A two-volume Bible encyclopedia with entries on Bible words, people, places and subjects, including the original-language background behind them.'
    },
    ijwbq: {
      title: 'Bible Questions Answered',
      short: 'Bible Questions',
      kind: 'Articles on jw.org',
      url: 'https://www.jw.org/en/bible-teachings/questions/',
      about: 'Short articles on jw.org that answer common questions about Bible teachings, each giving the Bible’s answer with supporting verses.'
    },
    ijwfq: {
      title: 'Frequently Asked Questions',
      short: 'FAQ',
      kind: 'Articles on jw.org',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/',
      about: 'Short articles on jw.org about what Jehovah’s Witnesses believe, how their congregations are organized, and how they live.'
    },
    nwt: {
      title: 'New World Translation of the Holy Scriptures (Study Edition)',
      short: 'NWT Study Edition',
      kind: 'Study notes',
      url: 'https://www.jw.org/en/library/bible/study-bible/books/',
      about: 'The Bible translation published by Jehovah’s Witnesses, with study notes, cross-references and a glossary.'
    },
    w: {
      title: 'The Watchtower',
      short: 'Watchtower',
      kind: 'Magazine',
      url: 'https://www.jw.org/en/library/magazines/',
      about: 'The monthly study magazine of Jehovah’s Witnesses, with articles that explain Bible prophecy and Christian living.'
    },
    rr: {
      title: 'Pure Worship of Jehovah—Restored At Last!',
      short: 'Pure Worship',
      kind: 'Book',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102017188',
      about: 'A book that explains the prophecies of Ezekiel, Zechariah and Revelation and how they apply to pure worship today.'
    },
    jw: {
      title: 'About Jehovah’s Witnesses (jw.org)',
      short: 'jw.org',
      kind: 'Pages on jw.org',
      url: 'https://www.jw.org/en/jehovahs-witnesses/',
      about: 'The overview pages on jw.org: what Witnesses believe, how they are organized, their meetings, the Memorial and their conventions.'
    },
    wa: {
      title: 'Who Are Jehovah’s Witnesses?',
      short: 'Who Are Witnesses?',
      kind: 'Tract',
      url: 'https://www.jw.org/en/library/tracts/Who-Are-Jehovahs-Witnesses/Who-Are-Jehovahs-Witnesses/',
      about: 'A short leaflet, available on jw.org, that explains in plain words who Jehovah’s Witnesses are, what they believe, and how they live.'
    }
  };

  /* the subjects the questions are grouped under */
  const TOPICS = [
    { id: 'god', name: 'Who God Is', icon: 'sparkles', hue: 'gold', blurb: 'God’s name, his unchanging standards, and why he allows suffering.' },
    { id: 'bible', name: 'The Bible', icon: 'book-open', hue: 'gold', blurb: 'Why the Bible can be trusted and how its prophecies were fulfilled.' },
    { id: 'jesus', name: 'Jesus Christ', icon: 'heart', hue: 'terra', blurb: 'Who Jesus is, the ransom, and what the Bible says about him.' },
    { id: 'spirit', name: 'Holy Spirit & Spirit Creatures', icon: 'flame', hue: 'yellow', blurb: 'The holy spirit, angels and demons.' },
    { id: 'life', name: 'Life, Death & Resurrection', icon: 'hourglass', hue: 'green', blurb: 'The soul, the condition of the dead, and the resurrection hope.' },
    { id: 'kingdom', name: 'God’s Kingdom & Last Days', icon: 'award', hue: 'gold', blurb: '1914, “this generation,” Gog, Babylon the Great and the man of lawlessness.' },
    { id: 'worship', name: 'Worship, Prayer & Holidays', icon: 'wine', hue: 'terra', blurb: 'Worship God approves, prayer, and celebrations.' },
    { id: 'living', name: 'Christian Living', icon: 'sprout', hue: 'green', blurb: 'Family life, blood and medical care, and political neutrality.' },
    { id: 'org', name: 'Congregation & Organization', icon: 'users', hue: 'yellow', blurb: 'How Jehovah’s Witnesses are organized and what they do.' }
  ];

  /* every publication article or entry a question was checked against */
  const SOURCES = {
    'bh-name': {
      pub: 'bh', ref: 'Appendix', title: 'Jehovah—The Meaning of God’s Name and Its Use',
      url: 'https://www.jw.org/en/library/books/bible-teach/jehovah-meaning-of-gods-name/',
      summary: 'Explains why God’s personal name belongs in the Bible, what it means, and why using it draws us closer to God.'
    },
    'bh-2': {
      pub: 'bh', ref: 'Chapter 2', title: 'The Bible—A Book From God',
      url: 'https://www.jw.org/en/library/books/bible-teach/the-bible-a-book-from-god/',
      summary: 'Shows why the Bible can be trusted: its inspiration, its harmony, its accuracy in science and history, its practical wisdom and its fulfilled prophecies.'
    },
    'bh-11': {
      pub: 'bh', ref: 'Chapter 11', title: 'Why Does God Allow Suffering?',
      url: 'https://www.jw.org/en/library/books/bible-teach/why-does-god-allow-suffering/',
      summary: 'Explains why God allows suffering: the challenge to God’s right to rule in Eden, why God has not simply destroyed the rebels, and what the Bible says about the source of suffering.'
    },
    'bh-14': {
      pub: 'bh', ref: 'Chapter 14', title: 'How to Make Your Family Life Happy',
      url: 'https://www.jw.org/en/library/books/bible-teach/make-happy-family-life-roles/',
      summary: 'Describes the roles God assigned to husbands, wives, parents and children, using Jesus’ example of love and submission.'
    },
    'bh-trinity': {
      pub: 'bh', ref: 'Appendix', title: 'Are the Father, Son, and Holy Spirit a Trinity?',
      url: 'https://www.jw.org/en/library/books/bible-teach/father-son-holy-spirit-trinity/',
      summary: 'Examines the Bible evidence about the Father, the Son and the holy spirit, including how John 1:1 should be understood.',
      more: { title: 'The Watchtower, November 1, 2008 — “Was the Word ‘God’ or ‘a god’?”', url: 'https://www.jw.org/en/library/magazines/wp20081101/was-the-word-god/' }
    },
    'bh-michael': {
      pub: 'bh', ref: 'Appendix', title: 'Who Is Michael the Archangel?',
      url: 'https://www.jw.org/en/library/books/bible-teach/who-is-michael-the-archangel-jesus/',
      summary: 'Identifies Michael the archangel as Jesus Christ from the Bible’s own descriptions of his voice, his fight against the dragon, and his leadership of the armies of heaven.'
    },
    'bh-babylon': {
      pub: 'bh', ref: 'Appendix', title: 'Identifying “Babylon the Great”',
      url: 'https://www.jw.org/en/library/books/bible-teach/babylon-the-great-revelation/',
      summary: 'Identifies the woman of Revelation chapters 17 and 18 as the world empire of false religion and shows how the Bible distinguishes her from political and commercial powers.'
    },
    'bhs-10': {
      pub: 'bhs', ref: 'Chapter 10', title: 'The Truth About the Angels',
      url: 'https://www.jw.org/en/library/books/bible-study/angels-in-the-bible/',
      summary: 'Explains what the Bible says about angels, where the demons came from, how they mislead people, and why Christians avoid spiritism and divination.'
    },
    'bhs-13': {
      pub: 'bhs', ref: 'Chapter 13', title: 'Respect the Gift of Life',
      url: 'https://www.jw.org/en/library/books/bible-study/respect-gods-gift-of-life-blood/',
      summary: 'Shows how God views life: why murder and abortion are wrong, how animals should be treated, and why blood is holy.'
    },
    'bhs-15': {
      pub: 'bhs', ref: 'Chapter 15', title: 'The Right Way to Worship God',
      url: 'https://www.jw.org/en/library/books/bible-study/how-to-worship-god/',
      summary: 'Sets out what marks true worship: it is based on the Bible, worships only Jehovah, shows genuine love, obeys Jesus, stays out of politics and preaches the Kingdom.'
    },
    'fg-11': {
      pub: 'fg', ref: 'Lesson 11', title: 'How Do Bible Principles Benefit Us?',
      url: 'https://www.jw.org/en/library/brochures/good-news-from-god/bible-principles-benefit-us/',
      summary: 'Explains what Bible principles are, which two are of prime importance, and how applying them protects families, health and honesty.'
    },
    'fg-12': {
      pub: 'fg', ref: 'Lesson 12', title: 'How Can You Draw Close to God?',
      url: 'https://www.jw.org/en/library/brochures/good-news-from-god/draw-close-to-god/',
      summary: 'Answers whether God listens to all prayers, how we should pray, why Christians meet together, and how to draw close to God.'
    },
    'fg-13': {
      pub: 'fg', ref: 'Lesson 13', title: 'What Is the Good News About Religion?',
      url: 'https://www.jw.org/en/library/brochures/good-news-from-god/good-news-about-religion/',
      summary: 'Explains why God will end false religion, how he is uniting sincere people in true worship, and what he asks them to do.'
    },
    'fg-14': {
      pub: 'fg', ref: 'Lesson 14', title: 'Why Does God Have an Organization?',
      url: 'https://www.jw.org/en/library/brochures/good-news-from-god/jehovahs-witnesses-organization/',
      summary: 'Shows how God organized Israel and then the Christian congregation, why true Christians are organized, and how the modern-day organization began.'
    },
    'wa-tract': {
      pub: 'wa', ref: 'Tract', title: 'Who Are Jehovah’s Witnesses?',
      url: 'https://www.jw.org/en/library/tracts/Who-Are-Jehovahs-Witnesses/Who-Are-Jehovahs-Witnesses/',
      summary: 'A plain-language summary of what Jehovah’s Witnesses believe and how they live: no Trinity, no immortal soul, no hellfire, no clergy class, no idolatry, and no part in politics.'
    },
    'it-ransom': {
      pub: 'it', ref: '“Ransom” (it-2, pp. 733-736)', title: 'Ransom',
      url: 'https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Ransom/',
      summary: 'Explains the Bible meaning of “ransom” and “redeem,” including the “corresponding ransom” provided through Jesus and why it fits God’s justice.'
    },
    'it-tartarus': {
      pub: 'it', ref: '“Tartarus” (it-2, pp. 1068-1069)', title: 'Tartarus',
      url: 'https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Tartarus/',
      summary: 'Explains the one Bible occurrence of Tartarus (2 Peter 2:4) and the “spirits in prison” of 1 Peter 3:19, 20 — a condition of degraded darkness for disobedient angels, not a place for human souls.'
    },
    'it-lake': {
      pub: 'it', ref: '“Lake of Fire”', title: 'Lake of Fire',
      url: 'https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Lake-of-Fire/',
      summary: 'Explains that the “lake of fire” is symbolic and means “the second death” — eternal destruction, not conscious torment.'
    },
    'it-baptism': {
      pub: 'it', ref: '“Baptism” (it-1, pp. 248-254)', title: 'Baptism',
      url: 'https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Baptism/',
      summary: 'Covers the four aspects of Bible baptism: John’s baptism, the water baptism of Jesus and his followers, baptism into Christ and into his death, and baptism with fire.'
    },
    'it-paradise': {
      pub: 'it', ref: '“Paradise” (it-1, pp. 574-576)', title: 'Paradise',
      url: 'https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Paradise/',
      summary: 'Traces the word “paradise” through the Bible and explains the Paradise Jesus promised to the evildoer at Luke 23:43.'
    },
    'it-resurrection': {
      pub: 'it', ref: '“Resurrection” (it-2, pp. 783-793)', title: 'Resurrection',
      url: 'https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Resurrection/',
      summary: 'A full Bible study of the resurrection hope — why it is needed, the resurrections Jesus performed, the “first resurrection,” and what the Bible says about the rest of the dead.'
    },
    'rr-gog': {
      pub: 'rr', ref: 'Chapter 17', title: '“I Am Against You, O Gog”',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102017177',
      summary: 'Explains who “Gog of Magog” is in Ezekiel chapters 38 and 39, what “the land” he invades means, and when the attack comes.'
    },
    'q-holyspirit': {
      pub: 'ijwbq', ref: 'Article 81', title: 'What Is the Holy Spirit?',
      url: 'https://www.jw.org/en/bible-teachings/questions/what-is-the-holy-spirit/',
      summary: 'Shows from the Bible that the holy spirit is God’s active force, not a person, and explains the different meanings of the words translated “spirit.”'
    },
    'q-changemind': {
      pub: 'ijwbq', ref: 'Article 86', title: 'Does God Change His Mind?',
      url: 'https://www.jw.org/en/bible-teachings/questions/does-god-change-his-mind/',
      summary: 'Explains in what sense God “changes his mind” — his attitude changes when people change — while his standards and purposes remain the same.'
    },
    'q-soul': {
      pub: 'ijwbq', ref: 'Article 71', title: 'What Is the Soul?',
      url: 'https://www.jw.org/en/bible-teachings/questions/what-is-a-soul/',
      summary: 'Shows that the soul is the whole living person, that it is mortal, and where the belief in an immortal soul came from.'
    },
    'q-hell': {
      pub: 'ijwbq', ref: 'Article 66', title: 'Is Hell Real?',
      url: 'https://www.jw.org/en/bible-teachings/questions/is-hell-real/',
      summary: 'Explains that “hell” in older translations renders words that mean the Grave, that the dead are unconscious, and that the penalty for sin is death.'
    },
    'q-richman': {
      pub: 'ijwbq', ref: 'Article 187', title: 'Who Were the Rich Man and Lazarus?',
      url: 'https://www.jw.org/en/bible-teachings/questions/rich-man-and-lazarus/',
      summary: 'Explains Jesus’ parable of the rich man and Lazarus: who the two men pictured and why the account does not teach hellfire or consciousness after death.'
    },
    'q-1914': {
      pub: 'ijwbq', ref: 'Article 75', title: 'What Does Bible Chronology Indicate About the Year 1914?',
      url: 'https://www.jw.org/en/bible-teachings/questions/daniel-4-bible-chronology-1914/',
      summary: 'Explains how the “seven times” of Daniel chapter 4 and Bible chronology point to 1914 as the year God’s Kingdom was established in heaven.'
    },
    'q-heaven': {
      pub: 'ijwbq', ref: 'Article 116', title: 'Who Goes to Heaven?',
      url: 'https://www.jw.org/en/bible-teachings/questions/go-to-heaven/',
      summary: 'Explains what the Bible says about those who go to heaven — 144,000 — and their work as kings and priests with Jesus.'
    },
    'q-cross': {
      pub: 'ijwbq', ref: 'Article 63', title: 'Did Jesus Die on a Cross?',
      url: 'https://www.jw.org/en/bible-teachings/questions/did-jesus-die-on-cross/',
      summary: 'Examines the Greek words used for the instrument of Jesus’ death and the Bible reasons for not using the cross in worship.'
    },
    'q-antichrist': {
      pub: 'ijwbq', ref: 'Article 87', title: 'Who Is the Antichrist?',
      url: 'https://www.jw.org/en/bible-teachings/questions/antichrist/',
      summary: 'Explains what “antichrist” means, who the many antichrists are, and when they first appeared.'
    },
    'q-pray': {
      pub: 'ijwbq', ref: 'Article 28', title: 'Why Pray in Jesus’ Name?',
      url: 'https://www.jw.org/en/bible-teachings/questions/pray-in-jesus-name/',
      summary: 'Explains why Christians pray in Jesus’ name and how Jesus’ role as Intercessor and High Priest makes this possible.'
    },
    'q-true': {
      pub: 'ijwbq', ref: 'Article 92', title: 'How Can You Find the True Religion?',
      url: 'https://www.jw.org/en/bible-teachings/questions/what-is-the-true-religion/',
      summary: 'Lists the identifying features of true religion that Jesus’ words about “fruits” point to.'
    },
    'nwt-man': {
      pub: 'nwt', ref: 'Study note on 2 Thessalonians 2:3', title: '2 Thessalonians 2:3 — “the man of lawlessness”',
      url: 'https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/53/2',
      summary: 'The study note explains that “the man of lawlessness” is a composite person, a group of false Christians, and why “man of lawlessness” is the better rendering.'
    },
    'nwt-luke17': {
      pub: 'nwt', ref: 'Study note on Luke 17:21', title: 'Luke 17:21 — “the Kingdom of God is in your midst”',
      url: 'https://wol.jw.org/en/wol/b/r1/lp-e/nwtsty/42/17',
      summary: 'The study note explains what Jesus meant by saying that the Kingdom of God was “in your midst.”'
    },
    'w-generation': {
      pub: 'w', ref: 'January 15, 2014, pp. 27-31', title: '“Let Your Kingdom Come”—But When?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2014047',
      summary: 'Explains Jesus’ words at Matthew 24:34 and how “this generation” is understood — two overlapping groups of anointed Christians.'
    },
    'faq-holidays': {
      pub: 'ijwfq', ref: 'Article 59', title: 'Why Don’t Jehovah’s Witnesses Celebrate Certain Holidays?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/jw-celebrate-holidays/',
      summary: 'Explains which kinds of holidays Jehovah’s Witnesses do not celebrate and why, and that other occasions are a personal decision.'
    },
    'faq-birthdays': {
      pub: 'ijwfq', ref: 'Article 39', title: 'Why Don’t Jehovah’s Witnesses Celebrate Birthdays?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/birthdays/',
      summary: 'Gives the Bible reasons why Jehovah’s Witnesses do not celebrate birthdays.'
    },
    'faq-blood': {
      pub: 'ijwfq', ref: 'Article 21', title: 'Do Jehovah’s Witnesses Accept Blood Transfusions?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/jehovahs-witnesses-blood-transfusions/',
      summary: 'Explains why Jehovah’s Witnesses do not accept whole-blood transfusions, what each Witness decides personally, and corrects misconceptions about their health care.'
    },
    'faq-neutrality': {
      pub: 'ijwfq', ref: 'Article 37', title: 'Why Do Jehovah’s Witnesses Maintain Political Neutrality?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/political-neutrality/',
      summary: 'Explains the Bible reasons why Jehovah’s Witnesses remain politically neutral and how they treat the political choices of others.'
    },
    'faq-congregations': {
      pub: 'ijwfq', ref: 'Article 14', title: 'How Are Jehovah’s Witnesses’ Congregations Organized?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/congregations-organized/',
      summary: 'Outlines how congregations, circuits and the Governing Body are arranged.'
    },
    'faq-governing': {
      pub: 'ijwfq', ref: 'Article 41', title: 'What Is the Governing Body of Jehovah’s Witnesses?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/governing-body-jw-helpers/',
      summary: 'Explains what the Governing Body does, who its members are, and why its members are not the leaders of the organization.'
    },
    'faq-pay': {
      pub: 'ijwfq', ref: 'Article 13', title: 'Do Jehovah’s Witnesses Get Paid for Their Religious Activities?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/do-jehovahs-witnesses-get-paid/',
      summary: 'Explains that no one is paid for the ministry or for serving as an elder, and how the religious order is supported.'
    },
    'faq-tithing': {
      pub: 'ijwfq', ref: 'Article 28', title: 'Do Jehovah’s Witnesses Practice Tithing?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/do-jehovahs-witnesses-tithe/',
      summary: 'Explains why tithing is not practised and how the work is financed by voluntary donations.'
    },
    'faq-removed': {
      pub: 'ijwfq', ref: 'Article 9', title: 'How Do Jehovah’s Witnesses Treat Those Who Used to Belong to Their Religion?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/removed-from-the-congregation/',
      summary: 'Explains what leads to a person’s being removed from the congregation, how elders try to help first, and how Witnesses treat those who have been removed.'
    },
    'faq-name': {
      pub: 'ijwfq', ref: 'Article 5', title: 'Why Use the Name Jehovah’s Witnesses?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/name-jehovahs-witnesses/',
      summary: 'Explains the meaning of the name “Jehovah’s Witnesses” and where it comes from.'
    },
    'faq-founder': {
      pub: 'ijwfq', ref: 'Article 10', title: 'Who Was the Founder of Jehovah’s Witnesses?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/founder/',
      summary: 'Explains how the modern-day organization began and why Charles Taze Russell is not viewed as the founder of a new religion.'
    },
    'faq-become': {
      pub: 'ijwfq', ref: 'Article 47', title: 'How Do I Become One of Jehovah’s Witnesses?',
      url: 'https://www.jw.org/en/jehovahs-witnesses/faq/how-to-become-jehovahs-witness/',
      summary: 'Outlines the steps a person takes to become one of Jehovah’s Witnesses: learn, practise what is learned, and get baptized.'
    },
    'jw-memorial': {
      pub: 'jw', ref: 'Memorial', title: 'The Memorial of Jesus’ Death',
      url: 'https://www.jw.org/en/jehovahs-witnesses/memorial/',
      summary: 'Describes the annual Memorial of Jesus’ death — its date, what happens at the meeting, and the dates of the next observances.'
    }
  };

  /* the questions: five options each, written in display order; answer is the index of the correct one */
  const QUESTIONS = [
    /* ---------------- Who God Is ---------------- */
    {
      id: 'god-name', topic: 'god', src: 'bh-name',
      stem: 'While preparing a talk, Amara notices that her friend’s Bible never prints God’s personal name — only “LORD” or “God.” She asks what the Hebrew text shows and what the name means. Which answer fits the Bible’s own presentation?',
      options: [
        'The name occurs only a few dozen times, and it is a title meaning “the Almighty,” not a personal name.',
        'The name occurs nearly 7,000 times, and God said it means that he becomes whatever he chooses.',
        'The name was added to the text by later translators, so Christians have no reason to use it today.',
        'The name was given to the nation of Israel alone, and Jesus never used it when he prayed.',
        'The name is a Hebrew acronym for “God of mercy,” and its meaning has been lost over time.'
      ],
      answer: 1,
      why: 'The personal name (YHWH, rendered Jehovah) appears nearly 7,000 times in the Hebrew Scriptures. When Moses asked God’s name, God answered that he would become whatever he chose to become (Exodus 3:14) — he becomes whatever is needed to fulfil his purposes. Replacing the name with titles makes God seem remote, whereas the Bible urges his worshippers to call on his name and to cultivate close friendship with him.',
      scriptures: ['Psalm 83:18', 'Exodus 3:14', 'Matthew 6:9']
    },
    {
      id: 'god-reconsider', topic: 'god', src: 'q-changemind',
      stem: 'Reading Jeremiah 26:3, a brother asks: “If God says he may change his mind about the calamity he has announced, does that mean his standards change?” What is the Bible-based answer?',
      options: [
        'It does: God sets aside his standards whenever circumstances change, so his will is never fixed.',
        'It does not: God never alters his stated purpose, so the verse must be speaking of a different God altogether.',
        'He changes his attitude when people change their ways, but his standards of right and wrong stay the same.',
        'The verse shows that God cannot know the future and must revise his plans as time goes by.',
        'The verse was written only for Jeremiah’s day and has no meaning for Christians today.'
      ],
      answer: 2,
      why: 'The Bible says that God does change his mind in the sense that he changes his attitude when people change their behaviour. Through Jeremiah he said that if the people turned from their bad ways, he would change his mind about the calamity he intended to bring on them. But his standards stay the same: he says that he is Jehovah and that he has not changed (Malachi 3:6), and with him there is no variation (James 1:17). There are also things God has determined not to change — for example, his promise that his Son would be a priest forever (Psalm 110:4).',
      scriptures: ['Jeremiah 26:3', 'Malachi 3:6', 'James 1:17', 'Psalm 110:4']
    },
    {
      id: 'god-suffering', topic: 'god', src: 'bh-11',
      stem: 'After a flood destroys a family’s home, a neighbour says: “God sent this to punish them.” What does the Bible teach about where suffering comes from?',
      options: [
        'God never causes what is bad; suffering began with the rebellion in Eden and with Satan’s challenge to God’s rule.',
        'God sends every disaster to discipline people, though he also comforts those who turn to him in prayer.',
        'Suffering is always the direct penalty for a person’s own sin, and the Bible says this in many places in the Hebrew Scriptures.',
        'God is unaware of suffering until people tell him about it, because he does not watch closely over the earth.',
        'Suffering is proof that God does not exist, since a loving God would not permit it at all.'
      ],
      answer: 0,
      why: 'The Bible rules out the idea that God causes bad things (Job 34:10) and assures us that he cares (1 Peter 5:7). Suffering began with the rebellion in Eden. Satan did not question God’s power — he questioned God’s right to rule, implying that mankind would be better off without God. Three things explain the suffering we see: the influence of Satan, who is described as misleading the entire inhabited earth (Revelation 12:9); human imperfection and sin; and the unforeseen events of life (Ecclesiastes 9:11).',
      scriptures: ['Job 34:10', '1 Peter 5:7', 'Genesis 3:2-5', 'Revelation 12:9', 'Ecclesiastes 9:11']
    },
    {
      id: 'god-why-not-destroy', topic: 'god', src: 'bh-11',
      stem: 'A Bible student asks: “If Adam and Eve rebelled, why didn’t Jehovah simply destroy them and start over?” What reason does the Bible give?',
      options: [
        'He did not have the power to remove them, because the rebels had already gained control over the whole earth.',
        'He had not yet decided what to do with the earth, so he waited until the days of Noah to act.',
        'Adam and Eve repented of their sin, so he spared them and let them begin a new life outside Eden.',
        'Destroying them would not have answered the question about God’s right to rule, and God fulfils his purpose.',
        'The Bible does not give a reason, so we can only guess why the first pair was allowed to live.'
      ],
      answer: 3,
      why: 'The rebels in Eden were not the only ones involved — millions of angels were watching (Job 38:7; Daniel 7:10). Satan had called God’s right to rule into question, and simply removing the rebels would not have settled that issue. Besides, God had stated his purpose to fill the earth with Adam’s offspring, and he always fulfils his purposes (Isaiah 55:10, 11). So he has allowed Satan and humans to show how they would rule, and the failure of their self-rule will benefit all honesthearted ones (Jeremiah 10:23).',
      scriptures: ['Genesis 1:28', 'Isaiah 55:10, 11', 'Job 38:7', 'Jeremiah 10:23']
    },

    /* ---------------- The Bible ---------------- */
    {
      id: 'bible-inspired', topic: 'bible', src: 'bh-2',
      stem: 'A coworker says the Bible is only a human book because it was written by many men over a long period. What evidence points to its origin?',
      options: [
        'It was written by one man in a single year, which is why its message is consistent from start to finish.',
        'Its writers copied the religious myths of their neighbours, so it is a record of human ideas only.',
        'It contains no history and no prophecy, only poems and songs that were collected over many centuries.',
        'It was written in one language and has never been translated, so few people can read it today.',
        'It was written over about 1,600 years by men moved by God’s spirit, and its harmony shows its source.'
      ],
      answer: 4,
      why: 'The Bible was written over about 1,600 years, yet its message is harmonious — something we would expect of a book from God. Its writers were honest, even recording their own serious mistakes (Numbers 20:2-12). It is accurate when it touches on science, speaking of the earth as a circle and as suspended “upon nothing” (Isaiah 40:22; Job 26:7). It contains practical wisdom and many prophecies that were fulfilled. It has been translated into about 2,600 languages.',
      scriptures: ['2 Timothy 3:16', '2 Peter 1:21', 'Isaiah 40:22', 'Job 26:7']
    },
    {
      id: 'bible-cyrus', topic: 'bible', src: 'bh-2',
      stem: 'Isaiah 44:27–45:2 names Cyrus as the king who would conquer Babylon and says the city’s river would be dried up. About 200 years later, in 539 B.C.E., Cyrus’s army entered Babylon. What does this show?',
      options: [
        'A coincidence that Babylonian historians recorded, since Isaiah could not have known the future at all.',
        'A prophecy that had already been fulfilled before Isaiah wrote it, so he was reporting past events.',
        'A prophecy from God, given through Isaiah, that was fulfilled in detail about 200 years later.',
        'A prophecy that was never fulfilled, because Babylon was never conquered by a king named Cyrus.',
        'A symbolic passage with no historical application, since the names in it are only figurative.'
      ],
      answer: 2,
      why: 'Isaiah lived in the eighth century B.C.E. and foretold that Babylon would be conquered by a named king, Cyrus, whose army would enter the city without a battle after its river was diverted. On the night of October 5/6, 539 B.C.E., Cyrus’s army crossed the riverbed and found the city gates left open. Isaiah also foretold that Babylon would become permanently uninhabited (Isaiah 13:19, 20). Fulfilled prophecy strengthens faith that God will also fulfil his promise of a paradise earth (Numbers 23:19).',
      scriptures: ['Isaiah 44:27', 'Isaiah 45:1', 'Isaiah 13:19, 20', 'Numbers 23:19']
    },

    /* ---------------- Jesus Christ ---------------- */
    {
      id: 'jesus-word', topic: 'jesus', src: 'bh-trinity',
      stem: 'A neighbour points to John 1:1 in a translation that reads “the Word was God” and says that this proves Jesus is Almighty God. How does the Bible’s own use of the expression answer him?',
      options: [
        'It calls the Word “a god” — a divine one, but not Almighty God, whom Jesus called the only true God.',
        'It says the Word is the Father himself, so the Father and the Son are one and the same divine person in heaven.',
        'It says the Word is a human prophet like Moses, who was sent to speak to people on God’s behalf.',
        'It was added to the Gospel in the fourth century, so it is not part of the original Greek text.',
        'It says nothing about the nature of the Word, since it only describes his work as a preacher.'
      ],
      answer: 0,
      why: 'In the Greek text the word “god” in John 1:1 has no definite article and comes before the verb, so the New World Translation renders the last part of the verse with the indefinite article, “a god” — the Word is divine, but is not Almighty God. The rest of John’s Gospel confirms this: Jesus calls his Father the only true God (John 17:3), and John says that Jesus is the Christ, the Son of God (John 20:31). Jesus also said that the Father knows more than the Son does (Matthew 24:36), which shows that the Son and the Father are not equal.',
      scriptures: ['John 1:1', 'John 17:3', 'John 20:31', 'Matthew 24:36']
    },
    {
      id: 'jesus-michael', topic: 'jesus', src: 'bh-michael',
      stem: 'In Revelation 12:7, Michael and his angels fight the dragon. Who is Michael, and how does the Bible show it?',
      options: [
        'A created angel who serves as Jesus’ helper and who fights the dragon on behalf of God’s people.',
        'Another name for the holy spirit, which is why Michael is never described as having a body.',
        'A symbolic name for the congregation, which is why Michael is said to fight the dragon.',
        'Jesus Christ, the archangel: he has the archangel’s voice and leads the armies of heaven.',
        'An angel who is not mentioned anywhere else in the Bible and who appears only in this vision.'
      ],
      answer: 3,
      why: 'Michael is the only angel the Bible calls “the archangel” (Jude 9), and 1 Thessalonians 4:16 says that the Lord himself will descend with a commanding call, with the voice of an archangel. So the Lord Jesus is the archangel. He fights the dragon (Revelation 12:7), and at Revelation 19:14-16 the armies of heaven follow the One called “The Word of God,” the King of kings. At 2 Thessalonians 1:7 the Lord Jesus is revealed from heaven with his powerful angels.',
      scriptures: ['Jude 9', '1 Thessalonians 4:16', 'Revelation 12:7', 'Revelation 19:14-16', '2 Thessalonians 1:7']
    },
    {
      id: 'jesus-ransom', topic: 'jesus', src: 'it-ransom',
      stem: 'A Bible student asks why the ransom had to be a perfect human life rather than an angel’s life or a sum of money. What does the Bible show?',
      options: [
        'Any sacrifice would have been acceptable, since God’s mercy is greater than his justice.',
        'God’s justice requires like for like: the “corresponding ransom” had to be a perfect human life.',
        'The ransom was paid to Satan, to buy back the human family from his control over the earth.',
        'The ransom was a sum of money paid to the Jewish authorities to secure Jesus’ release.',
        'The ransom benefits Adam and Eve as well as their offspring, since it covers every sin that humans commit.'
      ],
      answer: 1,
      why: 'Adam possessed human perfection and lost it for himself and his offspring, so God’s justice required a corresponding price — a perfect human life, “like for like” (Exodus 21:23-25; Deuteronomy 19:21). Jesus, “the last Adam,” was born free from inherited sin and kept his life sinless, so he could give his soul as a ransom in exchange for many (Matthew 20:28). The ransom is available to all sorts of people, but each one must accept it; Adam and Eve, who deliberately brought death on mankind, do not benefit from it (Numbers 35:31).',
      scriptures: ['1 Timothy 2:6', 'Matthew 20:28', '1 Corinthians 15:45', 'Exodus 21:23-25', 'Numbers 35:31']
    },
    {
      id: 'jesus-stake', topic: 'jesus', src: 'q-cross',
      stem: 'A friend notices that Jehovah’s Witnesses do not use the cross and asks what the Bible says about the instrument of Jesus’ death. What is the answer?',
      options: [
        'The Bible says Jesus died on a cross, but Christians should not use it as a religious symbol.',
        'The Greek word used for the instrument means “a cross,” so the cross is the right symbol to use.',
        'The cross was introduced into Christianity by the apostles themselves, who used it in worship.',
        'The shape of the instrument is the central doctrine of Christianity, so it must be shown at church.',
        'The Greek words mean an upright stake or timber, and the Bible does not describe a cross.'
      ],
      answer: 4,
      why: 'The Bible does not describe the shape of the instrument, so no one can know it with absolute certainty. Still, the Greek word stauros, which many translations render “cross,” basically means “upright stake,” and the word xylon, also used for it, means “wood,” “timber,” “stake” or “tree.” Whatever its shape, the Bible gives reasons not to use the cross in worship: God rejects worship that uses images or symbols (Deuteronomy 4:15-19; 1 Corinthians 10:14), first-century Christians did not use it, and its use in worship came in later, from pagan practice. Love, not a symbol, identifies Jesus’ disciples (John 13:34, 35).',
      scriptures: ['Matthew 27:40', 'John 19:17', 'Acts 5:30', '1 Peter 2:24', '1 Corinthians 10:14', 'John 13:34, 35']
    },
    {
      id: 'jesus-antichrist', topic: 'jesus', src: 'q-antichrist',
      stem: 'A brother asks whether “the antichrist” is one future world ruler. How does the Bible describe antichrists?',
      options: [
        'One political ruler who will appear just before the end and will rule the world for three and a half years.',
        'A spirit creature who rules the nations and who will fight against Jesus at Armageddon.',
        'Anyone who denies that Jesus is the Christ or the Son of God, opposes him, or persecutes his followers.',
        'The name of the last religious empire, which will persecute God’s people in the last days.',
        'A term the Bible never uses, since antichrist is a word that was invented in the Middle Ages.'
      ],
      answer: 2,
      why: 'The word “antichrist” comes from a Greek word meaning “against (or instead of) Christ.” The Bible says that many antichrists have come (1 John 2:18). They deny that Jesus is the Christ or the Son of God (1 John 2:22), oppose him, pretend to be the Christ (Matthew 24:24), persecute his followers (Acts 9:5), or falsely claim to be Christian while practising lawlessness or deception (Matthew 7:22, 23). The antichrist first appeared in the time of the apostles and has been active ever since (1 John 4:3; 2 John 7).',
      scriptures: ['1 John 2:18', '1 John 2:22', '1 John 4:3', '2 John 7', 'Matthew 24:24']
    },

    /* ---------------- Holy Spirit & Spirit Creatures ---------------- */
    {
      id: 'spirit-holy', topic: 'spirit', src: 'q-holyspirit',
      stem: 'A neighbour says: “The Bible calls the holy spirit a helper and a comforter, so it must be a person.” How does the Bible-based answer respond?',
      options: [
        'The holy spirit is God’s active force, not a person, even when the Bible speaks of it in personal terms.',
        'The holy spirit is a person, but not divine, since it was created by God before the angels were.',
        'The holy spirit is another name for Jesus, who is the helper and comforter that he promised to send to his disciples.',
        'The holy spirit is an angel who serves as God’s helper and who speaks to people in visions.',
        'The Bible does not say what the holy spirit is, so the question cannot be settled from Scripture.'
      ],
      answer: 0,
      why: 'The holy spirit is God’s power in action — his active force (Micah 3:8; Luke 1:35). The Hebrew and Greek words translated “spirit” (ruach and pneuma) can also mean breath, wind, the life force in creatures, a person’s disposition, or spirit persons; in each case the word points to something invisible that produces visible effects. The Bible does use personal language for the holy spirit, as it does for wisdom and for sin, but that is a figure of speech. The impersonal nature of the holy spirit is also shown at Isaiah 44:3 and Acts 6:5, where people are filled with it as with a force.',
      scriptures: ['Micah 3:8', 'Luke 1:35', 'Psalm 104:30', 'Isaiah 44:3', 'Acts 6:5']
    },
    {
      id: 'spirit-prison', topic: 'spirit', src: 'it-tartarus',
      stem: 'At 1 Peter 3:19, 20, Peter says that Jesus preached to spirits in prison. A friend asks whether this means that Jesus preached to the spirits of dead people. What does the Bible show?',
      options: [
        'They were the souls of people who had died before Jesus’ time and who needed to hear the good news.',
        'They were the dead prophets of Israel, who had spoken God’s word but had not yet been rewarded.',
        'They were the people who died in the Flood, who were given a second chance to hear the message.',
        'They were the disobedient angels of Noah’s day, whom Jesus preached to after his resurrection.',
        'The verse is a parable and does not refer to any real spirits, so it has no literal meaning.'
      ],
      answer: 3,
      why: 'Peter links these spirits with the angels that abandoned their proper dwelling in heaven (Jude 6) and with the account at Genesis 6:1-4. They are wicked superhuman spirits, not human souls. The “prison” is Tartarus — a degraded condition of dense darkness, a condition rather than a location — and the Bible never says that human souls are detained there. Peter also shows that Jesus preached to them, not during the three days he was in the grave, but after his resurrection.',
      scriptures: ['1 Peter 3:19, 20', '2 Peter 2:4', 'Jude 6', 'Genesis 6:1-4']
    },

    /* ---------------- Life, Death & Resurrection ---------------- */
    {
      id: 'life-soul', topic: 'life', src: 'q-soul',
      stem: 'After a funeral, a neighbour says: “The body is gone, but the soul lives on somewhere.” What does the Bible teach about the soul?',
      options: [
        'The soul is an immortal spirit that leaves the body at death and goes to be with God in heaven.',
        'The soul is the whole living person — a creature that breathes — and it is mortal and can die.',
        'The soul is the conscience, which is why the Bible speaks of a person’s soul being troubled.',
        'The soul is a person’s personality and mind, which continue to exist after the body has died.',
        'The Bible does not say whether the soul can die, so the question must be left unanswered.'
      ],
      answer: 1,
      why: 'The Hebrew word nephesh and the Greek word psykhe, translated “soul,” refer to the entire living creature, not to something inside that survives the body’s death. Adam was not given a soul — the Bible says that he became a living soul (Genesis 2:7). The Bible says that the soul can work, crave food, eat and touch a dead body, and it even speaks of dead souls, so the soul is mortal (Ezekiel 18:4). The idea that the soul is immortal is not taught in the Bible.',
      scriptures: ['Genesis 2:7', 'Ezekiel 18:4', 'Leviticus 23:30', 'Deuteronomy 12:20']
    },
    {
      id: 'life-hell', topic: 'life', src: 'q-hell',
      stem: 'A coworker says: “Good people go to heaven and bad people burn forever in hell.” What does the Bible actually teach about “hell”?',
      options: [
        'The Bible teaches that the wicked are tormented forever in fire, though the righteous are spared from it.',
        'Hell is a literal place of fire in the earth’s interior, where only the worst criminals go.',
        'The dead can see and speak to the living from the grave, as the account of the rich man shows.',
        'The Bible says nothing about the condition of the dead, so we cannot know what happens to them.',
        'The words translated “hell” mean the Grave, where the dead are unconscious; the penalty for sin is death.'
      ],
      answer: 4,
      why: 'Older translations such as the King James Version use “hell” for the Hebrew Sheol and the Greek Hades, which basically refer to the Grave — the common grave of mankind. The dead are unconscious (Ecclesiastes 9:10; Psalm 146:3, 4). God told Adam that the penalty for sin would be death (Genesis 2:17), and that sin pays its wage in death (Romans 6:23). The idea of eternal torment is contrary to the Bible’s teaching that God is love (1 John 4:8). Faithful men such as Jacob and Job expected to go to “hell,” and even Jesus is spoken of as being in “hell” between his death and his resurrection (Acts 2:31, 32) — showing that the word simply means the Grave.',
      scriptures: ['Ecclesiastes 9:10', 'Psalm 146:3, 4', 'Genesis 2:17', 'Romans 6:23', '1 John 4:8', 'Acts 2:31, 32']
    },
    {
      id: 'life-lake', topic: 'life', src: 'it-lake',
      stem: 'Revelation 20:10 says that the Devil is thrown into “the lake of fire” and that his torment goes on forever. What does the lake of fire represent?',
      options: [
        'A literal lake of fire in which the wicked are consciously tortured forever and ever.',
        'A temporary punishment that ends after the thousand years, when the wicked are released.',
        'The “second death” — eternal destruction, with no resurrection and no feeling of pain.',
        'The common grave of mankind, into which all people are gathered until the resurrection.',
        'A symbol of the troubles of this present life, which the Bible compares to a fire.'
      ],
      answer: 2,
      why: 'The expression is clearly symbolic: the Bible itself defines it: the lake of fire means the second death (Revelation 20:14; 21:8). Death and Hades are thrown into it, and the Devil, an invisible spirit creature, is thrown into it too; literal fire could not harm a spirit. In death there is no consciousness and so no feeling of pain (Ecclesiastes 9:5). Those described as being tormented forever in the lake undergo the second death, from which there is no resurrection — they remain in death, restrained as in a prison, throughout eternity. Jesus will destroy the Devil (Hebrews 2:14).',
      scriptures: ['Revelation 20:10', 'Revelation 20:14', 'Revelation 21:8', 'Ecclesiastes 9:5', 'Hebrews 2:14']
    },
    {
      id: 'life-richman', topic: 'life', src: 'q-richman',
      stem: 'A friend reads Jesus’ account of the rich man and Lazarus and says it proves that the dead are conscious — the rich man in torment and Lazarus with Abraham. How does the Bible explain this account?',
      options: [
        'It is a parable: the rich man pictured the leaders who rejected Jesus, and Lazarus the people who accepted him.',
        'It is a literal history of two men who lived in Jerusalem in Jesus’ day and who died on the same day.',
        'It describes what happens to all Christians at death, when they are carried by angels to Abraham’s side.',
        'It shows that the dead can pray to Abraham and that he is able to send help to those who are suffering in torment.',
        'It is a vision that the apostle John saw on the island of Patmos and wrote down for the church.'
      ],
      answer: 0,
      why: 'Luke 16:19-31 is a parable, an illustration that teaches a spiritual lesson; Jesus spoke in parables (Matthew 13:34). The two men represent two groups: the rich man, the proud Jewish religious leaders of Jesus’ day who opposed him, and Lazarus, the lowly but sincere people who responded to Jesus’ message. Their “death” pictures a reversal in their spiritual condition — the leaders lost God’s favour, and the common people came into favour. The Greek word Hades, used for the rich man’s location, simply means mankind’s common grave.',
      scriptures: ['Luke 16:19-31', 'Luke 16:14', 'Matthew 13:34', 'John 7:49']
    },
    {
      id: 'life-baptized-dead', topic: 'life', src: 'it-baptism',
      stem: 'At 1 Corinthians 15:29, Paul asks about those who are “baptized for the dead.” Some say this means that living people can be baptized on behalf of those who died unbaptized. What does the verse mean?',
      options: [
        'It teaches that a person may be baptized as a proxy for a relative or friend who died without being baptized.',
        'It refers to baptism for the dead in Old Testament times, when people were baptized for their dead ancestors.',
        'It is a mistranslation that should be omitted from the Bible, since no early Greek manuscript supports it.',
        'It refers to Christians baptized into a life course that leads to a death like Christ’s and a resurrection.',
        'It refers to the baptism of the twelve apostles, who were baptized on behalf of the whole nation of Israel.'
      ],
      answer: 3,
      why: 'Paul is defending the resurrection. He asks what those who are baptized with the dead in view will do if the dead are not raised at all. The Greek preposition can mean “for the purpose of” rather than “on behalf of.” The context shows the meaning: right after this, Paul says that he and his companions were in peril every hour and that he faced death daily (1 Corinthians 15:30, 31). Anointed Christians are baptized into a life course that leads to a death of integrity like Christ’s, in hope of a resurrection like his (Romans 6:3-5). Proxy baptism cannot be proved from the first century and would not fit the Bible’s requirement of personal belief and decision (Matthew 28:19, 20).',
      scriptures: ['1 Corinthians 15:29', '1 Corinthians 15:30, 31', 'Romans 6:3-5', 'Matthew 28:19, 20']
    },
    {
      id: 'life-paradise', topic: 'life', src: 'it-paradise',
      stem: 'Jesus told the evildoer dying beside him that he would be with him in Paradise (Luke 23:43). A friend says this proves that the dead go to heaven the same day. What does the Bible show?',
      options: [
        'The evildoer went to heaven the same day he died, as Jesus promised him at the cross.',
        '“Today” marks the day the promise was made; the man will live again in the earthly Paradise.',
        'The evildoer was resurrected immediately after Jesus’ resurrection and then ascended to heaven.',
        'The promise was made to the soldiers who were guarding Jesus, not to the man beside him.',
        'The verse means that Jesus himself was in Paradise while he was lying in the grave.'
      ],
      answer: 1,
      why: 'The original Greek had no punctuation, so translators decide where to place it. If “today” were the time of entry into Paradise, Jesus himself would have been there that day — but he was dead in the tomb until the third day and ascended to heaven 40 days later (Acts 10:40; Acts 1:1-3, 9). The emphasis is on the day the promise was made: the evildoer showed faith in Jesus’ Kingship when Jesus was rejected and condemned. The Paradise promised is not the heavenly Kingdom — the evildoer had not been born again (John 3:3-6) or “stuck with” Jesus in his trials (Luke 22:28-30). The Greek word paradeisos means a beautiful park or garden, and the Bible promises a paradise earth.',
      scriptures: ['Luke 23:43', 'Acts 10:40', 'Acts 1:9', 'John 3:3-6', 'Luke 22:28-30']
    },
    {
      id: 'life-rest-of-dead', topic: 'life', src: 'it-resurrection',
      stem: 'At Revelation 20:5, the dead who are not part of the first resurrection are said to come to life only when the thousand years have ended. A brother asks whether this means that most people are not resurrected until the end of the thousand years. What does the verse mean?',
      options: [
        'Most of mankind will be resurrected only at the end of the thousand years, in a second resurrection.',
        'The rest of the dead are never resurrected, since they rejected the opportunity to serve God.',
        'The thousand years is a literal period of 1,000 calendar years that already took place in the past.',
        'The verse refers only to the apostles, who were given the privilege of a later resurrection.',
        'They “come to life” when they reach human perfection at the end of the thousand years.'
      ],
      answer: 4,
      why: 'The parenthetical statement at Revelation 20:5 is not about when the resurrection takes place. Verse 4 describes those who share in the first resurrection and rule with Christ for a thousand years; the rest of the dead are all others of mankind who need to be relieved of the effects of Adamic sin. For them, coming to life means attaining to human perfection — the fullness of life, free from sin — which will be reached at the end of the thousand years. The resurrection of the dead takes place during the thousand years (Acts 24:15).',
      scriptures: ['Revelation 20:4-6', 'Revelation 20:5', 'Acts 24:15', '1 Corinthians 15:54']
    },

    /* ---------------- God’s Kingdom & Last Days ---------------- */
    {
      id: 'kingdom-1914', topic: 'kingdom', src: 'q-1914',
      stem: 'A Bible student asks why Jehovah’s Witnesses say that God’s Kingdom was established in heaven in 1914. What is the Bible basis?',
      options: [
        'A prediction made by a 19th-century Bible student, who calculated the date from world events.',
        'The year 1914 was chosen because the First World War began then and changed the course of history.',
        'The “seven times” of Daniel 4 — 2,520 days counted as years — ran from 607 B.C.E. to 1914.',
        'The Bible gives a date that can be calculated from the genealogies in the books of Moses.',
        'The Kingdom was established in 33 C.E., and nothing of Bible significance happened in 1914.'
      ],
      answer: 2,
      why: 'Daniel chapter 4 records a prophetic dream of a great tree that was chopped down and could not regrow for “seven times.” It had an initial fulfilment on King Nebuchadnezzar, who lost his sanity and his kingship for seven years (Daniel 4:25). The prophecy has a greater fulfilment: it shows that the Most High rules in the kingdom of mankind (Daniel 4:17). Counting a day for a year (Numbers 14:34; Ezekiel 4:6), the seven times are 2,520 years. They began in October 607 B.C.E., when Jerusalem was destroyed, and ended in October 1914, when Jesus was installed as King in heaven (Luke 21:24).',
      scriptures: ['Daniel 4:16', 'Daniel 4:17', 'Daniel 4:25', 'Numbers 14:34', 'Ezekiel 4:6', 'Luke 21:24']
    },
    {
      id: 'kingdom-generation', topic: 'kingdom', src: 'w-generation',
      stem: 'At Matthew 24:34 Jesus says that “this generation” will still be alive when all these things take place. To whom does “this generation” refer?',
      options: [
        'Two overlapping groups of anointed Christians: those alive in 1914 and those anointed while they lived.',
        'Everyone alive at any time during the last days, since the last days began in the year 1914.',
        'The generation of unbelieving Jews in the first century, who saw the temple in Jerusalem destroyed by the Romans.',
        'All people who were born after 1914 and who have lived on the earth down to the present time.',
        'The rulers of the nations, who were given authority to rule over the earth in the last days.'
      ],
      answer: 0,
      why: 'Jesus spoke these words to his apostles, who were soon to be anointed with holy spirit (Matthew 24:3). The generation consists of two overlapping groups of anointed ones. The first group was on hand in 1914 and discerned the sign of Christ’s presence in that year. The second group is made up of anointed contemporaries of the first — they were anointed with holy spirit while those of the first group were still alive, not merely born during their lifetime. The two groups form one generation because their lives as anointed Christians overlapped. At least some of the second group will live to see the beginning of the coming tribulation.',
      scriptures: ['Matthew 24:34', 'Matthew 24:3', 'Matthew 24:32-34', '2 Peter 3:13']
    },
    {
      id: 'kingdom-gog', topic: 'kingdom', src: 'rr-gog',
      stem: 'Ezekiel chapters 38 and 39 describe “Gog of Magog” invading the land of God’s people. Who is Gog, and when does the attack come?',
      options: [
        'A single world ruler who appears at the end of the thousand years to fight against God’s people on the earth.',
        'Satan the Devil himself, who fights against God’s people from his position in heaven.',
        'The ancient king of Babylon, who attacked Jerusalem in the days of the prophet Ezekiel.',
        'A coalition of nations that attacks God’s people after false religion falls, before Armageddon.',
        'A symbolic name for the clergy of Christendom, who mislead people by false teaching.'
      ],
      answer: 3,
      why: 'Ezekiel’s prophecy points to a visible human enemy — a coalition of nations that will fight against pure worship. Gog is not a spirit creature: he is given as food to birds of prey and receives a burial place on earth, which does not fit Satan. The attack comes in the final part of the years (Ezekiel 38:8) — after false religious institutions have been destroyed and before Armageddon begins. It is different from the “Gog and Magog” of Revelation 20:8, which describes nations misled by Satan after his release at the end of the thousand years; the similar names fit the similar pattern of an attack on God’s people.',
      scriptures: ['Ezekiel 38:2', 'Ezekiel 38:8', 'Ezekiel 39:4', 'Ezekiel 39:11', 'Revelation 20:8']
    },
    {
      id: 'kingdom-babylon', topic: 'kingdom', src: 'bh-babylon',
      stem: 'Revelation chapters 17 and 18 describe a woman called “Babylon the Great.” What does she represent?',
      options: [
        'The political governments of the world, which the Bible compares to a harlot riding a beast.',
        'The world empire of false religion — every religion that opposes Jehovah God and his people.',
        'The ancient city of Babylon, which was the capital of the Babylonian Empire in the seventh century B.C.E.',
        'The global financial system, which Revelation describes as the merchants of the earth.',
        'The congregation of anointed Christians, which the Bible compares to a faithful woman.'
      ],
      answer: 1,
      why: 'John sees a woman sitting on a scarlet-colored wild beast. The waters she sits on stand for peoples, crowds, nations and tongues (Revelation 17:15), and she is the great city that rules over the kings of the earth (Revelation 17:18). She is a harlot, and she persecutes and even murders the witnesses of Jesus (Revelation 17:6). So Babylon the Great is the world empire of false religion. Political powers are represented separately, by the wild beast, and commerce by the merchants of the earth (Revelation 18:3). God calls his people to get out of her (Revelation 18:4).',
      scriptures: ['Revelation 17:1, 2', 'Revelation 17:5', 'Revelation 17:15', 'Revelation 17:18', 'Revelation 18:2, 3', 'James 4:4']
    },
    {
      id: 'kingdom-man', topic: 'kingdom', src: 'nwt-man',
      stem: 'Paul wrote about the man of lawlessness, who sits down in the temple of God (2 Thessalonians 2:3, 4). Who is this “man”?',
      options: [
        'One future dictator who will rule the whole world for three and a half years before the battle of Armageddon.',
        'The Roman emperor Nero, who persecuted the Christians in the days of the apostles in Rome.',
        'The Jewish high priest in Paul’s day, who opposed the preaching of the good news in Jerusalem.',
        'Satan the Devil, who sits down in the temple of God and claims to be the Supreme Being.',
        'A composite person: the clergy of Christendom, who claim to represent God but teach false doctrines.'
      ],
      answer: 4,
      why: 'Paul says this “man” was already evident in his day and would continue until Jehovah destroys him at this system’s end, so he is not one individual; the expression stands for a body, or class, of people. The evidence identifies them as the proud, ambitious clergymen of Christendom who have set themselves up as a law unto themselves, teaching such unscriptural doctrines as the immortal soul, hellfire, purgatory and the Trinity. The New World Translation reads “man of lawlessness,” which is supported by earlier manuscripts; “man of sin” is based on later ones.',
      scriptures: ['2 Thessalonians 2:3', '2 Thessalonians 2:4', '2 Corinthians 2:17', '1 Corinthians 4:6']
    },
    {
      id: 'kingdom-144000', topic: 'kingdom', src: 'q-heaven',
      stem: 'A friend asks who goes to heaven and what they will do there. What does the Bible say?',
      options: [
        'All good people go to heaven when they die, since heaven is the reward for the righteous.',
        'Only the apostles go to heaven, since Jesus promised to prepare a place for them in his Father’s house.',
        'A limited number, 144,000, who will rule with Jesus as kings and priests for 1,000 years.',
        'No one goes to heaven; the hope of all Christians is to live forever on the earth.',
        'Everyone who is baptized goes to heaven, since baptism is the way to salvation.'
      ],
      answer: 2,
      why: 'The Bible shows that God selects a limited number of faithful Christians who, after their death, will be resurrected to life in heaven (1 Peter 1:3, 4). They will serve alongside Jesus as kings and priests for 1,000 years (Revelation 5:9, 10; 20:6). They form the “new heavens,” or heavenly government, that will rule over the “new earth,” the earthly society (2 Peter 3:13). The Bible indicates that 144,000 people will be resurrected to heavenly life (Revelation 7:4; 14:1-3). The rest of mankind have the hope of living forever on a paradise earth (Psalm 37:29).',
      scriptures: ['Revelation 7:4', 'Revelation 14:1-3', 'Revelation 5:9, 10', 'Revelation 20:6', '2 Peter 3:13', 'Psalm 37:29']
    },
    {
      id: 'kingdom-in-midst', topic: 'kingdom', src: 'nwt-luke17',
      stem: 'When the Pharisees asked when God’s Kingdom would come, Jesus told them that the Kingdom of God was in their midst (Luke 17:21). What did he mean?',
      options: [
        'The appointed King, Jesus, was present among them; the Kingdom was represented by him.',
        'The Kingdom was in the hearts of the Pharisees, since God’s rule begins inside a person.',
        'The Kingdom had already been established in heaven, and they could not see it with their eyes.',
        'The Kingdom is everywhere at once, so it cannot be located in any one place or time.',
        'The Kingdom was the Roman government, which ruled over the land of Judea at that time.'
      ],
      answer: 0,
      why: 'Jesus was answering the Pharisees, who were looking for the Kingdom to come with visible signs. His answer pointed to something they could observe: the appointed King was right there among them. The Greek expression can mean “among you” or “in your midst,” and the context shows that Jesus was speaking of himself, not of a condition in their hearts.',
      scriptures: ['Luke 17:20, 21', 'Luke 17:23, 24']
    },

    /* ---------------- Worship, Prayer & Holidays ---------------- */
    {
      id: 'worship-prayer', topic: 'worship', src: 'q-pray',
      stem: 'A friend says: “I pray to God, and I also ask the saints and the angels to pray for me — that way I have more help.” What does the Bible teach about whom we should pray to?',
      options: [
        'We may pray to anyone who is holy, since all holy ones can hear us and help us.',
        'We should pray to Jesus, not to the Father, since Jesus is the head of the congregation.',
        'We should pray to the angels who guard us, since they are always near to help us.',
        'We should pray only to God, in Jesus’ name; Jesus is the one Intercessor and High Priest.',
        'Prayer should be directed to the congregation’s elders, who are appointed to speak for God.'
      ],
      answer: 3,
      why: 'Jesus taught his disciples to address their prayers to the Father in heaven (Matthew 6:9), and he said that no one comes to the Father except through him (John 14:6). Praying in Jesus’ name is the only way God has approved for us to approach him (John 16:23). It honours Jesus and his Father, shows appreciation for Jesus’ death as God’s provision for salvation, and recognizes Jesus’ unique role as Intercessor and High Priest (Hebrews 7:25). God demands exclusive allegiance, so praying to anyone else, even to saints or angels, offends him (Exodus 20:5; Isaiah 48:11). When the apostle John tried to worship an angel, the angel told him to worship God (Revelation 19:10).',
      scriptures: ['Matthew 6:9', 'John 14:6', 'John 16:23', 'Hebrews 7:25', 'Exodus 20:5', 'Revelation 19:10']
    },
    {
      id: 'worship-true', topic: 'worship', src: 'q-true',
      stem: 'A neighbour says: “All religions are pleasing to God as long as people are sincere.” How does the Bible show which worship God approves?',
      options: [
        'All religions are equally valid, since sincerity is what God looks for in worship.',
        'It is recognized by its “fruits”: Bible truth, love, respect for God’s name, and no paid clergy.',
        'It is whichever religion is oldest, since the oldest is closest to what Jesus taught.',
        'It is the religion with the most members, since God blesses the largest group.',
        'There is no way to tell true religion from false, so everyone should decide for themselves what to believe.'
      ],
      answer: 1,
      why: 'Jesus said that people would be recognized by their fruits (Matthew 7:16). True religion teaches truth based on the Bible, not human philosophy (John 17:17); it helps people to know God, including his name, Jehovah (Psalm 83:18); it highlights Jesus Christ as the one through whom God grants salvation (Acts 4:12); it focuses on God’s Kingdom as mankind’s only hope, and its followers tell others about it (Matthew 24:14); it promotes unselfish love that crosses racial and national barriers (John 13:35); it has no paid clergy and does not give high-sounding religious titles (Matthew 23:8-12); and it is neutral in political affairs while its followers respect and obey the government where they live (Romans 13:1).',
      scriptures: ['Matthew 7:16', 'John 17:17', 'Psalm 83:18', 'Acts 4:12', 'Matthew 24:14', 'John 13:35', 'Matthew 23:8-12', 'Romans 13:1']
    },
    {
      id: 'worship-holidays', topic: 'worship', src: 'faq-holidays',
      stem: 'A coworker invites a Witness to a national holiday celebration and says: “There’s nothing wrong with it — it’s just a public holiday.” How do Jehovah’s Witnesses decide about holidays?',
      options: [
        'They celebrate every public holiday, since the Bible does not forbid the celebration of holidays anywhere in its pages.',
        'They celebrate only the holidays of the country they live in, to show respect for it.',
        'They avoid all social gatherings, since every celebration is a form of false worship.',
        'The Bible lists the holidays that Christians must keep, and Witnesses keep only the ones on that list.',
        'They avoid holidays rooted in other gods, the immortal soul, or the Mosaic Law; other occasions are personal.'
      ],
      answer: 4,
      why: 'Before deciding, Jehovah’s Witnesses consult the Bible. They do not celebrate holidays rooted in the belief in or worship of other gods, because worship belongs to Jehovah alone (Matthew 4:10). They avoid holidays based on the idea that the soul is immortal, since the Bible says the soul can die (Ezekiel 18:4); observances tied to the Mosaic Law, which ended with Christ (Romans 10:4); holidays that honour a ruler or other notable figure (Isaiah 2:22); and celebrations of a nation’s flag. Regarding other holidays and occasions, each Witness makes his or her own choice, striving to maintain a clear conscience before God and men (Acts 24:16).',
      scriptures: ['Matthew 4:10', 'Ezekiel 18:4', 'Romans 10:4', 'Isaiah 2:22', 'Acts 24:16', '2 Corinthians 6:15-17']
    },
    {
      id: 'worship-birthdays', topic: 'worship', src: 'faq-birthdays',
      stem: 'A friend asks: “The Bible never forbids birthdays, so why don’t Jehovah’s Witnesses celebrate them?” What reasons are given?',
      options: [
        'Because birthday parties are too expensive, and the money is better spent on the ministry.',
        'Because a person’s birth is unimportant to God, who looks only at a person’s faith.',
        'They have pagan roots; early Christians did not keep them; the only commemoration is Jesus’ death.',
        'Because the Bible says in the Ten Commandments that birthday celebrations are a sin.',
        'Because the apostles forbade birthdays, and their decree was passed down to the congregation in the first century.'
      ],
      answer: 2,
      why: 'Although the Bible does not explicitly forbid birthday celebrations, it gives reasons to avoid them. Their roots are pagan: they were linked with the belief that evil spirits could attack the celebrant, with astrology and horoscopes, and with the idea that candles had magic power — practices the Bible condemns (Deuteronomy 18:14; Galatians 5:19-21). The early Christians did not celebrate birthdays; they followed the pattern set by the apostles (2 Thessalonians 3:6). And the only commemoration Jesus commanded his followers to keep is not a birthday but the Lord’s Evening Meal, which remembers his death (Luke 22:17-20).',
      scriptures: ['Deuteronomy 18:14', 'Galatians 5:19-21', '2 Thessalonians 3:6', 'Luke 22:17-20', 'Isaiah 47:11-15']
    },
    {
      id: 'worship-memorial', topic: 'worship', src: 'jw-memorial',
      stem: 'A visitor asks what happens at the Memorial of Jesus’ death that Jehovah’s Witnesses observe each year. What is the Bible-based answer?',
      options: [
        'It is held once a year on Nisan 14, lasts about an hour, and is open to all, with no collection.',
        'It is a weekly service that includes a collection taken for the support of the congregation and its work.',
        'It is a private ceremony for baptized members only, held in the homes of the elders.',
        'It is celebrated on December 25 each year, together with songs and a special meal.',
        'It is a funeral service for the members who died during the past year, held once a year.'
      ],
      answer: 0,
      why: 'Jesus instituted the Memorial on the night he was betrayed, and the Bible says to keep doing this in remembrance of him (Luke 22:19). It is observed once a year on Nisan 14, the date of Jesus’ death. The meeting lasts about an hour and includes a Bible-based talk, a song and prayer. All are welcome to attend, and no collections are taken. The next dates listed on jw.org are Monday, March 22, 2027; Sunday, April 9, 2028; and Thursday, March 29, 2029 — check jw.org for the current listing.',
      scriptures: ['Luke 22:19', 'Luke 22:17-20']
    },

    /* ---------------- Christian Living ---------------- */
    {
      id: 'living-headship', topic: 'living', src: 'bh-14',
      stem: 'A newly married couple ask what the Bible says about the roles of husband and wife. What is the Bible’s counsel?',
      options: [
        'The husband is the master of the home, and the wife must obey him without question.',
        'The wife is the head of the family, since she is the one who manages the home.',
        'Husband and wife should each do what is right in their own eyes, without a head.',
        'The husband is to love his wife as Christ loved the congregation, and she is to respect him deeply.',
        'The Bible gives no guidance for family life, so each couple must work out their own roles and responsibilities.'
      ],
      answer: 3,
      why: 'A family is an organization, and it needs a head. Even Jesus has One he submits to: the head of the Christ is God (1 Corinthians 11:3). Husbands are told to love their wives just as Christ loved the congregation and gave himself up for it (Ephesians 5:25-29), to keep on loving them and not be bitterly angry (Colossians 3:19), and to assign them honor as “a weaker vessel” (1 Peter 3:7). Wives are told to have deep respect for their husbands (Ephesians 5:33), and a quiet and mild spirit is of great value in God’s sight (1 Peter 3:4). Both are equally precious to God, and both need to forgive each other (Matthew 6:12, 14, 15).',
      scriptures: ['1 Corinthians 11:3', 'Ephesians 5:25-29', 'Colossians 3:19', '1 Peter 3:7', 'Ephesians 5:33', '1 Peter 3:4', 'Matthew 6:12']
    },
    {
      id: 'living-opinion', topic: 'living', src: 'bh-14',
      stem: 'Sarah thinks a household decision her husband is about to make is unwise. What does the Bible counsel?',
      options: [
        'She must say nothing and never express a different opinion, since the husband is the head.',
        'She may tactfully state her opinion; if his final decision does not violate God’s law, she supports it.',
        'She should take over the decision herself, since she can see the matter more clearly.',
        'She should ask the congregation elders to overrule him, since they decide family matters.',
        'She should leave the household, since a difference of opinion shows that the marriage has already failed.'
      ],
      answer: 1,
      why: 'Whether her husband is a fellow believer or not, a wife is not showing disrespect if she tactfully expresses an opinion that differs from his. Her viewpoint may be correct, and the whole family could benefit if he listened to her. When Sarah recommended a practical solution to a household problem, God told Abraham to listen to her (Genesis 21:9-12). Of course, when a husband makes a final decision that does not conflict with God’s law, his wife shows her submission by supporting it. God’s law always comes first (Acts 5:29).',
      scriptures: ['Genesis 21:9-12', '1 Peter 3:1, 2', 'Ephesians 5:24', 'Acts 5:29']
    },
    {
      id: 'living-blood', topic: 'living', src: 'faq-blood',
      stem: 'A doctor asks a Witness patient about blood. Which statement accurately describes the Bible-based position of Jehovah’s Witnesses?',
      options: [
        'They refuse all medical treatment and rely on faith for healing, as the Bible directs.',
        'They accept whole-blood transfusions but refuse surgery, since they regard surgery as a form of violence.',
        'They accept every blood product without exception, since the Bible’s command is symbolic.',
        'They leave the decision to the congregation elders, who decide for each member.',
        'They refuse whole blood; each decides personally about blood components and seeks good medical care.'
      ],
      answer: 4,
      why: 'Jehovah’s Witnesses do not accept transfusions of whole blood, because the Bible commands Christians to abstain from blood (Genesis 9:4; Acts 15:28, 29). Since the Bible does not comment on medical products derived from blood or on the use of a person’s own blood, each Witness makes his or her own decision about accepting a transfusion of a blood component — such as red cells, white cells, platelets or plasma — or a procedure involving their own blood. They are not opposed to medicine: they seek the best possible medical care and do not practise faith healing. The vast majority of treatments do not conflict with Bible principles and are a matter of personal choice (Galatians 6:5).',
      scriptures: ['Genesis 9:4', 'Acts 15:28, 29', 'Acts 15:20', 'Galatians 6:5', 'Luke 5:31']
    },
    {
      id: 'living-neutrality', topic: 'living', src: 'faq-neutrality',
      stem: 'During an election campaign, a neighbour asks why Jehovah’s Witnesses do not vote for a candidate or run for office. What reasons do they give?',
      options: [
        'They are not interested in the country they live in, since they expect it to be destroyed.',
        'They are forbidden to vote by the government of the country in which they happen to live.',
        'Jesus refused political office and taught his disciples to be no part of the world, so they are neutral.',
        'They believe that all human governments are demonic and refuse to obey any of their laws.',
        'They vote only in local elections, where the issues are less likely to involve national or international politics.'
      ],
      answer: 2,
      why: 'Jehovah’s Witnesses remain politically neutral for religious reasons. They do not lobby, vote for political parties or candidates, run for government office, or take part in any action to change governments. They follow the example of Jesus, who refused to accept political office (John 6:15) and taught his disciples to be no part of the world (John 17:14, 16; 18:36). They are loyal to God’s Kingdom, whose good news they proclaim (Matthew 24:14). Neutrality also allows them to speak freely to people of all political persuasions. They respect the rights of others to make their own decisions — they do not disrupt elections or interfere with those who choose to vote — and they obey the law, pay taxes and pray for rulers (Romans 13:1; 1 Timothy 2:1, 2).',
      scriptures: ['John 6:15', 'John 17:14-16', 'John 18:36', 'Matthew 24:14', 'Romans 13:1', '1 Timothy 2:1, 2', 'Mark 12:17']
    },

    /* ---------------- Congregation & Organization ---------------- */
    {
      id: 'org-congregation', topic: 'org', src: 'faq-congregations',
      stem: 'A visitor to a Kingdom Hall asks how Jehovah’s Witnesses are organized. What is the Bible-based arrangement?',
      options: [
        'A body of elders supervises each congregation; about 20 congregations form a circuit.',
        'Each congregation is led by a pastor, who decides doctrine for the group he serves.',
        'Congregations are completely independent and have no oversight from any outside body.',
        'A bishop appoints a priest to each congregation and directs the priest’s work.',
        'Each congregation is run by a committee of members elected by the congregation each year.'
      ],
      answer: 0,
      why: 'A body of elders supervises each congregation. About 20 congregations form a circuit, and traveling elders known as circuit overseers visit them periodically. Bible-based guidance and instructions are provided by a Governing Body made up of longtime Witnesses who work at the world headquarters of Jehovah’s Witnesses in Warwick, New York, U.S.A. The arrangement follows the pattern of the first century, when the apostles and elders in Jerusalem made decisions on behalf of the Christian congregation (Acts 15:23-29; 1 Timothy 3:1-7).',
      scriptures: ['Acts 15:23-29', '1 Timothy 3:1-7', 'Acts 15:2', '1 Peter 5:1-3']
    },
    {
      id: 'org-governing', topic: 'org', src: 'faq-governing',
      stem: 'A news reporter asks: “Is the Governing Body of Jehovah’s Witnesses the leader of the organization?” How do Witnesses answer?',
      options: [
        'Yes — the Governing Body is the visible leader of the organization, and its decisions are infallible.',
        'The Governing Body has replaced Jesus as the head of the congregation on the earth.',
        'The Governing Body is the same as the Watch Tower Bible and Tract Society of Pennsylvania.',
        'No — its members are not the leaders; they look to the Bible, and Jesus is the Head.',
        'There is no governing body at all; every congregation decides everything for itself, as in the first century.'
      ],
      answer: 3,
      why: 'The Governing Body is a small group of mature Christians who provide direction for Jehovah’s Witnesses worldwide. Their work is twofold: they oversee the preparation of Bible-based instruction through the publications, meetings and schools, and they supervise the worldwide work by directing the public ministry and overseeing the use of donated assets (Luke 12:42). They follow the pattern set by the apostles and elders in Jerusalem in the first century (Acts 15:2). Like those faithful men, the members are not the leaders of the organization; they look to the Bible for guidance and acknowledge that Jehovah God has appointed Jesus Christ as the Head of the congregation (1 Corinthians 11:3; Ephesians 5:23).',
      scriptures: ['Acts 15:2', 'Luke 12:42', '1 Corinthians 11:3', 'Ephesians 5:23']
    },
    {
      id: 'org-pay', topic: 'org', src: 'faq-pay',
      stem: 'A householder asks whether Jehovah’s Witnesses are paid for their religious activities. What is the answer?',
      options: [
        'Yes — ministers receive a salary from the congregation, as in other churches.',
        'No — no one is paid for the ministry; elders serve without charge, and donations are voluntary.',
        'Only the members of the Governing Body are paid, since they work full-time for the organization.',
        'Pioneers receive a regular salary from the congregation for their full-time ministry.',
        'Every member must give a tenth of his or her income to support the congregation’s work.'
      ],
      answer: 1,
      why: 'No one is paid for any form of the ministry, including door-to-door preaching; Witnesses use their own time, money and resources, following Jesus’ direction to give free what they received free (Matthew 10:7, 8). Elders conduct all religious services at no charge, including baptisms, weddings and funerals; most work secularly to provide for their families. Members of the religious order — missionaries, traveling elders, special pioneers and full-time workers — receive food, lodging, health care and a small allowance for personal needs. There is no tithing: the work is financed by voluntary donations, as the Bible directs (2 Corinthians 9:7).',
      scriptures: ['Matthew 10:7, 8', '2 Corinthians 2:17', '2 Corinthians 9:7', '2 Corinthians 11:9', 'Philippians 4:16, 17']
    },
    {
      id: 'org-tithing', topic: 'org', src: 'faq-tithing',
      stem: 'A neighbour asks whether Jehovah’s Witnesses practise tithing. What does the Bible show?',
      options: [
        'Yes — every member must give ten percent of his or her income to the congregation each month.',
        'Only the wealthy are asked to tithe, since they can afford to support the work.',
        'Tithing is required of pioneers, who receive a salary for their full-time service.',
        'Members tithe only at the Memorial, when a special collection is taken for the work.',
        'No — tithing belonged to the Law of Israel; the work is supported by voluntary donations.'
      ],
      answer: 4,
      why: 'The commandment to tithe was part of the Law given to ancient Israel, and the Bible makes clear that the Law — including the commandment to collect tithes — does not apply to Christians (Hebrews 7:5, 18; Colossians 2:13, 14). Rather than giving required tithes, Jehovah’s Witnesses imitate the early Christians by performing their personal ministerial work without pay and by making voluntary donations. They follow the Bible’s direction that each person should give as he has decided in his heart, willingly rather than reluctantly, because God loves a cheerful giver (2 Corinthians 9:7).',
      scriptures: ['Hebrews 7:5', 'Colossians 2:13, 14', '2 Corinthians 9:7', 'Matthew 10:7, 8']
    },
    {
      id: 'org-removed', topic: 'org', src: 'faq-removed',
      stem: 'A coworker hears that a Witness has been “removed from the congregation” and asks what that means. What is the Bible-based procedure?',
      options: [
        'The person is shunned because the elders dislike him or because he has caused trouble.',
        'Anyone who misses several meetings in a row is automatically removed from the congregation by the elders.',
        'For serious, unrepentant sin, elders first try to help; if he will not change, he is removed.',
        'The person is expelled from the religion by a decision of the Governing Body in New York.',
        'Removal is permanent, and there is no way for the person to return to the congregation.'
      ],
      answer: 2,
      why: 'The Bible says that if a Christian commits a serious sin and refuses to change, he should be removed from the congregation (1 Corinthians 5:11-13). Serious sins include adultery, drunkenness, murder, domestic abuse and theft (1 Corinthians 6:9, 10; Galatians 5:19-21; 1 Timothy 1:9, 10). But elders do not act hastily: they first try to help the person. Even if he is removed, Witnesses still show him love and respect (Mark 12:31; 1 Peter 2:17), and they reach out to those who have slowed down or stopped in their worship (Luke 15:4-7). A person who later repents can be reinstated.',
      scriptures: ['1 Corinthians 5:11-13', '1 Corinthians 6:9, 10', 'Galatians 5:19-21', 'Mark 12:31', '1 Peter 2:17', 'Luke 15:4-7']
    },
    {
      id: 'org-name', topic: 'org', src: 'faq-name',
      stem: 'A new neighbour asks why the group is called “Jehovah’s Witnesses.” What does the name mean?',
      options: [
        '“Jehovah” is God’s personal name, and a witness is one who proclaims what he is convinced of.',
        'It is the family name of the founder of the organization, which was adopted in 1931.',
        'It is a title that was given to the group by the government when it was registered.',
        'It refers only to the witnesses of the Old Testament, such as Moses and the prophets.',
        'It was chosen in 1931 to honour a human founder and to distinguish the group from all the other churches.'
      ],
      answer: 0,
      why: 'Jehovah is the personal name of God, as found in the Bible (Exodus 6:3; Psalm 83:18). A witness is a person who proclaims views or truths of which he is convinced. So the name designates a group of Christians who proclaim the truth about Jehovah, the Creator of all things (Revelation 4:11). They witness to others by the way they live and by sharing what they have learned from the Bible (Isaiah 43:10-12; 1 Peter 2:12).',
      scriptures: ['Exodus 6:3', 'Psalm 83:18', 'Isaiah 43:10-12', '1 Peter 2:12', 'Revelation 4:11']
    },
    {
      id: 'org-founder', topic: 'org', src: 'faq-founder',
      stem: 'A history student asks: “Who founded Jehovah’s Witnesses?” What answer do they give?',
      options: [
        'Charles Taze Russell founded a new religion in the 1870s, and his followers took his name.',
        'The organization was founded by a businessman in New York in 1931, when it took its present name.',
        'The organization has no founder and no beginning, since it has always existed on the earth.',
        'It began with Bible students near Pittsburgh in the 1870s; Russell led the work but founded no new religion.',
        'The founder was Joseph Franklin Rutherford, who became the second president of the Watch Tower Bible and Tract Society.'
      ],
      answer: 3,
      why: 'The modern-day organization began at the end of the 19th century, when a small group of Bible students near Pittsburgh, Pennsylvania, began a systematic analysis of the Bible, comparing the doctrines taught by the churches with what the Bible really teaches. They published what they learned in books, newspapers and the journal now called The Watchtower. Charles Taze Russell took the lead in that Bible education work and was the first editor of The Watchtower, but he was not the founder of a new religion. The goal of Russell and the other Bible Students was to promote the teachings of Jesus Christ and follow the practices of the first-century Christian congregation. Since Jesus is the Founder of Christianity, Witnesses view him as the founder of their organization (Colossians 1:18-20).',
      scriptures: ['Colossians 1:18-20']
    },
    {
      id: 'org-become', topic: 'org', src: 'faq-become',
      stem: 'A Bible student asks what steps a person takes to become one of Jehovah’s Witnesses. What does the Bible outline?',
      options: [
        'A person simply signs a membership card and is then counted as one of Jehovah’s Witnesses.',
        'Learn what the Bible teaches, practise it, and then dedicate oneself to God and get baptized.',
        'A person must be born into a Witness family, since the religion does not accept converts.',
        'A person is accepted by a vote of the congregation after attending meetings for a year.',
        'A person needs only to attend the meetings regularly, without making any changes in his way of life.'
      ],
      answer: 1,
      why: 'The steps are described by Jesus at Matthew 28:19, 20. First, learn what the Bible teaches — a disciple is a learner. Second, put what is learned into practice, observing all the things Jesus commanded; this may call for changes in thinking and behaviour. Those who learn and obey are moved to make a personal decision to dedicate their lives to Jehovah and to get baptized (Matthew 16:24). Before a person is baptized, congregation elders review whether he is ready (Acts 20:28; 1 Peter 5:1-3). The same steps apply to children who grow up in a Witness family (Ephesians 6:4).',
      scriptures: ['Matthew 28:19, 20', 'Matthew 16:24', 'Acts 20:28', '1 Peter 5:1-3', 'Ephesians 6:4']
    },
    {
      id: 'living-abortion', topic: 'living', src: 'bhs-13',
      stem: 'A pregnant student is told that ending her pregnancy is the simplest way to finish school. A Christian friend wonders how God views the unborn child. What does the Bible show?',
      options: [
        'God values the unborn child as a life, and his Law protected the mother and her baby from harm.',
        'The unborn child has no standing with God until it draws its first breath outside the womb.',
        'God leaves the decision entirely to the mother, since only she can judge her own circumstances.',
        'The Bible speaks only of the mother’s life, so it gives no guidance about the child before birth.',
        'The matter is a private medical choice in which Bible principles have no bearing on the decision.'
      ],
      answer: 0,
      why: 'The Bible shows that Jehovah views the life of an unborn child as precious. In the Law he gave to Israel, a person who injured a pregnant woman so that her baby died had to answer for it with his own life (Exodus 21:22, 23). The psalmist describes God as seeing the embryo in the womb (Psalm 139:16), and children are called a gift from God (Psalm 127:3). An unborn child can even respond to God’s spirit (Luke 1:41, 44). So abortion is wrong in God’s sight, and the Christian will look for another way to care for both mother and child.',
      scriptures: ['Exodus 21:22, 23', 'Psalm 139:16', 'Psalm 127:3', 'Luke 1:41, 44']
    },
    {
      id: 'living-animals', topic: 'living', src: 'bhs-13',
      stem: 'A neighbour enjoys hunting wild animals purely for sport and says that animals are simply there for people to use. How does the Bible direct a Christian?',
      options: [
        'Animals have the same standing as humans, so a Christian may never kill one for any reason.',
        'The Bible says nothing about how animals should be treated, so it is entirely a private matter.',
        'A Christian may kill animals only as part of a religious ceremony, never for food or for clothing.',
        'Animals were made for people to use in any way they wish, including hunting them for sport.',
        'God allows animals to be used for food and clothing, but not for cruelty or killing for sport.'
      ],
      answer: 4,
      why: 'The Bible shows that animals matter to Jehovah. He gave humans permission to eat animals and to use their skins for clothing (Genesis 3:21; 9:3), and he allows a person to kill an animal that threatens human life (Exodus 21:28). But he does not allow cruelty to animals or killing them just for sport. A righteous person cares for the animals he owns (Proverbs 12:10).',
      scriptures: ['Genesis 3:21', 'Genesis 9:3', 'Exodus 21:28', 'Proverbs 12:10']
    },
    {
      id: 'worship-belief-alone', topic: 'worship', src: 'bhs-15',
      stem: 'A man says: “I believe in God, and that is enough — what I do with my life is my own business.” What does the Bible say about belief alone?',
      options: [
        'He is right: belief in God is all that matters, and a person’s way of life makes no difference.',
        'Belief is enough for salvation, but a person should also attend a religious service now and then.',
        'Even the demons believe, so faith must be shown by doing what God says if we want to please him.',
        'God accepts everyone who believes in him, whatever they do, because his mercy has no conditions.',
        'Belief matters only at the end of a person’s life; until then, actions are of no concern to God.'
      ],
      answer: 2,
      why: 'The Bible shows that believing in God’s existence is not enough. Even the demons believe that God exists, but they do not obey him (James 2:19). Jesus said that not everyone who calls him Lord would enter the Kingdom, but only the one doing his Father’s will (Matthew 7:21-23). So those who want God to accept their worship must not only believe but also do what he says (Luke 6:46; James 2:14-17).',
      scriptures: ['James 2:19', 'Matthew 7:21-23', 'Luke 6:46', 'James 2:14-17']
    },
    {
      id: 'spirit-demons', topic: 'spirit', src: 'bhs-10',
      stem: 'A Bible student asks where the demons came from, since the Bible says that God made everything good. What does the Bible explain?',
      options: [
        'Demons are the spirits of wicked humans who died and now live on in another realm.',
        'They are angels who rebelled in Noah’s day and joined Satan; God did not take them back.',
        'They are a second group of creatures that God made to test the loyalty of the human family.',
        'They are only symbols of human wrongdoing and do not exist as real spirit creatures at all.',
        'They are fallen humans who were judged in the Flood and were given a second life in heaven.'
      ],
      answer: 1,
      why: 'The Bible shows that the demons were once angels. In Noah’s time some angels rebelled against God, left their home in heaven and came to live as humans because they wanted wives (Genesis 6:1, 2). That was wrong (Jude 6). When the Flood came, those angels returned to heaven, but God did not receive them back into his family (2 Peter 2:4). The Bible calls them demons; they chose to join Satan’s rebellion, and the Devil became their ruler (Matthew 9:34). They can no longer take human form, but they still mislead people (Revelation 12:9).',
      scriptures: ['Genesis 6:1, 2', 'Jude 6', '2 Peter 2:4', 'Matthew 9:34', 'Revelation 12:9']
    },
    {
      id: 'living-two-commands', topic: 'living', src: 'fg-11',
      stem: 'A young Christian is overwhelmed by the many rules people give for living a good life. Which two principles did Jesus say are of prime importance?',
      options: [
        'To keep the Sabbath and to honour one’s parents, since those are the first commands given to Israel.',
        'To give to the poor and to fast regularly, since these are the marks of a sincere worshipper.',
        'To avoid all contact with unbelievers and to keep oneself separate from the rest of society.',
        'To love Jehovah with your whole heart and soul, and to love your neighbour as you love yourself.',
        'To be baptized in water and to take part in the Lord’s Evening Meal every year without fail.'
      ],
      answer: 3,
      why: 'Jesus named two principles that sum up what God asks of us. The first is to love Jehovah with our whole heart, soul and mind; this gives human life its purpose (Matthew 22:36-38). The second is to love our neighbour as ourselves, which leads to peaceful relationships with others (Matthew 22:39, 40). Jesus also gave the Golden Rule: treat others as you want them to treat you (Matthew 7:12).',
      scriptures: ['Matthew 22:36-38', 'Matthew 22:39, 40', 'Matthew 7:12', '1 Corinthians 13:4-7']
    },
    {
      id: 'living-alcohol', topic: 'living', src: 'fg-11',
      stem: 'A new brother asks whether it is wrong for a Christian to drink alcohol at all. What does the Bible teach?',
      options: [
        'God permits drinking in moderation, but he condemns drunkenness and the harm that it causes.',
        'Alcohol is a poison, so a Christian must never touch it in any amount or on any occasion.',
        'The Bible gives no guidance about alcohol, so a Christian may drink as much as he wishes.',
        'Drinking is approved only as part of a religious ritual, never in ordinary daily life at home.',
        'Alcohol is a gift from God, so a Christian may use it as often and as freely as he likes.'
      ],
      answer: 0,
      why: 'The Bible does not forbid a Christian to drink alcohol. It says that Jehovah gives wine that makes the heart glad (Psalm 104:15), and it approves of his people drinking in moderation. But it also warns his people not to keep company with heavy drinkers of wine (Proverbs 23:20), and it lists drunkards among those who will not inherit God’s Kingdom (1 Corinthians 6:10). So drinking in moderation is a personal matter, while drunkenness is a sin that harms health, judgment and family life.',
      scriptures: ['Psalm 104:15', 'Proverbs 23:20', '1 Corinthians 6:10']
    },
    {
      id: 'worship-prayer-heard', topic: 'worship', src: 'fg-12',
      stem: 'A man who speaks harshly to his wife says that his prayers seem to go no higher than the ceiling. What does the Bible say about whether God hears every prayer?',
      options: [
        'God hears every prayer in exactly the same way, whatever the person’s conduct and attitude may be.',
        'God answers only prayers said aloud in a church building, so he should go there to pray.',
        'God does not listen to any human prayer, since he already knows what everyone needs.',
        'Prayer works like a charm: the right words, repeated often enough, will make God respond.',
        'God does not accept all prayers; a wrong course can hinder them, but he hears the repentant.'
      ],
      answer: 4,
      why: 'The Bible invites people of all sorts to draw close to God in prayer (Psalm 65:2), but it also shows that God does not listen to, or accept, all prayers. A husband who mistreats his wife may find that his prayers are hindered (1 Peter 3:7). When the Israelites persisted in badness, God refused to hear their prayers (Isaiah 1:15). Prayer is a privilege, yet God accepts the prayers even of gross sinners when they repent (Isaiah 55:7). So a person who wants God to hear him should turn away from his wrong course (Psalm 66:18).',
      scriptures: ['Psalm 65:2', '1 Peter 3:7', 'Isaiah 1:15', 'Isaiah 55:7', 'Psalm 66:18']
    },
    {
      id: 'worship-unity', topic: 'worship', src: 'fg-13',
      stem: 'A friend asks: “There are so many religions and they all disagree — will people always be divided like this?” What good news does the Bible give?',
      options: [
        'Yes — the divisions will always remain, because each religion must keep its own traditions.',
        'God will end false religion and unite everyone living in the worship of the only true God.',
        'All religions will eventually merge into one world church that keeps every existing custom.',
        'God will force everyone to worship him against their will, so the divisions will end at once.',
        'The divisions will end when all governments agree on one religion and ban the others.'
      ],
      answer: 1,
      why: 'The Bible promises that false religion, which it calls Babylon the Great, will be brought to a sudden end (Revelation 17:5; 18:8). God is already gathering sincere people out of all religions and teaching them the truth (Micah 4:2, 5; Revelation 18:4). After that, everyone living will be united in the worship of the only true God, and false religion will never again mislead and divide mankind (Revelation 18:20, 21; 21:3, 4).',
      scriptures: ['Revelation 17:5', 'Revelation 18:8', 'Micah 4:2, 5', 'Revelation 18:4', 'Revelation 21:3, 4']
    },
    {
      id: 'org-israel', topic: 'org', src: 'fg-14',
      stem: 'A Bible student asks: “God chose Israel as his people, so what changed?” What does the Bible say about who God’s people are now?',
      options: [
        'Nothing changed: natural Jews are still God’s people, and the Christian congregation plays no part.',
        'Israel was never really God’s people; the Christian congregation was the only nation he chose.',
        'God now accepts everyone as his people, with no requirements and no organization of any kind.',
        'Israel lost God’s favour, and the Christian congregation took its place as Jehovah’s witnesses.',
        'God chose a different nation, and the Christian congregation is made up only of former Jews.'
      ],
      answer: 3,
      why: 'Jehovah organized the descendants of Abraham into the nation of Israel and made it the custodian of true worship and of his word (Psalm 147:19, 20). But Israel lost God’s favour when it rejected Jesus, and Jehovah replaced that nation with the Christian congregation (Matthew 21:43; 23:37, 38). Now, in place of the Israelites, true Christians serve as Jehovah’s witnesses (Acts 15:14, 17; 1 Peter 2:9, 10).',
      scriptures: ['Psalm 147:19, 20', 'Matthew 21:43', 'Matthew 23:37, 38', 'Acts 15:14, 17', '1 Peter 2:9, 10']
    },
    {
      id: 'org-clergy', topic: 'org', src: 'wa-tract',
      stem: 'A visitor asks whether Jehovah’s Witnesses have ordained priests or ministers who stand between the congregation and God. What does the Bible show?',
      options: [
        'No — worshippers are all brothers and sisters, equal in God’s eyes, with no clergy class.',
        'Yes — each congregation has a priest who is the only one allowed to teach and pray for others.',
        'Yes — a bishop ordains ministers, and only they may explain the Bible to the congregation.',
        'Only the Governing Body may teach; the congregation members may not speak about the Bible.',
        'Yes — but the clergy are unpaid volunteers who hold the same standing as everyone else.'
      ],
      answer: 0,
      why: 'The Bible does not authorize a clergy class. Everyone dedicated to God is equal in his eyes, and true worshippers are all brothers and sisters. Jesus warned against religious leaders who elevate themselves over others (Matthew 23:4-12), and he said that those who exalt themselves will be humbled, but those who humble themselves will be exalted (Luke 18:14). In the Christian congregation, qualified men serve as elders, or overseers, who care for God’s flock, but they are not priests standing between the congregation and God (1 Peter 5:2, 3).',
      scriptures: ['Matthew 23:4-12', 'Luke 18:14', '1 Peter 5:2, 3']
    },
    {
      id: 'living-fate', topic: 'living', src: 'wa-tract',
      stem: 'A man who was caught cheating says: “It was my fate — I could not help it.” How does the Bible describe human responsibility?',
      options: [
        'God decides everything a person does before birth, so no one is really responsible for his actions.',
        'Fate rules the lives of most people, but Christians are exempt from it because they are chosen.',
        'Each person is responsible for the choices he makes and will render an account for them to God.',
        'A person is responsible only for the things he planned in advance, not for what he does by habit.',
        'Human actions are caused by the stars and cannot be judged by God or by other people at all.'
      ],
      answer: 2,
      why: 'The Bible does not teach that a person’s future is fixed in advance. There is no destiny that forces anyone to act; each one is responsible for what he does and for the choices he makes. The Bible says that each of us will render an account for himself to God (Romans 14:12). That is why it urges people to turn away from their wrong course and choose to do what is right (Isaiah 55:7; Acts 3:19).',
      scriptures: ['Romans 14:12', 'Isaiah 55:7', 'Acts 3:19']
    },
    {
      id: 'life-resurrection-both', topic: 'life', src: 'wa-tract',
      stem: 'A grieving woman asks whether her husband, who never knew God, has any hope of being raised from the dead. What does the Bible say?',
      options: [
        'Only those who served God faithfully during this life will be resurrected; all the others are lost.',
        'He will be resurrected only if the family pays for prayers and services on his behalf.',
        'The dead are already alive in another realm, so they do not need to be resurrected at all.',
        'He will be judged by his deeds in this life and raised only to be sentenced immediately.',
        'Both the righteous and the unrighteous will be resurrected, and the unrighteous will learn.'
      ],
      answer: 4,
      why: 'The Bible says that there will be a resurrection of both the righteous and the unrighteous (Acts 24:15). Those who served God will be blessed for their faithfulness. Those who died without finding God will be raised and given the opportunity to learn about him and his purpose. Only those whom God judges unworthy will not receive a resurrection (John 5:28, 29; Revelation 20:15).',
      scriptures: ['Acts 24:15', 'John 5:28, 29', 'Revelation 20:15']
    }
  ];

  /* ---------- lookups and a safety check, so that one bad entry can never break the page ---------- */
  const topicIds = new Set(TOPICS.map((t) => t.id));
  const problems = [];
  const seen = new Set();
  const good = QUESTIONS.filter((q) => {
    const bad = (msg) => { problems.push(q && q.id ? q.id + ': ' + msg : 'question with no id: ' + msg); return false; };
    if (!q || typeof q !== 'object') return bad('not an object');
    if (!q.id || typeof q.id !== 'string') return bad('missing id');
    if (seen.has(q.id)) return bad('duplicate id');
    seen.add(q.id);
    if (!topicIds.has(q.topic)) return bad('unknown topic "' + q.topic + '"');
    if (!SOURCES[q.src]) return bad('unknown source "' + q.src + '"');
    if (typeof q.stem !== 'string' || q.stem.trim().length < 20) return bad('stem is missing or too short');
    if (!Array.isArray(q.options) || q.options.length !== 5 || q.options.some((o) => typeof o !== 'string' || !o.trim())) return bad('needs exactly five written options');
    if (new Set(q.options).size !== 5) return bad('options must be different from one another');
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 4) return bad('answer must be 0-4');
    if (typeof q.why !== 'string' || q.why.trim().length < 20) return bad('explanation is missing or too short');
    if (!Array.isArray(q.scriptures) || !q.scriptures.length || q.scriptures.some((s) => typeof s !== 'string' || !s.trim())) return bad('needs at least one scripture');
    return true;
  });
  if (problems.length && typeof console !== 'undefined') console.warn('Drill bank: ' + problems.length + ' question(s) skipped — ' + problems.join('; '));

  const byId = new Map(good.map((q) => [q.id, q]));
  const topicById = new Map(TOPICS.map((t) => [t.id, t]));
  const sourceOf = (q) => SOURCES[q.src];
  const pubOf = (q) => PUBS[SOURCES[q.src].pub];
  const topicOf = (q) => topicById.get(q.topic);

  return {
    UPDATED,
    PUBS,
    TOPICS,
    SOURCES,
    QUESTIONS: good,
    problems,
    get: (id) => byId.get(id) || null,
    sourceOf,
    pubOf,
    topicOf,
    /* how many questions sit under each topic / publication (only those that have questions) */
    topicCounts: () => TOPICS.map((t) => ({ topic: t, n: good.filter((q) => q.topic === t.id).length })).filter((x) => x.n > 0),
    pubCounts: () => Object.keys(PUBS).map((k) => ({ pub: PUBS[k], id: k, n: good.filter((q) => SOURCES[q.src].pub === k).length })).filter((x) => x.n > 0),
    sourceCounts: () => Object.keys(SOURCES).map((k) => ({ src: SOURCES[k], id: k, n: good.filter((q) => q.src === k).length })).filter((x) => x.n > 0)
  };
})();
