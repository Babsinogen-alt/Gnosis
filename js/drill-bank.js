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
    },
    qfr: {
      title: 'The Watchtower — Questions From Readers',
      short: 'Questions From Readers',
      kind: 'Magazine section',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1200274728',
      about: 'The Questions From Readers section of The Watchtower. It answers readers’ questions about Bible passages, teachings and Christian living, and sometimes explains an adjusted understanding. The link opens the index of these articles from 1986 onward.'
    },
    kr: {
      title: 'God’s Kingdom Rules!',
      short: 'Kingdom Rules',
      kind: 'Book',
      url: 'https://wol.jw.org/en/wol/publication/r1/lp-e/kr',
      about: 'A book that traces how Jesus has guided his followers to understand God’s Kingdom, including when it began to rule, who its rulers and earthly subjects are, and what loyalty to it requires.'
    },
    lff: {
      title: 'Enjoy Life Forever!—An Interactive Bible Course',
      short: 'Enjoy Life Forever',
      kind: 'Book',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/',
      about: 'A 60-lesson interactive Bible course, arranged in four sections, that walks a student from trusting the Bible and knowing God through to baptism and faithful living.'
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
    },
    'qfr-angels': {
      pub: 'qfr', ref: 'December 2024, p. 30', title: 'Who are “the chosen angels” mentioned at 1 Timothy 5:21?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-december-2024/questions-from-readers/',
      summary: 'Explains that the chosen angels are faithful angels in heaven, some of whom are assigned to protect God’s servants, oversee the preaching work and report to Jehovah.'
    },
    'qfr-sons': {
      pub: 'qfr', ref: 'June 15, 2013, pp. 22-23', title: 'Who were “the sons of the true God” at Genesis 6:2, 4?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2013447',
      summary: 'Shows from the use of the same expression in Job, Psalm 89, 1 Peter and Jude that these were spirit sons of God who took human form and joined Satan’s rebellion.'
    },
    'qfr-anglo': {
      pub: 'qfr', ref: 'June 15, 2012, p. 19', title: 'When did the Anglo-American World Power become the seventh world power?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2012447',
      summary: 'Explains that the seventh world power emerged from Rome and took its position at the beginning of the Lord’s day, when Britain and the United States began to act together during World War I.'
    },
    'qfr-jashar': {
      pub: 'qfr', ref: 'March 15, 2009, p. 32', title: 'Were “the book of Jashar” and “the book of the Wars of Jehovah” inspired writings that were lost?',
      url: 'https://www.jw.org/en/library/magazines/w20090315/Questions-From-Readers/',
      summary: 'Explains why there is no reason to conclude that these two books were inspired; they appear to have been uninspired collections of songs or poetry about Israel’s conflicts.'
    },
    'qfr-trials': {
      pub: 'qfr', ref: 'February 2017, pp. 29-30', title: 'Does God choose in advance the trials we will face?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-february-2017/does-god-determine-trials-we-will-face/',
      summary: 'Explains 1 Corinthians 10:13: Paul describes what Jehovah does during trials, not before them, and the trials Christians face are common to human experience.'
    },
    'qfr-foreknowledge': {
      pub: 'qfr', ref: 'February 2024, p. 30', title: 'What does the Bible reveal about Jehovah’s ability to foretell the future?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-february-2024/Questions-From-Readers%E2%80%8B-February-2024/',
      summary: 'Explains that Jehovah can foretell the future because he has the power to make things happen, that he can choose not to know, and that he respects human free will.'
    },
    'qfr-name-issue': {
      pub: 'qfr', ref: 'August 2023, pp. 18-19', title: 'How was our belief about Jehovah’s name and his sovereignty clarified?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-august-2023/Questions-From-Readers%E2%80%8B-August-2023/',
      summary: 'Explains that there is one great issue, the sanctification of Jehovah’s name, and that the issues of sovereignty and human integrity are facets of it.'
    },
    'qfr-firstborn': {
      pub: 'qfr', ref: 'December 2017, pp. 14-15', title: 'Was the line of the Messiah tied to the firstborn?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-december-2017/line-of-messiah-tied-to-firstborn/',
      summary: 'Shows from the genealogies that a man did not need to be a firstborn son to be an ancestor of the Messiah, and explains the point of Hebrews 12:16.'
    },
    'qfr-third-heaven': {
      pub: 'qfr', ref: 'December 2018, p. 8', title: 'In what sense was Paul “caught away to the third heaven” and “into paradise”?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-december-2018/meaning-third-heaven-paradise/',
      summary: 'Explains that “the third heaven” is likely the Messianic Kingdom, and that the “paradise” Paul saw points to the earthly, spiritual and heavenly blessings of the new world.'
    },
    'qfr-two-sticks': {
      pub: 'qfr', ref: 'July 2016, pp. 31-32', title: 'What is the meaning of the joining together of the two sticks?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016529',
      summary: 'Explains that the two sticks of Ezekiel 37 picture two different groups, the two-tribe kingdom and the ten-tribe kingdom, becoming united, first in 537 B.C.E. and in our time from 1919.'
    },
    'qfr-captivity': {
      pub: 'qfr', ref: 'March 2016, pp. 29-32', title: 'When were God’s people held captive by Babylon the Great?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016203',
      summary: 'Explains that the spiritual captivity of God’s people began in the second century C.E. and ended in 1919, and considers whether Jesus literally stood on the temple battlement.'
    },
    'qfr-inkhorn': {
      pub: 'qfr', ref: 'June 2016, pp. 16-17', title: 'Whom do the man with the secretary’s inkhorn and the six men with smashing weapons symbolize?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016444',
      summary: 'Explains that the man with the secretary’s inkhorn represents Jesus Christ, who marks the great crowd when they are judged as sheep during the great tribulation.'
    },
    'qfr-one-thought': {
      pub: 'qfr', ref: 'November 2025, p. 31', title: 'What “thought” will Jehovah put into the hearts of the nations?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-november-2025/questions-from-readers/',
      summary: 'Explains that the “thought” of Revelation 17:17 is that the nations give their power and authority to the scarlet-colored wild beast, the United Nations.'
    },
    'qfr-peace': {
      pub: 'qfr', ref: 'February 2026, pp. 30-31', title: 'When will the nations proclaim “peace and security”?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-february-2026/questions-from-readers/',
      summary: 'Explains that the timing of the proclamation is not known for sure; it could come before or after the destruction of false religion.'
    },
    'qfr-preach-end': {
      pub: 'qfr', ref: 'August 2025, p. 31', title: 'When will the current preaching work end?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-august-2025/questions-from-readers/',
      summary: 'Explains that the good news will be preached until just before the final end at Armageddon, and how the hailstone message of Revelation 16:21 relates to that preaching.'
    },
    'qfr-resurrection-judgment': {
      pub: 'qfr', ref: 'September 2022, p. 26', title: 'Who will be resurrected on earth, and what type of resurrection will they experience?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2022564',
      summary: 'Explains that the two groups of John 5:28, 29 are the righteous and the unrighteous of Acts 24:15, and that the “resurrection of judgment” is a period of probation.'
    },
    'qfr-premature': {
      pub: 'qfr', ref: 'September 2022, p. 27', title: 'What did Paul mean by “one born prematurely”?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-september-2022/questions-from-readers-september-2022-2/',
      summary: 'Explains the possible meanings of Paul’s expression at 1 Corinthians 15:8: the abrupt and traumatic way Jesus appeared to him, the untimeliness of his conversion, or his unworthiness.'
    },
    'qfr-prov24': {
      pub: 'qfr', ref: 'December 2020, p. 15', title: 'Does Proverbs 24:16 refer to someone who repeatedly falls into sin?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-december-2020/Questions-From-Readers%E2%80%8B-December-2/',
      summary: 'Explains that the “fall” of the righteous one at Proverbs 24:16 refers to repeatedly facing problems or adversities and recovering, not to falling into sin.'
    },
    'qfr-porch': {
      pub: 'qfr', ref: 'October 2024, p. 31', title: 'How tall was the porch of Solomon’s temple?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-october-2024/questions-from-readers/',
      summary: 'Explains why the height of the porch at 2 Chronicles 3:4 is now read as 20 cubits rather than 120.'
    },
    'qfr-way-of-man': {
      pub: 'qfr', ref: 'September 2025, p. 31', title: 'In what sense is “the way of a man with a young woman” beyond comprehension?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-september-2025/questions-from-readers/',
      summary: 'Explains that Proverbs 30:18, 19 describes wonderful things, including how a young man and a young woman can fall in love and have a happy life together.'
    },
    'qfr-iud': {
      pub: 'qfr', ref: 'December 2017, pp. 16-17', title: 'Might married Christians view the IUD as a form of birth control compatible with the Scriptures?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-december-2017/iud-birth-control-christians/',
      summary: 'Explains how copper and hormone IUDs function and that each Christian couple should evaluate the facts and Bible principles and make the decision themselves.'
    },
    'qfr-remarriage': {
      pub: 'qfr', ref: 'April 2022, pp. 30-31', title: 'How does the congregation view the previous marriage and the new marriage after an unscriptural divorce?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-april-2022/questions-from-readers-april-2022-2/',
      summary: 'Explains that the previous marriage ends when a Christian who divorced without Scriptural grounds remarries, that the new marriage is binding, and that he is still subject to judicial action.'
    },
    'qfr-two-covenants': {
      pub: 'qfr', ref: 'June 2026, p. 31', title: 'What two covenants did Paul refer to at Galatians 4:24?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-june-2026/questions-from-readers/',
      summary: 'Explains that Hagar and Sarah at Galatians 4:24 mean the Law covenant and the Abrahamic covenant.'
    },
    'qfr-gal219': {
      pub: 'qfr', ref: 'June 2021, p. 31', title: 'What did Paul mean by “Through law I died toward law”?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-june-2021/Questions-From-Readers%E2%80%8B-June-2021/',
      summary: 'Explains that Paul was speaking of being liberated from the Mosaic Law, which no longer had any hold on him, rather than of dying as a condemned sinner.'
    },
    'qfr-marking': {
      pub: 'qfr', ref: 'August 2024, p. 7', title: 'Is the marking at 2 Thessalonians 3:14 an action by the congregation or by individual Christians?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-august-2024/questions-from-readers/',
      summary: 'Explains that individual Christians, not the elders, do the marking, and that no warning talk is needed.'
    },
    'qfr-applause': {
      pub: 'qfr', ref: 'May 2016, pp. 30-32', title: 'How can the congregation express its joy when a reinstatement is announced?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016363',
      summary: 'Explains, from Jesus’ illustration of the lost sheep, why there may be spontaneous, dignified applause when a reinstatement is announced.'
    },
    'qfr-new-covenant': {
      pub: 'qfr', ref: 'July 2020, p. 31', title: 'When did Jesus become High Priest, and when was the new covenant validated and inaugurated?',
      url: 'https://www.jw.org/en/library/magazines/watchtower-study-july-2020/Questions-From-Readers%E2%80%8B-July-2020/',
      summary: 'Explains that Jesus became High Priest at his baptism in 29 C.E. and that the same process validated and inaugurated the new covenant.'
    },
    'qfr-john6': {
      pub: 'qfr', ref: 'February 15, 1986, pp. 30-31', title: 'In John 6:53, was Jesus referring only to anointed Christians?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1986129',
      summary: 'Explains that John 6:53 applies to all who exercise faith in Jesus, both those with a heavenly hope and those who hope to live on a paradise earth.'
    },
    'qfr-declaration': {
      pub: 'qfr', ref: 'February 15, 1987, p. 31', title: 'Once someone has signed a Declaration Pledging Faithfulness, can that arrangement be terminated?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1987129',
      summary: 'Explains that the Declaration is as morally binding as a legal marriage, that death ends it, and that a mate’s immorality can end it if the innocent one chooses.'
    },
    'qfr-unbaptized': {
      pub: 'qfr', ref: 'February 15, 1989, p. 29', title: 'How should Christians treat one who was an “approved associate” but is no longer qualified?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1989128',
      summary: 'Explains that an unbaptized person who pursues wrongdoing is not disfellowshipped but is treated as a person of the world, and that an elder’s minor children need not be baptized.'
    },
    'qfr-flock': {
      pub: 'qfr', ref: 'August 1, 1991, p. 31', title: 'What basic counsel is Proverbs 27:23 offering?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1991569',
      summary: 'Explains that Proverbs 27:23-27 is counsel for all Christians about diligence, simplicity and contentment, not primarily a text for spiritual overseers.'
    },
    'qfr-1260': {
      pub: 'qfr', ref: 'August 1, 1994, p. 31', title: 'Why did the dates for the three and a half times of Revelation 11:3 differ?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1994567',
      summary: 'Explains that the 1,260 days are 42 months and that Daniel 7:25, Daniel 12:7 and Revelation 11:3 were fulfilled from December 1914 to June 1918.'
    },
    'qfr-sheep-goats': {
      pub: 'qfr', ref: 'July 1, 1997, pp. 30-31', title: 'Are Jehovah’s Witnesses today sharing in a separating work?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1997489',
      summary: 'Explains that the illustration of the sheep and the goats applies after the great tribulation begins, while a vital separation takes place today as people react to the Kingdom message.'
    },
    'qfr-worship-spirit': {
      pub: 'qfr', ref: 'September 15, 2001, p. 28', title: 'What does it mean to worship Jehovah “with spirit”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2001687',
      summary: 'Explains that worship “with spirit” is worship guided by God’s holy spirit and not tied to a physical location, rather than merely zealous worship.'
    },
    'qfr-great-crowd': {
      pub: 'qfr', ref: 'May 1, 2002, pp. 30-31', title: 'In which part of the temple does the great crowd render sacred service?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002327',
      summary: 'Explains that the great crowd worships in an earthly courtyard of Jehovah’s great spiritual temple, not in a spiritual Court of the Gentiles.'
    },
    'qfr-jewish-baptism': {
      pub: 'qfr', ref: 'May 15, 2003, pp. 30-31', title: 'Did Jewish believers baptized at Pentecost 33 C.E. need a personal dedication?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2003368',
      summary: 'Explains that after the Law covenant was removed, Jewish believers who were baptized needed to make a personal dedication to God through Christ.'
    },
    'qfr-pornography': {
      pub: 'qfr', ref: 'July 15, 2006, pp. 29-31', title: 'Can a person be disfellowshipped for engaging in uncleanness?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2006528',
      summary: 'Explains that not all viewing of pornography calls for a judicial hearing, but a settled practice of viewing degrading material without repentance is gross uncleanness.'
    },
    'qfr-calling': {
      pub: 'qfr', ref: 'May 1, 2007, pp. 30-31', title: 'When does the calling of Christians to a heavenly hope cease?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2007327',
      summary: 'Explains that no specific date can be set for the end of the heavenly calling, since some baptized after 1935 have had the heavenly hope.'
    },
    'qfr-sign-language': {
      pub: 'qfr', ref: 'November 15, 2009, pp. 12-13', title: 'Should a sister wear a head covering when interpreting into sign language?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2009846',
      summary: 'Explains when a sister who interprets into sign language should wear a head covering, and why this differs from interpreting between spoken languages.'
    },
    'qfr-unborn': {
      pub: 'qfr', ref: 'April 15, 2009, pp. 12-13', title: 'Is there any hope of a resurrection for a baby that dies in its mother’s womb?',
      url: 'https://www.jw.org/en/library/magazines/w20090415/Questions-From-Readers/',
      summary: 'Explains that the Bible does not directly answer the question, so we cannot be dogmatic; the matter rests with Jehovah, who values the unborn child.'
    },
    'qfr-appointments': {
      pub: 'qfr', ref: 'November 15, 2014, pp. 28-30', title: 'How are elders and ministerial servants appointed in each congregation?',
      url: 'https://www.jw.org/en/library/magazines/w20141115/questions-from-readers/',
      summary: 'Explains that the circuit overseer appoints elders and ministerial servants after discussing the recommendations with the body of elders, and how holy spirit is involved.'
    },
    'qfr-two-witnesses': {
      pub: 'qfr', ref: 'November 15, 2014, p. 30', title: 'Who are the two witnesses mentioned in Revelation chapter 11?',
      url: 'https://www.jw.org/en/library/magazines/w20141115/questions-from-readers/',
      summary: 'Explains that the two witnesses are the anointed brothers who took the lead in 1914, and that the inspection and cleansing of the spiritual temple ran from 1914 to the early part of 1919.'
    },
    'qfr-expectation': {
      pub: 'qfr', ref: 'February 15, 2014, pp. 26-27', title: 'Why were the Jews in expectation of the Messiah?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2014127',
      summary: 'Explains that we cannot confirm that first-century Jews understood Daniel’s prophecy of the 70 weeks, and gives the other reasons the Gospels provide for their expectation.'
    },
    'qfr-resurrection-marriage': {
      pub: 'qfr', ref: 'August 15, 2014, pp. 29-30', title: 'Is there sound reason for hoping that resurrected ones will be able to marry?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2014608',
      summary: 'Explains that Jesus’ words at Luke 20:34-36 may refer to the heavenly resurrection, so we cannot say whether those resurrected on earth will marry.'
    },
    'qfr-head-covering': {
      pub: 'qfr', ref: 'February 15, 2015, p. 30', title: 'When does a female Kingdom publisher need to wear a head covering?',
      url: 'https://www.jw.org/en/library/magazines/w20150215/questions-from-readers/',
      summary: 'Explains that a sister who conducts a Bible study with an unbaptized male publisher present is not Scripturally required to wear a head covering.'
    },
    'qfr-types': {
      pub: 'qfr', ref: 'March 15, 2015, pp. 17-18', title: 'Why do we no longer draw many type-and-antitype comparisons?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2015204',
      summary: 'Explains that we should accept as typical only what the Scriptures themselves teach is typical, and be reluctant to assign an antitype otherwise.'
    },
    'qfr-oaths': {
      pub: 'qfr', ref: 'April 2022, pp. 28-29', title: 'What does the Bible say about the taking of oaths?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2022363',
      summary: 'Explains that Jesus was warning against trivial or meaningless oaths, not forbidding all oaths, and that some oaths are proper, some conflict with God’s will, and some are a matter of conscience.'
    },
    'qfr-tips': {
      pub: 'qfr', ref: 'May 2016, pp. 30-31', title: 'What can help Christians determine whether it is appropriate to give gifts or tips to government employees?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016363',
      summary: 'Explains that a Christian must be honest, obey the law, and act according to his Bible-trained conscience; a gift to obtain an unlawful favor is a bribe, but a small token for a legitimate service may be appropriate.'
    },
    'qfr-bethzatha': {
      pub: 'qfr', ref: 'May 2016, p. 32', title: 'What could have caused the water of Jerusalem’s pool of Bethzatha to be “stirred up”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016363',
      summary: 'Explains that the pool has been identified as a ritual bath fed from an adjacent reservoir through a sluice gate, and that John 5:4 is not found in highly regarded ancient manuscripts.'
    },
    'qfr-psalm144': {
      pub: 'qfr', ref: 'April 2018, p. 32', title: 'Why was the wording of Psalm 144:12-15 adjusted in the 2013 revision?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2018370',
      summary: 'Explains that the Hebrew allows both renderings, and that rendering the first word of verse 12 as “then” applies the blessings to the righteous rather than to the wicked.'
    },
    'qfr-isaiah60': {
      pub: 'qfr', ref: 'July 2024, pp. 30-31', title: 'Who is the “woman” mentioned at Isaiah 60:1, and how does she “arise” and “shed light”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2024483',
      summary: 'Explains that the woman was Zion, or Jerusalem, and that the prophecy has a greater fulfillment in “the Jerusalem above,” which arose and shed light through her anointed children.'
    },
    'qfr-battlement': {
      pub: 'qfr', ref: 'March 2016, pp. 31-32', title: 'Did Satan physically take Jesus to the temple when tempting him?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016203',
      summary: 'Explains that we cannot be certain whether Jesus actually stood on the temple complex or did so only by means of a vision; the possibility that he literally went to Jerusalem cannot be ruled out.'
    },
    'qfr-satan-fallen': {
      pub: 'qfr', ref: 'August 1, 2004, p. 28', title: 'What did Jesus mean when he said that he beheld Satan “already fallen like lightning from heaven”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004566',
      summary: 'Explains that Satan had not yet been cast out in Jesus’ day; Jesus was evidently referring to Satan’s future ouster and emphasizing its certainty.'
    },
    'qfr-cast-out': {
      pub: 'qfr', ref: 'May 15, 2009, p. 18', title: 'When was Satan cast out of heaven?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2009367',
      summary: 'Explains that the Bible does not give the exact time, but that Satan’s ouster closely followed the establishment of the Messianic Kingdom in 1914.'
    },
    'qfr-lucifer': {
      pub: 'qfr', ref: 'September 15, 2002, pp. 30-31', title: 'Is Lucifer a name that the Bible uses for Satan?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002687',
      summary: 'Explains that “Lucifer” comes from the Latin Vulgate and that the Hebrew expression “shining one” refers to the Babylonian dynasty, not to Satan; also explains why David is listed as Jesse’s seventh son.'
    },
    'qfr-trumpets': {
      pub: 'qfr', ref: 'April 1, 1990, p. 31', title: 'When did the seven angelic trumpet blasts of Revelation begin to sound?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1990251',
      summary: 'Explains that the blowing of the seven trumpets began in 1922 and got well under way during the 1920’s, although public exposure of Christendom began earlier.'
    },
    'qfr-perfection': {
      pub: 'qfr', ref: 'November 15, 2010, p. 22', title: 'How can humans today “be perfect”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2010846',
      summary: 'Explains that “perfect” can mean complete or mature according to a standard, so Christians can be perfect in a relative sense by showing complete love, as God does.'
    },
    'qfr-polygamy': {
      pub: 'qfr', ref: 'August 1, 2003, p. 28', title: 'Jehovah allowed polygamy among the ancient Israelites, but he does not allow it now. Is his standard changeable?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2003567',
      summary: 'Explains that Jehovah’s standard has always been one husband and one wife; he tolerated and regulated polygamy for a time, but that toleration ended with the Christian congregation.'
    },
    'qfr-29ce': {
      pub: 'qfr', ref: 'November 15, 1991, p. 31', title: 'Why is 29 C.E. considered to be a pivotal date in Bible history rather than 14 C.E.?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1991849',
      summary: 'Explains that Luke 3:1-3, Daniel’s prophecy of the seventy weeks, and other Bible details enable us to calculate that John’s ministry began in the spring of 29 C.E. and Jesus was baptized that autumn.'
    },
    'qfr-fruitage': {
      pub: 'qfr', ref: 'June 2020, p. 17', title: 'Are the qualities listed at Galatians 5:22, 23 the only aspects of “the fruitage of the spirit”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2020446',
      summary: 'Explains that Galatians 5:22, 23 does not set out a complete list of Christian qualities; God’s spirit can help us to develop other qualities.'
    },
    'qfr-final-test': {
      pub: 'qfr', ref: 'August 15, 2006, p. 31', title: 'After the final test at the end of the Millennium, will it be possible for humans to sin and die?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2006607',
      summary: 'Explains that after the final test humans will still be free moral agents; although it is possible for them to rebel and be destroyed, that is very unlikely.'
    },
    'qfr-clean-beasts': {
      pub: 'qfr', ref: 'March 15, 2007, p. 31', title: 'How many of the clean beasts did Noah take into the ark?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2007208',
      summary: 'Explains that the repeated Hebrew number denotes distribution, not addition, so Noah took seven of each clean beast, not seven pairs.'
    },
    'qfr-olive-leaf': {
      pub: 'qfr', ref: 'February 15, 2004, p. 31', title: 'Where did the dove find the olive leaf?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004127',
      summary: 'Explains that some trees apparently retained their vitality and sprouted fresh shoots as the waters receded, and that the leaf showed the lower valleys were becoming free of water.'
    },
    'qfr-moses-error': {
      pub: 'qfr', ref: 'October 15, 1987, pp. 30-31', title: 'What was Moses’ error that cost him the privilege of entering the Promised Land?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1987768',
      summary: 'Explains that Moses’ error was more than striking the crag: he acted out of a bitter spirit and failed to sanctify God before the eyes of the people.'
    },
    'qfr-moses-christ': {
      pub: 'qfr', ref: 'November 15, 1992, p. 30', title: 'At Hebrews 11:26, is Moses spoken of as “the Christ,” or was he rather a type of Jesus Christ?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1992848',
      summary: 'Explains that although Moses set a pattern for the Messiah, the primary meaning is that Moses himself was God’s anointed one, commissioned to lead Israel out of Egypt.'
    },
    'qfr-forgive-sins': {
      pub: 'qfr', ref: 'April 15, 1996, pp. 28-29', title: 'Do Jesus’ words at John 20:23 mean that Christians can forgive sins?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1996287',
      summary: 'Explains that Christians in general, and even elders, do not have divine authority to forgive sins; the apostles were given a unique authority through the holy spirit.'
    },
    'qfr-sinless': {
      pub: 'qfr', ref: 'August 1, 1988, p. 31', title: 'Did Jesus mean that some humans are sinless when he said, “If you were blind, you would have no sin”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1988569',
      summary: 'Explains that all humans are sinners; Jesus was referring to the serious sin of the religious leaders who claimed to see but rejected him.'
    },
    'qfr-sin-crouching': {
      pub: 'qfr', ref: 'February 1, 1994, p. 31', title: 'Why does Genesis 4:7 use the image of a wild beast if animals ate only vegetation before the Flood?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1994088',
      summary: 'Explains that Moses used language adapted to his readers, who were familiar with the post-Flood world, as he did with the names “Assyria” and “sword.”'
    },
    'qfr-singleness': {
      pub: 'qfr', ref: 'November 15, 2012, p. 20', title: 'Do Jesus’ words at Matthew 19:10-12 suggest that the gift of singleness is received in a mysterious way?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2012849',
      summary: 'Explains that single Christians are not born with or granted the gift of singleness; they deliberately make room for it by remaining unmarried to advance Kingdom interests.'
    },
    'qfr-seed-of-god': {
      pub: 'qfr', ref: 'September 15, 1987, p. 31', title: 'What is “the seed of God” mentioned at Malachi 2:15?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1987689',
      summary: 'Explains that “the seed of God” refers to the nation of ancient Israel, which God created by bringing it into the Law covenant and which had to keep religiously pure.'
    },
    'qfr-baptism-attitude': {
      pub: 'qfr', ref: 'April 1, 1995, pp. 30-31', title: 'What attitude should be displayed at Christian baptisms?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995247',
      summary: 'Explains that baptism is a serious step that should be marked by joy, but not by grimness, outbursts, special gestures, robes, a victory parade, flowers or a party.'
    },
    'qfr-deal-satan': {
      pub: 'qfr', ref: 'November 1, 1986, p. 31', title: 'How could Jehovah deal directly with Satan, as the book of Job shows?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1986809',
      summary: 'Explains that God has always dealt with humans through his Son, the Word, even before Adam sinned; the book of Job does not say whether an intermediary was involved when Jehovah spoke with Satan.'
    },
    'qfr-means-of-death': {
      pub: 'qfr', ref: 'July 1, 2003, p. 30', title: 'At Hebrews 2:14, why is Satan called “the one having the means to cause death”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2003486',
      summary: 'Explains that Satan can cause the physical death of humans, personally or through agents, but that he does not have unlimited power over death.'
    },
    'qfr-read-minds': {
      pub: 'qfr', ref: 'June 15, 2003, p. 30', title: 'Does Satan the Devil have the ability to read the human mind?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2003447',
      summary: 'Explains that although we cannot be dogmatic, it appears that neither Satan nor his demons can read our thoughts, though Satan can discern our weaknesses and put thoughts into our minds.'
    },
    'qfr-stephen': {
      pub: 'qfr', ref: 'January 1, 2005, p. 31', title: 'Does Stephen’s exclamation at Acts 7:59 indicate that prayers should be directed to Jesus?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2005007',
      summary: 'Explains that Stephen made an exceptional appeal to the resurrected Jesus whom he saw in vision; his words do not set a precedent for praying to Jesus.'
    },
    'qfr-jesus-name': {
      pub: 'qfr', ref: 'April 15, 2002, p. 31', title: 'Is it proper to approach God in prayer without saying something like “in Jesus’ name”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002288',
      summary: 'Explains that Christians ought to pray in Jesus’ name, but that Jehovah does not require a set formula; the heart condition is a key factor.'
    },
    'qfr-shechinah': {
      pub: 'qfr', ref: 'August 15, 2005, p. 31', title: 'In ancient Israel, what was signified by the miraculous light sometimes called Shechinah?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2005608',
      summary: 'Explains that the light represented Jehovah’s invisible presence in the Most Holy of the tabernacle and the temple, and that it did not mean that God was physically present.'
    },
    'qfr-other-sheep': {
      pub: 'qfr', ref: 'April 15, 1995, p. 31', title: 'Is there a difference between the Biblical terms “other sheep” and “great crowd”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995288',
      summary: 'Explains that “other sheep” is the broader term for all of God’s servants with an earthly hope, while the “great crowd” is the more limited category of those who survive the great tribulation.'
    },
    'qfr-unbelievers': {
      pub: 'qfr', ref: 'May 15, 1993, p. 31', title: 'Will people be resurrected if they do not accept true Christianity now and die before the great tribulation?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1993368',
      summary: 'Explains that many who die before the great tribulation will evidently be resurrected, but that those whom God judges to be goats will not; we should not speculate about individuals.'
    },
    'qfr-mephibosheth': {
      pub: 'qfr', ref: 'March 2022, p. 13', title: 'Why does 2 Samuel 21:7-9 say that David showed compassion for Mephibosheth but then handed him over for execution?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2022328',
      summary: 'Explains that two different men were named Mephibosheth: Jonathan’s son, to whom David showed compassion, and Saul’s son, who was among those handed over to the Gibeonites.'
    },
    'qfr-mediator': {
      pub: 'qfr', ref: 'August 15, 1989, pp. 30-31', title: 'Is Jesus the Mediator only for spirit-anointed Christians or for all mankind?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1989609',
      summary: 'Explains that the Bible uses “mediator” in a legal sense: Jesus is the Mediator of the new covenant, which God made with anointed Christians, while others benefit from his ransom and approach Jehovah through him.'
    },
    'qfr-great-crowd-now': {
      pub: 'qfr', ref: 'August 1, 1986, p. 31', title: 'Can a Christian who has earthly hopes be called part of the “great crowd” now?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1986569',
      summary: 'Explains that it is appropriate to apply the term “great crowd” to loyal Christians with an earthly hope now, in view of their prospects, since they must be gathered before the great tribulation.'
    },
    'qfr-token-seal': {
      pub: 'qfr', ref: 'April 2016, p. 32', title: 'What are the “token” and the “seal” that each anointed Christian receives from God?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016289',
      summary: 'Explains that the “token” is a first instalment or pledge of the heavenly reward, and that the “seal” is holy spirit marking the anointed as God’s possession.'
    },
    'qfr-high-priest': {
      pub: 'qfr', ref: 'June 1, 1995, pp. 30-31', title: 'How do the benefits of Jesus’ high-priestly services apply to the “other sheep” now?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995405',
      summary: 'Explains that Christians with an earthly hope benefit now from Jesus’ service as High Priest, approaching God with freeness of speech and receiving mercy and help at the right time.'
    },
    'qfr-life-in-himself': {
      pub: 'qfr', ref: 'September 15, 2003, pp. 30-31', title: 'What does having “life in himself” mean?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2003687',
      summary: 'Explains that for Jesus, having “life in himself” means the power to give life and to resurrect, while for his followers having “life in yourselves” means entering into the fullness of life.'
    },
    'qfr-keep-silent': {
      pub: 'qfr', ref: 'March 1, 2006, pp. 28-29', title: 'What did Paul mean when he said that women should “keep silent in the congregations”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2006167',
      summary: 'Explains that Christian women “keep silent” by not trying to assume the role of a male and instruct the congregation, not by refraining from all speaking at meetings.'
    },
    'qfr-business': {
      pub: 'qfr', ref: 'October 1, 1993, pp. 29-30', title: 'Would it be fitting for a Christian to go into business with an unbeliever?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1993727',
      summary: 'Explains that Paul was not setting out a formal rule against going into business with an unbeliever, but that his counsel should not be ignored and can help Christians avoid problems and compromise.'
    },
    'qfr-unbelievers-term': {
      pub: 'qfr', ref: 'July 1, 2004, pp. 30-31', title: 'At 2 Corinthians 6:14, to whom is Paul referring when he uses the term “unbelievers”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004486',
      summary: 'Explains that “unbelievers” are those who are clearly no part of the Christian congregation; Bible students and unbaptized publishers should not be called unbelievers, but marriage is to be “only in the Lord.”'
    },
    'qfr-pray-expelled': {
      pub: 'qfr', ref: 'December 1, 2001, pp. 30-31', title: 'Does Jeremiah 7:16 mean that Christians would not pray about someone expelled from the congregation?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2001887',
      summary: 'Explains that not all who are expelled have committed a sin that incurs death; one who feels moved to pray about such a person should do so only in private.'
    },
    'qfr-144000': {
      pub: 'qfr', ref: 'September 1, 2004, pp. 30-31', title: 'Why do Jehovah’s Witnesses take the number 144,000 literally and not symbolically?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004647',
      summary: 'Explains that the context of Revelation 7:4 contrasts a definite number with the unnumbered great crowd, and that Revelation also contains literal numbers.'
    },
    'qfr-harmagedon': {
      pub: 'qfr', ref: 'February 1, 2007, p. 31', title: 'What is “the war of God the Almighty” at Har–Magedon, and what will be the outcome?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2007087',
      summary: 'Explains that Har–Magedon is the future earth-wide battle in which Jesus Christ destroys God’s enemies, that the place is not literal, and that the outcome will be a paradise earth.'
    },
    'qfr-sand-of-sea': {
      pub: 'qfr', ref: 'December 1, 2002, p. 29', title: 'Does Revelation 20:8 imply that a vast number will be misled by Satan at the final test?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002886',
      summary: 'Explains that the expression “as the sand of the sea” often represents a number that is unknown but sizable, not necessarily immense or overwhelming.'
    },
    'qfr-kingdom-come': {
      pub: 'qfr', ref: 'June 1, 1996, p. 31', title: 'Is it correct to speak of or pray for God’s Kingdom to come to the earth?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1996407',
      summary: 'Explains that strictly speaking God’s Kingdom is heavenly and will never be transferred to the earth, but that praying in line with the words “Let your kingdom come” is still proper.'
    },
    'qfr-flesh-saved': {
      pub: 'qfr', ref: 'February 15, 1997, p. 29', title: 'Does Matthew 24:22 mean that many new ones will come over to God’s side during the great tribulation?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1997128',
      summary: 'Explains that Jesus’ words do not suggest that people will wake up and become disciples after the great tribulation begins; now is the time to preach and make disciples.'
    },
    'qfr-no-man-ascended': {
      pub: 'qfr', ref: 'June 15, 2006, p. 30', title: 'What did Jesus mean when he said: “No man has ascended into heaven”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2006447',
      summary: 'Explains that Jesus could teach Nicodemus about heavenly things because he had descended from heaven; no one else had been there to explain them.'
    },
    'qfr-never-die': {
      pub: 'qfr', ref: 'January 15, 1989, p. 31', title: 'Why did Jesus promise that those putting faith in him “would never die at all”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1989049',
      summary: 'Explains that Jesus meant that faith in him leads to everlasting life; faithful ones who die will be resurrected, and those who survive the great tribulation will not have to die at all.'
    },
    'qfr-peters-angel': {
      pub: 'qfr', ref: 'June 1, 2005, p. 31', title: 'Why did the disciples say, “It is his angel,” when Peter was at the door?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2005407',
      summary: 'Explains that the disciples may have assumed that an angelic messenger representing Peter stood at the gate; the idea that each servant of God has his own angel is not taught in the Bible.'
    },
    'qfr-new-heavens': {
      pub: 'qfr', ref: 'June 15, 2001, p. 31', title: 'Why does 2 Peter 3:13 speak of “new heavens” whereas Revelation 21:1 says “a new heaven”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2001447',
      summary: 'Explains that the difference is a grammatical detail of the original languages: Peter used the Greek plural, while John drew on the Septuagint rendering of Isaiah 65:17, which has the singular.'
    },
    'qfr-proverbs8': {
      pub: 'qfr', ref: 'August 1, 2006, p. 31', title: 'How do we know that Proverbs 8:22-31 applies to Jesus in his prehuman existence?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2006567',
      summary: 'Explains that the wisdom described in Proverbs 8 was produced, brought forth, speaks and acts as a person, and was beside Jehovah as a master worker, so it cannot be merely divine wisdom in the abstract.'
    },
    'qfr-wolf-lamb': {
      pub: 'qfr', ref: 'September 15, 1991, p. 31', title: 'Why does Isaiah 11:6 say that the wolf will reside “for a while” with the male lamb?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1991688',
      summary: 'Explains that the peace among animals will be permanent, but that the Hebrew word means to reside for a time, so the animals will not be together constantly.'
    },
    'qfr-not-peace': {
      pub: 'qfr', ref: 'July 2022, p. 31', title: 'What did Jesus mean when he said: “Do not think I came to bring peace”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2022487',
      summary: 'Explains that Jesus’ teachings would cause divisions in some families, so that those who become his disciples must keep their love for God in first place while continuing to love their relatives.'
    },
    'qfr-psalm22': {
      pub: 'qfr', ref: 'April 2021, pp. 30-31', title: 'Why did Jesus just before his death quote David’s words found at Psalm 22:1?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2021363',
      summary: 'Explains that it would be wrong to conclude that Jesus was disappointed or lacked faith, and considers possible reasons why he quoted the psalm, such as drawing attention to the whole psalm and to his own innocence.'
    },
    'qfr-lend': {
      pub: 'qfr', ref: 'October 15, 2004, p. 29', title: 'Did Jesus mean that his followers should not ask back even the principal of a loan?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004767',
      summary: 'Explains that Jesus’ words at Luke 6:35 are best understood against the background of the Mosaic Law, and that an interest-free loan with a view to full repayment may be fitting, while a gift to a needy brother is also an expression of love.'
    },
    'qfr-narrow-door': {
      pub: 'qfr', ref: 'June 15, 1998, pp. 30-31', title: 'What did Jesus mean by “exert yourselves vigorously to get in through the narrow door”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1998447',
      summary: 'Explains that in the first century the “many” were the Jews who wanted God’s favor on their own terms, and that today Jesus’ words call for wholehearted effort in God’s service.'
    },
    'qfr-prepare-place': {
      pub: 'qfr', ref: 'May 15, 1988, p. 31', title: 'What did Jesus do “to prepare a place” in heaven for his followers?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1988369',
      summary: 'Explains that Jesus promised abiding places in the spiritual heavens, and that he prepared the way by presenting to God the value of his lifeblood, on the basis of which the new covenant was established.'
    },
    'qfr-slaves-friends': {
      pub: 'qfr', ref: 'June 15, 1988, p. 31', title: 'Should Christians view themselves as Jesus’ “slaves,” or as his “friends”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1988449',
      summary: 'Explains that Christians are both slaves of God and of Christ and, at the same time, trusted friends to whom Jesus makes known the things he has heard from his Father.'
    },
    'qfr-all-israel': {
      pub: 'qfr', ref: 'June 15, 2008, p. 28', title: 'Did Paul mean that at some point all Jews would be converted to Christianity?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2008446',
      summary: 'Explains that “all Israel” refers to the 144,000 spirit-anointed Christians, the Israel of God, and that Paul was not foretelling a mass conversion of Jews.'
    },
    'qfr-as-often': {
      pub: 'qfr', ref: 'January 1, 2003, p. 31', title: 'What did Paul mean when he said: “As often as you eat this loaf and drink this cup”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2003007',
      summary: 'Explains that Paul used a Greek word meaning “whenever,” not “frequently,” and that the Memorial of Jesus’ death is properly observed once a year.'
    },
    'qfr-every-family': {
      pub: 'qfr', ref: 'January 15, 1996, p. 31', title: 'Are there families in heaven, and does each human family get its name from Jehovah?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1996048',
      summary: 'Explains that there are no fleshly families in heaven but that the Bible speaks figuratively of a spiritual family in heaven; on earth, Paul had in mind extended family lines, and Jehovah originated the family arrangement.'
    },
    'qfr-name-above': {
      pub: 'qfr', ref: 'November 15, 1995, p. 30', title: 'What is “the name that is above every other name” that God gave to Jesus?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995849',
      summary: 'Explains that Jesus received his elevated name after his resurrection and that it is the highest name of all God’s creatures, not a name above Jehovah’s.'
    },
    'qfr-widow': {
      pub: 'qfr', ref: 'April 1, 2007, p. 31', title: 'How are we to understand that a widow must be “a wife of one husband”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2007247',
      summary: 'Explains that “a wife of one husband” does not mean that a widow must have been married only once, but that she must have been a devoted and loyal wife who was faithful to her husband and free from moral lapses.'
    },
    'qfr-word-of-god': {
      pub: 'qfr', ref: 'September 2016, p. 13', title: 'What is “the word of God” that Hebrews 4:12 says “is alive and exerts power”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2016690',
      summary: 'Explains that the context shows that Paul was referring to the message, or expression of God’s purpose, such as we find in the Bible.'
    },
    'qfr-storms-satan': {
      pub: 'qfr', ref: 'December 1, 1974, pp. 735-736', title: 'Might Satan be responsible for some of the severe storms and floods?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1974886',
      summary: 'Explains that there is no clear Scriptural indication that Satan directly causes destructive storms and floods; humans are often to blame, although Satan has indirectly influenced them.'
    },
    'qfr-abortion-law': {
      pub: 'qfr', ref: 'August 1, 1977, pp. 478-480', title: 'What do Exodus 21:22, 23 really say about hurting a pregnant woman?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1977570',
      summary: 'Examines the Hebrew text and shows that the “fatal accident” could apply to the mother or to the child in her womb, so that the Law required “soul for soul” for causing either death.'
    },
    'qfr-alpha-omega': {
      pub: 'qfr', ref: 'January 1, 1953, p. 31', title: 'Is the “Alpha and Omega” of Revelation 22:13 Christ, or Jehovah?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1953008',
      summary: 'Explains that the title is applied to Jehovah in its unlimited sense, while its use of Jesus is limited to his death and resurrection.'
    },
    'qfr-angels-worship': {
      pub: 'qfr', ref: 'November 15, 1970, pp. 702-704', title: 'How are we to understand that all the angels worship Jesus? (Hebrews 1:6)',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1970847',
      summary: 'Explains that the Hebrew and Greek verbs can mean to bow down or do obeisance, and that the angels render to Jesus the obeisance due to God’s representative, not worship as to a deity.'
    },
    'qfr-raise-temple': {
      pub: 'qfr', ref: 'June 1, 1973, pp. 350-352', title: 'Does John 2:19 indicate that Jesus would resurrect himself?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1973406',
      summary: 'Explains that God resurrected Jesus, and that Jesus could speak of raising up the temple of his body in a prophetic sense and because he had authority to receive life again.'
    },
    'qfr-adultery-confess': {
      pub: 'qfr', ref: 'June 1, 1973, pp. 350-352', title: 'Must a Christian who commits adultery also confess it to his marriage mate?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1973406',
      summary: 'Explains that he must make his transgression known to the innocent mate before the judicial committee can acknowledge his repentance as genuine.'
    },
    'qfr-speak-to-adam': {
      pub: 'qfr', ref: 'November 1, 1978, p. 31', title: 'Did Jehovah God speak to Adam directly or through an angel?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1978808',
      summary: 'Explains that likely God spoke to Adam through his Son, the Word, who later became Jesus.'
    },
    'qfr-predestined-die': {
      pub: 'qfr', ref: 'March 15, 1985, p. 31', title: 'Was it predetermined that Adam and Eve would have to die? (Hebrews 9:27)',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1985209',
      summary: 'Explains that the verse primarily applies to the high priest on Atonement Day and can also describe mankind’s inherited death, but that it does not support predestination.'
    },
    'qfr-430-years': {
      pub: 'qfr', ref: 'March 1, 1953, p. 159', title: 'How do Galatians 3:17 and Exodus 12:40 fit together?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1953169',
      summary: 'Explains that the 430 years of sojourning included about 215 years in Canaan and 215 years in Egypt, so the two texts do not clash.'
    },
    'qfr-judge-angels': {
      pub: 'qfr', ref: 'December 1, 1979, pp. 30-31', title: 'How is it that Christians “judge angels”? (1 Corinthians 6:3)',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1979891',
      summary: 'Explains that this evidently refers to anointed Christians sharing with Christ in the future execution of judgment on the wicked angels.'
    },
    'qfr-abraham-return': {
      pub: 'qfr', ref: 'November 1, 1968, p. 672', title: 'Why did Abraham say that he and Isaac would return? (Genesis 22:5)',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1968806',
      summary: 'Explains that Abraham expected that God would resurrect Isaac so that the promised seed could come through him.'
    },
    'kr-kingdom-light': {
      pub: 'kr', ref: 'Chapter 5', title: 'The King Shines Light on the Kingdom',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014244',
      summary: 'Traces how Christ guided his followers to understand when God’s Kingdom began to rule, who its rulers and earthly subjects are, and what loyalty to it requires.'
    },
    'kr-moral-refinements': {
      pub: 'kr', ref: 'Chapter 11', title: 'Moral Refinements—Reflecting God’s Holiness',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102014250',
      summary: 'Shows how Christ has refined his followers morally, including the 1908 vow, private conduct, the balanced view of alcohol, tobacco in 1973, blood, and keeping the congregation clean.'
    },
    'w-great-crowd-origin': {
      pub: 'w', ref: 'February 1, 1995, pp. 9-14', title: 'A Great Crowd of True Worshipers—From Where Have They Come?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995083',
      summary: 'Explains who the other sheep and the great crowd are, when the sheep and goats parable applies, and how the 1935 understanding of the great crowd corrected an earlier view.'
    },
    'w-flashes-1': {
      pub: 'w', ref: 'May 15, 1995, pp. 15-20', title: 'Part 1—Flashes of Light—Great and Small',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995364',
      summary: 'Reviews flashes of spiritual light from 1919 to 1936, including the sheep and goats, Armageddon, Christmas, the name Jehovah’s Witnesses, the restoration prophecies, the great crowd and the cross.'
    },
    'w-flashes-2': {
      pub: 'w', ref: 'May 15, 1995, pp. 21-26', title: 'Part 2—Flashes of Light—Great and Small',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995365',
      summary: 'Reviews further flashes of light, including “the higher powers” in 1962, congregation appointments, neutrality, the sanctity of blood, tobacco, and refinements in terminology.'
    },
    'w-watchman': {
      pub: 'w', ref: 'January 1, 2000, pp. 6-11', title: 'Serving With the Watchman',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2000001',
      summary: 'Reviews how Jehovah has used a watchman class since the 19th century, including the origin and 1919 fall of Babylon the Great and the 1928 rejection of the Great Pyramid.'
    },
    'qfr-blood-fractions': {
      pub: 'qfr', ref: 'June 15, 2000, pp. 29-31', title: 'Do Jehovah’s Witnesses accept any medical products derived from blood?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2000447',
      summary: 'Explains that whole blood and its four primary components are refused, while the use of fractions is a personal conscientious decision.'
    },
    'w-ransom-correspondence': {
      pub: 'w', ref: 'June 15, 2011, pp. 11-15', title: 'God Recommends His Love to Us',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2011443',
      summary: 'Explains how God declared men righteous on the basis of the ransom and clarifies what the “corresponding ransom” consists of.'
    },
    'w-great-tribulation': {
      pub: 'w', ref: 'July 15, 2013, pp. 3-8', title: '“Tell Us, When Will These Things Be?”',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2013530',
      summary: 'Answers three “when” questions about Jesus’ prophecy, including the clarified timing of the great tribulation and of Jesus’ arrival.'
    },
    'w-faithful-slave': {
      pub: 'w', ref: 'July 15, 2013, pp. 20-25', title: '“Who Really Is the Faithful and Discreet Slave?”',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2013533',
      summary: 'Explains the 2013 clarified understanding of Jesus’ illustration of the faithful and discreet slave, including when it is fulfilled and who the slave and the domestics are.'
    },
    'rr-christendom-jerusalem': {
      pub: 'rr', ref: 'Teaching Box 16A, p. 174', title: 'Is Christendom the Antitypical Jerusalem?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102017945',
      summary: 'Explains why the publications no longer refer to Christendom as the antitype of apostate Jerusalem.'
    },
    'w-king-north': {
      pub: 'w', ref: 'May 2020, pp. 2-7', title: '“The King of the North” in the Time of the End',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2020400',
      summary: 'Identifies the king of the north and the king of the south from 1870 to 1991 and explains why the list of kings in Daniel chapter 11 was adjusted.'
    },
    'w-sodom-resurrection': {
      pub: 'w', ref: 'May 2024, pp. 2-7', title: 'Trust in the Merciful “Judge of All the Earth”!',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2024404',
      summary: 'Explains what we do and do not know about the resurrection of unrighteous people, including those destroyed in Sodom and Gomorrah.'
    },
    'w-removed-help': {
      pub: 'w', ref: 'August 2024, pp. 26-31', title: 'Help for Those Who Are Removed From the Congregation',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2024534',
      summary: 'Explains the 2024 change from “disfellowshipping” to “removal from the congregation” and how elders and the congregation can help those who have been removed.'
    },
    'w-additional-education': {
      pub: 'w', ref: 'May 2026, pp. 14-19', title: 'Make Wise Decisions Regarding Additional Education',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2026402',
      summary: 'Discusses Bible principles for deciding whether to obtain additional education and explains that the decision is a personal one that no one should judge.'
    },
    'w-insight-given': {
      pub: 'w', ref: 'March 15, 1989, pp. 17-22', title: 'Insight That Jehovah Has Given',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1989206',
      summary: 'Reviews key truths that Jehovah gave his servants to discern, including the Trinity in 1882, God’s name, the soul in 1880 and 1894, neutrality in 1939, the issue of sovereignty in 1941, and Bible chronology.'
    },
    'w-first-resurrection': {
      pub: 'w', ref: 'January 1, 2007, pp. 25-30', title: '“The First Resurrection”—Now Under Way!',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2007006',
      summary: 'Explains what the first resurrection is, why it is progressive during Christ’s presence, and why it began between 1914 and 1935, possibly in the spring of 1918.'
    },
    'w-future-judgments': {
      pub: 'w', ref: 'May 2024, pp. 8-13', title: 'What Do We Know About Jehovah’s Future Judgments?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2024405',
      summary: 'Explains why the Flood account is no longer viewed as a prophetic type and what we do and do not know about how people will be judged during the great tribulation.'
    },
    'w-heeding-warnings': {
      pub: 'w', ref: 'September 2024, pp. 20-25', title: 'Are You Heeding the Warnings?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2024566',
      summary: 'Reviews Jesus’ parables of the sheep and the goats, the virgins and the talents, and explains how his words about being taken along or abandoned apply.'
    },
    'w-psalm-91': {
      pub: 'w', ref: 'September 2026, pp. 2-7', title: 'Trust In Jehovah for Protection',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2026560',
      summary: 'Explains what kind of protection Psalm 91 promises and how Jesus’ response to Satan’s temptation shows that the psalm promises complete protection.'
    },
    'bh-10': {
      pub: 'bh', ref: 'Chapter 10', title: 'Spirit Creatures—How They Affect Us',
      url: 'https://www.jw.org/en/library/books/bible-teach/angels-and-demons-spirit-creatures/',
      summary: 'Explains where angels came from, how they support God’s people, how some angels became demons, how demons mislead people, and how to resist wicked spirits.'
    },
    'bh-3': {
      pub: 'bh', ref: 'Chapter 3', title: 'What Is God’s Purpose for the Earth?',
      url: 'https://www.jw.org/en/library/books/bible-teach/gods-purpose-earth-mankind/',
      summary: 'Explains God’s purpose for an earthly paradise, how Satan became the Devil and challenged God’s way of ruling, who rules this world, and what the new earth will be like.'
    },
    'bh-4': {
      pub: 'bh', ref: 'Chapter 4', title: 'Who Is Jesus Christ?',
      url: 'https://www.jw.org/en/library/books/bible-teach/who-is-jesus-christ/',
      summary: 'Explains what the titles Messiah and Christ mean, how prophecy and Jesus’ baptism identify him, where he came from, and what kind of person he was.'
    },
    'bh-5': {
      pub: 'bh', ref: 'Chapter 5', title: 'The Ransom—God’s Greatest Gift',
      url: 'https://www.jw.org/en/library/books/bible-teach/the-ransom-jesus-sacrifice/',
      summary: 'Explains what the ransom is, how Jehovah provided it through Jesus’ perfect human sacrifice, what it can mean for us, and how to show appreciation for it.'
    },
    'bh-6': {
      pub: 'bh', ref: 'Chapter 6', title: 'Where Are the Dead?',
      url: 'https://www.jw.org/en/library/books/bible-teach/where-are-the-dead/',
      summary: 'Explains what the Bible says happens at death, why humans die, and why knowing the truth about the dead is comforting.'
    },
    'bh-7': {
      pub: 'bh', ref: 'Chapter 7', title: 'Real Hope for Your Loved Ones Who Have Died',
      url: 'https://www.jw.org/en/library/books/bible-teach/hope-resurrection-of-dead-loved-ones/',
      summary: 'Explains the resurrection hope, what the raising of Lazarus confirms, who will be resurrected, what Gehenna means, and the hope of the heavenly resurrection.'
    },
    'bh-8': {
      pub: 'bh', ref: 'Chapter 8', title: 'What Is God’s Kingdom?',
      url: 'https://www.jw.org/en/library/books/bible-teach/what-is-gods-kingdom/',
      summary: 'Explains what God’s Kingdom is, who its King and corulers are, what it will do, and when it began to rule.'
    },
    'bh-9': {
      pub: 'bh', ref: 'Chapter 9', title: 'Are We Living in “the Last Days”?',
      url: 'https://www.jw.org/en/library/books/bible-teach/are-we-living-in-the-last-days/',
      summary: 'Explains the sign of Jesus’ presence, the war in heaven, the major developments and attitudes of the last days, and the positive developments among Jehovah’s worshippers.'
    },
    'bh-12': {
      pub: 'bh', ref: 'Chapter 12', title: 'Living in a Way That Pleases God',
      url: 'https://www.jw.org/en/library/books/bible-teach/please-godly-living-friend/',
      summary: 'Explains how humans can become God’s friends, how Satan challenged the integrity of all humans, how Job answered that challenge, and how to live in a way that pleases God.'
    },
    'bh-13': {
      pub: 'bh', ref: 'Chapter 13', title: 'A Godly View of Life',
      url: 'https://www.jw.org/en/library/books/bible-teach/respect-life-gods-view-abortion-blood/',
      summary: 'Explains that life is a gift from God, how to show respect for life and blood, why abortion is wrong, and what the only proper use of blood is.'
    },
    'bh-15': {
      pub: 'bh', ref: 'Chapter 15', title: 'Worship That God Approves',
      url: 'https://www.jw.org/en/library/books/bible-teach/how-to-worship-god-true-worshippers/',
      summary: 'Explains why not all religions please God, lists six features that identify true worship, and shows what is gained by serving Jehovah.'
    },
    'bh-16': {
      pub: 'bh', ref: 'Chapter 16', title: 'Take Your Stand for True Worship',
      url: 'https://www.jw.org/en/library/books/bible-teach/true-worship-false-teachings/',
      summary: 'Explains what the Bible says about images and ancestor worship, why the origins of holidays matter, how to deal tactfully with others, and how meetings help us to take a stand for true worship.'
    },
    'bh-17': {
      pub: 'bh', ref: 'Chapter 17', title: 'Draw Close to God in Prayer',
      url: 'https://www.jw.org/en/library/books/bible-teach/how-to-pray-draw-close-to-god/',
      summary: 'Explains why we should pray, what requirements must be met for God to hear us, what we may pray for, and how Jehovah answers prayer.'
    },
    'bh-18': {
      pub: 'bh', ref: 'Chapter 18', title: 'Baptism and Your Relationship With God',
      url: 'https://www.jw.org/en/library/books/bible-teach/christian-baptism-dedication-to-god/',
      summary: 'Explains how Christian baptism is performed, the steps that qualify a person for baptism, what dedication means, and what baptism symbolizes.'
    },
    'bh-19': {
      pub: 'bh', ref: 'Chapter 19', title: 'Remain in God’s Love',
      url: 'https://www.jw.org/en/library/books/bible-teach/love-god-with-your-whole-heart/',
      summary: 'Explains how to make Jehovah our refuge, what it means to love God, how to keep our love from cooling off, and how Jehovah rewards those who remain in his love.'
    },
    'bh-1': {
      pub: 'bh', ref: 'Chapter 1', title: 'What Is the Truth About God?',
      url: 'https://www.jw.org/en/library/books/bible-teach/what-is-the-truth-about-god/',
      summary: 'Opens the study by asking whether God cares, showing from the Bible what Jehovah is like, why he is not the cause of suffering, and how we can draw close to him.'
    },
    'bh-app2': {
      pub: 'bh', ref: 'Appendix', title: 'How Daniel’s Prophecy Foretells the Messiah’s Arrival',
      url: 'https://www.jw.org/en/library/books/bible-teach/daniels-prophecy-70-weeks-messiah/',
      summary: 'Works through Daniel’s prophecy of the 69 weeks, showing how the years from 455 B.C.E. to 29 C.E. pinpoint the year the Messiah appeared.'
    },
    'bh-app3': {
      pub: 'bh', ref: 'Appendix', title: 'Jesus Christ—The Promised Messiah',
      url: 'https://www.jw.org/en/library/books/bible-teach/jesus-christ-the-promised-messiah/',
      summary: 'Reviews prophecies about the Messiah’s birth and childhood, such as his descent from David, his birth in Bethlehem Ephrathah, and his being called out of Egypt.'
    },
    'bh-app5': {
      pub: 'bh', ref: 'Appendix', title: 'Why True Christians Do Not Use the Cross in Worship',
      url: 'https://www.jw.org/en/library/books/bible-teach/origin-cross-symbol-pagan/',
      summary: 'Explains from the Greek words and from history why Jesus did not die on a cross and why true Christians do not use the cross in worship.'
    },
    'bh-app6': {
      pub: 'bh', ref: 'Appendix', title: 'The Lord’s Evening Meal—An Observance That Honors God',
      url: 'https://www.jw.org/en/library/books/bible-teach/the-lords-evening-meal/',
      summary: 'Explains when and how often the Memorial is observed, who should partake of the emblems, and what the bread and the wine symbolize.'
    },
    'bh-app7': {
      pub: 'bh', ref: 'Appendix', title: '“Soul” and “Spirit”—What Do These Terms Really Mean?',
      url: 'https://www.jw.org/en/library/books/bible-teach/what-is-a-soul-spirit-meaning/',
      summary: 'Shows from the original languages that a soul is a person, an animal or a life, and that the spirit is an impersonal life-force that animates the body.'
    },
    'bh-app8': {
      pub: 'bh', ref: 'Appendix', title: 'What Are Sheol and Hades?',
      url: 'https://www.jw.org/en/library/books/bible-teach/sheol-hades-in-the-bible-meaning/',
      summary: 'Explains that Sheol and Hades mean the common grave of mankind and are linked with the Bible’s hope of the resurrection.'
    },
    'bh-app9': {
      pub: 'bh', ref: 'Appendix', title: 'Judgment Day—What Is It?',
      url: 'https://www.jw.org/en/library/books/bible-teach/what-is-judgment-day-1000-year-reign/',
      summary: 'Shows that Judgment Day is a thousand-year period after Armageddon, a time of education and restoration rather than of torment.'
    },
    'bh-app10': {
      pub: 'bh', ref: 'Appendix', title: '1914—A Significant Year in Bible Prophecy',
      url: 'https://www.jw.org/en/library/books/bible-teach/1914-significant-year-bible-prophecy/',
      summary: 'Traces the “seven times” of Daniel chapter 4 from 607 B.C.E. to October 1914, when Jesus was installed as King in heaven.'
    },
    'bh-app13': {
      pub: 'bh', ref: 'Appendix', title: 'Was Jesus Born in December?',
      url: 'https://www.jw.org/en/library/books/bible-teach/was-jesus-born-in-december/',
      summary: 'Reasons from the weather in Bethlehem and from the shepherds who were living outdoors at night that Jesus was not born in December.'
    },
    'bh-app14': {
      pub: 'bh', ref: 'Appendix', title: 'Should We Celebrate Holidays?',
      url: 'https://www.jw.org/en/library/books/bible-teach/should-christians-celebrate-holidays/',
      summary: 'Notes the pagan origins of popular holidays such as Easter, New Year and Halloween and explains why true Christians avoid them.'
    },
    'q-fruitage': {
      pub: 'qfr', ref: 'June 2020, p. 17', title: 'Are the qualities at Galatians 5:22, 23 the only fruitage of the spirit?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2020446',
      summary: 'Explains that the nine qualities Paul listed are not a complete list, since he spoke of “such things” and other passages name further qualities that the spirit helps us develop.'
    },
    'q-spirit-equally': {
      pub: 'qfr', ref: 'June 15, 1996, p. 31', title: 'Do those with the earthly hope have as much of God’s spirit as anointed Christians?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1996447',
      summary: 'Shows that the “other sheep” can share equally in receiving holy spirit, even though the spirit may operate in different ways on different servants of God.'
    },
    'q-grieve-spirit': {
      pub: 'qfr', ref: 'May 15, 2004, pp. 29-31', title: 'How can we grieve God’s holy spirit?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004367',
      summary: 'Explains that the holy spirit is God’s active force, not a person, and that we grieve it by ignoring spirit-inspired counsel and working against its leadings.'
    },
    'q-camel-needle': {
      pub: 'qfr', ref: 'May 15, 2004, p. 30', title: 'Did Jesus have in mind a literal camel and a sewing needle?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004367',
      summary: 'Shows from Luke’s wording and the Greek terms that Jesus spoke of a real sewing needle, not a small gate in Jerusalem’s wall.'
    },
    'q-family-names': {
      pub: 'qfr', ref: 'January 15, 1996, p. 31', title: 'Does every family get its name directly from Jehovah?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1996048',
      summary: 'Explains Ephesians 3:14, 15, showing that Jehovah originated the family arrangement and that extended family lines preserved names, as with Achan’s household.'
    },
    'q-trickery': {
      pub: 'qfr', ref: 'May 1, 1989, p. 31', title: 'Does Jehovah use trickery or deception with people?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1989330',
      summary: 'Reconciles Jeremiah 4:10 and 20:7 with God’s truthfulness, showing that he did not silence false prophets and that he used Jeremiah beyond his own strength.'
    },
    'q-mercy-justice': {
      pub: 'qfr', ref: 'March 1, 2002, p. 30', title: 'Is it correct to say that Jehovah’s mercy tempers his justice?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002166',
      summary: 'Explains why the expression is best avoided: Jehovah’s justice is not harsh, and his justice and mercy are both perfect and work together.'
    },
    'q-matchmaking': {
      pub: 'qfr', ref: 'July 2021, pp. 30-31', title: 'How should Jehovah’s Witnesses view using matchmaking websites?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2021483',
      summary: 'Weighs the dangers of online matchmaking against Bible principles and recommends getting acquainted in person at congregation gatherings and meetings.'
    },
    'q-gambling': {
      pub: 'qfr', ref: 'November 1, 2002, p. 31', title: 'Is it wrong to bet if only small amounts of money are involved?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002808',
      summary: 'Shows that even small bets feed greed, rivalry and superstition and that petty bets have led many to compulsive gambling.'
    },
    'q-service-report': {
      pub: 'qfr', ref: 'August 15, 2011, p. 22', title: 'How are we to understand the figures in the annual service report?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2011609',
      summary: 'Explains the service year, peak and average publishers, total hours and Memorial partakers, and cautions against reading too much into the figures.'
    },
    'q-posting-publications': {
      pub: 'qfr', ref: 'April 2018, pp. 30-31', title: 'Why is it not permissible to post our publications on a personal website?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2018364',
      summary: 'Gives the reasons behind the Terms of Use: copyright protection, the danger of altered material, and the value of directing people to the official websites.'
    },
    'q-wilderness-food': {
      pub: 'qfr', ref: 'October 2023, pp. 30-31', title: 'Did the Israelites have anything to eat in the wilderness besides manna and quail?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2023607',
      summary: 'Notes that manna was the main food but that oases with date palms, dough brought from Egypt and some livestock also supplied the Israelites.'
    },
    'q-gog': {
      pub: 'qfr', ref: 'May 15, 2015, pp. 29-30', title: 'Who is Gog of Magog mentioned in the book of Ezekiel?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2015364',
      summary: 'Explains why Gog of Magog is not Satan but a coalition of nations that attacks God’s people, and why the name also fits the rebels at the end of the Millennium.'
    },
    'q-hunting': {
      pub: 'qfr', ref: 'December 1, 2007, p. 31', title: 'How should a Christian view hunting and fishing?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2007887',
      summary: 'Shows that the Bible does not condemn hunting or fishing but that respect for life, humility, obedience to law and consideration for others’ consciences all apply.'
    },
    'q-great-crowd-temple': {
      pub: 'qfr', ref: 'May 1, 2002, pp. 30-31', title: 'In which part of the temple does the great crowd serve?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002327',
      summary: 'Concludes that the great crowd serves in an earthly courtyard of Jehovah’s spiritual temple, not in a counterpart of Herod’s Court of the Gentiles, and gives five reasons.'
    },
    'q-other-sheep': {
      pub: 'qfr', ref: 'April 15, 1995, p. 31', title: 'Is there a difference between the “other sheep” and the “great crowd”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1995288',
      summary: 'Explains that “other sheep” is the broader term for all with an earthly hope, while “great crowd” describes those who survive the great tribulation.'
    },
    'q-funeral-church': {
      pub: 'qfr', ref: 'May 15, 2002, p. 28', title: 'Should a Christian attend a funeral or wedding in a church?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002366',
      summary: 'Weighs attendance at religious funerals and weddings, allowing for quiet observation in some circumstances but never participation in false worship.'
    },
    'q-funeral-flowers': {
      pub: 'qfr', ref: 'October 15, 1991, pp. 30-31', title: 'Is it proper for Christians to send flowers to a funeral?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1991768',
      summary: 'Discusses the religious history of funeral flowers and customs and shows how to judge whether a particular practice conflicts with Bible truth.'
    },
    'q-jericho': {
      pub: 'qfr', ref: 'November 15, 2015, p. 13', title: 'What evidence is there that Jericho was conquered without a long siege?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2015847',
      summary: 'Uses the large stores of grain found in Jericho’s ruins to corroborate the Bible’s account of a short siege at harvesttime.'
    },
    'q-forgiven-woman': {
      pub: 'qfr', ref: 'August 15, 2010, pp. 6-7', title: 'Why could Jesus tell a woman known to be a sinner that her sins were forgiven?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2010602',
      summary: 'Explains that forgiveness rested on the ransom that was certain to be provided, so God could pardon repentant sinners even before Jesus died.'
    },
    'q-john-baptizer': {
      pub: 'qfr', ref: 'February 15, 1992, p. 29', title: 'Did Jesus know in advance that John the Baptizer would die before him?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1992127',
      summary: 'Shows from Matthew 11:11 that John would not live to Pentecost 33 C.E. and so would not be among those anointed to rule with Christ in heaven.'
    },
    'q-impalement': {
      pub: 'qfr', ref: 'May 15, 2013, p. 13', title: 'Did the Israelites execute criminals by hanging them on stakes?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2013367',
      summary: 'Explains that under the Law a criminal was put to death first and then his body was hung on a stake as a warning that he was accursed of God.'
    },
    'lff-3': {
      pub: 'lff', ref: 'Lesson 3', title: 'Can You Trust the Bible?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-03/',
      summary: 'Shows why the Bible can be trusted: it records real events, it agrees with modern science, and it foretold events such as Babylon’s fall and today’s world conditions.'
    },
    'lff-4': {
      pub: 'lff', ref: 'Lesson 4', title: 'Who Is God?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-04/',
      summary: 'Introduces Jehovah by his name, explains the difference between his titles and his personal name, and describes why he alone is the true God.'
    },
    'lff-7': {
      pub: 'lff', ref: 'Lesson 7', title: 'What Is Jehovah Like?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-07/',
      summary: 'Describes Jehovah as an invisible Spirit with appealing qualities, explains that the holy spirit is his active force, and shows that he cares about human suffering.'
    },
    'lff-9': {
      pub: 'lff', ref: 'Lesson 9', title: 'Draw Close to God Through Prayer',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-09/',
      summary: 'Explains to whom we should pray, what we may pray about, how to pray from the heart, and how prayer gives peace of mind and strength.'
    },
    'lff-15': {
      pub: 'lff', ref: 'Lesson 15', title: 'Who Is Jesus?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-15/',
      summary: 'Shows that Jesus is God’s firstborn Son and the Messiah, that he is not Almighty God, and that learning about him leads to everlasting life.'
    },
    'q-soul-eden': {
      pub: 'qfr', ref: 'December 2019, p. 15', title: 'Did Satan introduce the idea of an immortal soul in Eden?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2019683',
      summary: 'Explains that Satan told Eve she would simply not die, not that an invisible part of her would survive, and that the immortal-soul teaching arose after the Flood.'
    },
    'q-head-covering': {
      pub: 'qfr', ref: 'July 15, 2002, pp. 26-27', title: 'When should a Christian woman wear a head covering?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2002526',
      summary: 'Sets out the situations in which a sister covers her head for spiritual reasons and those in which no covering is needed.'
    },
    'lff-10': {
      pub: 'lff', ref: 'Lesson 10', title: 'How Can the Meetings of Jehovah’s Witnesses Benefit You?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-10/',
      summary: 'Explains why Jehovah’s Witnesses meet together, what happens at a Kingdom Hall, and why attending is worth the effort.'
    },
    'lff-11': {
      pub: 'lff', ref: 'Lesson 11', title: 'How You Can Get the Most Out of the Bible',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-11/',
      summary: 'Gives practical help for Bible reading: read a little each day, meditate on what you read, schedule a time, and prepare for your study.'
    },
    'lff-12': {
      pub: 'lff', ref: 'Lesson 12', title: 'What Will Help You to Keep Studying the Bible?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-12/',
      summary: 'Shows why Bible study is valuable, how to make it a priority, how to persevere when others oppose it, and how Jehovah helps.'
    },
    'lff-13': {
      pub: 'lff', ref: 'Lesson 13', title: 'How False Religion Misrepresents God',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-13/',
      summary: 'Describes how false religion misrepresents God by its teachings and its actions, how God feels about it, and what he will do about it.'
    },
    'lff-14': {
      pub: 'lff', ref: 'Lesson 14', title: 'How Can Our Worship Be Pleasing to God?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-14/',
      summary: 'Shows that acceptable worship is based on the Bible, gives Jehovah exclusive devotion without images, and is offered with fellow believers.'
    },
    'q-sons-of-god': {
      pub: 'qfr', ref: 'June 15, 2013, pp. 22-23', title: 'Who were “the sons of the true God,” and what did Jesus preach to the spirits in prison?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2013447',
      summary: 'Identifies the “sons of the true God” at Genesis 6:2, 4 as angels who materialized bodies, and explains that Jesus’ preaching to the spirits in prison was a proclamation of judgment.'
    },
    'lff-5': {
      pub: 'lff', ref: 'Lesson 5', title: 'The Bible Is God’s Message to Us',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-05/',
      summary: 'Explains how God inspired some 40 writers over about 1,600 years, how the Bible became available to all nations, and how it has been preserved.'
    },
    'lff-6': {
      pub: 'lff', ref: 'Lesson 6', title: 'How Did Life Begin?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-06/',
      summary: 'Presents the Bible’s account of creation: Jehovah made the universe by his spirit, formed the earth to be inhabited, and created humans in his image.'
    },
    'lff-8': {
      pub: 'lff', ref: 'Lesson 8', title: 'You Can Be Jehovah’s Friend',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-08/',
      summary: 'Shows that Jehovah invites us to draw close to him, that he is the best Friend we can have, and what he expects of his friends.'
    },
    'q-120-years': {
      pub: 'qfr', ref: 'December 15, 2010, pp. 30-31', title: 'What did Genesis 6:3 mean by “a hundred and twenty years”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2010928',
      summary: 'Explains that Genesis 6:3 neither fixed a 120-year life span nor gave Noah a 120-year preaching period, but expressed God’s decree to end the corrupt world in 120 years.'
    },
    'q-tamar': {
      pub: 'qfr', ref: 'January 15, 2004, p. 30', title: 'Why did Judah have relations with a woman he thought was a harlot?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004047',
      summary: 'Recounts Genesis 38: Tamar’s husband died, Onan refused brother-in-law marriage, Judah withheld Shelah, and Tamar obtained an heir by Judah without his knowing who she was.'
    },
    'q-unengaged-virgin': {
      pub: 'qfr', ref: 'November 15, 1989, p. 31', title: 'Why did the Law require a man who seduced an unengaged virgin to marry her?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1989850',
      summary: 'Explains the law at Exodus 22:16, 17 and Deuteronomy 22:28, 29 as a deterrent to premarital fornication that also protected the woman and limited illegitimacy.'
    },
    'lff-1': {
      pub: 'lff', ref: 'Lesson 1', title: 'How Can the Bible Help You?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-01/',
      summary: 'Introduces the course: the Bible answers life’s big questions, gives practical advice for daily living, acts as a light for decisions, and can be understood with help.'
    },
    'lff-2': {
      pub: 'lff', ref: 'Lesson 2', title: 'The Bible Gives Hope',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-1/lesson-02/',
      summary: 'Shows how the Bible’s promises give hope: a future without death, sickness, injustice and war, with resurrection and life forever in Paradise on earth.'
    },
    'lff-16': {
      pub: 'lff', ref: 'Lesson 16', title: 'What Did Jesus Do While on Earth?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-16/',
      summary: 'Describes Jesus’ main work of declaring the good news of the Kingdom, the purpose of his miracles, the model he left, and the four Gospels.'
    },
    'q-clean-beasts': {
      pub: 'qfr', ref: 'March 15, 2007, p. 31', title: 'How many clean beasts did Noah take into the ark?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2007208',
      summary: 'Explains that the Hebrew “seven seven” at Genesis 7:2 is distributive, so Noah took seven of each clean beast, not seven pairs, with the seventh used for sacrifice.'
    },
    'q-zipporah': {
      pub: 'qfr', ref: 'March 15, 2004, p. 28', title: 'What happened at Exodus 4:24-26, and whose life was in danger?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2004207',
      summary: 'Explains that the life in danger was that of Moses’ uncircumcised son, that Zipporah touched the angel’s feet with the foreskin, and that “bridegroom of blood” acknowledged the covenant.'
    },
    'lff-17': {
      pub: 'lff', ref: 'Lesson 17', title: 'What Is Jesus Like?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-17/',
      summary: 'Shows that Jesus reflects his Father’s personality, that he loves Jehovah and obeys him, that he loves people and is generous, and that knowing him helps us know Jehovah.'
    },
    'lff-18': {
      pub: 'lff', ref: 'Lesson 18', title: 'How to Identify Real Christians',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-18/',
      summary: 'Identifies real Christians by four marks: they hold to Jesus’ word, love one another self-sacrificially, preach the Kingdom, and practise what they preach.'
    },
    'lff-19': {
      pub: 'lff', ref: 'Lesson 19', title: 'Are Jehovah’s Witnesses Real Christians?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-19/',
      summary: 'Gives the reasons Jehovah’s Witnesses believe they are real Christians: belief based on the Bible, the name they bear since 1931, and love within a worldwide family.'
    },
    'q-kid-milk': {
      pub: 'qfr', ref: 'April 1, 2006, p. 31', title: 'What can we learn from “You must not boil a kid in its mother’s milk”?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2006246',
      summary: 'Shows that the law at Exodus 23:19 reflected Jehovah’s sense of propriety, his compassion for animals, and his abhorrence of a pagan rain ritual.'
    },
    'q-fatty-things': {
      pub: 'qfr', ref: 'December 15, 2008, p. 32', title: 'How can Nehemiah 8:10 and Leviticus 3:17 be harmonized?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2008927',
      summary: 'Explains that “the fatty things” at Nehemiah 8:10 and “fat” at Leviticus 3:17 translate two different Hebrew words, one meaning rich food and the other animal fat.'
    },
    'q-jashar': {
      pub: 'qfr', ref: 'March 15, 2009, p. 32', title: 'Were “the book of Jashar” and “the book of the Wars of Jehovah” inspired writings that were lost?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2009207',
      summary: 'Concludes that those two books were existing but uninspired documents, probably collections of poetry about Israel’s conflicts, which Jehovah did not preserve.'
    },
    'lff-20': {
      pub: 'lff', ref: 'Lesson 20', title: 'How the Congregation Is Organized',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-20/',
      summary: 'Shows that Christ is head of the congregation, that the Governing Body and elders serve under him, and that every Witness shares in praising Jehovah.'
    },
    'lff-21': {
      pub: 'lff', ref: 'Lesson 21', title: 'How Is the Good News Being Preached?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-21/',
      summary: 'Explains how Matthew 24:14 is being fulfilled: worldwide preaching in over a thousand languages, from house to house and in public places, freely.'
    },
    'lff-22': {
      pub: 'lff', ref: 'Lesson 22', title: 'How Can You Share the Good News?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-22/',
      summary: 'Gives practical ways to begin sharing the good news with family, friends and workmates, respectfully and with joy, trusting Jehovah’s help.'
    },
    'lff-23': {
      pub: 'lff', ref: 'Lesson 23', title: 'Baptism—A Worthwhile Goal!',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-23/',
      summary: 'Explains baptism as full immersion following a private dedication to Jehovah, the steps that lead to it, and the family it brings a person into.'
    },
    'q-moses-allowed': {
      pub: 'qfr', ref: 'October 1, 2006, p. 31', title: 'Why does the New World Translation say Moses was “not allowed” rather than “not able” to lead Israel?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2006727',
      summary: 'Shows from Deuteronomy 34:7 that Moses was still strong at 120, so he stopped leading Israel because Jehovah did not allow it, not because of infirmity.'
    },
    'q-david-captives': {
      pub: 'qfr', ref: 'February 15, 2005, p. 27', title: 'Did David treat his Ammonite captives savagely?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2005127',
      summary: 'Argues that David put the Ammonite captives to forced labour rather than torturing them, and that older translations obscure this meaning of 2 Samuel 12:31.'
    },
    'lff-24': {
      pub: 'lff', ref: 'Lesson 24', title: 'What Is the Truth About Angels?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-24/',
      summary: 'Explains who the angels are, who Satan and the demons are, why spiritism is dangerous, and that Michael is another name for Jesus.'
    },
    'lff-25': {
      pub: 'lff', ref: 'Lesson 25', title: 'What Is God’s Purpose for Us?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-25/',
      summary: 'Shows Jehovah’s purpose for humans to live forever in a paradise earth, that the purpose has not changed, and how worship gives life meaning.'
    },
    'lff-26': {
      pub: 'lff', ref: 'Lesson 26', title: 'Why Do Evil and Suffering Exist?',
      url: 'https://www.jw.org/en/library/books/enjoy-life-forever/section-2/lesson-26/',
      summary: 'Traces evil to Satan’s lie and the first humans’ rebellion, shows that God is not the source of evil, and that he cares and will end suffering.'
    },
    'q-samson-nazirite': {
      pub: 'qfr', ref: 'January 15, 2005, pp. 30-31', title: 'How could Samson touch dead bodies and remain a Nazirite?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2005048',
      summary: 'Explains that Samson, Samuel and John were lifelong Nazirites by divine appointment rather than by vow, and that the lion comparison at Judges 14:6 is a simile.'
    },
    'q-saul-david': {
      pub: 'qfr', ref: 'August 1, 2007, p. 31', title: 'Why did Saul ask David, “Whose son are you, boy?”',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/2007568',
      summary: 'Argues that Saul already knew David and was asking about his background and family, and defends the verses some Septuagint copies omit.'
    },
    'lff-27': {
      pub: 'lff', ref: 'Lesson 27', title: 'How Can Jesus’ Death Save Us?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021227',
      summary: 'Explains the ransom as the price Jesus paid with his perfect human life, how his death benefits us now and in the future, and why his sacrifice is called a corresponding ransom.'
    },
    'lff-28': {
      pub: 'lff', ref: 'Lesson 28', title: 'Show Appreciation for What Jehovah and Jesus Did for You',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021228',
      summary: 'Shows how exercising faith, imitating Jesus, and observing the Memorial of Christ’s death express gratitude for what Jehovah and Jesus did.'
    },
    'lff-29': {
      pub: 'lff', ref: 'Lesson 29', title: 'What Happens When We Die?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021229',
      summary: 'Explains that the dead are unconscious, that no immortal soul survives death, and that Bible truth frees us from fear of the dead and from customs that honor them.'
    },
    'lff-30': {
      pub: 'lff', ref: 'Lesson 30', title: 'Your Loved Ones Can Live Again!',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021230',
      summary: 'Shows from the resurrections Jesus performed that Jehovah longs to bring the dead back to life, that billions will be raised to live on a paradise earth, and how that hope comforts the grieving.'
    },
    'lff-31': {
      pub: 'lff', ref: 'Lesson 31', title: 'What Is God’s Kingdom?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021231',
      summary: 'Explains that God’s Kingdom is a real government in heaven with Jesus as King, that 144,000 rule with him, and why its Ruler, laws, and subjects make it superior to human governments.'
    },
    'lff-32': {
      pub: 'lff', ref: 'Lesson 32', title: 'God’s Kingdom Now Rules!',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021232',
      summary: 'Shows from the “seven times” of Daniel and the sign Jesus gave that the Kingdom began ruling in 1914, and explains why conditions worsened when Satan was hurled to the earth.'
    },
    'lff-33': {
      pub: 'lff', ref: 'Lesson 33', title: 'What the Kingdom Will Accomplish',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021233',
      summary: 'Describes what God’s Kingdom will do: end wickedness at Armageddon, restore peace and justice, make the earth a paradise during the Thousand Year Reign, and sanctify Jehovah’s name.'
    },
    'lff-34': {
      pub: 'lff', ref: 'Lesson 34', title: 'How Can We Show Our Love for Jehovah?',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021234',
      summary: 'Shows that love for Jehovah is shown by willing obedience from the heart, that Job’s integrity answered Satan’s accusation, and that obeying Jehovah is always best for us.'
    },
    'lff-35': {
      pub: 'lff', ref: 'Lesson 35', title: 'How to Make Good Decisions',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021235',
      summary: 'Explains how prayer, Bible commands and principles, research, and a trained conscience help us make good decisions, and why we should respect the consciences of others.'
    },
    'lff-36': {
      pub: 'lff', ref: 'Lesson 36', title: 'Be Honest in All Things',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021236',
      summary: 'Shows why honesty matters to Jehovah, lists ways to be honest at home, at work, and with the authorities, and describes the benefits honesty brings.'
    },
    'lff-37': {
      pub: 'lff', ref: 'Lesson 37', title: 'What the Bible Says About Work and Money',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021237',
      summary: 'Gives a balanced view of work and money: enjoy your work without letting it crowd out worship, be content rather than loving money, and use money generously.'
    },
    'lff-38': {
      pub: 'lff', ref: 'Lesson 38', title: 'Appreciate the Gift of Life',
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/1102021238',
      summary: 'Explains that life is a gift from Jehovah, that we honor it by caring for our health and safety and by respecting the life of an unborn child.'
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
        'The Greek words mean an upright stake or timber, and the Bible does not describe a cross at all.'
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
        'The Bible teaches that the wicked are tormented forever in fire, though the righteous are spared from it by God.',
        'Hell is a literal place of fire in the earth’s interior, where only the worst criminals go.',
        'The dead can see and speak to the living from the grave, as the account of the rich man shows.',
        'The Bible says nothing about the condition of the dead, so we cannot know what happens to them.',
        'The words translated “hell” mean the Grave, where the dead are unconscious; sin’s penalty is death.'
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
        'They “come to life” when they reach human perfection at the end of the thousand years of rule.'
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
      why: 'An earlier explanation applied the name Gog of Magog to Satan after he was ousted from the heavens. The clarified understanding, set out in The Watchtower’s Questions From Readers article of May 15, 2015, pp. 29-30, is that Gog is a coalition of earthly nations that will attack pure worshippers during the great tribulation. Ezekiel’s prophecy points to a visible human enemy: Gog is given as food to birds of prey and receives a burial place on earth, which does not fit a spirit creature, and the attack parallels what Daniel and Revelation say about an attack by earthly nations (Daniel 11:40, 44, 45; Revelation 17:14; 19:19). The attack comes in the final part of the years (Ezekiel 38:8) — after false religious institutions have been destroyed and before Armageddon begins. It is different from the “Gog and Magog” of Revelation 20:8, which describes nations misled by Satan after his release at the end of the thousand years.',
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
      why: 'Jesus named two principles that sum up what God asks of us. The first is to love Jehovah with our whole heart, soul and mind; this gives human life its purpose (Matthew 22:36-38). The second is to love our neighbour as ourselves, which leads to peaceful relationships with others (Matthew 22:39, 40). Jesus also gave the Golden Rule: treat others as you want them to treat you (Matthew 7:12). Love is patient and kind and does not keep account of injury (1 Corinthians 13:4-7).',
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
      scriptures: ['Revelation 17:5', 'Revelation 18:8', 'Micah 4:2, 5', 'Revelation 18:4', 'Revelation 18:20, 21', 'Revelation 21:3, 4']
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
    },
    {
      id: 'spirit-chosen-angels', topic: 'spirit', src: 'qfr-angels',
      stem: 'Paul told Timothy to carry out his instructions “before God and Christ Jesus and the chosen angels” (1 Timothy 5:21). A brother asks who “the chosen angels” are. What does the Bible show?',
      options: [
        'They are the 144,000 anointed Christians, who were already spirit creatures in heaven when Paul wrote to Timothy.',
        'They are faithful angels in heaven, some of whom God assigned to help his servants and the preaching.',
        'They are the wicked angels who joined Satan’s rebellion and are now reserved for judgment.',
        'They are all the angels God ever created, since every angel was chosen to serve before him.',
        'They are the angels who appeared to people in Bible times, such as the ones who visited Abraham.'
      ],
      answer: 1,
      why: 'Paul was speaking to Timothy about how elders should be judged, and he called on Timothy to act before God, Christ Jesus and the chosen angels. These are not the 144,000, because when Paul wrote, the resurrection of anointed Christians to heaven had not begun and they were still human. The expression refers to faithful angels in heaven who support God and Christ. Some of them are given special duties in connection with God’s people: protecting his servants, overseeing the preaching work and reporting to Jehovah (Matthew 18:10; Hebrews 1:14; Revelation 14:6).',
      scriptures: ['1 Timothy 5:21', 'Jude 6', 'Matthew 18:10', 'Hebrews 1:14', 'Revelation 14:6']
    },
    {
      id: 'spirit-sons-of-god', topic: 'spirit', src: 'qfr-sons',
      stem: 'Genesis 6:2, 4 says that “the sons of the true God” took wives from “the daughters of men” before the Flood. A Bible student asks who these sons were. What does the Bible show?',
      options: [
        'They were the male descendants of Seth, who married women from the line of Cain.',
        'They were human kings and rulers who took women by force, which is how the Hebrew text is meant to be read.',
        'They were angels who took human form and married women, joining Satan’s rebellion before the Flood.',
        'They were spirit creatures who were born as humans and later became demons after they died.',
        'They were the sons of Noah, who were still alive when the account was written down.'
      ],
      answer: 2,
      why: 'The same expression, “sons of the true God” or “sons of God,” is used in other Bible passages. At Job 1:6 and 2:1, these sons of God are clearly spirit creatures gathered before Jehovah, and Satan is among them. At Job 38:7 they were present when the earth was founded, and Psalm 89:6 speaks of the sons of God in heaven. So at Genesis 6:2, 4 the expression refers to spirit sons of God who came to earth. Before the Flood they took human form and had relations with women, which God had not purposed for spirit creatures. Peter calls them spirits who were disobedient in Noah’s days (1 Peter 3:20), and Jude says that they left their proper dwelling place (Jude 6).',
      scriptures: ['Genesis 6:2, 4', 'Job 1:6', 'Job 38:7', 'Psalm 89:6', '1 Peter 3:20', 'Jude 6']
    },
    {
      id: 'kingdom-seventh-power', topic: 'kingdom', src: 'qfr-anglo',
      stem: 'A Bible student asks when the Anglo-American World Power became the seventh world power of Bible prophecy. What is the Bible-based answer?',
      options: [
        'In the late 1700s, when Britain, once a part of the Roman Empire, began to rise to prominence.',
        'At the start of the Lord’s day, when Britain and America began to act together in World War I.',
        'When the United States declared its independence from Britain and became a nation in its own right.',
        'At the end of World War II, when the two nations became the leading powers of the world.',
        'When the Roman Empire fell, because the iron of the legs simply continued into the feet.'
      ],
      answer: 1,
      why: 'Daniel’s image (Daniel 2:31-45) shows the iron of the legs continuing into the feet and toes, which means that the Anglo-American World Power would emerge from Rome rather than conquer it. Britain was once part of the Roman Empire and began to rise in the late 1700s; the United States later became a strong nation. The 1999 book Pay Attention to Daniel’s Prophecy!, p. 57, paragraph 24, dated the seventh world power to Britain’s rise in the late 1700s. The updated explanation is that Britain and the United States had not yet acted together in a significant way. That happened during World War I, so from the standpoint of Bible prophecy the seventh world power took its position at the beginning of the Lord’s day, in 1914.',
      scriptures: ['Daniel 2:31-45', 'Daniel 2:41-43', 'Matthew 13:36-43']
    },
    {
      id: 'bible-jashar', topic: 'bible', src: 'qfr-jashar',
      stem: 'The Bible refers to “the book of Jashar” and “the book of the Wars of Jehovah” (Joshua 10:13; Numbers 21:14), but they are not in the Bible. Were they inspired writings that were lost?',
      options: [
        'Yes — they were inspired, and God will restore them to his people in the future.',
        'No — the evidence indicates that they were uninspired documents, which God did not preserve.',
        'They are the books now known as 1 and 2 Samuel, which were given those names in the Hebrew text.',
        'They were written by Moses, but the Jews removed them from the Bible after his time.',
        'They never existed; the references are only figures of speech with no literal meaning.'
      ],
      answer: 1,
      why: 'There is no reason to conclude that those two books were written under inspiration and later lost. Inspired Bible writers referred to a number of other writings. Some of those may be parts of the Bible that were described in terms unfamiliar to modern readers; for example, the words of Samuel the seer, of Nathan the prophet and of Gad the visionary (1 Chronicles 29:29) may together refer to the books we know as 1 and 2 Samuel, or perhaps Judges. But the book of Jashar and the book of the Wars of Jehovah seem to have been existing documents that were not inspired, and for that reason Jehovah did not see to their preservation. Scholars think they were collections of songs or poetry about Israel’s conflicts with its enemies (2 Samuel 1:17-27). Even some men whom God used as prophets made records that he did not inspire or include in the Scriptures (2 Timothy 3:16).',
      scriptures: ['Joshua 10:13', 'Numbers 21:14', '1 Chronicles 29:29', '2 Samuel 1:17-27', '2 Timothy 3:16']
    },
    {
      id: 'god-trials', topic: 'god', src: 'qfr-trials',
      stem: 'Paul wrote that God “will not let you be tempted beyond what you can bear” (1 Corinthians 10:13). A sister asks whether this means that God decides in advance which trials each of us will face. What does the Bible show?',
      options: [
        'The verse describes what God does during a trial rather than before it; he makes a way out.',
        'Yes — God assesses in advance what each person can bear and then chooses the trials that person will face.',
        'Yes — God assigns each Christian a fixed number of trials, the same for everyone.',
        'The verse means that Christians are spared all trials, because God removes every test from them.',
        'The verse applies only to the Israelites in the wilderness and does not apply to Christians.'
      ],
      answer: 0,
      why: 'Paul’s words do not mean that Jehovah assesses in advance what we can bear and then chooses which trials will befall us; The Watchtower’s Questions From Readers article “Does God choose in advance the trials we will face?” (February 2017, pp. 29-30) says there is no Scriptural reason to believe that. In the context, Paul refers to the tests Israel faced in the wilderness (1 Corinthians 10:6-11). The trials Christians face are “common to men” — common to human experience — and are not beyond human capacity to bear if we rely on God. Paul describes what Jehovah does during trials: if we fully trust in him, he will never allow a trial to go beyond the limit of human endurance and will always make a way out (1 Peter 5:8, 9; Psalm 55:22).',
      scriptures: ['1 Corinthians 10:13', '1 Corinthians 10:6-11', '1 Peter 5:8, 9', 'Psalm 55:22']
    },
    {
      id: 'god-foreknowledge', topic: 'god', src: 'qfr-foreknowledge',
      stem: 'A brother asks how Jehovah is able to foretell the future. What does the Bible show about the way God knows what is to come?',
      options: [
        'He has already seen every future event in full detail, because the whole future exists and is fixed from the start.',
        'He has no knowledge of the future at all and learns what will happen only as it takes place.',
        'He can foretell only the events that his own people cause, and the rest of the future is hidden from him.',
        'He has the power to make things happen, so he can decide that something will occur and then cause it.',
        'He has delegated the foretelling of the future to Jesus, who reports to him what he sees ahead.'
      ],
      answer: 3,
      why: 'The Bible makes clear that Jehovah can foretell the future (Isaiah 45:21), but it does not spell out every detail of how he does so or how much he chooses to know. The Watchtower’s Questions From Readers article “What does the Bible reveal about Jehovah’s ability to foretell the future?” (February 2024, p. 30) explains that he does not need to “fast-forward,” so to speak, to see what the future will bring, as if all future events had already happened in some form and he merely reviewed them in advance. One reason he can foretell the future is that he has the power to make things happen: he decides that something will occur at a specific time and then causes it (Isaiah 46:10; Exodus 9:5, 6). The Bible uses terms such as “prepared,” “formed” and “purposed” for this, words related to the work of a potter who shapes clay (Jeremiah 18:4; Ephesians 1:11). Jehovah also respects the gift of free will; he does not set a destiny for each person (Jonah 3:1-10; Proverbs 21:1).',
      scriptures: ['Isaiah 45:21', 'Isaiah 46:10', 'Exodus 9:5, 6', 'Jeremiah 18:4', 'Ephesians 1:11', 'Jonah 3:1-10', 'Proverbs 21:1']
    },
    {
      id: 'god-name-issue', topic: 'god', src: 'qfr-name-issue',
      stem: 'For many years, two great issues were discussed: the issue of Jehovah’s sovereignty and the issue of human integrity. How is this now explained?',
      options: [
        'They are two separate issues, and the Bible treats each one as independent of the other.',
        'The issue of sovereignty has been dropped, because the Bible does not mention it at all anywhere.',
        'The issue of integrity has been dropped, because humans were never on trial before God.',
        'They are two names for the same issue, so the Bible uses a single word for both of them.',
        'There is one great issue, the sanctification of Jehovah’s name; the other two are facets.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “How was our belief about Jehovah’s name and his sovereignty clarified?” (August 2023, pp. 18-19) explains that there is really just one issue facing all intelligent creation: the sanctification of Jehovah’s great name. The issue of sovereignty — whether Jehovah’s way of ruling is best — is a facet of that one issue, and so is the issue of human integrity. The earlier way of speaking treated sovereignty and integrity as two separate issues. The same article gives three reasons for emphasizing the name: Satan attacked God’s name in Eden by slandering him (Genesis 3:1-6; John 8:44); Jehovah is determined to clear his name of all reproach (Ezekiel 36:23); and his long-range purpose is connected with his name — after the final test it will be completely sanctified, yet it will continue to draw the attention of all faithful ones (1 Corinthians 15:28).',
      scriptures: ['Genesis 3:1-6', 'John 8:44', 'Ezekiel 36:23', '1 Corinthians 15:28']
    },
    {
      id: 'jesus-firstborn', topic: 'jesus', src: 'qfr-firstborn',
      stem: 'A brother reads that Esau gave up his rights as firstborn to Jacob (Hebrews 12:16) and asks whether the line leading to the Messiah was tied to the right of the firstborn. What does the Bible show?',
      options: [
        'Yes — the right of the firstborn was always passed on, and the Messiah had to be a firstborn son.',
        'Yes — Jacob became an ancestor of the Messiah only because he bought Esau’s birthright.',
        'No — a man did not need to be a firstborn to be an ancestor of the Messiah; the line varied.',
        'No — the right of the firstborn was never important in Israel and carried no special privileges.',
        'Yes — every name in the genealogy of Jesus was a firstborn son, from Abraham down to Joseph.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Was the line of the Messiah tied to the firstborn?” (December 2017, pp. 14-15) acknowledges that comments to that effect have been made at times. That seemed to agree with Hebrews 12:16, which says that Esau “gave up [to Jacob the] rights as firstborn” in exchange for one meal; this appeared to suggest that when Jacob gained the rights as firstborn, he also came in line to be an ancestor of the Messiah (Matthew 1:2, 16; Luke 3:23, 34). However, a review of Bible accounts shows that a man did not need to be a firstborn son to be an ancestor of the Messiah. Of the sons of Jacob, his firstborn by Leah was Reuben, and the right of firstborn passed to Joseph after Reuben became guilty of misconduct (Genesis 29:31-35; 30:22-25; 35:22-26; 49:22-26; 1 Chronicles 5:1, 2); still, the Messianic line came down through neither Reuben nor Joseph but through Judah, Jacob’s fourth son by Leah (Genesis 49:10). Luke 3:32 lists five later links in the line leading to the Messiah, and each man seems to have been a firstborn. However, Jesse’s son David was not a firstborn; he was the last of eight sons, yet the line of the Messiah was through David (1 Samuel 16:10, 11; 17:12; Matthew 1:5, 6). Similarly, the next link was Solomon, though he was not David’s firstborn (2 Samuel 3:2-5). This is not to say that being firstborn was of no importance: the firstborn son held an honored position, often became the next head of the household, and inherited a double portion of property (Genesis 43:33; Deuteronomy 21:17; Joshua 17:1). But the right of firstborn could be transferred, as from Ishmael to Isaac and from Reuben to Joseph. As for Hebrews 12:16, Paul was not discussing the ancestry of the Messiah; he had just urged Christians to “make straight paths for their feet” (Hebrews 12:12-16). If they engaged in sexual immorality, they would be like Esau, who failed to “appreciate sacred things” and gave in to what was profane; he gave away all such privileges for a bowl of stew and showed himself inclined toward the profane by marrying two pagan women (Genesis 26:34, 35). Consequently, the line of descent leading to Jesus sometimes passed to and through the firstborn son — but not always. The Jews recognized this, as when they admitted that the Christ was to descend through David, Jesse’s last son (Matthew 22:42).',
      scriptures: ['Hebrews 12:16', 'Genesis 49:10', '1 Chronicles 5:1, 2', '1 Samuel 16:10, 11', '2 Samuel 3:2-5', 'Matthew 22:42']
    },
    {
      id: 'jesus-third-heaven', topic: 'jesus', src: 'qfr-third-heaven',
      stem: 'Paul says that he was “caught away to the third heaven” and “into paradise” (2 Corinthians 12:2-4). What does the article explain these expressions to mean?',
      options: [
        'The third heaven is a third sky above the clouds, and paradise is a garden located there.',
        'The third heaven is the Messianic Kingdom; paradise points to blessings on earth and in heaven.',
        'The third heaven is the place where Jehovah dwells, and paradise is the garden of Eden restored on earth.',
        'The third heaven is the starry sky, and paradise is the land of Israel restored to the Jews.',
        'The third heaven is the spiritual temple, and paradise is the condition of the congregation in our day.'
      ],
      answer: 1,
      why: 'Paul was the man who received these visions and revelations. In the Bible, “heaven” can refer to the physical heavens, to human rulership, or to divine rulership such as the Kingdom of God (Daniel 4:20-22; Revelation 21:1). The Bible sometimes repeats something three times for emphasis (Isaiah 6:3; Revelation 4:8), so “the third heaven” seems to stress a superlative, an exalted form of rulership — the Messianic Kingdom by Jesus Christ and his 144,000 corulers, the “new heavens” (2 Peter 3:13). “Paradise” can refer to the literal earthly Paradise to come, to the spiritual condition God’s people will enjoy in the new world, and to the blessed conditions in heaven, “the paradise of God” (Revelation 2:7). Paul may have been alluding to all three.',
      scriptures: ['2 Corinthians 12:2-4', 'Daniel 4:20-22', 'Revelation 21:1', '2 Peter 3:13', 'Revelation 2:7']
    },
    {
      id: 'kingdom-new-world', topic: 'kingdom', src: 'qfr-third-heaven',
      stem: 'A sister asks what the Bible means by “the new world.” How does the article explain the expression?',
      options: [
        'It is another name for the thousand-year reign of Christ, when only the dead are raised to life.',
        'It is the heavenly realm where the 144,000 live, with no connection to the earth at all.',
        'It is the present Christian congregation, which is already the new world in a spiritual sense.',
        'It is the new arrangement of new heavens and new earth, with the Kingdom and a paradise earth.',
        'It is a future planet that God will create to replace the present earth entirely.'
      ],
      answer: 3,
      why: 'The conclusion of The Watchtower’s Questions From Readers article “In what sense was Paul ‘caught away to the third heaven’ and ‘into paradise’?” (December 2018, p. 8) is that the new world is a combination of the new heavens and the new earth: a new arrangement that includes both the heavenly Kingdom government and mankind serving Jehovah on a paradise earth (2 Peter 3:13; Revelation 21:1-4). So the expression is broader than the earthly Paradise alone. In the same vision, “the third heaven” points to the Messianic Kingdom in the hands of Jesus Christ and the 144,000 — the “new heavens” — and the “paradise” includes the physical Paradise to come, the spiritual paradise that will exist then, and “the paradise of God” in heaven (2 Corinthians 12:2-4).',
      scriptures: ['2 Peter 3:13', 'Revelation 21:1-4', '2 Corinthians 12:2-4']
    },
    {
      id: 'kingdom-two-sticks', topic: 'kingdom', src: 'qfr-two-sticks',
      stem: 'Ezekiel was told to write on two sticks and make them become one stick (Ezekiel 37:15-17). What does the joining of the sticks represent?',
      options: [
        'Two different groups — the two-tribe kingdom and the ten-tribe kingdom — becoming one people.',
        'One group that was torn in two by division and later brought back together as one group.',
        'The northern kingdom of Israel being destroyed, while the southern kingdom of Judah survives alone.',
        'Two separate religions that God will merge into one world religion in the last days.',
        'The Law covenant and the new covenant being replaced by the Abrahamic covenant.'
      ],
      answer: 0,
      why: 'The prophecy describes how two different groups would become united; it does not describe one stick that is first torn in two and later brought together. The sticks stood for the two-tribe kingdom of Judah and the ten-tribe kingdom of Israel, also called “the stick of Ephraim” (Ezekiel 37:16-19). They were joined when representatives of both kingdoms returned together from exile in 537 B.C.E. and once again worshipped Jehovah unitedly (Ezekiel 37:21, 22). The prophecy also foretells that Jehovah would cause his worshippers to “become one.” That began to be fulfilled in 1919: those with the heavenly hope were like the stick for Judah, and later those with the earthly hope joined them, like the stick for Joseph (Zechariah 8:23; John 10:16; John 17:20, 21).',
      scriptures: ['Ezekiel 37:15-17', 'Ezekiel 37:21, 22', 'Zechariah 8:23', 'John 10:16', 'John 17:20, 21']
    },
    {
      id: 'kingdom-dry-bones', topic: 'kingdom', src: 'qfr-captivity',
      stem: 'Ezekiel’s vision of the valley of dry bones pictures God’s people in spiritual captivity. When were God’s people held captive by Babylon the Great?',
      options: [
        'For a brief period beginning in 1918, when the clergy and their allies brought pressure on the brothers.',
        'From the destruction of Jerusalem in 607 B.C.E. until the Jews returned in 537 B.C.E.',
        'From the second century C.E., when the apostasy grew, until the temple was cleansed in 1919.',
        'From the time of Constantine in the fourth century until the Reformation in the sixteenth century.',
        'From the start of the great tribulation until the end of the thousand-year reign of Christ.'
      ],
      answer: 2,
      why: 'For a number of years, the explanation was that this captivity began in 1918 and lasted only a short time. Further research showed that it began much earlier. The bones are described as “dry” or “very dry,” which indicates that those represented had been dead for a very long time (Ezekiel 37:2, 11), and the restoration is described as a gradual process, not something sudden. So the captivity began in the second century C.E., with the growth of the apostasy, and continued until the cleansing of the spiritual temple in the time of the end, in 1919 (Acts 20:29, 30; 2 Thessalonians 2:3, 6; 1 John 2:18, 19). During that long period, the clergy and their political associates kept the Word of God from the people (Revelation 18:4).',
      scriptures: ['Ezekiel 37:1-14', 'Acts 20:29, 30', '2 Thessalonians 2:3, 6', '1 John 2:18, 19', 'Revelation 18:4']
    },
    {
      id: 'kingdom-inkhorn', topic: 'kingdom', src: 'qfr-inkhorn',
      stem: 'In Ezekiel’s vision, a man with a secretary’s inkhorn marks the foreheads of those who sigh and groan over the detestable things in the city (Ezekiel 9:2-4). Whom does this man represent today?',
      options: [
        'The anointed remnant, who mark those who respond favorably to the message that is being preached.',
        'The elders of the congregation, who mark those who are qualified to be baptized.',
        'The angels who accompany Jesus at Armageddon, who mark the survivors in advance of it.',
        'The great crowd, who mark one another as servants of God during the last days.',
        'Jesus Christ, who marks the great crowd when he judges them as sheep in the tribulation.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “Whom do the man with the secretary’s inkhorn and the six men with smashing weapons symbolize?” (June 2016, pp. 16-17) explains that in the past the man with the secretary’s inkhorn was said to represent the anointed remnant, and it was thought that those who respond favorably to the message were being marked for survival. An adjustment was made: Jesus is the one who judges people, and he makes his final judgment during the great tribulation, separating the sheeplike ones from the goatlike ones (Matthew 25:31-33). So the man represents Jesus Christ, the one behind the scenes who marks those who will survive. The great crowd receive their mark when they are judged as sheep during the great tribulation, putting them in line for everlasting life on earth (Matthew 25:34, 46). The six men with smashing weapons picture heavenly forces involved in the destruction of Jerusalem and of Satan’s system at Armageddon.',
      scriptures: ['Ezekiel 9:2-4', 'Matthew 25:31-33', 'Matthew 25:34, 46']
    },
    {
      id: 'kingdom-one-thought', topic: 'kingdom', src: 'qfr-one-thought',
      stem: 'Revelation 17:17 says that God puts it into the hearts of “the ten horns” to carry out “his thought.” What is that “thought”?',
      options: [
        'That they should destroy false religion, beginning with Christendom, as soon as the great tribulation starts.',
        'That they should give their power and authority to the scarlet-colored wild beast, the United Nations.',
        'That they should make peace with one another and end all wars for a thousand years.',
        'That they should turn against the people of God and attack them at Armageddon.',
        'That they should rebuild the temple in Jerusalem and restore the Jewish form of worship.'
      ],
      answer: 1,
      why: 'Earlier publications of Jehovah’s Witnesses said that the “thought” was to destroy false religion. The Watchtower’s Questions From Readers article “What ‘thought’ will Jehovah put into the hearts of the nations?” (November 2025, p. 31) says an adjustment is needed: the thought that Jehovah puts into the hearts of the nations is that they give “their kingdom to the wild beast” — that is, their power and authority to the scarlet-colored wild beast, the United Nations (Revelation 17:13; 17:16, 17). Human governments will not simply decide on their own to hand over their authority; God himself will influence them to follow that course, and the change will evidently be sudden and decisive (Proverbs 21:1). Then the newly empowered wild beast will carry out Jehovah’s judgment on false religious organizations. When that happens, we will know that the great tribulation is about to begin.',
      scriptures: ['Revelation 17:13', 'Revelation 17:16, 17', 'Proverbs 21:1']
    },
    {
      id: 'kingdom-peace-security', topic: 'kingdom', src: 'qfr-peace',
      stem: 'Paul wrote that when people say “Peace and security!” sudden destruction comes (1 Thessalonians 5:3). When will the nations proclaim “peace and security”?',
      options: [
        'Just before the great tribulation begins, so the cry is the final signal that it is about to start.',
        'Immediately after the destruction of false religion, when the nations no longer have any religion.',
        'At the end of the thousand-year reign of Christ, when Satan is released from the abyss.',
        'The timing is uncertain; the cry could come before or after false religion is destroyed.',
        'At the start of the great tribulation in 1914, when the last days of this system began.'
      ],
      answer: 3,
      why: 'Publications often explained that the proclamation would be made just before the great tribulation breaks out — which begins with the destruction of Babylon the Great — and it was described as the final signal that the great tribulation was about to begin. The Watchtower’s Questions From Readers article “When will the nations proclaim ‘peace and security’?” (February 2026, pp. 30-31) says that, after further careful consideration, another possible explanation cannot be ruled out: the proclamation may come after the destruction of false religion. False religion has promoted the wars of the nations (Revelation 17:1, 5; 18:24), so the nations may cry “peace and security” only after they have removed her; and if they do, the destruction of the nations would follow with striking suddenness (1 Thessalonians 5:2, 3). We will have to wait and see. In the meantime, what matters most is our standing before God: we must stay awake and keep our senses (1 Thessalonians 5:6).',
      scriptures: ['1 Thessalonians 5:2, 3', '1 Thessalonians 5:6', 'Revelation 17:1, 5', 'Revelation 18:24', 'Matthew 24:42']
    },
    {
      id: 'kingdom-preach-end', topic: 'kingdom', src: 'qfr-preach-end',
      stem: 'Jesus said that the good news of the Kingdom would be preached in all the inhabited earth, “and then the end will come” (Matthew 24:14). When does the preaching work end?',
      options: [
        'It continues until just before the final end at Armageddon, even in the great tribulation.',
        'It ends when the great tribulation begins with the destruction of Babylon the Great by the nations.',
        'It ends when the last of the 144,000 is sealed and the great crowd is finally completed.',
        'It ends when the nations proclaim “peace and security” and the day of Jehovah begins.',
        'It ended in 1914, when the sign of Christ’s presence began to be fulfilled on the earth.'
      ],
      answer: 0,
      why: 'Earlier, the understanding was that the preaching work would stop when the great tribulation began with the destruction of Babylon the Great, that this would mark the end of the figurative “year of Jehovah’s goodwill” (Isaiah 61:2), and that those who would survive would prove their devotion before that event. The Watchtower’s Questions From Readers article “When will the current preaching work end?” (August 2025, p. 31) adjusts this: the Greek word translated “end” at Matthew 24:14 is the same word used in verses 6 and 13, and it refers to the final end of Satan’s world at Armageddon (Revelation 16:14, 16). So the good news will be preached until just before that final end. The hailstone-like message of Revelation 16:21 is not a separate message: the same Kingdom message is “a fragrance of life” to those being saved and “an odor of death” to God’s enemies (2 Corinthians 2:15, 16). During the great tribulation the preaching may become more hard-hitting than ever (Ezekiel 39:7).',
      scriptures: ['Matthew 24:14', 'Revelation 16:14, 16', 'Revelation 16:21', '2 Corinthians 2:15, 16', 'Ezekiel 39:7', 'Isaiah 61:2']
    },
    {
      id: 'life-resurrection-judgment', topic: 'life', src: 'qfr-resurrection-judgment',
      stem: 'Jesus said that those who “did good things” come out to a resurrection of life, and those who “practiced vile things” to a resurrection of judgment (John 5:28, 29). What do these words mean?',
      options: [
        'The good and bad deeds are those the resurrected ones will practice after they are raised.',
        'The resurrection of judgment means a sentence of condemnation for all who were not righteous.',
        'Only the righteous are resurrected; the others remain in the memorial tombs forever.',
        'The righteous are raised to heaven, and the unrighteous are raised to life on the earth.',
        'The deeds were done before death, and the unrighteous will face a period of probation.'
      ],
      answer: 4,
      why: 'Earlier, these words were understood to refer to the deeds the resurrected ones would practice after their resurrection, and “judgment” was explained as a negative judgment, a verdict of condemnation. The Watchtower’s Questions From Readers article “Who will be resurrected on earth, and what type of resurrection will they experience?” (September 2022, p. 26) points out that Jesus uses the past tense — “did” and “practiced” — so the deeds were done before they died. Those who did good things are “the righteous” of Acts 24:15, whose names are written in the book of life (Malachi 3:16), and they come out to a resurrection of life. Those who practiced vile things are “the unrighteous,” whose names are not yet in the book of life. Their “resurrection of judgment” is a period of judgment, or probation, during which they can learn about Jehovah and have their names written in the book of life. All resurrected ones must obey the “things written in the scrolls,” and the final outcome depends on their faithfulness (Revelation 20:12, 13; Isaiah 65:20).',
      scriptures: ['John 5:28, 29', 'Acts 24:15', 'Malachi 3:16', 'Revelation 20:12, 13', 'Isaiah 65:20']
    },
    {
      id: 'life-paul-premature', topic: 'life', src: 'qfr-premature',
      stem: 'Paul said that the resurrected Jesus appeared to him “as if to one born prematurely” (1 Corinthians 15:8). What did Paul mean by this expression?',
      options: [
        'He was referring to his own vision of Jesus in heavenly glory, which was like a premature birth.',
        'He meant that he was physically weak and ill at the time of his conversion on the road to Damascus.',
        'The term can point to the abrupt, traumatic way Jesus appeared to him, or to its untimeliness.',
        'He meant that he had been resurrected before the other apostles and had seen Jesus first.',
        'He meant that he was the youngest of the apostles and had not reached spiritual maturity.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “What did Paul mean by ‘one born prematurely’?” (September 2022, p. 27) says that in the past this was explained as Paul’s reference to his own experience when he had a vision of Jesus in heavenly glory. It is true that Paul was referring to what happened at his conversion, but the Greek word can mean “one born at the wrong time,” and there are several possibilities. His conversion was abrupt and traumatic: he was not expecting to see the resurrected Jesus, and he temporarily lost his sight (Acts 9:1-9, 17-19). Or he was converted at “the wrong time,” after Jesus had already returned to heaven, unlike those mentioned in the preceding verses (1 Corinthians 15:4-8). Or he was speaking humbly, as one spiritually unworthy of such a revelation (1 Corinthians 15:9, 10). Whatever the case, the experience proved to him that Jesus had been resurrected.',
      scriptures: ['1 Corinthians 15:8', 'Acts 9:1-9', 'Acts 9:17-19', '1 Corinthians 15:4-8', '1 Corinthians 15:9, 10']
    },
    {
      id: 'bible-prov24', topic: 'bible', src: 'qfr-prov24',
      stem: 'Proverbs 24:16 says: “The righteous one may fall seven times, and he will get up again.” Does this mean that a Christian can sin repeatedly and still be forgiven?',
      options: [
        'No — it refers to a righteous person who repeatedly faces problems or adversities and recovers.',
        'Yes — it means that a righteous person may fall into sin again and again and be forgiven each time.',
        'No — it means that a righteous person will never make a mistake of any kind during this life.',
        'Yes — it means that God overlooks the sins of the righteous and does not discipline them.',
        'No — it means that the righteous will fall into sin seven times before they are finally rejected.'
      ],
      answer: 0,
      why: 'Some reasoned that the verse meant that a righteous one may fall into sin repeatedly but never loses his love of God and rises from each fall by repentance. The Watchtower’s Questions From Readers article “Does Proverbs 24:16 refer to someone who repeatedly falls into sin?” (December 2020, p. 15) says that this misses the real sense of the verse. The Hebrew word rendered “fall” is used for a literal fall, and one scholar notes that it is never used of falling into sin. So the verse refers to someone who repeatedly faces problems or adversities and gets up again in the sense of being able to recover. In this wicked system, a righteous one may face health or other problems, or even intense persecution. The point is that it would be futile to mistreat God’s people, for they survive, whereas the wicked are made to stumble by calamity (Proverbs 24:15-17).',
      scriptures: ['Proverbs 24:16', 'Proverbs 24:15-17']
    },
    {
      id: 'bible-porch', topic: 'bible', src: 'qfr-porch',
      stem: 'Second Chronicles 3:4 gives the height of the porch of Solomon’s temple. How tall was the porch, and why was the reading in the New World Translation changed?',
      options: [
        '120 cubits, about 53 meters; the older reading is kept because ancient manuscripts support it fully.',
        '100 cubits, about 44 meters; the height was measured from the temple courtyard to its top.',
        '60 cubits, about 27 meters; the number matches the height of the temple building itself.',
        '20 cubits, about 9 meters; the walls could not support a tower, and some texts read 20.',
        '30 cubits, about 13 meters; the porch was the same height as the Holy compartment.'
      ],
      answer: 3,
      why: 'Editions of the New World Translation published before 2023 read “its height was 120” at 2 Chronicles 3:4, which would make the porch a tower about 53 meters (175 feet) high. The 2023 printing reads “its height was 20 cubits,” about 9 meters (30 feet). Scholars question whether the temple walls could have supported a 120-cubit porch; the walls were no more than 6 cubits thick. Some ancient manuscripts, such as the fifth-century Codex Alexandrinus and the sixth-century Codex Ambrosianus, read “20 cubits,” and the Hebrew words for “hundred” and “cubits” look similar, so a scribe may have written the wrong word. The porch was the entranceway to the Holy compartment of the temple.',
      scriptures: ['2 Chronicles 3:4']
    },
    {
      id: 'bible-way-of-man', topic: 'bible', src: 'qfr-way-of-man',
      stem: 'The writer of Proverbs 30:18, 19 said that “the way of a man with a young woman” was beyond his comprehension. In what sense is that true?',
      options: [
        'It describes a cunning young man who seduces a naive young woman without leaving any trace of it.',
        'It describes the secrecy of an adulterous affair, which is hidden from other people.',
        'It describes how a young man can deceive a young woman by pretending to love her.',
        'It describes the physical process by which a child is conceived in the mother’s womb.',
        'The writer was marveling at wonderful things, including how a young man and woman fall in love.'
      ],
      answer: 4,
      why: 'Previously, the phrase was understood in a negative sense: because the context mentions things that never say “enough” and an adulterous woman (Proverbs 30:15, 16, 20), it was reasoned that, like an eagle, a snake or a ship, a man might leave no trace, so the verse described a cunning young man seducing a naive young woman. The Watchtower’s Questions From Readers article “In what sense is ‘the way of a man with a young woman’ beyond comprehension?” (September 2025, p. 31) says there is good reason to view the passage in a positive light. The Hebrew word rendered “beyond my comprehension” indicates an event that a person finds extraordinary, even wonderful, and the writer was simply marveling at the things mentioned. Like him, we can be awed by how an eagle soars, how a legless serpent glides over a rock, how a heavy ship travels across the sea, and how a young man and a young woman can fall in love and have a happy life together.',
      scriptures: ['Proverbs 30:18, 19', 'Proverbs 30:15, 16', 'Proverbs 30:20']
    },
    {
      id: 'living-iud', topic: 'living', src: 'qfr-iud',
      stem: 'A Christian couple are considering an intrauterine device (IUD) as a form of birth control. How should they view this decision?',
      options: [
        'An IUD is an abortifacient, so Christians should not use it in any circumstances.',
        'An IUD is the preferred method for Christians, because it is the most reliable one available.',
        'They may evaluate the facts and Bible principles and decide together, with a good conscience.',
        'The decision belongs to the doctor, since only a physician can judge the medical risks involved.',
        'An IUD is acceptable only for couples who already have several children and cannot have more.'
      ],
      answer: 2,
      why: 'The Watchtower of May 15, 1979, pp. 30-31, noted that it was not fully known how the IUDs of that day functioned; some evidence suggested that a fertilized egg might fail to implant, which would be like an abortion, and a Christian was told to weigh this seriously. The Watchtower’s Questions From Readers article “Might married Christians view the IUD as a form of birth control compatible with the Scriptures?” (December 2017, pp. 16-17) explains that the copper and hormone IUDs now in use work mainly by preventing fertilization: copper appears to be toxic to sperm, and the hormone can suppress ovulation and thicken the mucus at the cervix. No one can say with certainty that these IUDs never allow an egg to be fertilized, but scientific evidence suggests that pregnancy rarely occurs with their use. Each couple should evaluate the relevant facts and Bible principles and decide for themselves, maintaining a good conscience; no third party, not even a physician, should decide for them (Romans 14:12; Galatians 6:4, 5).',
      scriptures: ['Genesis 1:28', 'Exodus 20:13', 'Psalm 139:16', 'Romans 14:12', 'Galatians 6:4, 5']
    },
    {
      id: 'living-remarriage', topic: 'living', src: 'qfr-remarriage',
      stem: 'A Christian man divorces his wife without Scriptural grounds and then marries another woman. How does the congregation view the previous marriage and the new one?',
      options: [
        'The previous marriage has ended and the new one is binding, though he faces judicial action.',
        'The new marriage is viewed as adulterous until the innocent mate dies, remarries, or commits immorality.',
        'The previous marriage continues, and the new marriage is annulled by the congregation as invalid.',
        'Both marriages are dissolved, and the man is free to return to his former wife at any time.',
        'The congregation takes no action, because marriage is a private matter for the couple alone.'
      ],
      answer: 0,
      why: 'In the past, the congregation viewed the new marriage as adulterous as long as the innocent mate was alive, remained unmarried, and was not guilty of sexual immorality. The Watchtower’s Questions From Readers article “How does the congregation view the previous marriage and the new marriage after an unscriptural divorce?” (April 2022, pp. 30-31) adjusts this. Jesus said that a man who divorces his wife without Scriptural grounds and marries another commits adultery (Matthew 19:9); the divorce and remarriage, which Jesus equated with adultery, end the previous marriage. So the congregation views the previous marriage as having ended when the man remarried and the new marriage as binding. Forgiveness or rejection by the innocent mate is no longer possible, and the congregation’s view does not depend on whether she later dies, remarries, or is guilty of immorality. The man is still subject to judicial action for adultery, and he would not qualify for special privileges of service for many years (1 Corinthians 5:1, 2; 6:9, 10; Malachi 2:14-16; Hebrews 13:4).',
      scriptures: ['Matthew 19:9', 'Mark 10:11, 12', '1 Corinthians 5:1, 2', '1 Corinthians 6:9, 10', 'Malachi 2:14-16', 'Hebrews 13:4']
    },
    {
      id: 'bible-two-covenants', topic: 'bible', src: 'qfr-two-covenants',
      stem: 'Paul said that Sarah and Hagar “mean two covenants” (Galatians 4:24). Which two covenants did he mean?',
      options: [
        'The Law covenant and the new covenant, with Sarah representing the new covenant.',
        'The Law covenant and the Abrahamic covenant, with Sarah meaning the Abrahamic covenant.',
        'The Abrahamic covenant and the new covenant, with Hagar representing the new covenant.',
        'The Law covenant and the Mosaic covenant, with Hagar representing the Mosaic covenant.',
        'The Edenic covenant and the Abrahamic covenant, with Sarah representing the Edenic covenant.'
      ],
      answer: 1,
      why: 'Previously, the two covenants were understood to be the Law covenant and the new covenant. The Watchtower’s Questions From Readers article “What two covenants did Paul refer to at Galatians 4:24?” (June 2026, p. 31) says that further examination calls for an adjustment: Paul seems to have referred, not to the new covenant, but to the Abrahamic covenant. He connected Hagar with Mount Sinai, so Hagar meant the Law covenant given there in 1513 B.C.E. (Galatians 4:25; Exodus 19:5, 6), which no imperfect human could keep perfectly. Sarah, “the free woman,” gave birth “through a promise” — the promise of the Abrahamic covenant, summed up at Genesis 22:18 (Galatians 3:29; 4:28, 30). Paul used the illustration to show that Jews who insisted on keeping the Law would remain in slavery like Hagar, but those who accepted the primary offspring of Abraham, Jesus Christ, would be free like Sarah.',
      scriptures: ['Galatians 4:22-24', 'Galatians 4:25', 'Galatians 3:29', 'Genesis 22:18', 'Exodus 19:5, 6']
    },
    {
      id: 'living-gal219', topic: 'living', src: 'qfr-gal219',
      stem: 'Paul wrote: “Through law I died toward law, so that I might become alive toward God” (Galatians 2:19). What did he mean?',
      options: [
        'He was speaking of dying as a condemned sinner under the Law, which he could not keep perfectly.',
        'He meant that the Law was bad and that Christians should have nothing to do with it.',
        'He meant that he had died literally and had been resurrected to a new life in heaven.',
        'The Law no longer had any hold on him; through it he came to faith in Christ and was freed.',
        'He meant that Christians must still keep the Law in order to gain salvation by works.'
      ],
      answer: 3,
      why: 'The earlier explanation was that Paul was speaking about dying as a condemned sinner under the Law, since the Law condemned him as a sinner deserving death. The Watchtower’s Questions From Readers article “What did Paul mean by ‘Through law I died toward law’?” (June 2021, p. 31) says that he was pointedly speaking about being liberated. The Law had served an important function, making transgressions manifest and leading Paul to Christ (Galatians 2:16; 3:19, 24), but once a person dies he is not affected by anything around him (Ecclesiastes 9:5). So “I died toward law” means that the Mosaic Law no longer had any hold on him; by faith in the ransom sacrifice he had become “alive toward God” (Romans 7:4, 6). The Law covenant was legally terminated on the basis of Jesus’ death (Colossians 2:13, 14).',
      scriptures: ['Galatians 2:19', 'Galatians 2:16', 'Galatians 3:19, 24', 'Ecclesiastes 9:5', 'Romans 7:4, 6', 'Colossians 2:13, 14']
    },
    {
      id: 'living-marking', topic: 'living', src: 'qfr-marking',
      stem: 'Paul told the congregation to “keep this one marked” (2 Thessalonians 3:14). Who does the marking, and what does it involve?',
      options: [
        'The elders give a warning talk, after which no one in the congregation will speak to the marked one.',
        'The elders remove the person from the congregation, and the congregation then avoids all contact.',
        'The whole congregation votes on the matter, and the marked one is treated as an enemy.',
        'The marked person is left alone until he changes, without any counsel or help from the brothers.',
        'Individual Christians stop associating with him socially, but still admonish him as a brother.'
      ],
      answer: 4,
      why: 'Previously, this was said to be direction to the elders: if someone continued to ignore Bible principles in spite of repeated counsel, the elders might give a warning talk to the congregation, and thereafter individual publishers would not socialize with the marked one. The Watchtower’s Questions From Readers article “Is the marking at 2 Thessalonians 3:14 an action by the congregation or by individual Christians?” (August 2024, p. 7) says an adjustment is needed. Paul addressed the whole congregation, not just the elders (2 Thessalonians 1:1; 3:6), so individual Christians who notice a fellow Christian deliberately disobeying clear, God-given counsel choose to “stop associating with” him. This is not the same as removal: they still associate with him at meetings and in the ministry and continue admonishing him as a brother (2 Thessalonians 3:15). The conduct must be truly “disorderly,” not a matter of conscience, personal preference, or hurt feelings.',
      scriptures: ['2 Thessalonians 3:14', '2 Thessalonians 3:15', '2 Thessalonians 1:1', '2 Thessalonians 3:6']
    },
    {
      id: 'org-applause', topic: 'org', src: 'qfr-applause',
      stem: 'When the elders announce that someone has been reinstated in the congregation, how may the congregation express its joy?',
      options: [
        'The congregation should remain silent, since a reinstatement is a serious matter that calls for quietness.',
        'The congregation should applaud for a fixed length of time, as is done at the end of a public talk.',
        'There may be spontaneous, dignified applause, because a repentant sinner has been restored.',
        'The congregation should stand and sing a song of praise to welcome the person back.',
        'The elders should decide in advance whether applause will be given at each reinstatement.'
      ],
      answer: 2,
      why: 'Earlier, applause at the announcement of a reinstatement was viewed as inappropriate. The Watchtower’s Questions From Readers article “How can the congregation express its joy when a reinstatement is announced?” (May 2016, pp. 30-32) points to Jesus’ illustration of the shepherd who found his lost sheep and called his friends and neighbors to rejoice with him; Jesus said there is more joy in heaven over one sinner who repents than over 99 righteous ones who have no need of repentance (Luke 15:4-7). Since there is joy in heaven, should there not also be joy on earth when a sinner has repented and made straight paths for his feet (Hebrews 12:13)? The person had to be repentant in order to be reinstated, and the congregation has good reason to rejoice. So there may well be spontaneous, dignified applause when the elders make the announcement.',
      scriptures: ['Luke 15:4-7', 'Hebrews 12:13']
    },
    {
      id: 'jesus-new-covenant', topic: 'jesus', src: 'qfr-new-covenant',
      stem: 'When was the new covenant validated and inaugurated, and is there a difference between the two times?',
      options: [
        'It was validated when Jesus died and inaugurated at Pentecost 33 C.E., so the two times differ.',
        'It was validated at Jesus’ baptism and was not inaugurated until he ascended to heaven.',
        'It was validated and inaugurated at the Memorial, when Jesus instituted the celebration.',
        'It was validated and inaugurated in 1914, when the Kingdom was established in heaven.',
        'The same process did both; it became operative when Jehovah accepted Jesus’ shed blood.'
      ],
      answer: 4,
      why: 'Earlier explanations made a distinction between the two: the covenant was validated when Jesus died and inaugurated at Pentecost 33 C.E. The Watchtower’s Questions From Readers article “When did Jesus become High Priest, and when was the new covenant validated and inaugurated?” (July 2020, p. 31) says there is no distinction. When Jesus ascended to heaven and offered up his perfect human life, he set in motion a process that validated the covenant and also put it into effect: he appeared before Jehovah, offered the value of his sacrifice, and Jehovah accepted it. The Bible does not tell us exactly when Jehovah accepted the value, so we cannot pinpoint a time; it was during the ten days between Jesus’ ascension and Pentecost (Acts 1:3; Hebrews 9:12). Proof that the covenant was operative was visibly evident at Pentecost (Acts 2:1-4, 32, 33). Jesus had become High Priest at his baptism in 29 C.E. (Matthew 3:16, 17; Hebrews 5:4-6; 10:5-10).',
      scriptures: ['Acts 1:3', 'Acts 2:1-4', 'Acts 2:32, 33', 'Hebrews 9:12', 'Hebrews 5:4-6', 'Matthew 3:16, 17']
    },
    {
      id: 'jesus-flesh-blood', topic: 'jesus', src: 'qfr-john6',
      stem: 'Jesus said: “Unless you eat the flesh of the Son of man and drink his blood, you have no life in yourselves” (John 6:53). To whom do these words apply?',
      options: [
        'To all who exercise faith in Jesus, whether they hope for heaven or for life on earth.',
        'Only to anointed Christians, who are in the new covenant and partake of the emblems at the Memorial.',
        'Only to the apostles and other disciples, who were present when Jesus spoke these words in Capernaum.',
        'Only to those who were baptized before the day of Pentecost in 33 C.E. in Jerusalem.',
        'Only to the Jewish people, who were the first to hear the words of Jesus and the Law.'
      ],
      answer: 0,
      why: 'Over the years, John 6:53 was viewed in the light of similar expressions, such as Jesus’ words at John 5:26 and what he said when instituting the Lord’s Evening Meal, and it was applied only to anointed Christians. The Watchtower’s Questions From Readers article “In John 6:53, was Jesus referring only to anointed Christians?” (February 15, 1986, pp. 30-31) explains that further research gave greater weight to the immediate context and to the time difference: John 5:26 was spoken a year earlier, and the Memorial was instituted a year later. So John 6:53 has a broadened application, including both those who are taken into the new covenant for heavenly life and those who have the prospect of endless life on a paradise earth. The phrase “life in yourselves” means entering into the very fullness of life, and those who feed on Jesus’ flesh and drink his blood do so in a figurative sense by exercising faith in him (John 6:35, 40, 54-58).',
      scriptures: ['John 6:53, 54', 'John 5:26', 'John 6:35', 'John 6:40']
    },
    {
      id: 'living-declaration', topic: 'living', src: 'qfr-declaration',
      stem: 'In some lands, a couple who could not legally marry signed a Declaration Pledging Faithfulness. Once signed, could that arrangement be terminated?',
      options: [
        'No — it was a permanent arrangement that could never be ended for any reason at all.',
        'Yes — either party could end it at any time simply by moving to another congregation.',
        'Yes — death ends it, and a mate’s immorality can end it if the innocent one chooses.',
        'Yes — the elders could annul it whenever they thought the couple were not suited.',
        'No — it could be ended only by a legal divorce obtained from a court of law.'
      ],
      answer: 2,
      why: 'The Declaration stated that its signer recognized the relationship as a binding tie before Jehovah and before all persons, so from the congregation’s standpoint it was as morally binding as a legal marriage. The Watchtower’s Questions From Readers article “Once someone has signed a Declaration Pledging Faithfulness, can that arrangement be terminated?” (February 15, 1987, p. 31) explained that the arrangement could be terminated: death of a mate ends it (Romans 7:2), and if a mate is guilty of sexual immorality, the innocent one may choose to end the union after establishing the unfaithfulness with the elders (Matthew 5:32; 19:9). The innocent one would then be Scripturally free and could not continue under the Declaration; she would have to take steps to have the union legalized. If both parties signed and both were baptized, they committed themselves to enter a legal marriage when the governmental impediment was removed, and they had to do so within a reasonable time or separate.',
      scriptures: ['Romans 7:2', 'Matthew 5:32', 'Matthew 19:9']
    },
    {
      id: 'org-unbaptized', topic: 'org', src: 'qfr-unbaptized',
      stem: 'An unbaptized publisher unrepentantly pursues serious wrongdoing. How should the congregation and its members treat him?',
      options: [
        'He is disfellowshipped, and the congregation avoids all association and conversation with him.',
        'He is allowed to continue in the public ministry, because he has not been baptized and is not accountable.',
        'He is baptized immediately so that he can be disciplined as a member of the congregation.',
        'The congregation takes no notice of it, since only baptized persons can be corrected by the elders.',
        'He is not disfellowshipped; he is viewed as a person of the world, and Christians are cautious.'
      ],
      answer: 4,
      why: 'Formerly, an unbaptized person who shared in the public ministry was called an “approved associate.” If he unrepentantly broke God’s laws, the congregation was alerted, and the members would avoid association and conversation with him. The November 15, 1988 Watchtower adjusted this view, and The Watchtower’s Questions From Readers article “How should Christians treat one who was an ‘approved associate’ but is no longer qualified?” (February 15, 1989, p. 29) explains why. The Bible requires disciplinary action for baptized persons who are unrepentant wrongdoers (1 Corinthians 5:11-13; 2 John 9-11), but the accountability of an unbaptized person is not the same (Luke 12:48). He has not been baptized and so has not become approved in God’s sight; disfellowshipping is not appropriate in his case. He is no longer recognized as an unbaptized publisher and is treated as the person of the world that he is. Mature Christians must still be careful about socializing with such an individual. If he later gives evidence of repentance, the elders may arrange for him to have a Bible study again (Acts 26:20).',
      scriptures: ['1 Corinthians 5:11-13', '2 John 9-11', 'Luke 12:48', 'Acts 26:20']
    },
    {
      id: 'org-elder-children', topic: 'org', src: 'qfr-unbaptized',
      stem: 'Titus 1:6 says that an elder should be “having believing children.” Must all the children of an elder be baptized?',
      options: [
        'Yes — every child of an elder must be baptized before the elder can be appointed to serve.',
        'No — his minor children should be baptized or be learning the truth and moving toward baptism.',
        'No — the verse speaks only of adult children who live away from home, not of minor children.',
        'Yes — at least his firstborn son must be baptized, as the Law required for the priests of Israel.',
        'No — the verse refers to the congregation as the elder’s children, not to his own family at home.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “How should Christians treat one who was an ‘approved associate’ but is no longer qualified?” (February 15, 1989, p. 29) explains that Titus 1:6 could not mean that an elder’s children must all be baptized, since some may be infants. It means that a man’s minor children should be baptized or should be learning Bible truth, accepting and applying it and moving toward baptism, while under family merit (1 Corinthians 7:14). An elder should be endeavoring to make disciples out of his children, and they should not be “under a charge of debauchery nor unruly.” Parents have the Scriptural obligation to instruct and guide their minor children (Ephesians 6:1-4), so they may conduct a private Bible study with an erring minor or include him in the family’s program of Bible study.',
      scriptures: ['Titus 1:5-9', '1 Corinthians 7:14', 'Ephesians 6:1-4', '1 Timothy 3:1-7']
    },
    {
      id: 'bible-flock', topic: 'bible', src: 'qfr-flock',
      stem: 'Proverbs 27:23 says: “You ought to know positively the appearance of your flock.” To whom is this counsel mainly directed?',
      options: [
        'To the elders of the congregation, who must know the situation of every member of the flock.',
        'To the circuit and district overseers, who visit the congregations and review their work regularly.',
        'To Christian parents, who must know the spiritual condition of each of their own children.',
        'To all Christians; it urges contentment with what honest, diligent work provides each day.',
        'To Bible students, who are learning the truths of God’s Word for the first time.'
      ],
      answer: 3,
      why: 'The verse had often been used to encourage spiritual shepherds to show interest in and to be familiar with the situation and problems of Christians in the congregation. That encouragement is appropriate, since the Bible likens elders to shepherds and the congregation to a flock. But Proverbs 27:23 is part of a group of verses (Proverbs 27:23-27) that extol a life-style marked by diligence, industriousness, simplicity, and recognition of our dependence on Jehovah, using the pastoral life of an Israelite shepherd as an example. So the advice is not primarily for spiritual overseers; it is for all Christians. It underscores the value of being content with sustenance and covering obtained by steady, diligent work, trusting that God will not abandon us.',
      scriptures: ['Proverbs 27:23-27', '1 Timothy 3:1-7', '1 Peter 5:2, 3']
    },
    {
      id: 'kingdom-1260', topic: 'kingdom', src: 'qfr-1260',
      stem: 'Revelation 11:3 says that the two witnesses prophesy for 1,260 days. How long is that period, and when did it find fulfillment?',
      options: [
        'It is 42 months, or three and a half years, from December 1914 to June 1918.',
        'It is 1,260 literal days, from the latter part of 1914 to the early part of 1918.',
        'It is 1,260 years, from the days of the apostles until the end of the Middle Ages.',
        'It is 42 months, from the outbreak of World War II until the end of 1945.',
        'It is three and a half years, from the start of the great tribulation until Armageddon.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “Why did the dates for the three and a half times of Revelation 11:3 differ?” (August 1, 1994, p. 31) explains that Revelation 11:2, 3 shows that 1,260 days equal 42 months, and Daniel 7:25 and 12:7 speak of a comparable period of three and a half times. Earlier publications, such as the 1988 book Revelation—Its Grand Climax At Hand!, p. 164, dated the fulfillment from the latter part of 1914 to the early part of 1918, and the dates for the parallel prophecies varied a little. The Watchtower of November 1, 1993 recognized these as parallel prophecies that would correspond as to their beginning and end. The harassment of God’s anointed ones climaxed in June 1918, when J. F. Rutherford and other directors were sentenced on false charges to a long prison term; counting back three and a half years leads to December 1914. So all three prophecies found fulfillment in the 42 months from December 1914 to June 1918 (Luke 21:24; 2 Corinthians 1:21, 22; Matthew 20:20-23).',
      scriptures: ['Revelation 11:2, 3', 'Daniel 7:25', 'Daniel 12:7', 'Luke 21:24', 'Matthew 20:20-23']
    },
    {
      id: 'kingdom-sheep-goats', topic: 'kingdom', src: 'qfr-sheep-goats',
      stem: 'Jesus’ illustration of the sheep and the goats (Matthew 25:31-46) was given a new understanding in 1995. When does it apply, and is a separating work going on today?',
      options: [
        'It applies only to the time after the thousand-year reign, when Satan is released.',
        'It applies to the period from 1914 onward, and the preaching work has ended.',
        'It applies after the great tribulation begins, but a vital separation goes on today.',
        'It applies to the first century only, and no separation is taking place today.',
        'It applies to the time of the Flood, when Noah’s family was separated from the world.'
      ],
      answer: 2,
      why: 'For years the illustration was understood to describe a separation taking place during the last days. The Watchtower of October 15, 1995, showed that Matthew 25:31, 32 applies after the great tribulation begins: Jesus arrives in his glory with his angels and sits on his judgment throne, and the illustration deals with his anointed brothers. The Watchtower’s Questions From Readers article “Are Jehovah’s Witnesses today sharing in a separating work?” (July 1, 1997, pp. 30-31) answers yes. A vital separation does occur during our time, with the anointed being distinguished from those who profess to be Christians but prove to be “sons of the wicked one.” Christ’s spirit-anointed brothers have spearheaded the worldwide preaching, and as people hear the Kingdom message and react favorably or unfavorably, they identify themselves. We cannot say who is a sheep and who is a goat in the sense of Matthew 25, but our preaching allows people to show where they stand.',
      scriptures: ['Matthew 25:31-33', 'Matthew 25:40', 'Matthew 13:36-43', 'Revelation 7:9, 14']
    },
    {
      id: 'worship-spirit', topic: 'worship', src: 'qfr-worship-spirit',
      stem: 'Jesus said that worshippers must worship the Father “with spirit and truth” (John 4:24). What does it mean to worship “with spirit”?',
      options: [
        'It means to worship with zeal and fervor, motivated by a heart full of love and faith.',
        'It means to worship at the temple in Jerusalem, where God’s spirit was present.',
        'It means to worship with the gifts of the spirit, such as tongues and healing.',
        'It means to worship with a sincere heart, even if the teaching is not accurate.',
        'It means to be guided by God’s holy spirit in worship that is not tied to a place.'
      ],
      answer: 4,
      why: 'The verse had been understood to mean that our service to God must be spirited, or zealous, motivated by a heart full of love and faith. The Watchtower’s Questions From Readers article “What does it mean to worship Jehovah ‘with spirit’?” (September 15, 2001, p. 28) explains that Jesus’ discussion with the woman at the well was not about the presence or lack of fervor in worship; even false worship can be rendered with zeal and devotion. After saying that the Father would be worshiped neither at a mountain in Samaria nor at the temple in Jerusalem, Jesus pointed to a new way of worship based on the true nature of God: God is a spiritual Being, not material, and cannot be seen or felt (John 4:21). So acceptable worship must be guided by the holy spirit, God’s invisible active force. Paul wrote that we received the spirit from God so that we might know the things God has kindly given us (1 Corinthians 2:8-12). To worship God acceptably, we must have his spirit and be guided by it.',
      scriptures: ['John 4:21-24', '1 Corinthians 2:8-12', 'John 14:16, 17', 'John 16:13']
    },
    {
      id: 'kingdom-great-crowd', topic: 'kingdom', src: 'qfr-great-crowd',
      stem: 'John saw the great crowd “rendering sacred service” in Jehovah’s temple (Revelation 7:9-15). In which part of the temple do they serve?',
      options: [
        'In a spiritual Court of the Gentiles, outside the temple area itself and not in the temple.',
        'In an earthly courtyard of the spiritual temple, like the outer court of Solomon’s temple.',
        'In the inner courtyard, where the holy priesthood of the anointed serves.',
        'In the Most Holy compartment, where the high priest enters once a year.',
        'In the heavenly sanctuary itself, together with the 144,000 priests who serve there.'
      ],
      answer: 1,
      why: 'In times past, it was said that the great crowd is in a spiritual equivalent, or antitype, of the Court of the Gentiles that existed in Jesus’ day. The Watchtower’s Questions From Readers article “In which part of the temple does the great crowd render sacred service?” (May 1, 2002, pp. 30-31) gives reasons why that is not so and explains that the great crowd worships Jehovah in one of the earthly courtyards of his great spiritual temple, specifically the one that corresponds with the outer courtyard of Solomon’s temple. There was no Court of the Gentiles in the divinely provided plans of Solomon’s temple or Ezekiel’s visionary temple, nor in the temple rebuilt by Zerubbabel. Also, the Greek word translated “temple” in John’s vision is more specific than the word used for the Court of the Gentiles, which refers to the entire complex. Members of the great crowd are not in the inner courtyard, which represents the condition of the members of Jehovah’s “holy priesthood” while on earth (1 Peter 2:5), but they really are in the temple, not outside in a kind of spiritual Court of the Gentiles.',
      scriptures: ['Revelation 7:9-15', 'Revelation 7:15', '1 Peter 2:5']
    },
    {
      id: 'worship-jewish-baptism', topic: 'worship', src: 'qfr-jewish-baptism',
      stem: 'After Peter’s speech at Pentecost 33 C.E., Jewish believers were baptized. What did their water baptism signify?',
      options: [
        'It was only a public declaration that they accepted Jesus as the promised Messiah.',
        'It was a continuation of the Jewish proselyte baptism, with no new meaning attached to it.',
        'It was a symbol of their being transferred from Moses to Christ as their new leader and head.',
        'It was a symbol of their personal dedication to God through Christ, which they now needed.',
        'It was a ritual washing that the Law required before they could worship at the temple.'
      ],
      answer: 3,
      why: 'The previously held view was that the immersion of the Jews from 33 C.E. until 36 C.E. did not require a personal dedication. The Watchtower’s Questions From Readers article “Did Jewish believers baptized at Pentecost 33 C.E. need a personal dedication?” (May 15, 2003, pp. 30-31) explains why the later statement was correct. By means of Christ’s death in 33 C.E., Jehovah removed the Law covenant — the very basis for bringing the Israelites into a dedicated relationship with him (Colossians 2:14). The nation that rejected God’s Son was now rejected by God. Hence the Jewish believers baptized after Peter’s speech, though recipients of special attention as natural Jews, had no claim to a dedicated relationship with God once the Law covenant had been removed. They personally needed to dedicate themselves to God and go on public record by being immersed in water in the name of Jesus Christ. The entire basis for having a relationship with God and for gaining forgiveness of sins had changed (Acts 2:21, 33-36; 3:19-23; Jeremiah 31:31-34).',
      scriptures: ['Acts 2:21', 'Acts 2:33-36', 'Acts 3:19-23', 'Colossians 2:14', 'Jeremiah 31:31-34']
    },
    {
      id: 'org-pornography', topic: 'org', src: 'qfr-pornography',
      stem: 'A Christian has viewed pornography. What determines whether the elders should form a judicial committee in his case?',
      options: [
        'The kind of material, how long and how often he viewed it, and whether he repented.',
        'Every case of viewing pornography requires a judicial committee, without fail.',
        'Only a second offense requires a judicial committee, whatever the material involved.',
        'The elders decide by counting how many times he viewed it, regardless of the material.',
        'A judicial committee is needed only if he has been baptized for over a year.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “Can a person be disfellowshipped for engaging in uncleanness?” (July 15, 2006, pp. 29-31) says that the elders need discernment. Not all viewing of pornography calls for a hearing before a judicial committee. For example, if a brother viewed so-called soft-core pornography on several occasions, is ashamed, confesses to an elder, and is determined not to repeat it, no judicial action would be warranted, though strong Scriptural counsel and follow-up help would be given. On the other hand, if a Christian has secretly viewed abhorrent, sexually degrading pornography for years and has done everything possible to conceal the sin, the elders may determine that he has “given himself over” to the habit and has practiced “uncleanness with greediness,” that is, gross uncleanness (Ephesians 4:18, 19). A judicial committee would then be formed, and he would be disfellowshipped if he did not display godly repentance. Promoting pornography by inviting others to view it would be brazen conduct, loose conduct (Galatians 5:19-21; 1 Corinthians 5:5, 11).',
      scriptures: ['Colossians 3:5', 'Ephesians 4:18, 19', 'Galatians 5:19-21', '1 Corinthians 5:5, 11']
    },
    {
      id: 'kingdom-calling', topic: 'kingdom', src: 'qfr-calling',
      stem: 'When does the calling of Christians to a heavenly hope cease?',
      options: [
        'It ceased in 1931, when the last ones of the anointed class were gathered together.',
        'It ceased in 1935, so that anyone baptized later could only be a replacement.',
        'We cannot set a date for it; some baptized after 1935 have had the heavenly hope.',
        'It ceased in 1914, when God’s Kingdom was established in heaven with Jesus as King.',
        'It will cease when the great tribulation begins and the last anointed is sealed.'
      ],
      answer: 2,
      why: 'The 12 hours in Jesus’ parable of the workers in the vineyard were once thought to correspond to the 12 years from 1919 to 1931, so it was believed that the call to the heavenly Kingdom ended in 1931. In 1966 an adjusted understanding showed that the parable had nothing to do with the end of the calling, and after that it was believed that the heavenly call ceased in 1935; anyone called later was thought to be a replacement for an anointed Christian who had proved unfaithful. The Watchtower’s Questions From Readers article “When does the calling of Christians to a heavenly hope cease?” (May 1, 2007, pp. 30-31) says that, without a doubt, Jehovah does call another individual to take the place of an anointed one who unrepentantly falls away (Romans 11:17-22), but the number of such ones is likely not large. As time has gone by, some Christians baptized after 1935 have had witness borne to them that they have the heavenly hope (Romans 8:16, 17). So it appears that we cannot set a specific date for when the calling ends.',
      scriptures: ['Matthew 20:1-16', 'Romans 11:17-22', 'Romans 8:16, 17', 'Revelation 14:15, 16']
    },
    {
      id: 'worship-sign-language', topic: 'worship', src: 'qfr-sign-language',
      stem: 'A sister interprets a brother’s discourse into sign language at a congregation meeting. Should she wear a head covering?',
      options: [
        'No — she is only interpreting, so the head-covering requirement never applies to her at all.',
        'No — a head covering is needed only when she prays aloud in the congregation.',
        'Yes — but only if she is standing while she interprets the discourse for the audience.',
        'Yes — but only at assemblies and conventions, not at the congregation meetings.',
        'Yes — the interpreter’s role is prominent, so she should acknowledge her secondary role.'
      ],
      answer: 4,
      why: 'A Christian woman ought to wear a head covering when she cares for matters that are normally the responsibility of her husband or a brother in the congregation (1 Corinthians 11:3-10; 1 Timothy 2:11, 12). Sign-language interpretation is very different from interpretation between spoken languages: the audience must focus on the signer, who is situated prominently, and an image of the signer’s interpretation is commonly featured on a large screen while the speaker may not even be visible. With these factors in mind, The Watchtower’s Questions From Readers article “Should a sister wear a head covering when interpreting into sign language?” (November 15, 2009, pp. 12-13) says it seems appropriate for a sister who interprets into sign language to acknowledge her secondary role by wearing a head covering. A sister who interprets into a spoken language need not wear one. For parts on the Theocratic Ministry School, demonstrations, and comments, a head covering is not necessary when she interprets comments from the audience, talks given by sisters, or demonstrations; but she should wear one when interpreting talks for brothers, for the Watchtower Study conductor or the Congregation Bible Study conductor, or when taking the lead in signing songs. It may be more practical to wear one during the entire meeting.',
      scriptures: ['1 Corinthians 11:3-10', '1 Timothy 2:11, 12']
    },
    {
      id: 'life-unborn', topic: 'life', src: 'qfr-unborn',
      stem: 'A Christian mother has lost a baby before birth. Is there hope that the child will be resurrected?',
      options: [
        'No — the Bible gives no basis for expecting a resurrection of a child who was not born.',
        'We cannot say; the Bible does not answer directly, and the matter rests with Jehovah.',
        'Yes — every child conceived is resurrected, because life begins at conception.',
        'Yes — the child is resurrected as an infant and grows up in the new world.',
        'No — only those who were baptized before death can receive a resurrection.'
      ],
      answer: 1,
      why: 'An earlier issue of The Watchtower said that the Bible does not provide a basis to expect a resurrection of the embryo, reasoning that the Bible shows resurrection involving persons who had been born and existed as separate individuals. The Watchtower’s Questions From Readers article “Is there any hope of a resurrection for a baby that dies in its mother’s womb?” (April 15, 2009, pp. 12-13) says that the simple answer is that we do not know: the Bible never directly addresses the matter of a resurrection for babies who were stillborn or lost through a miscarriage. It does contain principles that bear on the question. The Bible clearly teaches that life begins at conception and that Jehovah sees the unborn child as a unique and valued individual (Psalm 139:16; Jeremiah 1:5). In the light of those truths, some might see it as inconsistent to argue that there is no hope for an unborn child that dies, since that argument could undermine the Scriptural stand against abortion. But the Bible does not directly answer the question, so there is no basis for humans to be dogmatic; it is best to avoid speculation. The matter rests with Jehovah, who is abundant in loving-kindness and mercy (Job 14:13-15).',
      scriptures: ['Psalm 139:16', 'Jeremiah 1:5', 'Job 14:13-15', 'John 5:28, 29', 'Acts 24:15']
    },
    {
      id: 'org-appointments', topic: 'org', src: 'qfr-appointments',
      stem: 'How are elders and ministerial servants appointed in a congregation today?',
      options: [
        'The body of elders appoints them by a vote, and the congregation is told of it afterward.',
        'The branch office appoints them after reviewing the recommendations sent by the elders.',
        'The Governing Body appoints each one directly after reviewing his Scriptural qualifications.',
        'The circuit overseer appoints them after discussing the recommendations with the elders.',
        'The congregation as a whole chooses them by a show of hands at a business meeting.'
      ],
      answer: 3,
      why: 'In the past, all recommendations involving the appointment of elders and ministerial servants were sent to the local branch office, where brothers appointed by the Governing Body reviewed them and made the appointments; the branch then notified the body of elders. The Watchtower’s Questions From Readers article “How are elders and ministerial servants appointed in each congregation?” (November 15, 2014, pp. 28-30) explains that, with the first-century pattern in mind, the Governing Body adjusted the arrangement as of September 1, 2014. Each circuit overseer carefully reviews the recommendations in his circuit and tries to get to know those recommended, working along with them in the ministry. After discussing the recommendations with the local body of elders, the circuit overseer appoints the elders and ministerial servants. In the first century, Paul and Barnabas appointed elders in each congregation (Acts 14:23), and Paul told Titus to make appointments of elders in city after city (Titus 1:5). Holy spirit is involved in the process: it moved the Bible writers to record the qualifications (1 Timothy 3:1-7; Titus 1:5-9), those recommending pray for guidance, and the one recommended displays the fruitage of the spirit (Galatians 5:22, 23; Acts 20:28; Hebrews 13:7, 17).',
      scriptures: ['Acts 20:28', 'Acts 14:23', 'Titus 1:5', '1 Timothy 3:1-7', 'Galatians 5:22, 23', 'Hebrews 13:7, 17']
    },
    {
      id: 'kingdom-two-witnesses', topic: 'kingdom', src: 'qfr-two-witnesses',
      stem: 'Who are the two witnesses who prophesy for 1,260 days and are then killed and brought back to life (Revelation 11:3-12)?',
      options: [
        'The anointed brothers who took the lead in 1914 and were revived in 1919.',
        'Moses and Elijah, who will appear on earth during the great tribulation.',
        'Two Christian men who were imprisoned in 1918 and released a few days later.',
        'The Old Testament and the New Testament, which together proclaim God’s Word.',
        'The two tribes of Judah and the ten tribes of Israel, reunited as one nation.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “Who are the two witnesses mentioned in Revelation chapter 11?” (November 15, 2014, p. 30) identifies the two witnesses by the details of the account. They are symbolized by two olive trees and two lampstands, reminding us of Zerubbabel and Joshua, “the two anointed ones” (Zechariah 4:1-3, 14), and they perform signs similar to those of Moses and Elijah (Revelation 11:5, 6; Numbers 16:1-7, 28-35; 1 Kings 17:1; 18:41-45). The common denominator is that each account refers to God’s anointed ones who took the lead during a difficult time of testing. So the anointed brothers who took the lead at the time of the establishment of God’s Kingdom in 1914 preached “in sackcloth” for three and a half years. At the end of that time they were symbolically killed when they were thrown into prison for a symbolic three and a half days. At the end of those days they were brought back to life: they were released from prison, and in 1919 those who remained faithful were appointed to serve as the “faithful and discreet slave” (Matthew 24:45-47; Revelation 11:11, 12).',
      scriptures: ['Revelation 11:3-12', 'Zechariah 4:1-3', 'Zechariah 4:14', 'Matthew 24:45-47']
    },
    {
      id: 'kingdom-temple-cleansing', topic: 'kingdom', src: 'qfr-two-witnesses',
      stem: 'Malachi 3:1-4 foretells an inspection and cleansing of the spiritual temple. How long did that work take?',
      options: [
        'From 1918 to 1919, beginning with the imprisonment of the brothers and ending with their release.',
        'From 33 C.E. to 70 C.E., while the literal temple in Jerusalem was still standing.',
        'From 1914 to the early part of 1919, including the 1,260 days and the three and a half days.',
        'From 1919 to 1922, when the Bible Students were reorganized at the headquarters.',
        'From the start of the great tribulation until the end of the thousand-year reign.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Who are the two witnesses mentioned in Revelation chapter 11?” (November 15, 2014, p. 30) links Revelation 11:1, 2 with Malachi 3:1-4: the two witnesses’ prophesying and the symbolic three and a half days are linked to a time when the spiritual temple would be measured, or evaluated, followed by a cleansing. It answers that this inspection and cleansing work extended from 1914 to the early part of 1919. That period includes both the 1,260 days (42 months) and the symbolic three and a half days of Revelation chapter 11. The period therefore begins with the establishment of the Kingdom in 1914, not with the imprisonment of the brothers in 1918, and it reaches its conclusion in the early part of 1919, when the faithful ones were appointed to care for God’s people (Titus 2:14; Matthew 24:45-47).',
      scriptures: ['Malachi 3:1-4', 'Revelation 11:1, 2', 'Titus 2:14', 'Matthew 24:45-47']
    },
    {
      id: 'kingdom-expectation', topic: 'kingdom', src: 'qfr-expectation',
      stem: 'Luke 3:15 says that in the days of John the Baptizer the people were “in expectation” of the Messiah. Why were they expecting him at that time?',
      options: [
        'Because they had calculated the time from Daniel’s prophecy of the seventy weeks.',
        'Because the Roman rulers had announced that a king would soon be born in Judea.',
        'Because the temple priests had announced the year of the Messiah’s arrival in Jerusalem.',
        'Because the Jewish leaders had taught that the Messiah would appear in the year 29 C.E.',
        'For reasons the Gospels give, but we cannot confirm that they understood the 70 weeks.'
      ],
      answer: 4,
      why: 'It had often been suggested that first-century Jews could have calculated the time of the Messiah’s arrival from Daniel 9:24-27. The Watchtower’s Questions From Readers article “Why were the Jews in expectation of the Messiah?” (February 15, 2014, pp. 26-27) says that while that possibility cannot be ruled out, it cannot be confirmed. There were many conflicting interpretations of the 70 weeks in Jesus’ day, and none come close to our present understanding; some Jews even applied the prophecy to the period from 607 B.C.E. to 70 C.E., or to the time of the Maccabees. If the apostles and other early Christians had correctly understood the prophecy, we would expect them to have used it as proof that Jesus was the Messiah and had arrived on time, but there is no evidence that they did so. The Gospels provide other sound reasons for the expectation: the angels announced Jesus’ birth to shepherds, astrologers came looking for the one born king of the Jews, and John the Baptizer’s own words — that one stronger than he was coming — heightened Messianic expectations (Matthew 2:1, 2; 3:11; Luke 3:15).',
      scriptures: ['Luke 3:15', 'Daniel 9:24-27', 'Matthew 2:1, 2', 'Matthew 3:11']
    },
    {
      id: 'life-resurrection-marriage', topic: 'life', src: 'qfr-resurrection-marriage',
      stem: 'Jesus said that those resurrected “neither marry nor are given in marriage” (Luke 20:34-36). Will those resurrected on earth be able to marry?',
      options: [
        'No — those resurrected to life on earth will evidently not marry or be given in marriage.',
        'We cannot say; his words may apply to the resurrection to heaven rather than to earth.',
        'Yes — all who are resurrected on earth will marry and have children again.',
        'Yes — only those who were married before death will be reunited with their mates.',
        'No — marriage is a part of the present system and will never exist again.'
      ],
      answer: 1,
      why: 'For years, The Watchtower said that Jesus’ words about the resurrection and getting married likely refer to the earthly resurrection and that those resurrected to life in the new world will evidently not marry. The Watchtower’s Questions From Readers article “Is there sound reason for hoping that resurrected ones will be able to marry?” (August 15, 2014, pp. 29-30) says that we cannot say. Without being dogmatic, it is possible that Jesus’ words refer to the heavenly resurrection. He said: “Neither can they die anymore,” not “They will not die anymore”; other translations read “they are not subject to death any longer.” Anointed ones who remain faithful are resurrected to heaven, where they are immortal (1 Corinthians 15:42-44). If Jesus was talking about the heavenly resurrection, his words tell us three things about those raised to heavenly life: they do not marry, they cannot die, and they are in some respects like angels. If so, his words do not shed light on whether those resurrected on earth will be able to marry; God’s Word does not give a direct answer to that question (Matthew 22:29, 30; Mark 12:24, 25).',
      scriptures: ['Luke 20:34-36', 'Matthew 22:29, 30', 'Mark 12:24, 25', '1 Corinthians 15:42-44']
    },
    {
      id: 'worship-head-covering', topic: 'worship', src: 'qfr-head-covering',
      stem: 'A sister conducts a Bible study, and an unbaptized male publisher who is not her husband accompanies her. Should she wear a head covering?',
      options: [
        'Yes — she must cover her head whenever any male person is present at the Bible study.',
        'Yes — she must cover her head if the study is held in the congregation’s hall.',
        'No — a head covering is needed only if her husband is present at the study.',
        'No — it is not required in that case, though some sisters may choose to wear one.',
        'No — a sister never needs a head covering when she conducts a Bible study.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “In what situations is it appropriate for a Christian woman to wear a head covering for spiritual reasons?” (July 15, 2002, pp. 26-27) stated that a sister should cover her head if she conducts a Bible study in the presence of a male publisher, whether he is baptized or not. The Watchtower’s Questions From Readers article “When does a female Kingdom publisher need to wear a head covering?” (February 15, 2015, p. 30) says that further consideration suggests a modification. If the male publisher who accompanies the sister is baptized, she would certainly want to wear a head covering, because she is fulfilling a role that would normally be the brother’s responsibility; alternatively, she could ask the brother to conduct the study if he is qualified and able to do so. If the male publisher is unbaptized and is not her husband, she is not Scripturally required to wear a head covering, though the conscience of some sisters may move them to wear one anyway (1 Corinthians 11:5, 6, 10).',
      scriptures: ['1 Corinthians 11:5, 6', '1 Corinthians 11:10']
    },
    {
      id: 'bible-types', topic: 'bible', src: 'qfr-types',
      stem: 'How should Christians decide whether a person or event in the Hebrew Scriptures is a “type” of something greater?',
      options: [
        'Accept it where the Bible itself says so; otherwise be reluctant to assign an antitype.',
        'Look for hidden meanings in every detail of the lives of the faithful men and women.',
        'Treat every faithful servant of God as a type of the anointed or of the great crowd of God.',
        'Use the rule that every major event in Israel’s history has a modern antitype.',
        'Rely on the traditions of the rabbis, who preserved the meanings of the types.'
      ],
      answer: 0,
      why: 'Many years ago, The Watchtower stated that such faithful men and women as Deborah, Elihu, Jephthah, Job, Rahab and Rebekah were types, or shadows, of either the anointed or the great crowd; for example, Jephthah, Job and Rebekah were thought to represent the anointed, while Deborah and Rahab were said to foreshadow the great crowd. In recent years such comparisons have not been drawn. The Watchtower’s Questions From Readers article “Why do we no longer draw many type-and-antitype comparisons?” (March 15, 2015, pp. 17-18) explains that humans cannot know which Bible accounts are shadows of things to come and which are not. The clearest course is to accept as typical what the Scriptures teach is typical, and otherwise to be reluctant to assign an antitypical application. Even where the Bible indicates that someone is a type, not every detail is a picture of something greater: Paul says that Melchizedek is a type of Jesus, but says nothing about Melchizedek’s bringing out bread and wine for Abraham, so there is no Scriptural basis for finding a hidden meaning in that incident (Genesis 14:1, 18; Hebrews 7:1-3; Colossians 2:16, 17; Hebrews 10:1).',
      scriptures: ['Hebrews 7:1-3', 'Genesis 14:1, 18', 'Colossians 2:16, 17', 'Hebrews 10:1']
    },
    {
      id: 'living-oaths', topic: 'living', src: 'qfr-oaths',
      stem: 'Jesus said: “Do not swear [an oath] at all” (Matthew 5:34). Does this mean that a Christian should never take an oath?',
      options: [
        'Yes — the Mosaic Law required oaths, but Jesus forbade all of them for his followers.',
        'No — he was warning against trivial or meaningless oaths; we should mean what we say.',
        'Yes — every oath is wrong for a Christian, whatever its purpose or its content may be.',
        'Yes — a Christian may not take an oath, except when he is before a court of law.',
        'No — a Christian may take any oath at all, since Jehovah himself swore oaths in Bible times.'
      ],
      answer: 1,
      why: 'Some may think that it is wrong to take an oath because of Jesus’ words at Matthew 5:33-37. The Watchtower’s Questions From Readers article “What does the Bible say about the taking of oaths?” (April 2022, pp. 28-29) explains that Jesus knew the Mosaic Law required certain oaths and that faithful servants of God had made sworn oaths (Genesis 14:22, 23; Exodus 22:10, 11), and that Jehovah himself swore oaths (Hebrews 6:13-17). So Jesus could not have meant that we should never take an oath. Rather, he was warning against taking oaths that are trivial or meaningless; we should view the keeping of our word as a sacred duty. Some oaths are compatible with God’s will, such as marriage vows (Genesis 2:24; 1 Corinthians 7:39). Some conflict with God’s will: a true Christian would not swear to defend a country with arms or to renounce faith in God (John 15:19; Isaiah 2:4; James 1:27). Some are a matter of conscience (Luke 20:25; Romans 13:1). If asked in court to place a hand on the Bible and swear to give truthful testimony, a Christian may decide to do so, since faithful ones accompanied an oath with a gesture (Genesis 24:2, 3, 9; 47:29-31); but he would be swearing before God to tell the truth. “Better for you not to vow than to vow and not pay” (Ecclesiastes 5:5; 1 Peter 2:12).',
      scriptures: ['Matthew 5:33-37', 'Ecclesiastes 5:5', 'Hebrews 6:13-17', 'Luke 20:25']
    },
    {
      id: 'living-tips', topic: 'living', src: 'qfr-tips',
      stem: 'What should a Christian consider when deciding whether to give a gift or a tip to a government employee?',
      options: [
        'Whether it is a bribe or a lawful token; he should act with a good conscience.',
        'Whether the official asks for it, since a tip is always right if it is customary.',
        'Whether other people in the community give tips, since custom decides the matter.',
        'Whether the amount is small, since a small gift can never be considered a bribe.',
        'Whether he can afford it, since a tip is a personal financial decision.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “What can help Christians determine whether it is appropriate to give gifts or tips to government employees?” (May 2016, pp. 30-31) says that Christians must be honest, obey the law of the land when this does not conflict with Jehovah’s law (Matthew 22:21; Romans 13:1, 2; Hebrews 13:18), respect local customs and sensibilities, and love their neighbor (Matthew 22:39; Romans 12:17, 18). In many lands it is illegal for government employees to seek or accept anything of value for an official action; such a gift would be a bribe even if it did not change the outcome. Where officials extort money and will not act without a gift, a Christian might view a tip as an additional fee required to obtain a legitimate service, but he needs to be on guard so that the boundary between what is acceptable and what is unacceptable does not become blurred. It is one thing to give a tip to obtain what one is legally entitled to, but quite another to seek an illegal favor or to offer a “tip” to avoid a proper fine; either would distort justice (Exodus 23:8; Deuteronomy 16:19; Proverbs 17:23). Most mature Christians are not comfortable giving tips solicited by officials, since they would be condoning or promoting corruption. Local circumstances may allow some to offer a small token of appreciation for a legitimate service, or to give gifts to doctors and nurses after free treatment has been received. Each should pursue a course that leaves him with a good conscience (Romans 14:1-6).',
      scriptures: ['Matthew 22:21', 'Romans 13:1, 2', 'Exodus 23:8', 'Proverbs 17:23', 'Romans 14:1-6']
    },
    {
      id: 'bible-bethzatha', topic: 'bible', src: 'qfr-bethzatha',
      stem: 'John 5:1-7 says that the water of the pool of Bethzatha was “stirred up” and that the first one to step in was cured. What caused the water to be stirred?',
      options: [
        'The pool was connected to the temple, and its water was changed each day.',
        'The priests poured water into the pool during the festivals of the Jews in Jerusalem.',
        'Water was let through a sluice gate from an adjacent reservoir into the pool.',
        'An angel came down at certain seasons and troubled the water of the pool for healing.',
        'A natural spring at the bottom of the pool bubbled up at irregular intervals.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “What could have caused the water of Jerusalem’s pool of Bethzatha to be ‘stirred up’?” (May 2016, p. 32) says that the pool in question has been identified as a Jewish ritual bath. Its water level was fed and maintained by drawing on the contents of an adjacent reservoir, which was part of the same complex. Investigation of the site has revealed that the two pools were divided by a dam, and a sluice gate within the structure of this dam could be opened to allow water to flow from the reservoir through a channel into the bottom of the ritual bath. On such occasions, the rush of water would certainly have disturbed the pool’s surface. It is noteworthy that John 5:4, which said that an angel disturbed the water, is not found in highly regarded ancient Greek manuscripts, such as the fourth-century Codex Sinaiticus. At Bethzatha, Jesus cured a man who had been sick for 38 years; without even entering the pool, the man was instantly healed (John 5:8, 9).',
      scriptures: ['John 5:1-7', 'John 5:8, 9']
    },
    {
      id: 'bible-psalm144', topic: 'bible', src: 'qfr-psalm144',
      stem: 'In the 2013 revision of the New World Translation, Psalm 144:12-15 applies to God’s people. What did the previous rendering say, and why was it adjusted?',
      options: [
        'It applied the blessings to the priests; the Hebrew word means “who” in every case.',
        'It applied the blessings to the wicked; that rendering is still the preferred one.',
        'It applied the blessings to the nation of Israel; the change removed a quotation.',
        'It applied the blessings to the wicked; but “then” shows they apply to the righteous.',
        'It applied the blessings to the righteous; the wording was changed only to modernize it.'
      ],
      answer: 3,
      why: 'The previous rendering applied the good things mentioned in verses 12-14 to the wicked foreigners mentioned in verse 11, because the first word in verse 12, the Hebrew term asher, was understood as a relative pronoun, such as “who” or “whom.” The Watchtower’s Questions From Readers article “Why was the wording of Psalm 144:12-15 adjusted in the 2013 revision?” (April 2018, p. 32) explains that the Hebrew wording allows for both renderings, but asher can also indicate result or consequence and can be translated “that,” “so that,” or “then.” “Then” is the rendering used in the 2013 revision and in other Bible translations. With “then,” the blessings are understood as applying to the righteous — those who ask to be rescued and saved from the wicked (verse 11). The adjustment is also reflected in verse 15, where the two occurrences of the word “happy” are now in parallel in a positive way, applying to the same people — those “whose God is Jehovah!” The original Hebrew text had no punctuation, such as quotation marks, so translators must determine the correct sense from the context. The adjusted wording does not change our understanding of Bible teachings, but it makes the whole psalm reflect more clearly the long-cherished hope of Jehovah’s servants — the divine execution of the wicked followed by lasting peace and prosperity for the righteous (Psalm 37:10, 11; Leviticus 26:9, 10; Deuteronomy 7:13; Psalm 128:1-6; 1 Kings 4:20, 21; Psalm 72:1-20).',
      scriptures: ['Psalm 144:11-15', 'Psalm 37:10, 11', 'Psalm 128:1-6']
    },
    {
      id: 'kingdom-woman-zion', topic: 'kingdom', src: 'qfr-isaiah60',
      stem: 'Isaiah 60:1 says: “Arise, O woman, shed light.” Who is the “woman,” and how does she “arise” and shed light?',
      options: [
        'The Christian congregation; she began to preach the Kingdom message in 1914.',
        'The great crowd; she came out of Babylon the Great after the great tribulation had started.',
        'Mary, the mother of Jesus; she was honored above all other women on earth.',
        'The nation of Israel; she shed light by rebuilding the temple in 537 B.C.E. only.',
        'Zion, or Jerusalem; and in our time, the Jerusalem above through her anointed children.'
      ],
      answer: 4,
      why: 'The context shows that the “woman” was Zion, or Jerusalem, the capital of Judah at that time (Isaiah 60:14; 62:1, 2), and the city stands for the entire nation. Jerusalem and its temple lay in ruins while the Jews were in exile in Babylon for 70 years, but after Babylon fell to the Medes and the Persians, beginning in 537 B.C.E., a faithful remnant from all 12 tribes returned and restored true worship (Ezra 1:1-4; 3:1-4, 7-11; 6:16-22). However, Isaiah’s restoration prophecies were only partially fulfilled on ancient Jerusalem, for the Israelites in general did not continue to obey God, and in 70 C.E. Jerusalem and its temple were destroyed (Daniel 9:24-27). In our time, the words have a greater fulfillment in regard to another symbolic woman — “the Jerusalem above,” of whom Paul wrote, “She is our mother” (Galatians 4:26). Jerusalem above is the heavenly part of God’s organization, made up of loyal spirit creatures; her children include Jesus and the 144,000 spirit-anointed Christians (1 Peter 2:9; Galatians 6:16). She “arose” and “shed light” through her earthly anointed children. They had gone into a spiritually dark state when the foretold weeds of apostasy overwhelmed them in the second century C.E. (Matthew 13:37-43) and became captives to Babylon the Great until 1914; soon thereafter, in 1919, they were set free and immediately began to shed spiritual light by throwing themselves into the preaching work. In the future, New Jerusalem will play a key role in fulfilling Isaiah 60:1 (Revelation 21:2, 9-11, 22-26; Acts 3:21).',
      scriptures: ['Isaiah 60:1', 'Galatians 4:26', 'Ezra 1:1-4', 'Matthew 13:37-43', 'Revelation 21:2']
    },
    {
      id: 'jesus-temple-battlement', topic: 'jesus', src: 'qfr-battlement',
      stem: 'The Bible says that the Devil “stationed” Jesus on the battlement of the temple (Matthew 4:5). Did Satan physically take Jesus to the temple?',
      options: [
        'Yes — Jesus was carried through the air by Satan to the highest point of the temple.',
        'We cannot be certain; Jesus may actually have stood on the temple complex in Jerusalem.',
        'No — the whole temptation took place by means of a vision, as happened with the prophet Ezekiel.',
        'No — Satan took Jesus to the top of the sanctuary itself, where only the Levites could stand.',
        'Yes — Jesus certainly walked from the wilderness to Jerusalem and climbed up the temple wall.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “Did Satan physically take Jesus to the temple when tempting him?” (March 2016, pp. 31-32) says, in effect, that we cannot be certain whether Jesus actually stood in the temple or did so only by means of a vision. In the past, The Watchtower reasoned that this event may not have happened literally. For example, The Watchtower of March 1, 1961, explained that it did not seem reasonable to take every detail of the wilderness temptation account literally, since there is no mountain from which one could be shown all the kingdoms of the world and their glory, and concluded that Satan did not literally take Jesus into the holy city and station him on the temple battlement. Some have stated that, as a non-Levite, Jesus was not authorized to stand on top of the temple sanctuary, so it was assumed that he may have been taken there by means of a vision, similar to what happened to Ezekiel (Ezekiel 8:3, 7-10; 11:1, 24; 37:1, 2). However, if this temptation occurred only in the form of a vision, was the temptation real or imaginary? Further research shows that the Greek word translated “temple” probably refers to the entire complex, not the sanctuary itself. Jesus could have stood on the southeastern corner of the temple area, where there was a drop of some 450 feet (137 m) to the floor of the Kidron Valley; that structure had a flat roof with a parapet and was the highest in the temple. As a non-Levite, Jesus would have been allowed to stand there. How he got from the wilderness to Jerusalem we cannot know for certain; the account does not say how long a period was involved or that Jesus remained in the wilderness throughout the temptations. So we cannot be dogmatic, but we cannot rule out the possibility that Jesus actually went to Jerusalem and stood on the battlement of the temple. The temptations were real, and Jesus gave a conclusive answer to the Devil in each case.',
      scriptures: ['Matthew 4:5-9', 'Luke 4:9', 'Ezekiel 8:3']
    },
    {
      id: 'spirit-satan-fallen', topic: 'spirit', src: 'qfr-satan-fallen',
      stem: 'Jesus told his disciples: “I began to behold Satan already fallen like lightning from heaven” (Luke 10:18). What did he mean?',
      options: [
        'Satan fell from heaven when he rebelled against God in the garden of Eden and was cursed.',
        'The disciples saw a vision of Satan’s fall as a sign of their own authority.',
        'He was emphasizing the certainty of Satan’s future ouster from heaven in God’s due time.',
        'Satan had already been cast out of heaven before Jesus began his ministry.',
        'Jesus was rebuking his disciples for boasting about their power over demons.'
      ],
      answer: 2,
      why: 'At first, it may seem that Jesus was referring to an event that had already taken place. Yet some 60 years after Jesus uttered those words, the apostle John wrote that “the great dragon was hurled down” (Revelation 12:9). When John penned those words, Satan still resided in heaven, because Revelation is a book of prophecy, not history (Revelation 1:1); Satan was not cast down to earth until shortly after Jesus was enthroned as King in 1914 (Revelation 12:1-10). Some scholars suggest that Jesus was rebuking his disciples for showing improper pride, but we cannot be dogmatic. It seems more likely that Jesus was rejoicing with his disciples and referring to Satan’s future demise. The subjugation of the demons by his imperfect human disciples was a foregleam of the future day when Jesus, as Michael the archangel, would battle with Satan and cast him from heaven to earth. By saying he beheld Satan “already fallen,” Jesus was evidently underscoring the certainty of Satan’s fall. This is similar to other Bible prophecies that speak of future events in the past tense, such as the prophecy concerning the Messiah at Isaiah 52:13–53:12. Jesus was also certain that in God’s due time Satan and his demons would be abyssed and later destroyed (Romans 16:20; Hebrews 2:14; Revelation 20:1-3, 7-10).',
      scriptures: ['Luke 10:17, 18', 'Revelation 12:9', 'Revelation 12:1-10', 'Romans 16:20']
    },
    {
      id: 'spirit-cast-out', topic: 'spirit', src: 'qfr-cast-out',
      stem: 'When was Satan cast out of heaven, as described at Revelation 12:1-9?',
      options: [
        'In 33 C.E., when Jesus was baptized and began his public ministry in Galilee.',
        'In the first century, when the apostles began to preach the good news of the Kingdom.',
        'At the end of the thousand-year reign, when Satan is released from the abyss for a test.',
        'The exact time is not given, but it was soon after the Kingdom was established in 1914.',
        'In 1914, at the very moment when Jesus was enthroned as King in heaven and began to rule.'
      ],
      answer: 3,
      why: 'Although the Bible book of Revelation does not give the precise time of Satan’s ousting, it mentions a series of events that help us to estimate when he was cast out. First among the events is the birth of the Messianic Kingdom; subsequent to that, “war broke out in heaven,” which led to Satan’s defeat and his being cast out. The Scriptures clearly mark 1914 as the year when “the appointed times of the nations” ended and the Kingdom was established (Luke 21:24). Revelation 12:4 shows that Satan wanted to dispose of the newborn Kingdom quickly, at the moment of its birth if at all possible, so it stands to reason that “Michael and his angels” would waste no time in removing “the dragon and its angels” from the heavenly scene. This suggests that the defeat and ousting of Satan took place soon after the Kingdom’s birth in 1914. Another factor is the resurrection of anointed Christians, which began soon after the establishment of the Kingdom (Revelation 20:6); since none of Christ’s anointed brothers are spoken of as accompanying Jesus in the battle, the war in heaven and the ousting would have been completed by the time their resurrection got under way. So the Bible does not reveal the exact time, but it is evident that this event closely followed the enthronement of Jesus Christ in heaven in 1914.',
      scriptures: ['Revelation 12:1-9', 'Luke 21:24', 'Revelation 20:6']
    },
    {
      id: 'spirit-lucifer', topic: 'spirit', src: 'qfr-lucifer',
      stem: 'The King James Version renders Isaiah 14:12: “O Lucifer, son of the morning!” Is Lucifer a name the Bible uses for Satan?',
      options: [
        'Yes — it is one of the names of Satan before he rebelled against Jehovah God in heaven.',
        'Yes — but it applies to Satan only after he was cast out of heaven in 1914.',
        'No — the Hebrew word means “morning star” and refers to Jesus Christ in his heavenly glory.',
        'No — it is a mistranslation of a Greek word that means “light bearer” in the text.',
        'No — the expression “shining one” refers to the Babylonian dynasty, a human ruler.'
      ],
      answer: 4,
      why: 'The name Lucifer occurs once in the Scriptures and only in some versions of the Bible. The Hebrew word translated “Lucifer” means “shining one”; the Septuagint uses the Greek word that means “bringer of dawn,” and some translations render it “morning star” or “Daystar.” Jerome’s Latin Vulgate uses “Lucifer” (light bearer), and this accounts for the appearance of that term in various versions. The expression “shining one” is found in what Isaiah prophetically commanded the Israelites to pronounce as a “proverbial saying against the king of Babylon” (Isaiah 14:4). The description is given to a man, not to a spirit creature, as shown by the statement “Down to Sheol you will be brought” and by the question “Is this the man that was agitating the earth?” (Isaiah 14:15, 16). Sheol is the common grave of mankind, not a place occupied by Satan the Devil. The king of Babylon was called the shining one only after his fall and in a taunting way (Isaiah 14:3), because selfish pride prompted Babylon’s kings to elevate themselves, even to say, “I shall make myself resemble the Most High” (Isaiah 14:13, 14). “The stars of God” are the kings of the royal line of David (Numbers 24:17). The pride of the Babylonian rulers indeed reflected the attitude of “the god of this system of things” (2 Corinthians 4:4), but Lucifer is not a name Scripturally given to Satan.',
      scriptures: ['Isaiah 14:4', 'Isaiah 14:12-16', 'Numbers 24:17', '2 Corinthians 4:4']
    },
    {
      id: 'bible-david-seventh', topic: 'bible', src: 'qfr-lucifer',
      stem: 'Why does 1 Chronicles 2:13-15 list David as Jesse’s seventh son, while 1 Samuel 16:10, 11 indicates that he was the eighth?',
      options: [
        'The unnamed son was adopted by another family and was no longer counted as Jesse’s son.',
        'One son evidently died childless, so Ezra omitted his name from the genealogy.',
        'The two lists follow different customs for counting the sons of a family in Israel.',
        'David was the seventh son, and Samuel’s account counts Jesse’s firstborn twice.',
        'Ezra copied the list from a damaged scroll that had lost one of the names.'
      ],
      answer: 1,
      why: 'The divine record written by Samuel in the 11th century B.C.E. presents David as the eighth son of Jesse (1 Samuel 16:10-13), and the Scriptures state that Jesse “had eight sons” (1 Samuel 17:12). The account penned by Ezra the priest some 600 years later lists David as the seventh (1 Chronicles 2:13-15). One of Jesse’s sons evidently did not live long enough to get married and have children. Having no descendants, he would have no claim in tribal inheritance nor any bearing on genealogical records of Jesse’s lineage. Consider the setting under which Ezra compiled Chronicles: the exile in Babylon had ended about 77 years earlier, and the Jews were resettled in their land. The king of Persia had authorized Ezra to appoint judges and teachers of the Law of God and to beautify the house of Jehovah. There was a need for accurate genealogical lists to confirm the tribal inheritances and to ensure that only authorized people served in the priesthood. So Ezra prepared a clear and dependable record of the lineage of Judah and of David, and the name of the son of Jesse who died childless would be irrelevant. Hence, Ezra omitted his name.',
      scriptures: ['1 Samuel 16:10-13', '1 Samuel 17:12', '1 Chronicles 2:13-15']
    },
    {
      id: 'kingdom-trumpets', topic: 'kingdom', src: 'qfr-trumpets',
      stem: 'When did the seven angelic trumpet blasts of Revelation chapters 8, 9, and 11 begin to sound?',
      options: [
        'In 33 C.E., when the apostles were anointed with holy spirit at Pentecost in Jerusalem.',
        'At the start of the great tribulation, when the final judgment of mankind begins.',
        'In 1922, at the Cedar Point convention, and they got well under way during the 1920’s.',
        'In 1914, when the Kingdom was born in heaven and Satan was cast out to the earth.',
        'In 1919, when God’s people were released from the abyss of inactivity and began to preach.'
      ],
      answer: 2,
      why: 'The seven trumpets represent proclamations of Jehovah’s judgments that have been publicized by Jehovah’s people throughout the time of the end, starting notably with the Cedar Point convention of 1922. The first four trumpet blasts expose the spiritually dead state of Christendom’s portion of “the earth” and “the sea,” as well as the fallen condition of the clergy and Christendom’s spiritual darkness (Revelation 8:7-12). History shows that the public exposure of these facts actually began before 1922 — for example, the lecture “Millions Now Living May Never Die,” first delivered in 1918 and published in booklet form in 1920, and The Golden Age of September 29, 1920. Why, then, does the Revelation Climax book say that these four trumpets only started to be blown at Cedar Point in 1922? Because it was then that the call went forth to “advertise, advertise, advertise the King and the Kingdom,” giving great impetus to the preaching activity. Each of the four judgment messages received a powerful impetus from four resolutions adopted at conventions between 1922 and 1925. The final three trumpets involve “woes” (Revelation 8:13): the fifth is related to the release in 1919 of God’s people from “the abyss,” the sixth to the “cavalry” and the massive international preaching campaign that began in 1922, and the seventh to the birth of God’s Kingdom in 1914 (Revelation 9:1-19; 11:15-19). Hence, the blowing of the seven trumpets began in 1922 and got well under way during the 1920’s.',
      scriptures: ['Revelation 8:7-12', 'Revelation 8:13', 'Revelation 9:1-19', 'Revelation 11:15-19']
    },
    {
      id: 'living-perfection', topic: 'living', src: 'qfr-perfection',
      stem: 'Jesus said: “You must . . . be perfect, as your heavenly Father is perfect” (Matthew 5:48). How can humans today “be perfect”?',
      options: [
        'They can be perfect only if they are born again as spiritual sons of God in heaven.',
        'They can be perfect by being baptized and joining the Christian congregation on earth.',
        'They can never be perfect in any sense until the Millennial Reign of Christ begins.',
        'They can be perfect in a relative sense by showing complete love, as God does.',
        'They can become sinless in this system if they study the Bible faithfully.'
      ],
      answer: 3,
      why: 'The key to answering this question lies in understanding how the words “perfect” and “perfection” are used in the Bible. Not everything that the Scriptures describe as “perfect” may be so in an absolute sense. Jehovah possesses absolute perfection; people or things can be perfect only in a relative sense. The Hebrew and Greek Bible words translated “perfect” often mean “complete,” “mature,” or “faultless” according to standards set by an authority. Adam and Eve were created perfect morally, spiritually, and physically, but because of disobedience they lost perfection for themselves and their offspring (Romans 5:12). In the Sermon on the Mount, Jesus set standards for perfect, or complete, love — love such as that shown by God toward humankind: “Continue to love your enemies and to pray for those persecuting you” (Matthew 5:44, 45). By showing love to this extent, Jesus’ disciples imitate God’s perfect example. True Christians do not show partiality or extend love only to those who are able to reciprocate (Matthew 5:46, 47); they help the poor and the sick, the young and the old. In such ways, Christians can be perfect in a relative sense. The perfection that Adam lost will be enjoyed through faith in Jesus’ ransom sacrifice during Christ’s Millennial Reign (1 John 3:8).',
      scriptures: ['Matthew 5:44-48', 'Romans 5:12', '1 John 3:8']
    },
    {
      id: 'living-polygamy', topic: 'living', src: 'qfr-polygamy',
      stem: 'Jehovah allowed polygamy among the ancient Israelites but does not allow it now. Is his standard changeable?',
      options: [
        'Yes — God’s standards change as mankind develops, so the practice of polygamy is now outdated.',
        'No — polygamy was never actually allowed, and the patriarchs of Israel were all monogamists.',
        'Yes — the Law covenant replaced the standard that existed from the creation of man.',
        'No — polygamy is still acceptable where it is legal and accepted by the government of the land.',
        'No — his standard has always been one wife for one husband; he tolerated polygamy for a time.'
      ],
      answer: 4,
      why: 'Jehovah has not changed his view of polygamy (Psalm 19:7; Malachi 3:6). It was not part of his arrangement for humans from the beginning, and it is not now. When he created Eve as a wife for Adam, Jehovah stated the divine standard: “a man will leave his father and his mother and he must stick to his wife and they must become one flesh” (Genesis 2:24). Jesus restated this position (Matthew 19:4-6, 9), so taking one or more additional wives is also adultery. Jehovah did not originate the practice; the first one mentioned in the Bible as having more than one wife was Lamech, a descendant of Cain (Genesis 4:19-24). When Jehovah brought the Flood of Noah’s day, Noah and his three sons each had only one wife. Centuries later, when Jehovah chose the Israelites as his people, polygamy already existed among them, although it was apparently far more common to have just one wife. God did not require families to break up where there was more than one wife; instead, he strictly regulated the practice (Exodus 21:10, 11; Deuteronomy 21:15-17). That the toleration was temporary is seen in Paul’s words: “Let each man have his own wife and each woman have her own husband” (1 Corinthians 7:2), and in the requirement that an overseer or a ministerial servant be “a husband of one wife” (1 Timothy 3:2, 12; Titus 1:6). Thus, Jehovah’s toleration of polygamy came to an end with the formation of the Christian congregation, and the standard for marriage returned to what it was at the beginning (Mark 10:11, 12; 1 Corinthians 6:9, 10).',
      scriptures: ['Genesis 2:24', 'Matthew 19:4-6', '1 Corinthians 7:2', '1 Timothy 3:2, 12']
    },
    {
      id: 'kingdom-29-ce', topic: 'kingdom', src: 'qfr-29ce',
      stem: 'Why is 29 C.E. considered a pivotal date in Bible history rather than 14 C.E., when Tiberius Caesar began to reign?',
      options: [
        'Daniel’s prophecy of the seventy weeks was fulfilled in 14 C.E. and ended in 29 C.E.',
        'Luke 3:1-3 and other Bible details point to John’s ministry and Jesus’ baptism in 29 C.E.',
        'Tiberius did not actually become emperor until 29 C.E., when Pilate was appointed.',
        'The year 14 C.E. is not mentioned in any reliable historical record of the Roman Empire at all.',
        'Jesus was born in 29 C.E., so that year marks the beginning of the Christian era.'
      ],
      answer: 1,
      why: 'The start of Tiberius’ reign is not mentioned in the Bible, but an event occurring in the latter part of his 15th year is. Luke 3:1-3 says that God’s declaration came to John the son of Zechariah “in the fifteenth year of the reign of Tiberius Caesar.” Tiberius succeeded to the principate on September 17 of 14 C.E., so the 15th year ran from autumn 28 C.E. to autumn 29 C.E. Knowing this, however, does not enable one to determine with any precision when John’s ministry began during that year. But the Bible gives vital supplemental information: Daniel’s prophecy of the “seventy weeks” pointed to 29 C.E. for the Messiah’s appearance and indicated that Jesus’ ministry would be three and a half years long (Daniel 9:24-27). Add to this that Jesus was born six months after John, that when baptized he “was about thirty years old,” and that he died in the spring of 33 C.E. at 33½ years of age (Luke 1:24-38; 3:23; 22:14-16, 54). With such precise Biblical information, combined with the secular dating of Tiberius’ reign, Bible students can calculate that John’s ministry began in the spring of 29 C.E. and that six months later, in the autumn of 29 C.E., John baptized Jesus. Hence, it is not 14 C.E. but 29 C.E. that is viewed as the pivotal date from the standpoint of the Bible.',
      scriptures: ['Luke 3:1-3', 'Luke 3:23', 'Daniel 9:24-27', 'Luke 22:14-16']
    },
    {
      id: 'spirit-fruitage', topic: 'spirit', src: 'qfr-fruitage',
      stem: 'Are the nine qualities listed at Galatians 5:22, 23 the only aspects of “the fruitage of the spirit”?',
      options: [
        'No — the list was complete for the first century, but new qualities were added later.',
        'Yes — the list is complete, though each quality may be shown in different ways.',
        'No — the list is not complete; God’s spirit can help us develop other qualities.',
        'Yes — those nine qualities are the complete list of the spirit’s fruitage.',
        'Yes — no other Christian qualities are mentioned anywhere else in the Bible.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Are the qualities listed at Galatians 5:22, 23 the only aspects of ‘the fruitage of the spirit’?” (June 2020, p. 17) says that we need not view those nine qualities as the only fine qualities that God’s spirit can help us to develop. Paul wrote in the preceding verses that the works of the flesh include “things like these” (Galatians 5:19-21), so he could have mentioned other things, such as those referred to at Colossians 3:5. Similarly, after listing nine good qualities, he stated: “Against such things there is no law.” So Paul was not trying to list all the fine qualities. This is apparent when we compare the list with what Paul wrote to the congregation in Ephesus: “The fruitage of the light consists of every sort of goodness and righteousness and truth” (Ephesians 5:8, 9); “goodness” is part of the fruitage of the light, but it is also an aspect of the fruitage of the spirit. Paul urged Timothy to “pursue righteousness, godly devotion, faith, love, endurance, and mildness” — six fine qualities (1 Timothy 6:11); only three of those (faith, love, and mildness) are mentioned as aspects of the fruitage of the spirit, and Timothy would also want the help of the spirit to develop righteousness, godly devotion, and endurance (Colossians 3:12; 2 Peter 1:5-7). Hence, it is not that Galatians 5:22, 23 sets out a complete list of Christian qualities; there are more qualities to be cultivated as we “put on the new personality” (Ephesians 4:24).',
      scriptures: ['Galatians 5:19-23', 'Ephesians 5:8, 9', '1 Timothy 6:11', '2 Peter 1:5-7']
    },
    {
      id: 'life-final-test', topic: 'life', src: 'qfr-final-test',
      stem: 'After the final test at the end of the Thousand Year Reign, will it be possible for humans to sin and die?',
      options: [
        'No — those who pass the final test will be made immortal, as the angels in heaven are.',
        'Yes — it is certain that some will rebel, as Adam did, and die a second death.',
        'No — the lake of fire will destroy all rebels before the final test of mankind takes place.',
        'It will be possible, but very unlikely; those who pass the test will be fully tested.',
        'No — after the final test, humans will be unable to sin, so death will be impossible for them.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “After the final test at the end of the Millennium, will it be possible for humans to sin and die?” (August 15, 2006, p. 31) notes the timing: the hurling of “death and Hades” into the lake of fire takes place after the Armageddon survivors, the resurrected dead, and any born after Armageddon have been judged out of the “things written in the scrolls” (Revelation 20:12-14). “Death will be no more” in the complete sense when mankind has gained perfection as a result of having the merit of Christ’s ransom sacrifice applied to the full (Revelation 21:3, 4). The death mentioned is the Adamic death, which will be nullified by Christ’s ransom (Romans 5:12-21). With inherited death canceled, humans will be just like Adam when he was created. Adam was perfect, but that did not mean that there was no possibility of his dying; he was told that in the day he ate from the tree he would “positively die” (Genesis 2:17). That was death from deliberate sin. After the final test, humans will still be free moral agents (Revelation 20:7-10) and will still be able to choose whether to continue serving Jehovah. It cannot be said that no human will ever turn his back on God, as Adam did. If one chose to rebel, Adamic death and Hades would be no more, but Jehovah could annihilate him in the lake of fire, denying him any hope of a resurrection. However, there is no reason to expect such an outcome. Those who pass the final test will differ from Adam in one crucial sense: they will have been fully tested, and the final test will eliminate any who would misuse their freedom of choice. So although it is possible for those who pass the test to rebel and be destroyed, it is very unlikely.',
      scriptures: ['Revelation 20:7-10', 'Revelation 20:12-14', 'Revelation 21:3, 4', 'Genesis 2:17', 'Romans 5:12-21']
    },
    {
      id: 'bible-clean-beasts', topic: 'bible', src: 'qfr-clean-beasts',
      stem: 'Genesis 7:2 says that Noah was to take the clean beasts “by sevens.” Did that mean seven of each kind or seven pairs?',
      options: [
        'Seven pairs, or fourteen of each kind, as some modern Bible translations render it.',
        'Seven of the males and seven of the females, making fourteen of each kind.',
        'Seven pairs of the larger animals, but only two of the smaller clean animals.',
        'Two of each kind, with seven extra pairs taken aboard for use as food.',
        'Seven of each kind — the repeated number shows distribution, not addition.'
      ],
      answer: 4,
      why: 'In the original language, the expression “sevens” literally reads “seven seven” (Genesis 7:2, footnote). However, the repetition of a number in the Hebrew language does not necessarily mean that the numbers should be added together. For example, 2 Samuel 21:20 describes “a man of extraordinary size” as having “six fingers on each of his hands and six toes on each of his feet”; in Hebrew the number “six” is repeated, but that does not mean that the giant had six pairs of fingers on each hand. Grammars of Hebrew state that words are often repeated to express the distributive relation. So “seven seven” does not mean seven pairs, or 14, just as the repeating of “two” does not mean two pairs, or four, at Genesis 7:9, 15. The repetition of a number in each verse merely denotes a distribution, not an addition of the numbers. Hence, while clean animals were taken into the ark “by sevens,” of the unclean ones “just two” were taken. What, though, of the expression “the sire and its mate” immediately after the word “sevens”? The clean beasts were preserved not strictly for the purpose of procreation. Genesis 8:20 tells us that after coming out of the ark, Noah took some of all the clean beasts and of all the clean flying creatures and offered burnt offerings. Having on hand the seventh animal from each clean kind provided Noah with an animal for sacrifice, leaving three mated pairs for propagating their kind on the earth.',
      scriptures: ['Genesis 7:1, 2', 'Genesis 7:9, 15', 'Genesis 8:20', '2 Samuel 21:20']
    },
    {
      id: 'bible-olive-leaf', topic: 'bible', src: 'qfr-olive-leaf',
      stem: 'After the Flood, Noah sent out a dove that returned with “an olive leaf freshly plucked.” Where did the dove find the leaf?',
      options: [
        'On a tree that Noah had planted on the deck of the ark during the time of the flood.',
        'On a tree that had kept its vitality and sprouted fresh shoots as the waters receded.',
        'On a branch that the dove carried out of the ark with it when it was released the first time.',
        'On a tree growing on the top of Mount Ararat, which had already risen above the water.',
        'In a valley near the ark, where the floodwaters had first begun to drain away.'
      ],
      answer: 1,
      why: 'The Bible says that “the waters overwhelmed the earth so greatly that all the tall mountains that were under the whole heavens came to be covered” (Genesis 7:19). As the floodwaters receded, Noah on three occasions sent out a dove, a week apart; the second time it returned with “an olive leaf freshly plucked in its bill” (Genesis 8:8-11). There is now no way of telling how long a particular portion of the earth was flooded, for the earth’s topography was undoubtedly changed by the Deluge. It is likely that water covered most regions long enough for many trees to die, yet some apparently retained their vitality, enabling them to sprout fresh shoots when the waters receded. The New Bible Dictionary says that if an olive tree is cut down, new shoots spring up from the root, and that moribund olives usually sprout in this manner; another reference work says it is “as if its vitality were indestructible.” The wild olive cannot survive in cold temperatures, such as those found on higher mountains; it generally grows in areas below 3,000 feet (1,000 m), where the average temperature is above 50 degrees Fahrenheit (10°C). Thus Noah could deduce from the freshly plucked leaf that the lower valleys were becoming free of water. When he released the dove a week later, it did not return, indicating a greater abundance of vegetation (Genesis 8:12).',
      scriptures: ['Genesis 7:19', 'Genesis 8:8-12']
    },
    {
      id: 'bible-moses-error', topic: 'bible', src: 'qfr-moses-error',
      stem: 'What was Moses’ error that cost him the privilege of entering the Promised Land?',
      options: [
        'He lost his temper and threw down the tablets of the Law at Mount Sinai.',
        'He refused to lead the people into the land because he feared the giants there.',
        'He failed to sanctify God before the people, acting in a bitter spirit and speaking rashly.',
        'He struck the crag twice with his rod instead of speaking to it, as God had directed him to do.',
        'He took the credit for bringing out the water instead of giving it to Aaron and the people.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “What was Moses’ error that cost him the privilege of entering the Promised Land?” (October 15, 1987, pp. 30-31) says that it seems Moses’ error was more than just that he hit the rock instead of speaking to it. God told Moses and Aaron to “speak to the crag” (Numbers 20:8), but Moses said to the people, “Is it from this crag that we shall bring out water for you?” and struck the crag with his rod twice (Numbers 20:10, 11). Some have noted this difference, but it does not seem that it so displeased Jehovah. Just months after the Exodus, at Meribah near Mount Sinai, God had told Moses to “strike on the rock” (Exodus 17:2-7). So at Kadesh, Moses might have been inclined to do what he had earlier done at God’s direction. Psalm 106:33 gives insight: Moses acted out of a bitter spirit and “spoke rashly with his lips.” With angry words, he called attention to himself and Aaron rather than to the One who really could miraculously provide water. Just before Moses died at the border of the Promised Land, God referred to the incident at Kadesh-barnea and indicated that Moses’ error was that he failed to “sanctify God before the eyes of the people” (Numbers 27:12-14). The lesson is that while it is important to restrain ourselves from angry acts, it is equally vital to control our spirit, particularly when others fall short, recognizing that they are God’s “sheep” (Psalm 100:3).',
      scriptures: ['Numbers 20:8-11', 'Exodus 17:2-7', 'Psalm 106:33', 'Numbers 27:12-14']
    },
    {
      id: 'bible-moses-christ', topic: 'bible', src: 'qfr-moses-christ',
      stem: 'At Hebrews 11:26, is Moses being spoken of as “the Christ,” or was he rather a type of Jesus Christ?',
      options: [
        'Paul was saying that Moses consciously suffered in behalf of the coming Messiah and his people.',
        'The phrase refers to the anointed Christians, who suffered as Moses had suffered.',
        'The Greek word means “prophet,” so it refers to Moses as a prophet like Jesus.',
        'Moses himself was God’s anointed one, commissioned to lead Israel out of Egypt.',
        'Moses was a type of the coming Messiah, and the verse points forward to Jesus and his work.'
      ],
      answer: 3,
      why: 'In various respects Moses set a pattern for the coming Messiah: he foretold a coming greater prophet like him (Deuteronomy 18:15-19; John 1:21; Acts 3:22, 23), and he was the mediator of the Law covenant, whereas Jesus is the mediator of a correspondingly better covenant (Hebrews 8:6; 9:15; 12:24; 1 Timothy 2:5). So in some respects Moses could be said to have been a type of the coming Messiah. That, however, does not appear to be the primary meaning of Hebrews 11:26. There is no indication that Moses was aware of details about the Messiah, consciously esteeming what he went through in Egypt as being in behalf of the Messiah. Nor did Moses know what the coming Messiah would suffer, and he did not have a heavenly hope (Romans 8:17; Colossians 1:24). There is a simpler understanding. “Christ” and “Messiah” both mean “anointed one.” In Bible times a person might be confirmed in a special office by having oil poured on his head, as Samuel did for Saul and for David (1 Samuel 10:1; 16:13). Some, such as Elisha and Hazael, are spoken of as being “anointed” even though there is no evidence that literal oil was poured on them (1 Kings 19:15, 16; Isaiah 45:1); hence, an individual could be an “anointed one” by having been selected or specially commissioned. In this sense Moses himself was God’s anointed one, commissioned as Jehovah’s representative to lead Israel out of Egypt (Exodus 3:2-12, 15-17). Though raised amid the wealth and glory of Egypt, he more highly treasured his commission.',
      scriptures: ['Hebrews 11:26', 'Exodus 3:2-12', '1 Samuel 10:1', '1 Samuel 16:13', 'Isaiah 45:1']
    },
    {
      id: 'worship-forgive-sins', topic: 'worship', src: 'qfr-forgive-sins',
      stem: 'Jesus said: “If you forgive the sins of any persons, they stand forgiven” (John 20:23). Does this mean that Christians can forgive sins?',
      options: [
        'Yes — every Christian can forgive the sins of others in the name of Jesus Christ and by faith.',
        'Yes — congregation elders can forgive serious sins on behalf of Jesus Christ and announce it today.',
        'No — the words apply only to the sins that Christians commit against one another.',
        'No — only Jehovah can forgive sins, and the words were meant for the Jewish nation.',
        'No — the apostles were given special authority to forgive or retain sins through the spirit.'
      ],
      answer: 4,
      why: 'There is no Scriptural basis for concluding that Christians in general, or even appointed elders in the congregations, have divine authority to forgive sins. Yet Jesus’ words at John 20:23 indicate that God granted the apostles special powers in this regard, and the statement may relate to Matthew 18:18 about heavenly decisions. Christians can forgive certain offenses, in line with Paul’s counsel at Ephesians 4:32, which speaks of personal problems between Christians, such as careless talk (Matthew 5:23, 24; 1 Peter 4:8). But the context of John 20:23 suggests that Jesus was referring to more serious sins. On the day of his resurrection, Jesus appeared to the disciples in a locked room, blew upon them and said, “Receive holy spirit,” and then spoke of forgiving and retaining sins (John 20:21-23). The disciples mentioned were principally the faithful apostles (compare John 20:24). By blowing on them, Jesus symbolically gave notice that holy spirit would soon be poured out on them, and his two statements are linked. At Pentecost, some recipients gained miraculous powers (1 Corinthians 12:4-11). So his words seem to mean that the apostles had divinely provided to them through an operation of the spirit a unique authority to forgive or retain sins. One case involved Ananias and Sapphira: Peter exposed them, and they died on the spot; he used special authority to express a definite retaining of sin (Acts 5:1-11). Not all spirit-anointed elders had such authority: Paul urged the congregation to forgive the reinstated man and said, “Anything you kindly forgive anyone, I do too” (2 Corinthians 2:5-11). Elders today try to correct wrongdoers and move them to repentance, but John 20:23 does not apply in such cases.',
      scriptures: ['John 20:21-23', 'Matthew 18:18', 'Acts 5:1-11', '2 Corinthians 2:5-11', '1 Corinthians 12:4-11']
    },
    {
      id: 'life-sinless', topic: 'life', src: 'qfr-sinless',
      stem: 'Jesus said, “If you were blind, you would have no sin” (John 9:41). Did he mean that some humans are sinless?',
      options: [
        'Yes — the apostles were sinless after they received holy spirit at Pentecost in Jerusalem.',
        'No — he meant that the blind man had been forgiven and was now free from all sin.',
        'No — he meant that only the Jewish religious leaders were guilty of sin.',
        'No — all humans are sinners; he was speaking of the serious sin of rejecting him.',
        'Yes — the man born blind was sinless because he had never read the Hebrew Scriptures for himself.'
      ],
      answer: 3,
      why: 'No, all humans today are sinners, as were all in the first century, except Jesus himself. Adam had been created perfect, sinless, but when he disobeyed Jehovah’s basic instructions, he became imperfect, and sin was passed on to all his descendants: “Through one man sin entered into the world and death through sin” (Romans 5:12). No human besides Jesus has been perfect and free of condemnation to death (Romans 5:18-21; 6:23; 2 Chronicles 6:36). In the Bible, individuals are sometimes termed “sinners” because of being noted as outstanding practicers of sin or of a flagrant sort of sin (Luke 19:2-7; Mark 2:16, 17), but that does not mean that the rest of the people were perfect, sinless. The account in John chapter 9 involved a man who was born blind but whose sight Jesus healed. The proud Pharisees refused to accept the man’s logical testimony and threw him out (John 9:13-17, 26-34). Jesus said: “For this judgment I came into this world: that those not seeing might see and those seeing might become blind” (John 9:39). Had the religious leaders been just uninformed Jews with the normal burden of human sin, their not accepting the Messiah might have been excused. But they claimed to “see,” or understand, and had greater knowledge of the Law and of God’s prophetic Word; so their rejecting Jesus was a serious sin that condemned them more than their normal human imperfection and sin did (Isaiah 9:1, 2; 42:6, 7; 2 Corinthians 4:4).',
      scriptures: ['John 9:39-41', 'Romans 5:12', 'Romans 5:18-21', '2 Corinthians 4:4']
    },
    {
      id: 'bible-sin-crouching', topic: 'bible', src: 'qfr-sin-crouching',
      stem: 'God warned Cain that ‘sin was crouching at the entrance’ (Genesis 4:7). Why use the image of a wild beast if animals then ate only vegetation?',
      options: [
        'Moses used language adapted to his readers, who knew the post-Flood world of his day.',
        'Some animals had already begun to eat meat before the Flood of Noah’s day, unknown to man.',
        'The Hebrew word actually means “a shepherd,” not a wild beast crouching at the door.',
        'Cain had seen a wild beast attack a person before he killed his brother Abel in the field.',
        'The verse was written after the Flood and was later added to the account of Cain and Abel.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “Why does Genesis 4:7 use the image of a wild beast if animals ate only vegetation before the Flood?” (February 1, 1994, p. 31) notes that the books written by Moses contain a number of verses that reflect facts or developments that might seem strangely out of place in their historical setting. For example, Genesis 2:10-14 says that one river was “the one going to the east of Assyria,” but the land of Assyria derived its name from Asshur, Shem’s son born after the Flood (Genesis 10:8-11, 22). Moses evidently used the term to refer to a region familiar to his readers. Another example: Genesis 3:24 says that God posted “the cherubs and the flaming blade of a sword.” We need not conclude that God was the first one to make swords; Adam and Eve saw something blazing, and by Moses’ day swords were well known, so the expression enabled his readers to visualize what existed at the entrance of Eden (2 Timothy 3:16). Similarly, the language at Genesis 4:7 seems to portray a hungry wild beast crouched to pounce on prey. Evidence in the Bible points to Adam and Eve’s having been at peace with all animals, and originally God assigned vegetation as the diet for both animals and humans (Genesis 1:29, 30); that did not change until after the Flood (Genesis 9:2-5). But the image of a savage beast would have been easily understood in Moses’ day. So Moses might have been using language adapted to readers familiar with the post-Flood world. Even if Cain had never seen such a creature, he would have been able to get the point of a warning that likened the sinful desire in him to a hungry, ravenous beast.',
      scriptures: ['Genesis 4:7', 'Genesis 1:29, 30', 'Genesis 3:24', 'Genesis 9:2-5', '2 Timothy 3:16']
    },
    {
      id: 'living-singleness', topic: 'living', src: 'qfr-singleness',
      stem: 'Do Jesus’ words at Matthew 19:10-12 suggest that those who choose to remain single have received the gift of singleness in a mysterious way?',
      options: [
        'No — they deliberately make room for it, choosing singleness for Kingdom service.',
        'Yes — God gives the gift of singleness to some Christians in a mysterious way at baptism.',
        'Yes — those who remain single were born with the gift of singleness from their mother’s womb.',
        'No — the words refer only to literal eunuchs and do not apply to Christians today.',
        'No — single Christians are not able to serve God as fully as married ones can.'
      ],
      answer: 0,
      why: 'Literal eunuchs were those who were born such because of birth defects or who were made that way by accident or mutilation. However, there were also those who freely made themselves eunuchs: though eligible for marriage, they exercised self-control and remained single “on account of the kingdom of the heavens.” Like Jesus, they chose the state of singleness so that they could devote themselves to Kingdom service. They were neither born with the gift of singleness nor granted such a gift. They actually made room for it; that is, they deliberately acquired the gift. Building upon what Jesus said, the apostle Paul explained that while all Christians — single or married — can serve God acceptably, single ones who are “settled in their heart” about their status “do better.” Married people must divide their time and energy to please and care for their mate, whereas single Christians can apply themselves to the Lord’s service without that obligation; they consider their position a “gift” from God (1 Corinthians 7:7, 32-38). Thus, the Scriptures tell us that a Christian does not receive the gift of singleness in some mysterious way; rather, he cultivates it by remaining unmarried so as to advance Kingdom interests without distraction.',
      scriptures: ['Matthew 19:10-12', '1 Corinthians 7:7', '1 Corinthians 7:32-38']
    },
    {
      id: 'bible-seed-of-god', topic: 'bible', src: 'qfr-seed-of-god',
      stem: 'What is “the seed of God” mentioned at Malachi 2:15?',
      options: [
        'The nation of ancient Israel, which God created by bringing it into the Law covenant.',
        'The 144,000 spirit-anointed Christians, who are the spiritual sons of God in Christ.',
        'Jesus Christ, the promised Seed of Abraham who would bless all the nations of the earth.',
        'The great crowd, who are the children of God by faith in the good news.',
        'The faithful angels, who are called the sons of God in the book of Job and in Genesis.'
      ],
      answer: 0,
      why: '“The seed” evidently refers to the nation of ancient Israel, which at the time the verse was written was in danger of religious contamination. Malachi prophesied during a period of national moral decay. Some Israelite men were not only taking “the daughters of a foreign god” as brides but also divorcing their original Jewish wives, the “wives of their youth” (Malachi 2:11, 13, 14; Deuteronomy 7:3, 4). Referring to individuals who refused to break their marriage covenant with a fellow worshiper of Jehovah, Malachi wrote that they had “what was remaining of the spirit” — God’s holy spirit, which he had poured out on the nation and which the disobedient Israelites were resisting and grieving (Isaiah 63:10; Acts 7:51-53; Ephesians 4:30). Of such a faithful one, Malachi wrote: “What was that one seeking? The seed of God.” This “seed” was the nation of ancient Israel, which Malachi said was “created by God.” That creation occurred when Jehovah drew the Israelites into a covenant with him at Mount Sinai, making them his “special property” and “a holy nation” (Malachi 2:10; Exodus 19:5, 6). The true “seed” of Abraham that would bless people of all the earth was to come through this nation (Genesis 22:18). The Israelites had to keep religiously pure by not intermarrying with people of the nations who did not worship Jehovah (Ezra 9:2; Nehemiah 13:23-27). Dedicated Christians today need to exercise the same diligence over their spirit, and a single Christian should marry “only in the Lord” (1 Corinthians 7:39).',
      scriptures: ['Malachi 2:10-15', 'Exodus 19:5, 6', 'Genesis 22:18', 'Ezra 9:2', '1 Corinthians 7:39']
    },
    {
      id: 'worship-baptism-attitude', topic: 'worship', src: 'qfr-baptism-attitude',
      stem: 'What attitude should be displayed at Christian baptisms?',
      options: [
        'It should be serious and joyful, but not grim, and without outbursts or a victory parade.',
        'It should be a somber and grim occasion, with the candidates wearing white robes.',
        'It should be a highly emotional event, with the candidates making a victory sign.',
        'It should be celebrated with a party, flowers and a parade honoring the one baptized.',
        'It should follow a set ceremony, with special postures and a recitation by the candidates.'
      ],
      answer: 0,
      why: 'At Matthew 28:19, 20, Jesus told his followers to go and make disciples of people, teaching and baptizing them; he did not present baptism as a highly emotional experience, an act springing out of momentary excitement. It is a serious step, as we see from Jesus’ example. After coming up out of the water, he turned to his Father in prayer (Luke 3:21); we cannot imagine him making a victory sign, letting out a whoop, or pumping his arms in the air. The Bible does not suggest that baptism must be a somber or grim event, calling for special postures or recitation, as some churches require. At Pentecost, thousands “embraced his word heartily” and were baptized (Acts 2:41); they found joy in the exciting news about the Messiah, and angels in heaven rejoice over one sinner who repents (Luke 15:10). There is simply no Scriptural support for wearing white robes or black ones, though very skimpy or revealing bathing outfits would be inappropriate. The new Christian should not make special gestures or carry on as if he had won a great victory; this demonstration of faith is but an early step in the long course of integrity (Matthew 16:24). Observers share in the joy of the occasion, and to share fully they ought to listen to the entire discourse with the candidates, hear them publicly answer the questions presented to them, and join in the prayer. After the baptism, joy does not require a victory parade, a bouquet of flowers, or a party; but we could approach our new brother or sister to express pleasure and extend a very warm welcome. In summary, all should treat baptism with appropriate seriousness — it is not a time for outbursts, partying, or hilarity — but neither is it a somber or grim time.',
      scriptures: ['Matthew 28:19, 20', 'Luke 3:21', 'Acts 2:41', 'Luke 15:10', 'Matthew 16:24']
    },
    {
      id: 'god-deal-with-satan', topic: 'god', src: 'qfr-deal-satan',
      stem: 'Since God has dealt with humans through his Son, how could Jehovah deal directly with Satan, as the book of Job shows?',
      options: [
        'God began to deal with humans through his Son only after Adam and Eve had sinned in Eden.',
        'God never spoke directly to Satan; the book of Job is a symbolic account.',
        'God has always used his Son with humans; Job does not say how he spoke with Satan then.',
        'God dealt with Adam directly before he sinned, but not with any other creature in heaven.',
        'God speaks to all spirit creatures through the Logos, as he did in the days of the prophet Job.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “How could Jehovah deal directly with Satan, as the book of Job shows?” (November 1, 1986, p. 31) says that God has dealt with humans through his Son both before and after Adam sinned and produced an imperfect race (Romans 5:12). Colossians 1:16, 17 and John 1:1-3 show that all other things were created through God’s firstborn Son, the Word, or Logos; even when all humans were perfect, before Adam and Eve had sinned, God dealt with them and communicated with them through his spokesman, the Word. So we should not think that God’s dealing with mankind through his Son is a consequence of man’s fall into sin and imperfection. The Bible does not provide great detail about how Jehovah communicates with spirit creatures. Job chapters 1 and 2 relate that Satan once appeared “before Jehovah” at an assemblage of angels, and “Jehovah said to Satan: ‘Where do you come from?’” (Job 1:6, 7). In this case, the book of Job does not depict Satan as communicating with Jehovah through an intermediary. Similarly, the prophet Micaiah had a vision of Jehovah seated upon his throne and saw an angel communicating with Jehovah, with no intermediary mentioned (1 Kings 22:19-23). The Logos is left out of the picture in these two cases; whether he was involved is not specifically stated. So God’s dealing with humans through the Word was not first because of human sin, nor need it be viewed as at variance with what we read in the book of Job.',
      scriptures: ['Colossians 1:16, 17', 'John 1:1-3', 'Job 1:6, 7', '1 Kings 22:19-23']
    },
    {
      id: 'spirit-means-of-death', topic: 'spirit', src: 'qfr-means-of-death',
      stem: 'At Hebrews 2:14, why is Satan called “the one having the means to cause death”?',
      options: [
        'He has unlimited power over death and can kill anyone he chooses to kill at any time he wishes.',
        'He can cause the physical death of humans, personally or through agents, within limits.',
        'He has the power to keep the dead alive in a spirit world after their physical bodies have died.',
        'He is the ruler of the grave and decides who will be resurrected and when that occurs.',
        'He can take away a person’s hope of eternal life but cannot cause physical death.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “At Hebrews 2:14, why is Satan called ‘the one having the means to cause death’?” (July 1, 2003, p. 30) says that, in brief, Paul meant that Satan, personally or through his agents, can cause the physical death of humans; Jesus called Satan “a manslayer when he began” (John 8:44). Misunderstanding may arise because some translations render the phrase “power of death” or “power over death,” which could make it appear that Satan has unlimited ability to kill anyone he chooses. That is clearly not the case; if it were, he would very likely have wiped Jehovah’s worshipers off the face of the earth a long time ago (Genesis 3:15). The Greek word kratos basically means “force, strength, might” and denotes “the presence and significance of force or strength rather than its exercise”; so Paul does not imply that Satan has the ultimate power over death but points to Satan’s ability or potential to cause death. In the book of Job, Satan used a storm to cause the death of Job’s children, but only with God’s permission (Job 1:12, 18, 19), and he was not able to kill Job himself (Job 2:6). Satan has also caused death through human agents (Revelation 2:13) and by playing on human weaknesses, as Balaam counseled the Moabites to entice the Israelites to unfaithfulness, resulting in the death of more than 23,000 (Numbers 31:16; Numbers 25:9; 1 Corinthians 10:8); today some are lured into immorality and risk losing out on everlasting life (Ephesians 6:11). Christ died to bring Satan to nothing and to emancipate those who for fear of death were subject to slavery (Hebrews 2:14, 15; 2 Timothy 1:10). Jesus will break up the works of the Devil (1 John 3:8), resurrect the dead (John 5:28, 29), and abyss Satan, who is finally consigned to everlasting destruction (Revelation 20:1-10).',
      scriptures: ['Hebrews 2:14, 15', 'John 8:44', 'Job 1:12, 18, 19', 'Job 2:6', 'Numbers 25:9', '1 John 3:8']
    },
    {
      id: 'spirit-read-minds', topic: 'spirit', src: 'qfr-read-minds',
      stem: 'Does Satan the Devil have the ability to read the human mind?',
      options: [
        'Yes — he can read every thought of every human, as he did in the case of the patriarch Job.',
        'Yes — he knows the hearts of all people, as only Jehovah God and Jesus Christ can know them.',
        'No — he has no knowledge of what people think or of how they will act.',
        'It appears not; but he can discern our weaknesses and put thoughts into our minds.',
        'Yes — but only the thoughts of those who have made a dedication to Jehovah God in baptism.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “Does Satan the Devil have the ability to read the human mind?” (June 15, 2003, p. 30) says that although we cannot be dogmatic, it would appear that neither Satan nor his demons have the ability to read our thoughts. None of the descriptive names ascribed to Satan — Satan (Resister), Devil (Slanderer), Serpent (Deceiver), Tempter, and Liar — imply that he can read minds (Job 1:6; Matthew 4:3; John 8:44; 2 Corinthians 11:3; Revelation 12:9). By way of contrast, Jehovah is described as “the examiner of hearts” (Proverbs 17:3; 1 Samuel 16:7; 1 Chronicles 29:17), and “all things are naked and openly exposed to the eyes of him with whom we have an accounting” (Hebrews 4:13). Jehovah has granted the ability to examine hearts to his Son, Jesus (Revelation 2:23). The Bible does not say that Satan is able to search men’s hearts and minds; this is significant, since Paul assures us that Christians “are not ignorant of [Satan’s] designs” (2 Corinthians 2:11). Nevertheless, Satan can discern our weaknesses and vulnerabilities. He has had centuries to study human behavior, and he does not need to be able to read minds to discern patterns of behavior, to observe what entertainment we pursue, or to listen to what we talk about; our facial expressions and posture may also give clues. By and large, Satan uses the same devices that he used in the garden of Eden — lies, deception, and misinformation (Genesis 3:1-5). Christians need not fear that Satan will read their minds, but they do have reason to be concerned about what thoughts he might try to put into their minds (1 Timothy 6:5); they protect their minds by wearing “the helmet of salvation” (Ephesians 6:17). “Oppose the Devil, and he will flee from you” (James 4:7; John 14:30).',
      scriptures: ['Proverbs 17:3', 'Hebrews 4:13', 'Revelation 2:23', '2 Corinthians 2:11', 'Ephesians 6:17', 'James 4:7']
    },
    {
      id: 'life-sodom', topic: 'life', src: 'w-sodom-resurrection',
      stem: 'What do the Scriptures lead us to conclude about the people of Sodom and Gomorrah whom God destroyed?',
      options: [
        'None will ever be resurrected, for they were judged and destroyed everlastingly.',
        'All of them will be resurrected, since Jesus said that Sodom would fare better on Judgment Day.',
        'They were never in Sheol, so there is no hope of a resurrection for any of them.',
        'They have already been restored to their former state, as Ezekiel 16:53-55 promises.',
        'We cannot say for sure that none will rise; some may receive a resurrection of judgment.'
      ],
      answer: 4,
      why: 'Earlier publications of Jehovah’s Witnesses stated that the people of Sodom and Gomorrah have no hope of a future resurrection. Further prayerful study has raised the question whether that can be said with certainty. Lot was a righteous man who lived among them, but we do not know that he preached to all of them. They were certainly wicked, yet did they all know better? The crowd that tried to abuse Lot’s guests ranged “from boy to old man” (Genesis 19:4), and Jehovah told Abraham that there were not even ten righteous men in the city (Genesis 18:32). So they were unrighteous and were justly held accountable, but we cannot say for sure that none of them will rise in the “resurrection of ... the unrighteous” (Acts 24:15). Jesus said that Sodom and Gomorrah would fare better “on Judgment Day” than those who rejected him and his teachings (Matthew 11:23, 24). We might think he was speaking hyperbolically, but that does not seem to be the case, any more than when he spoke of the Ninevites, who repented and will “rise up in the judgment” (Matthew 12:41). The “resurrection of judgment” will include “those who practiced vile things” (John 5:29), so some of the people of Sodom and Gomorrah may be resurrected, and we may have the opportunity to teach them about Jehovah and Jesus. Since Jehovah “does not desire anyone to be destroyed” (2 Peter 3:9), we should not assume that anyone has no hope of a resurrection unless we know that to be the case.',
      scriptures: ['Genesis 19:4', 'Genesis 18:32', 'Acts 24:15', 'Matthew 11:23, 24', 'Matthew 12:41', 'John 5:29', '2 Peter 3:9']
    },
    {
      id: 'worship-stephen', topic: 'worship', src: 'qfr-stephen',
      stem: 'Stephen said, “Lord Jesus, receive my spirit” (Acts 7:59). Does this indicate that prayers should be directed to Jesus?',
      options: [
        'No — it was an exceptional appeal to the Jesus he saw in vision, not a precedent.',
        'Yes — Stephen prayed to Jesus, so Christians today should pray to Jesus as well as to God.',
        'Yes — the original Greek text says that Stephen was “calling upon God” in his prayer.',
        'No — Stephen was speaking to the crowd, not to Jesus, while he was being stoned.',
        'No — Stephen was quoting Psalm 31:5 and was not addressing anyone at all.'
      ],
      answer: 0,
      why: 'The King James Version says that Stephen was “calling upon God” (Acts 7:59), and many draw the conclusion that Stephen prayed to Christ. But the word “God” is not in the original and is in none of the ancient manuscripts or versions; it was inserted by translators. Many versions do say that Stephen “prayed” to Jesus, and the footnote in the New World Translation shows that the term “made appeal” can also mean “invocation; prayer.” But in this setting the original Greek word means “to call upon, invoke; to appeal to an authority.” Paul used the same word when he declared: “I appeal to Caesar!” (Acts 25:11). Appropriately, The New English Bible says that Stephen “called out” to Jesus. What prompted Stephen to make such an appeal? Stephen, “being full of holy spirit, gazed into heaven and caught sight of God’s glory and of Jesus standing at God’s right hand” (Acts 7:55, 56). Normally, he would have addressed his requests to Jehovah in the name of Jesus. But seeing the resurrected Jesus in vision, Stephen apparently felt free to appeal to him directly. He knew that Jesus had been given authority to raise the dead (John 5:27-29), so he asked Jesus to safeguard his spirit, or life force, until the day when Jesus would raise him to immortal life in the heavens. Does Stephen’s brief utterance set a precedent for praying to Jesus? Not at all. Stephen clearly distinguished Jesus from Jehovah, for he saw Jesus “standing at God’s right hand,” and the circumstances were exceptional; the only other case of such an utterance being directed to Jesus is that of the apostle John, who similarly addressed Jesus directly when he saw him in vision (Revelation 22:16, 20). Christians today properly direct all their prayers to Jehovah God (John 11:25).',
      scriptures: ['Acts 7:55, 56', 'Acts 7:59', 'Acts 25:11', 'John 5:27-29', 'Revelation 22:16, 20']
    },
    {
      id: 'worship-jesus-name', topic: 'worship', src: 'qfr-jesus-name',
      stem: 'Is it proper to approach God in prayer without saying something like “in Jesus’ name”?',
      options: [
        'Yes — the words are optional, and public prayers should not mention the name of Jesus at all.',
        'No — a prayer is invalid unless the words “in Jesus’ name” are spoken aloud by the one praying.',
        'Yes — Christians may pray without mentioning Jesus at all, as the Roman army officer Cornelius did.',
        'Christians should pray in Jesus’ name, but God is not bound by a set formula.',
        'No — God will not hear any prayer that does not end with the name of Jesus.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “Is it proper to approach God in prayer without saying something like ‘in Jesus’ name’?” (April 15, 2002, p. 31) says that the Bible shows that Christians desiring to approach Jehovah in prayer ought to do so in Jesus’ name. Jesus said: “No one comes to the Father except through me,” and “Whatever it is that you ask in my name, I will do this” (John 14:6, 13, 14). What if someone, after a very rewarding experience, says, “Thank you Jehovah” without adding “in Jesus’ name”? Not necessarily improper. If a Christian meets a sudden danger and cries out, “Help me, Jehovah!” God would hardly refuse to help because his servant did not say “in Jesus’ name.” Simply speaking out loud even to God does not in itself constitute a prayer, as in the case of Cain’s complaint (Genesis 4:13, 14). Casually addressing the Most High as if he were a mere human would show a lack of humility (James 4:6; Psalm 47:2; Revelation 14:7), and it would be disrespectful to know what God’s Word says about Jesus’ role and yet intentionally pray without recognition of Jesus Christ (Luke 1:32, 33). This is not to say that Jehovah expects a particular style or set formula when we pray; a key factor is a person’s heart condition (1 Samuel 16:7). Cornelius “made supplication to God continually”; though it is unlikely that he offered his prayers in Jesus’ name, they “ascended as a remembrance before God” because “the examiner of hearts” saw that he was “a devout man and one fearing God” (Acts 10:2, 4; Proverbs 17:3). In the final analysis, it is not for humans to decide which prayers God hears. If a Christian on occasion overlooked using such an expression, there would be no need for him to burden himself with guilt (Psalm 103:12-14; 1 John 5:13, 14). Especially when representing others in public prayer, true Christians acknowledge the Scripturally outlined role that Jesus occupies, and they obediently endeavor to honor Jesus by directing prayers to God through him.',
      scriptures: ['John 14:6, 13, 14', 'Acts 10:2, 4', '1 Samuel 16:7', 'Psalm 103:12-14', '1 John 5:13, 14']
    },
    {
      id: 'bible-shechinah', topic: 'bible', src: 'qfr-shechinah',
      stem: 'In ancient Israel, what was signified by the miraculous light sometimes called Shechinah in the Most Holy of the tabernacle and the temple?',
      options: [
        'It showed that Jehovah himself was physically present in the Most Holy compartment of the temple.',
        'It was the visible form of an angel who served as the high priest in the sanctuary of Israel.',
        'It was a flame that the priests kept burning on the altar of incense in the tabernacle.',
        'It represented Jehovah’s invisible presence; it did not mean he was physically there.',
        'It was the glory of the Ark itself, which shone on the Day of Atonement.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “In ancient Israel, what was signified by the miraculous light sometimes called Shechinah?” (August 15, 2005, p. 31) says that the striking light represented Jehovah’s invisible presence. It appeared in the Most Holy both of the tabernacle and of the temple that Solomon built. That miraculous light did not signify that Jehovah was physically present there; God cannot be confined in any building made by humans (2 Chronicles 6:18; Acts 17:24). The supernatural effulgence in God’s sanctuary could give confidence to the high priest and through him to all the Israelites that Jehovah’s protective presence attended to them and their needs. In postbiblical Aramaic, this light was called Shechinah, a word meaning “that which dwells” or “the dwelling”; the term does not occur in the Bible but is found in Aramaic translations of the Hebrew Scriptures, the Targums. Jehovah said to Moses: “I will present myself to you there and speak with you from above the cover, from between the two cherubs” (Exodus 25:21, 22), and “In a cloud I shall appear over the cover” (Leviticus 16:2). This cloud hovered over the sacred Ark between the two golden cherubs; the Bible does not reveal how high it was. The luminous cloud lit up the Most Holy and was the only source of illumination in that compartment; the high priest benefited from it when he entered on Atonement Day. For Christians, the apostle John saw in vision a city in which “night will not exist” — New Jerusalem, made up of anointed Christians resurrected to rule with Jesus. The light of this symbolic city is not from the sun or the moon; Jehovah’s glory directly lights up this organization, just as the Shechinah cloud illuminated the Most Holy, and the Lamb, Jesus Christ, is the city’s “lamp” (Revelation 21:22-25).',
      scriptures: ['Exodus 25:21, 22', 'Leviticus 16:2', '2 Chronicles 6:18', 'Acts 17:24', 'Revelation 21:22-25']
    },
    {
      id: 'kingdom-other-sheep', topic: 'kingdom', src: 'qfr-other-sheep',
      stem: 'Technically speaking, is there a difference between the Biblical terms “other sheep” and “great crowd”?',
      options: [
        'No — the two terms are exactly the same and always refer to the same group of people.',
        'Yes — “other sheep” is the broader term; the “great crowd” is a more limited category.',
        'Yes — the “other sheep” are the anointed, and the “great crowd” are those with earthly hope.',
        'Yes — the “great crowd” includes all who have ever lived, but the “other sheep” do not.',
        'No — “other sheep” refers to the heavenly class, and “great crowd” to the earthly class.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “Is there a difference between the Biblical terms ‘other sheep’ and ‘great crowd’?” (April 15, 1995, p. 31) says yes, though we should not be unduly sensitive about word usage or be upset if someone uses the terms interchangeably. All of Jesus’ loyal followers are referred to as sheep; those who would go to heaven are the “little flock” (Luke 12:32), but there are others with a different hope whom Jesus also views as sheep: “I have other sheep, which are not of this fold” (John 10:16). Jehovah’s Witnesses have long recognized that in this verse Jesus was speaking of people having the prospect of life on earth. Many faithful ones in pre-Christian times, such as Abraham, Sarah, Noah, and Malachi, had such prospects, so we can rightly include them as part of the “other sheep”; during the Millennium they will be resurrected and will then learn of and accept Christ. Since the general call of the heavenly class ended, millions have become true Christians; these too are rightly termed “other sheep.” As for the “great crowd” of Revelation 7:9, Revelation 7:14 says: “These are the ones that come out of the great tribulation.” So the great crowd is composed of those who come out of, or survive, the great tribulation, and they will be guided to fountains of waters of life on earth (Revelation 7:17). For these to survive, they must earlier have washed their robes in the blood of the Lamb, becoming true worshipers; hence, though Revelation 7:9 describes this crowd after the tribulation, we may apply the term to all with earthly hopes who are rendering Jehovah sacred service now. In summary, “other sheep” is the broader term, encompassing all of God’s servants having the hope of living forever on earth; it includes the more limited category of sheeplike ones today who are being gathered as a “great crowd” with the hope of living right through the great tribulation. There is no need, though, to be overly word conscious; Paul warned about some who were “puffed up with pride” and involved in “debates about words” (1 Timothy 6:4).',
      scriptures: ['John 10:16', 'Luke 12:32', 'Revelation 7:9', 'Revelation 7:14, 17', '1 Timothy 6:4']
    },
    {
      id: 'life-unbelievers', topic: 'life', src: 'qfr-unbelievers',
      stem: 'Will people be resurrected if they do not accept true Christianity now and die before the start of the great tribulation?',
      options: [
        'No — all who die without accepting the Kingdom message will never be resurrected.',
        'Yes — everyone who dies before the great tribulation will be resurrected, without exception.',
        'No — only those who were baptized as Witnesses before they died will be resurrected.',
        'Yes — but only those who never heard the Kingdom message will be resurrected at all.',
        'Many evidently will; but those whom God judges to be goats will not be resurrected.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “Will people be resurrected if they do not accept true Christianity now and die before the great tribulation?” (May 15, 1993, p. 31) says that it is good for all of us to resist any inclination to act as judges, recognizing that in the final analysis Jehovah’s judgment by means of Jesus Christ is what counts (John 5:22; Acts 10:42; 2 Timothy 4:1). The worldwide preaching of the good news is resulting in a dividing of the people of all nations in fulfillment of Jesus’ illustration of the sheep and the goats (Matthew 24:3, 21, 22; Matthew 25:31-46). Jesus said that the goats “will depart into everlasting cutting-off”; so we can conclude that those who are determined by God to be goats will not receive a resurrection — they have a judgment similar to that of those who undergo “everlasting destruction” at the time of the great tribulation (2 Thessalonians 1:9). But what about those who may not seem to have been sufficiently exposed to the Kingdom message so as to have been able to make an intelligent choice before they died during the last days (2 Timothy 3:1)? Many who die while the preaching work is in progress prior to the great tribulation will evidently receive a resurrection. This is indicated by Revelation 6:7, 8 concerning the ride of the symbolic horsemen: many have died as victims of wars, food shortages, and deadly plagues; since it is “Hades” that claims these victims of “Death,” they will be resurrected during Christ’s Millennial Reign, when Hades gives up all the dead in it (Revelation 20:13). Imperfect humans cannot properly evaluate how much of an opportunity a person had to hear and accept the good news, so there is no reason for us to speculate about who among those who have died recently may or may not be resurrected (compare Luke 12:13, 14). It is far wiser to wait on the decisions of the righteous Judges, Jehovah God and Jesus Christ (Deuteronomy 32:4; Isaiah 11:1-5).',
      scriptures: ['John 5:22', 'Matthew 25:31-46', '2 Thessalonians 1:9', 'Revelation 6:7, 8', 'Revelation 20:13']
    },
    {
      id: 'bible-mephibosheth', topic: 'bible', src: 'qfr-mephibosheth',
      stem: 'Why does 2 Samuel 21:7-9 say that David “showed compassion for Mephibosheth” but then handed Mephibosheth over for execution?',
      options: [
        'David changed his mind after the Gibeonites threatened to rebel against him.',
        'The Hebrew text is corrupt, and the name of the son should be another name.',
        'Two different men were named Mephibosheth — one was Saul’s son, the other Jonathan’s.',
        'David was forced by the Law of Moses to hand over Jonathan’s son for Saul’s wrongdoing.',
        'The Mephibosheth in chapter 9 was Saul’s son, and the one executed was Jonathan’s son.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Why does 2 Samuel 21:7-9 say that David showed compassion for Mephibosheth but then handed him over for execution?” (March 2022, p. 13) says that two different men named Mephibosheth were involved. King Saul had a son named Mephibosheth, born to his concubine Rizpah, and Jonathan also had a son named Mephibosheth. At some point, Saul turned against the Gibeonites living among the Israelites and attempted to wipe them out, contrary to the covenant of peace that the Israelite chieftains had made with them in Joshua’s day (Joshua 9:3-27); this resulted in “bloodguilt on Saul and on his house” (2 Samuel 21:1). After David became king, the surviving Gibeonites asked that seven sons of the man who “schemed to annihilate” them be handed over and put to death (Numbers 35:30, 31), and David granted their request (2 Samuel 21:2-6). By then Saul and Jonathan had died in battle, but Jonathan’s son Mephibosheth was alive; he was crippled as a child and was not party to his grandfather’s attack. David had made a covenant of friendship with Jonathan, which would benefit his offspring (1 Samuel 18:1; 1 Samuel 20:42), and “the king showed compassion for Mephibosheth, the son of Jonathan the son of Saul, because of the oath made before Jehovah” (2 Samuel 21:7). Still, David honored the Gibeonites’ request: he handed over two of Saul’s sons, one of whom was named Mephibosheth, and five of Saul’s grandsons (2 Samuel 21:8, 9). God’s Law stated: “Children should not be put to death for what their fathers do,” and “A person should be put to death only for his own sin” (Deuteronomy 24:16). Jehovah would not have approved of what was done to Saul’s two sons and five grandsons if they had been innocent; it seems that they had some share in Saul’s attempted genocide, and as a result the seven paid for their wrongdoing. This account illustrates that a person cannot excuse himself for doing wrong by thinking or saying that he was merely following directions (Proverbs 4:24-27; Ephesians 5:15).',
      scriptures: ['2 Samuel 21:1-9', 'Joshua 9:3-27', '1 Samuel 18:1', '1 Samuel 20:42', 'Deuteronomy 24:16']
    },
    {
      id: 'jesus-mediator', topic: 'jesus', src: 'qfr-mediator',
      stem: 'Since 1 Timothy 2:5, 6 speaks of Jesus as the “mediator” who “gave himself a corresponding ransom for all,” is Jesus the Mediator for all mankind or only for spirit-anointed Christians?',
      options: [
        'He is the Mediator for everyone who has ever lived, including those who died before he came to earth.',
        'He is the legal Mediator of the new covenant, which God made with the anointed; others benefit too.',
        'He is the Mediator for the Jews only, as Moses was the mediator of the Law covenant.',
        'He is the Mediator between God and all mankind, in the broad sense in which many languages use the word.',
        'He is the Mediator only for the 144,000, and those with an earthly hope have no part in his ransom.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “Is Jesus the Mediator only for spirit-anointed Christians or for all mankind?” (August 15, 1989, pp. 30-31) says that the Bible sets out two destinies for faithful humans: perfect life on a restored earthly paradise and life in heaven for Christ’s “little flock” (Luke 12:32; Revelation 5:10; 14:1-3). Christendom teaches that all good people go to heaven, and that unscriptural position has colored the general view, so that Jesus is considered a go-between for all such people. The Greek word for “mediator” means ‘one who finds himself between two bodies or parties’ and was a technical term of legal language. Paul wrote that the Law was “transmitted through angels by the hand of a mediator” (Galatians 3:19, 20); that mediator was Moses, the intermediary agent between Jehovah and the fleshly nation of Israel for establishing a covenant. Jesus “is also the mediator of a correspondingly better covenant, which has been legally established upon better promises” (Hebrews 8:6); the new covenant replaced the covenant mediated by Moses and laid the basis for some of Christ’s followers, beginning with the apostles, to gain entry into heaven itself (Hebrews 9:24; 10:16-19). Jesus has also become “the one given in pledge” of a better covenant (Hebrews 7:22), a legal guarantee. Clearly, the new covenant is not a loose arrangement open to all mankind; it is a carefully arranged legal provision involving God and anointed Christians. So 1 Timothy 2:5, 6 is not using “mediator” in the broad sense common in many languages. It refers to Christ as legal Mediator of the new covenant. Jesus is also a corresponding ransom for all in that covenant, both Jews and Gentiles, who will receive immortal life in heaven (1 John 2:2). But John also indicated that others receive the benefit of Christ’s sacrifice: “He is a propitiatory sacrifice for our sins, yet not for ours only but also for the whole world’s.” Those of the whole world are all who will gain eternal life in a restored earthly paradise. Though Jesus is not their legal Mediator, for they are not in the new covenant, he is their means of approaching Jehovah: “No one comes to the Father except through me” (John 14:6). All who will gain life on earth must direct their prayers to Jehovah through Jesus (John 14:13, 23, 24). He also serves as a compassionate High Priest who is able to apply in their behalf the benefits of his sacrifice (Acts 4:12; Hebrews 4:15). They rely on Jesus’ ransom, which is available to them, just as it will be to men such as Abraham, David, and John the Baptizer when these are resurrected (Matthew 20:28).',
      scriptures: ['1 Timothy 2:5, 6', 'Galatians 3:19, 20', 'Hebrews 8:6', 'John 14:6', '1 John 2:2', 'Matthew 20:28']
    },
    {
      id: 'kingdom-great-crowd-now', topic: 'kingdom', src: 'qfr-great-crowd-now',
      stem: 'Can a Christian who has earthly hopes be spoken of as part of the “great crowd” now, before he has survived the great tribulation?',
      options: [
        'No — the term can be used only of people who have already survived the great tribulation.',
        'Yes — in view of his prospects; those who survive must be gathered before that tribulation.',
        'No — the great crowd is the 144,000 who are sealed out of every tribe of the sons of Israel.',
        'Yes — but only those who were baptized before the year 1914 can be called the great crowd.',
        'Yes — the term includes all who have ever served God, including those who died before Christ.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “Can a Christian who has earthly hopes be called part of the ‘great crowd’ now?” (August 1, 1986, p. 31) says yes, that is appropriate in view of his or her prospects. Revelation chapter 7 mentions two groups: first the 144,000 “sealed out of every tribe of the sons of Israel” (Revelation 7:4), who are “bought from the earth” to become “firstfruits to God” and will reign in heaven with Christ (Revelation 14:1-5; Galatians 6:16; 2 Timothy 4:18); and second, “a great crowd, which no man was able to number,” who “come out of the great tribulation.” In its setting, Revelation 7:9-17 depicts the earthly survivors of the coming tribulation. So someone who wanted to be extremely exacting might restrict the term “great crowd” to persons who have survived that tribulation. But is it necessary to be that restrictive? The same article says no. Obviously, those who will survive had to have been gathered before the great tribulation so that they could qualify for survival. Thus the term “great crowd” is applied to loyal Christians who at this time serve Jehovah God with the prospect of survival and of being ‘guided to fountains of waters of life’ on earth (Revelation 7:17). If one of the “great crowd” should die now, just before the great tribulation, there is every reason to look forward to his or her resurrection to life on earth. Similar points can be made concerning the term “other sheep.” In John 10:7-16, Jesus first spoke of his “sheep,” the “little flock” destined for heavenly life (Luke 12:32), and then of “other sheep, which are not of this fold.” Someone might reason that Jesus was pointing to a future gathering, so the term applies only to those who after Jesus spoke would accept the Biblical hope of everlasting life on earth. But it seems unnecessary to confine the term thusly, as if Jesus were defining matters chronologically. He was stressing that he was the shepherd of the unified sheep. Having this view, the term “other sheep” includes men of faith who died before Jesus inaugurated the way to heaven, such as Noah, Abraham, Job, David, and John the Baptizer (Matthew 11:11; Acts 2:29; Hebrews 10:19, 20). When these are resurrected, they can accept the Fine Shepherd and have the prospect of endless earthly life with the rest of Jesus’ “other sheep.”',
      scriptures: ['Revelation 7:4', 'Revelation 7:9-17', 'Revelation 14:1-5', 'John 10:7-16', 'Luke 12:32', 'Matthew 11:11']
    },
    {
      id: 'spirit-token-seal', topic: 'spirit', src: 'qfr-token-seal',
      stem: 'What are the “token” and the “seal” that each anointed Christian receives from God? (2 Corinthians 1:21, 22)',
      options: [
        'The token is a first instalment or pledge of the reward; the seal is spirit marking them as God’s own.',
        'The token is a literal mark on the forehead, and the seal is a visible sign of the new covenant.',
        'The token is the anointing itself, and the seal is the water baptism that follows the anointing.',
        'The token is the gift of tongues, and the seal is the laying on of hands by the apostles.',
        'The token is a written certificate of adoption, and the seal is the crown of life that is given in heaven.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “What are the ‘token’ and the ‘seal’ that each anointed Christian receives from God?” (April 2016, p. 32) says that the Greek term translated “token” at 2 Corinthians 1:21, 22 was “a legal and commercial technical term” meaning “first instalment, deposit, down payment, pledge,” that pays a part of the purchase price in advance, and so secures a legal claim to the item in question, or makes a contract valid. In the case of anointed ones, the full payment, or reward, is described at 2 Corinthians 5:1-5 as involving the putting on of an incorruptible heavenly body; the reward also includes receiving the gift of immortality (1 Corinthians 15:48-54). In modern Greek, a related expression is used for an engagement ring, which is a fitting illustration for those who will become part of Christ’s figurative wife (2 Corinthians 11:2; Revelation 21:2, 9). As for the “seal,” in the past a seal was used as a signature to prove ownership, authenticity, or agreement. In the case of the anointed, they are “sealed,” or branded, figuratively by holy spirit as God’s possession (Ephesians 1:13, 14). This seal is not made permanent, though, until either sometime before the person dies faithful or sometime before the outbreak of the great tribulation (Ephesians 4:30; Revelation 7:2-4).',
      scriptures: ['2 Corinthians 1:21, 22', '2 Corinthians 5:1-5', '1 Corinthians 15:48-54', 'Ephesians 1:13, 14', 'Revelation 7:2-4']
    },
    {
      id: 'jesus-high-priest-other-sheep', topic: 'jesus', src: 'qfr-high-priest',
      stem: 'How do the benefits of Christ Jesus’ high-priestly services, mentioned at Hebrews 4:15, 16, apply to the “other sheep” now?',
      options: [
        'They will benefit only in the new world, when Jesus applies the merit of his sacrifice to them.',
        'They benefit now only by offering sacrifices through the elders of the Christian congregation.',
        'They can now approach God with freeness of speech and obtain mercy and help at the right time.',
        'They do not benefit at all, since Jesus serves as High Priest only for the anointed Christians.',
        'They benefit now by being made perfect in mind and body, as Jesus was when he was on earth.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “How do the benefits of Jesus’ high-priestly services apply to the ‘other sheep’ now?” (June 1, 1995, pp. 30-31) says that though Jesus’ role as High Priest has primary significance for those who will be with him in heaven, Christians with earthly hopes benefit even now from Jesus’ priestly services. Since Adam, humans have been burdened with sin; the Israelites turned to a long line of high priests who offered sacrifices for their own sins and for those of the people. Jesus was anointed as a priest “according to the manner of Melchizedek,” and after being resurrected he appeared before Jehovah to present the value of his perfect human sacrifice (Psalm 110:1, 4). Paul wrote that Jesus “learned obedience from the things he suffered; and after he had been made perfect he became responsible for everlasting salvation to all those obeying him” (Hebrews 5:8, 9). That might make us think of the new world, when the sinful state of the loyal will be removed; but we may benefit right now. Hebrews 4:15, 16 says: “We have as high priest, not one who cannot sympathize with our weaknesses, but one who has been tested in all respects like ourselves, but without sin. Let us, therefore, approach with freeness of speech to the throne of undeserved kindness, that we may obtain mercy and find undeserved kindness for help at the right time.” Jesus, now a priest in heaven, has also been a human, so he can be empathetic. When he was a human, he experienced stresses and pressures common to humans; on occasion he was hungry and thirsty, and despite being perfect he got tired. He had to contend with jealous bickering among his apostles (Mark 9:33-37; Luke 22:24) and had disappointments. So he understands when we get disappointed or discouraged. Paul did not say that we just have to wait until the new world; “the right time” includes the present. We — both the anointed and those of the other sheep — can approach God with freeness of speech (John 10:16). This does not mean that in prayer we can say just anything we want, even angry, irreverent things; rather, on the basis of Jesus’ sacrifice and his role as High Priest, we can approach God despite our being sinners. Another way we benefit involves our sins. We do not expect that in the present system Jesus would apply to us the full merit of his sacrifice; even if he did, we would still not have everlasting life. When Jesus told the paralyzed man, “Man, your sins are forgiven you” (Luke 5:18-26), the man was blessed with a degree of forgiveness at that time, but he would sin again and in time he died (Romans 5:12; 6:23). Being imperfect, we err daily (James 3:2); in heaven we have a merciful High Priest through whom we can approach Jehovah in prayer. All today who are of the other sheep are gaining wonderful benefits, including a clear conscience, from Christ’s high-priestly services. In the new world, our heavenly High Priest will fully apply the merit of his sacrifice, leading to complete forgiveness of sin.',
      scriptures: ['Hebrews 4:15, 16', 'Psalm 110:1, 4', 'Hebrews 5:8, 9', 'John 10:16', 'Luke 5:18-26', 'James 3:2']
    },
    {
      id: 'life-in-himself', topic: 'life', src: 'qfr-life-in-himself',
      stem: 'The Bible speaks of Jesus as having “life in himself” (John 5:26) and of his followers as having “life in yourselves” (John 6:53). Do these expressions mean the same thing?',
      options: [
        'Yes — both mean that they have the power to resurrect others and to give life to them.',
        'No — for Jesus it means power to give life and resurrect; for his followers, fullness of life.',
        'No — for Jesus it means that he has eternal life; for his followers it means immortality.',
        'Yes — both mean that they are sinless and that they cannot die at all.',
        'No — for Jesus it means that he is God himself; for his followers it means that they are divine too.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “What does having ‘life in himself’ mean?” (September 15, 2003, pp. 30-31) says that these two scriptures do not have the same meaning. Jesus stated: “Just as the Father has life in himself, so he has granted also to the Son to have life in himself” (John 5:26). Prior to that, he said that the dead would hear the voice of the Son of God and that those who have given heed will live (John 5:24-26). Jesus was referring to an extraordinary power bestowed upon him by the Father — the ability to give humans a fine standing before God. Moreover, Jesus is able to resurrect those sleeping in death and to impart life to them. For Jesus, having “life in himself” means that he is granted these powers. About a year later, Jesus said: “Unless you eat the flesh of the Son of man and drink his blood, you have no life in yourselves. He that feeds on my flesh and drinks my blood has everlasting life, and I shall resurrect him at the last day” (John 6:53, 54). Here Jesus equates having “life in yourselves” with gaining “everlasting life.” Expressions with the same grammatical construction are found elsewhere, such as “Have salt in yourselves” and “receiving in themselves the full recompense” (Mark 9:50; Romans 1:27); these do not signify power to bestow salt on others or to mete out recompense, but internal completeness, or fullness. Thus “life in yourselves” at John 6:53 simply means entering into the very fullness of life. Does this apply only to anointed Christians? No. The two occasions were a year apart, and those who heard Jesus’ words at John 6:53, 54 had no knowledge of an annual observance with emblems representing Christ’s flesh and blood. Jesus compared his flesh to manna; his flesh, along with his blood, was greater than literal manna in that it was given for “the life of the world,” making everlasting life possible. So the statement applies to all those receiving everlasting life — in heaven or on earth (John 6:48-51). When do Christ’s followers receive life in themselves? For the anointed Kingdom heirs, at their resurrection to heavenly life as immortal spirit creatures (1 Corinthians 15:52, 53; 1 John 3:2). Jesus’ “other sheep” experience entry into the fullness of life after the end of his Thousand Year Reign; by then they will have been tested, found faithful, and declared righteous for everlasting life in the Paradise earth (John 10:16; Revelation 20:5, 7-10).',
      scriptures: ['John 5:24-26', 'John 6:53, 54', 'Mark 9:50', 'Romans 1:27', 'John 6:48-51', 'Revelation 20:5, 7-10']
    },
    {
      id: 'org-keep-silent', topic: 'org', src: 'qfr-keep-silent',
      stem: 'What did the apostle Paul mean when he stated that women should “keep silent in the congregations”? (1 Corinthians 14:33, 34)',
      options: [
        'They must never speak during a congregation meeting, under any circumstances at all.',
        'They may not give comments or student talks, but they may sing and pray at the meetings.',
        'They must not speak to any man in the congregation, but they may speak to the women.',
        'They should not try to assume the role of a male and instruct the congregation, or raise arguments.',
        'They may teach the congregation only when they wear a head covering, as the Mosaic Law required of women.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “What did Paul mean when he said that women should ‘keep silent in the congregations’?” (March 1, 2006, pp. 28-29) says that Paul wrote to the congregation in Corinth: “As in all the congregations of the holy ones, let the women keep silent in the congregations, for it is not permitted for them to speak” (1 Corinthians 14:33, 34). In 1 Corinthians chapter 14 he discussed matters relating to meetings of the congregation and stressed their objective, “that the congregation may receive upbuilding” (1 Corinthians 14:4, 5, 12, 26). His instruction to “keep silent” appears three times, each time addressed to a different group but always for the same reason — that “all things take place decently and by arrangement” (1 Corinthians 14:40). First, one speaking in a tongue should keep silent if there is no translator (1 Corinthians 14:27, 28); that did not mean he was never to speak at meetings. Second, a prophet should keep silent when another receives a revelation (1 Corinthians 14:26-31). Third, Paul addressed Christian women: “Let the women keep silent in the congregations, for it is not permitted for them to speak, but let them be in subjection” (1 Corinthians 14:34). Why? To preserve order. He says: “If, then, they want to learn something, let them question their own husbands at home, for it is disgraceful for a woman to speak in a congregation” (1 Corinthians 14:35). Perhaps some sisters were challenging what was said in the congregation; the counsel helped them to shun such a disorderly spirit and humbly accept their position within Jehovah’s headship arrangement, particularly with regard to their husbands (1 Corinthians 11:3). In addition, by keeping silent, sisters would show that they did not aspire to be teachers in the congregation; Paul wrote that he did not permit a woman to teach or to exercise authority over a man (1 Timothy 2:12). Does that mean that a Christian woman must never speak during a congregation meeting? No. In Paul’s day, there were occasions when Christian women, perhaps impelled by holy spirit, prayed or prophesied in the congregation; on such occasions they acknowledged their position by wearing a head covering (1 Corinthians 11:5). Further, sisters along with brothers are urged to make a public declaration of their hope (Hebrews 10:23-25); besides doing this in the field ministry, sisters declare their hope and encourage others during congregation meetings by giving well-thought-out comments when invited to do so and by accepting assignments to share in demonstrations or student talks. Hence, Christian women “keep silent” by refraining from trying to assume the role of a male and instruct the congregation; they do not raise argumentative questions that could challenge the authority of those who teach.',
      scriptures: ['1 Corinthians 14:33, 34', '1 Corinthians 14:26-31', '1 Corinthians 14:35', '1 Corinthians 11:3', '1 Timothy 2:12', '1 Corinthians 11:5']
    },
    {
      id: 'living-business-unbeliever', topic: 'living', src: 'qfr-business',
      stem: 'Would it be fitting for a Christian to go into business with an unbeliever, since the Bible tells us: “Do not become unevenly yoked with unbelievers”?',
      options: [
        'Paul was not making a formal rule, but the counsel should not be ignored; the risks are real.',
        'No — a Christian must not have any business dealings of any kind with people who are not Christians.',
        'Yes — a Christian may enter any business partnership, since Paul was not making a rule.',
        'No — entering a business partnership with an unbeliever is a disfellowshipping offense.',
        'Yes — the counsel has no bearing on business at all; it applies only to marriage.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “Would it be fitting for a Christian to go into business with an unbeliever?” (October 1, 1993, pp. 29-30) says there is no reason to believe that Paul offered this counsel at 2 Corinthians 6:14-16 with the intent of establishing specific prohibitions, such as against a Christian’s being in business with an unbeliever; yet his counsel certainly bears on that, as well as on other avenues of life. Paul wrote to Christians in ancient Corinth, a city that was particularly corrupt; they had allowed a case of gross immorality to exist in their midst, so Paul directed them to expel the unrepentant sinner (1 Corinthians 5:1). That did not mean that they needed to separate themselves entirely from unbelievers: “In my letter I wrote you to quit mixing in company with fornicators, not meaning entirely with the fornicators of this world . . . Otherwise, you would actually have to get out of the world” (1 Corinthians 5:9, 10). The context shows that Paul was not focusing on some specific area of life, such as business or employment, and setting out a formal rule to be enforced. The counsel certainly applies in the case of a Christian who is interested in marriage; Paul counseled Christians to marry “only in the Lord” (1 Corinthians 7:39), and the fundamental incompatibility with an unbeliever would invite problems, including spiritual ones. What about going into business with an unbeliever? In some cases a Christian might feel that earning a living and caring for his family requires it (1 Timothy 5:8). A Christian who did so might well encounter unexpected problems and temptations: perhaps the partner concludes that the way to make a reasonable profit is to underreport earnings or employ workers off the books; or the unbelieving associate might want to stock items related to pagan holidays, send holiday cards in the company’s name, and decorate the business for religious holidays. Paul asked: “What agreement does God’s temple have with idols?” (2 Corinthians 6:16, 17). In applying that wise counsel, many Christians have chosen types of secular work that would expose them to as few potential problems as possible (Hebrews 13:5, 6, 18). The congregation is not charged with keeping watch over or investigating all that Christians do in their secular work; of course, if it became known that a Christian is party to wrongdoing, such as promoting false worship or some form of lying or stealing, the congregation would have to take steps to uphold Jehovah’s standards. Basically, Paul was not setting out a formal, enforceable rule against going into business with an unbeliever. Still, his counsel should not be ignored. If someone feels that he must go into business with an unbeliever, others need not be quick to judge or criticize him, realizing that he will have to bear the responsibility for his choice.',
      scriptures: ['2 Corinthians 6:14-16', '1 Corinthians 5:9, 10', '1 Corinthians 7:39', '1 Timothy 5:8', '2 Corinthians 6:16, 17', 'Hebrews 13:5, 6, 18']
    },
    {
      id: 'living-unbelievers', topic: 'living', src: 'qfr-unbelievers-term',
      stem: 'At 2 Corinthians 6:14, to whom is Paul referring when he uses the term “unbelievers”?',
      options: [
        'Those who are clearly no part of the congregation; a publisher is not an unbeliever.',
        'All who do not belong to the same religion as the one who is reading the verse.',
        'Only the Jews who rejected Jesus in the first century and who opposed his followers at that time.',
        'Everyone who is not baptized, including Bible students and unbaptized publishers.',
        'Only those who are opposed to Jehovah’s servants and who persecute them.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “At 2 Corinthians 6:14, to whom is Paul referring when he uses the term ‘unbelievers’?” (July 1, 2004, pp. 30-31) says that at 2 Corinthians 6:14 we read: “Do not become unevenly yoked with unbelievers.” If we look at the context, it is evident that Paul is speaking of individuals who are clearly no part of the Christian congregation. This is supported by other verses. Paul reprimands Christians for going to court “before unbelievers” (1 Corinthians 6:6); there the unbelievers are judges serving in the court system of Corinth. Paul states that Satan “has blinded the minds of the unbelievers” (2 Corinthians 4:4); the eyes of such unbelievers are veiled from the good news, and they have made no move toward serving Jehovah (2 Corinthians 3:16). Some unbelievers are involved in lawlessness or idolatry (2 Corinthians 6:15, 16). However, not all are opposed to Jehovah’s servants; some show an interest in the truth, and many have Christian mates and are happy to stay with them (1 Corinthians 7:12-14; 10:27; 14:22-25; 1 Peter 3:1, 2). What of individuals who study the Bible and associate with the Christian congregation, and those who are unbaptized publishers? Are they unbelievers? No. Individuals who have accepted the truth of the good news and are progressing steadily toward baptism should not be called unbelievers (Romans 10:10; 2 Corinthians 4:13). Before his baptism Cornelius was called “a devout man and one fearing God” (Acts 10:2). Would it be wise, then, for a dedicated Christian to pursue courtship and marriage with someone who has been accepted as an unbaptized publisher? No, that is not wise, because of the counsel Paul gave regarding Christian widows: “She is free to be married to whom she wants, only in the Lord” (1 Corinthians 7:39). To “marry in the Lord” means to marry someone who has demonstrated that he is truly a believer, a dedicated “slave of God and of the Lord Jesus Christ” (James 1:1); a person becomes such when he dedicates himself to God, offers himself for baptism, and becomes an ordained minister (Matthew 16:24). A Bible student has not yet dedicated himself to Jehovah and committed himself to a life of service; he needs to complete the major changes involved in becoming a dedicated, baptized Christian before contemplating another major life change, such as marriage. While an unbaptized publisher is not an unbeliever, he cannot be spoken of as being “in the Lord.” When both prospective mates have dedicated themselves to Jehovah, their commitment to each other in marriage has a solid spiritual foundation (Psalm 18:25).',
      scriptures: ['2 Corinthians 6:14', '1 Corinthians 6:6', '2 Corinthians 4:4', '1 Corinthians 7:39', 'Acts 10:2', 'James 1:1']
    },
    {
      id: 'org-pray-expelled', topic: 'org', src: 'qfr-pray-expelled',
      stem: 'Does God’s direction recorded at Jeremiah 7:16 mean that Christians would not pray about someone who has been expelled from the congregation as an unrepentant sinner?',
      options: [
        'No — the congregation should pray publicly for every expelled person at its meetings.',
        'No — not all expelled ones have committed a sin that incurs death; pray only in private.',
        'No — Christians should pray that Jehovah will reverse His judgment on the expelled one.',
        'Yes — Christians should never pray about anyone who has been expelled from the congregation.',
        'Yes — it is a sin to pray even privately for someone who has been disfellowshipped.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “Does Jeremiah 7:16 mean that Christians would not pray about someone expelled from the congregation?” (December 1, 2001, pp. 30-31) says that Jehovah’s direction at Jeremiah 7:16 forbade Jeremiah to pray for the Israelites because of their flagrant transgressions of his Law; they were stealing, murdering, committing adultery, swearing falsely, making sacrificial smoke to Baal and walking after other gods, so it would have been out of place for Jeremiah, or anyone else, to pray for Jehovah to reverse His judgment (Jeremiah 7:9, 15). In line with this, John wrote that God hears us when we ask according to his will, but that there is a sin that incurs death, and “it is concerning that sin that I do not tell him to make request” (1 John 5:14, 16); Jesus also spoke of sin that “will not be forgiven” (Matthew 12:31, 32). Does this mean that all who are expelled from the Christian congregation for sinning unrepentantly have committed sins that “incur death” and thus should not be prayed about? Not necessarily, because in some instances such transgressions are not sins that incur death; in fact, it is difficult to tell if they are. A typical example is King Manasseh of Judah, who erected altars to false gods, offered up his own sons in sacrifice, practiced spiritism, and put a carved image in Jehovah’s temple (2 Kings 21:1-9; 2 Chronicles 33:1-11). Were Manasseh’s sins the kind that incur death? Apparently not, for “as soon as it caused him distress, he softened the face of Jehovah his God and kept humbling himself greatly,” and Jehovah heard his request for favor and restored him to Jerusalem (2 Chronicles 33:12, 13). Thus, we should not jump to the conclusion that a person must be guilty of sin that incurs death solely because he is expelled from the congregation. It may take time for the true heart condition of the individual to be revealed; one of the purposes of disfellowshipping is to cause the sinner to wake up and hopefully to repent. Those close to him, such as a marriage mate or family members, may observe changes and may be moved to pray that he may draw strength from God’s inspired Word and that Jehovah will act toward the sinner in harmony with His will (Psalm 44:21; Ecclesiastes 12:14). While some may be in a position to observe sufficient evidence to believe that the sinner has repented, this may not be the case with the congregation in general; they would be puzzled, troubled, even stumbled if they were to hear someone praying publicly about the erring one. For this reason, those who feel moved to pray about the sinner should do so only in private, leaving any further development in the matter in the hands of the responsible elders in the congregation.',
      scriptures: ['Jeremiah 7:16', 'Jeremiah 7:9, 15', '1 John 5:14, 16', 'Matthew 12:31, 32', '2 Chronicles 33:12, 13']
    },
    {
      id: 'kingdom-144000-literal', topic: 'kingdom', src: 'qfr-144000',
      stem: 'Why do Jehovah’s Witnesses take the number 144,000 mentioned in the book of Revelation literally and not symbolically?',
      options: [
        'Because every number in the book of Revelation is to be taken literally, without exception.',
        'Because the 144,000 are the literal descendants of the twelve tribes of Israel in the first century.',
        'Because the context contrasts a definite number with a great crowd that no man can number.',
        'Because the number 144,000 is the total number of people who will ever be saved by God.',
        'Because the Bible says that no symbolic number can appear in the book of Revelation.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Why do Jehovah’s Witnesses take the number 144,000 literally and not symbolically?” (September 1, 2004, pp. 30-31) says that “those who were sealed” refers to a group of individuals who are chosen from among mankind to rule with Christ in heaven over the coming Paradise earth (2 Corinthians 1:21, 22; Revelation 5:9, 10; 20:6). Their number, 144,000, is understood literally for several reasons. One is found in the immediate context of Revelation 7:4. After John was told in vision about this group, he was shown another group: “a great crowd, which no man was able to number, out of all nations and tribes and peoples and tongues,” who will survive the coming great tribulation (Revelation 7:9, 14). John draws a contrast between verses 4 and 9: the first group has a definite number, while the second is without a definite number. If the number 144,000 were symbolic and referred to a group that is actually numberless, the force of that contrast would be lost. Various Bible scholars reached the same conclusion. Some argue that since Revelation contains highly symbolic language, all numbers found in this book must be symbolic (Revelation 1:1, 4; 2:10). That conclusion is clearly not correct. Granted, Revelation contains numerous symbolic numbers, but it also includes literal numbers; for instance, John speaks of “the twelve names of the twelve apostles of the Lamb” (Revelation 21:14), and of “the thousand years” of Christ’s reign (Revelation 20:3, 5-7). Whether a number in Revelation is to be taken literally or symbolically depends on its background and setting. The conclusion that the number 144,000 is literal also harmonizes with other Bible passages. The 144,000 are described as those who “were bought from among mankind as firstfruits” (Revelation 14:1, 4); the expression “firstfruits” refers to a small representative selection. Jesus also called those who will rule with him a “little flock” (Luke 12:32; 22:29). So the number refers to those who will rule in heaven with Christ over a paradise earth, which will be filled with a large and undetermined number of happy people who worship Jehovah (Psalm 37:29).',
      scriptures: ['Revelation 7:4', 'Revelation 7:9, 14', 'Revelation 14:1, 4', 'Luke 12:32', 'Revelation 21:14', 'Psalm 37:29']
    },
    {
      id: 'kingdom-harmagedon', topic: 'kingdom', src: 'qfr-harmagedon',
      stem: 'What is “the war of God the Almighty” at Har–Magedon, and what will be the outcome? (Revelation 16:14, 16)',
      options: [
        'It is a literal battle to be fought on a mountain called Megiddo in the Middle East.',
        'It is a spiritual struggle within the Christian congregation that is going on at the present time in the world.',
        'It is the future earth-wide battle in which Jesus Christ destroys God’s enemies; the place is not literal.',
        'It is a war between the nations that will take place at the end of the Thousand Year Reign.',
        'It is the name of the place where the kings of the earth will gather to fight the great crowd.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “What is ‘the war of God the Almighty’ at Har–Magedon, and what will be the outcome?” (February 1, 2007, p. 31) says that, simply stated, the war of Har–Magedon is the future earth-wide battle in which Jehovah’s appointed King, Jesus Christ, will destroy God’s enemies. The Bible explains that these enemies, “the kings of the entire inhabited earth,” are mobilized by “expressions inspired by demons” and are gathered together “to the war of the great day of God the Almighty . . . to the place that is called in Hebrew Har–Magedon” (Revelation 16:14, 16). The place where the warring parties gather is not literal. The name Har–Magedon, rendered “Armageddon” in some Bible translations, means “Mountain of Megiddo”; there has never been a mountain that bears that name. Furthermore, “the kings of the earth and their armies” could not literally gather in one place (Revelation 19:19). Rather, “the place” refers to the condition or situation into which earth’s political rulers and their supporters are led — one of opposition to Jehovah and to “the armies that were in heaven” under the military command of the “King of kings and Lord of lords,” Jesus Christ (Revelation 19:14, 16). The term is related to the ancient Israelite city of Megiddo, which dominated major trade and military routes and was the site of decisive battles: “by the waters of Megiddo” Judge Barak defeated the Canaanite army led by General Sisera (Judges 4:12-24; 5:19, 20), and in that vicinity Judge Gideon routed the Midianites (Judges 7:1-22). By linking Megiddo to the coming war, the Bible assures us that God, through his Son, will completely conquer all opposing forces. What will be the outcome? The war of Har–Magedon will rid the earth of all corruption and wickedness and will open the way for the most glorious era in all human history (Revelation 21:1-4). Under the loving oversight of God’s Kingdom, the earth will be transformed into a paradise in which righteous ones will live forever (Psalm 37:29).',
      scriptures: ['Revelation 16:14, 16', 'Revelation 19:14, 16', 'Judges 4:12-24', 'Judges 7:1-22', 'Revelation 21:1-4', 'Psalm 37:29']
    },
    {
      id: 'life-sand-of-sea', topic: 'life', src: 'qfr-sand-of-sea',
      stem: 'Should we conclude from Revelation 20:8 that there will be a vast number of people misled by Satan at the final test?',
      options: [
        'Yes — the expression always means an innumerable, astronomical number of people.',
        'No — the expression means only a small number, a few thousand people at the most.',
        'Yes — the number will be equal to the number of the stars that are in the heavens.',
        'No — the expression often means a number that is unknown but sizable, not immense.',
        'No — it means that no one at all will follow Satan when he makes his final assault on God’s people.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “Does Revelation 20:8 imply that a vast number will be misled by Satan at the final test?” (December 1, 2002, p. 29) says that Revelation 20:8 describes the final assault by Satan on the people living on earth at the end of the thousand-year rule of the Messianic Kingdom: “He will go out to mislead those nations in the four corners of the earth, Gog and Magog, to gather them together for the war. The number of these is as the sand of the sea.” In spite of advances in scientific methods and instrumentation, “the sand of the sea” remains an unknown quantity or number. But does it imply an immense, overwhelming, even astronomical number, or is it simply one that is unknown yet substantial? In the Bible, the expression is used in a number of ways. At Genesis 41:49, Joseph piled up grain “like the sand of the sea, until finally they gave up counting it, because it was without number”; the emphasis is on its being uncountable. Likewise, Jehovah stated that just as the army of the heavens cannot be counted, neither the sand of the sea be measured, so he would multiply the seed of David (Jeremiah 33:22). Often the expression refers to something of a substantial and impressive quantity: the Philistine army was “like the grains of sand that are upon the seashore for multitude” (1 Samuel 13:5, 6; Judges 7:12), and God gave Solomon wisdom “like the sand that is upon the seashore” (1 Kings 4:29). Though what was spoken of was substantial, it was still finite. The expression can also stand for an unknown number without suggesting its being immense: Jehovah told Abraham that he would multiply his seed “like the stars of the heavens and like the grains of sand that are on the seashore” (Genesis 22:17), and to Jacob he used the expression “the dust particles of the earth” (Genesis 28:14; 32:12). As matters turned out, aside from Jesus Christ, Abraham’s “seed” numbers 144,000, which Jesus called the “little flock” (Luke 12:32; Galatians 3:16, 29; Revelation 7:4; 14:1, 3). So the expression does not always mean an infinite, astronomical number, nor is it always used to describe something immense or overwhelming in size; often it represents a number unknown but sizable. Thus, it is reasonable to believe that the rebellious crowd supporting Satan in his final assault on God’s people will be, not vast, or immense, but substantial and large enough to pose a threat. The number remains unknown for now.',
      scriptures: ['Revelation 20:8', 'Genesis 41:49', 'Jeremiah 33:22', '1 Samuel 13:5, 6', 'Genesis 22:17', 'Galatians 3:16, 29']
    },
    {
      id: 'kingdom-come-to-earth', topic: 'kingdom', src: 'qfr-kingdom-come',
      stem: 'We sometimes hear brothers speak of or pray for God’s Kingdom to come to the earth. Is this a correct expression?',
      options: [
        'Strictly speaking, no — the Kingdom is heavenly and will never be transferred to the earth.',
        'Yes — the Kingdom was established on the earth in the year 1914 and rules from Jerusalem.',
        'No — the Kingdom is not a government at all, but only the rule of God in the hearts of people.',
        'Yes — the Kingdom will literally move from heaven to the earth after the battle of Armageddon.',
        'No — Christians should no longer pray, “Let your kingdom come,” since the Kingdom is already here.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “Is it correct to speak of or pray for God’s Kingdom to come to the earth?” (June 1, 1996, p. 31) says that strictly speaking, it is not a Scriptural way of expressing things. God’s Kingdom is heavenly. Thus Paul could write: “The Lord will deliver me from every wicked work and will save me for his heavenly kingdom” (2 Timothy 4:18; Matthew 13:44; 1 Corinthians 15:50). The Kingdom was established in heaven in 1914, and it will never be transferred to the restored earthly Paradise or elsewhere. Jesus Christ is King of the Kingdom; as King, he has authority over the angels, so his proper place of rulership is at God’s right hand in the heavens. Anointed Christians join him as kings and priests in heaven (Ephesians 1:19-21; Revelation 5:9, 10; Revelation 20:6). Does this mean that we should no longer express to God the petitions found in the Lord’s Prayer, “Let your kingdom come. Let your will take place, as in heaven, also upon earth”? (Matthew 6:10). On the contrary, that prayer is proper and is still full of meaning. God’s Kingdom will yet act in a decisive way toward this earth, and this is what we have in mind when we pray and use expressions similar to the wording of the Lord’s Prayer. For example, Daniel 2:44 foretells that the Kingdom will “come” to destroy all the nations and will take over the rulership of this earth. Revelation 21:2 speaks of New Jerusalem coming down out of heaven; New Jerusalem is made up of the 144,000 anointed Christians who will be the bride of Christ, and they are joint heirs with Jesus in the Kingdom. So Revelation 21:2 describes their turning attention to the earth, with great blessings resulting to faithful mankind (Revelation 21:3, 4). Until these and other wonderful prophecies are fulfilled, it will continue to be proper to pray to Jehovah God in line with Jesus’ words, “Let your kingdom come.” But we should bear in mind that the Kingdom will not come to the planet Earth in a literal sense. The Kingdom government resides in heaven, not on earth.',
      scriptures: ['2 Timothy 4:18', 'Matthew 6:10', 'Daniel 2:44', 'Revelation 21:2', 'Revelation 21:3, 4', 'Revelation 20:6']
    },
    {
      id: 'kingdom-flesh-saved', topic: 'kingdom', src: 'qfr-flesh-saved',
      stem: 'Does Jesus’ promise that “flesh” will be saved (Matthew 24:22) mean that after the first phase of the great tribulation many new ones will come over to God’s side?',
      options: [
        'Yes — a great crowd of new converts will join the congregation after the great tribulation starts.',
        'Yes — the Bible says that most of mankind will accept the truth during the great tribulation.',
        'No — no one can be saved at all during the great tribulation, whoever they may be.',
        'No — that was not the point; Jesus did not say that people would wake up and become disciples.',
        'No — the words apply only to the Jews who lived in the first century and to nobody else.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “Does Matthew 24:22 mean that many new ones will come over to God’s side during the great tribulation?” (February 15, 1997, p. 29) says that was not the point being made. Jesus’ words at Matthew 24:22 will primarily be fulfilled in the future by a salvation through the first part of the coming great tribulation, the attack on religion. The same Questions From Readers article had said, in effect, that the “flesh” — both the anointed remnant and the great crowd — would already have been saved when Babylon the Great goes down swiftly and completely in the first part of the tribulation. Such faithful ones will be in no danger when Jesus and his heavenly army act in the final part of the tribulation. As to whether any new ones may be able to learn the truth and come over to God’s side after the great tribulation begins, note Jesus’ words at Matthew 24:29-31. After the outbreak of the tribulation, the sign of the Son of man will appear; Jesus said that all the tribes of the earth will beat themselves and lament. He did not say anything about people waking up to the situation, repenting, taking God’s side, and becoming true disciples. Similarly, in the parable of the sheep and the goats, the Son of man appears and judicially separates people on the basis of what they had done or not done in the past; Jesus said nothing about people who long displayed goatlike attributes suddenly turning around and becoming like sheep (Matthew 25:31-46). He comes to judge on the basis of what people had already proved to be. But, again, there is no reason to be dogmatic on this point. God’s people, both of the anointed and of the great crowd, know what they have to do now — preach and make disciples (Matthew 28:19, 20; Mark 13:10). Right now is the period to take to heart the exhortation: “Look! Now is the especially acceptable time. Look! Now is the day of salvation” (2 Corinthians 6:1, 2).',
      scriptures: ['Matthew 24:22', 'Matthew 24:29-31', 'Matthew 25:31-46', 'Matthew 28:19, 20', '2 Corinthians 6:1, 2']
    },
    {
      id: 'jesus-no-man-ascended', topic: 'jesus', src: 'qfr-no-man-ascended',
      stem: 'What did Jesus mean when he told Nicodemus: “No man has ascended into heaven but he that descended from heaven, the Son of man”? (John 3:13)',
      options: [
        'No one had been in heaven to explain heavenly things; Jesus could, because he came from heaven.',
        'Jesus meant that he had already ascended to heaven and had come back down again to the earth.',
        'No human will ever ascend to heaven, because the way into heaven has never been opened to any of them.',
        'No one has ever seen heaven, so no one can know anything at all about what happens there.',
        'No one can enter heaven without first being born again as a spirit creature in the flesh.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “What did Jesus mean when he said: ‘No man has ascended into heaven’?” (June 15, 2006, p. 30) says that when Jesus spoke the words recorded at John 3:13, he was then on earth and had not yet ascended to heaven; but what we know about Jesus and the context of his words can help us to grasp his point. Jesus “descended from heaven” in that he had previously lived in the spirit realm with his Father, but at the appointed time his life was transferred to the womb of Mary, leading to Jesus’ birth as a human (Luke 1:30-35; Galatians 4:4; Hebrews 2:9, 14, 17). After his death, he would be resurrected as a spirit creature and return to be with Jehovah, so shortly before he was put to death he could pray: “Father, glorify me alongside yourself with the glory that I had alongside you before the world was” (John 17:5; Romans 6:4, 9; Hebrews 9:24; 1 Peter 3:18). When Jesus spoke to Nicodemus, no other human had died and ascended to the spirit realm. Peter explained that even faithful King David had died and was still in his tomb; David did not ascend into heaven (Acts 2:29, 34). There was a reason why those who died before Jesus, such as David, John the Baptist, and other men of faith, did not go to heaven: they died before Jesus inaugurated the way or possibility for humans to be resurrected to heavenly life (Hebrews 6:19, 20; 9:24; 10:19, 20). So what did Jesus mean? Consider the context. Jesus told Nicodemus: “Unless anyone is born again, he cannot see the kingdom of God” (John 3:3). Nicodemus did not comprehend this divine teaching. Was there any way that he could learn about it? Not from a human standpoint; no man could instruct him about it because no one had been in heaven and thus in a position to explain anything about getting into the Kingdom. The only exception was Jesus. He could teach Nicodemus and others because he had descended from heaven and was qualified to instruct people about such things. This illustrates a valuable point about studying God’s Word: it is not reasonable to stumble over a passage just because it seems hard to understand; what the Bible says in one place must be viewed in the light of other passages, and often the context can help us to find the reasonable, logical meaning of a puzzling text.',
      scriptures: ['John 3:13', 'John 3:3', 'John 17:5', 'Acts 2:29, 34', 'Hebrews 6:19, 20', '1 Peter 3:18']
    },
    {
      id: 'life-never-die', topic: 'life', src: 'qfr-never-die',
      stem: 'Why did Jesus promise that those putting faith in him “would never die at all,” when in fact all his listeners did die? (John 11:25, 26)',
      options: [
        'He meant that his listeners would never experience physical death at all, although in fact they did die.',
        'He meant that the apostles would be taken to heaven without dying, as Enoch and Elijah were.',
        'He meant that all Christians would be alive when the end comes, without any exception at all.',
        'He meant that the dead would continue living as spirits in another realm after they died.',
        'He meant that faith in him leads to life; the dead will be resurrected, and some will not die.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “Why did Jesus promise that those putting faith in him ‘would never die at all’?” (January 15, 1989, p. 31) says that when Jesus spoke about not dying, or of living forever, he clearly did not mean that his listeners back then would never experience human death. The basic point he was making was that faith in him could lead to everlasting life. He called himself “the bread of life” and said that anyone eating of this bread would live forever (John 6:48-51); but the context shows that he had just said that he should lose nothing out of all that the Father had given him “but that I should resurrect it at the last day” (John 6:39-44), and later he added: “He that feeds on my flesh and drinks my blood has everlasting life, and I shall resurrect him at the last day” (John 6:54). Hence, his promise of living forever could not justifiably be understood to mean that his listeners would never experience death. It is similar with his promise to Martha: “I am the resurrection and the life. He that exercises faith in me, even though he dies, will come to life; and everyone that is living and exercises faith in me will never die at all” (John 11:25, 26). Jesus obviously did not mean that the faithful apostles, for example, would never die as did other humans; within a year they would be anointed with holy spirit and given the hope of reigning as kings in heaven, and to receive that reward they would have to die as humans (Romans 8:14-23; 1 Corinthians 15:36-50). His promise will be fulfilled toward devoted servants of God who have lived and died before the time when everlasting life begins to be provided; such faithful ones are in line for a future resurrection, and by remaining faithful after they are raised, they will never experience “the second death,” eternal death (Revelation 20:15; 21:8; John 8:51). But Bible prophecy indicates that we today have a special opportunity: living in the conclusion of the system of things, we may survive the coming great tribulation and pass right on into the new world. Such ones who have the hope of everlasting life on a paradise earth and who maintain their loyalty to God will not have to experience human death at all; surviving the great tribulation, they will be guided “to fountains of waters of life” (Revelation 7:9-17).',
      scriptures: ['John 11:25, 26', 'John 6:39-44', 'John 6:54', 'Romans 8:14-23', 'Revelation 20:15', 'Revelation 7:9-17']
    },
    {
      id: 'spirit-peters-angel', topic: 'spirit', src: 'qfr-peters-angel',
      stem: 'Upon hearing that the imprisoned Peter was at the door, why did the disciples say: “It is his angel”? (Acts 12:15)',
      options: [
        'They believed that Peter had died and that his disembodied spirit was at the gate.',
        'They knew that Peter had been killed and that his ghost had returned to warn them.',
        'They may have assumed that an angelic messenger representing Peter stood at the gate.',
        'They were referring to Peter’s guardian angel, whom the Bible says each Christian has.',
        'They were speaking symbolically about the angel who had delivered Peter from the prison.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Why did the disciples say, ‘It is his angel,’ when Peter was at the door?” (June 1, 2005, p. 31) says that the disciples may erroneously have assumed that an angelic messenger representing Peter stood at the gate. Peter had been arrested by Herod, who had put James to death, so the disciples had good reason to believe that Peter would meet a similar end; bound by chains, he was guarded by four shifts of four soldiers each. Then one night he was miraculously freed and led out of the prison by an angel (Acts 12:1-11). Peter went to the house of Mary the mother of John Mark, where a number of the disciples were gathered; when he knocked on the door of the gateway, a servant girl named Rhoda went to answer, recognized Peter’s voice, and ran to tell the others without even letting him in. At first the disciples could not believe that Peter was at the gate; instead, they erroneously assumed: “It is his angel” (Acts 12:12-15). Did the disciples believe that Peter had already been put to death and that his disembodied spirit was at the gate? This could hardly be the case, for Jesus’ followers knew the Scriptural truth about the dead — that they are “conscious of nothing at all” (Ecclesiastes 9:5, 10). Jesus’ disciples knew that throughout history angels rendered personal assistance to God’s people; Jacob spoke of “the angel who has been recovering me from all calamity” (Genesis 48:16), and Jesus said that the little ones’ angels in heaven always behold the face of his Father (Matthew 18:10). Young’s Literal Translation renders the word for “angel” as “messenger.” It appears that there was a belief among some Jews that each servant of God had his own angel — in effect, a “guardian angel.” Of course, this view is not directly taught in God’s Word. Still, it is possible that when the disciples said, “It is his angel,” they were assuming that an angelic messenger representing Peter stood at the gate.',
      scriptures: ['Acts 12:1-11', 'Acts 12:12-15', 'Ecclesiastes 9:5, 10', 'Genesis 48:16', 'Matthew 18:10']
    },
    {
      id: 'bible-new-heavens', topic: 'bible', src: 'qfr-new-heavens',
      stem: 'Why does the New World Translation at 2 Peter 3:13 speak of “new heavens” (plural) and a new earth, whereas Revelation 21:1 foretells “a new heaven” (singular) and a new earth?',
      options: [
        'The difference shows that Peter and John were describing two different future worlds.',
        'Peter was speaking of a literal new sky, while John was speaking of the new government in heaven.',
        'The plural shows that there are two heavens, one for the anointed and one for the angels.',
        'The singular in Revelation shows that only the earth will be made new, and not the heavens.',
        'It is a grammatical detail of the original languages; there is no difference in meaning.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “Why does 2 Peter 3:13 speak of ‘new heavens’ whereas Revelation 21:1 says ‘a new heaven’?” (June 15, 2001, p. 31) says that this is basically a grammatical detail involving the original languages; it does not seem to have any special significance as far as the meaning is concerned. In the Hebrew Scriptures, the word rendered “heaven(s)” is always plural; its plurality appears to reflect the idea of “a whole composed of innumerable separate parts or points,” which is understandable since the physical heavens extend far from the earth in all directions and include billions of stars. When the word is preceded by the definite article, the New World Translation almost invariably renders it “heavens,” as at Isaiah 66:22; without the definite article it can be rendered by the singular (“heaven,” as at Genesis 1:8; 14:19, 22; Psalm 69:34) or the plural (“heavens,” as at Genesis 49:25; Judges 5:4; Job 9:8; Isaiah 65:17). At both Isaiah 65:17 and 66:22, the Hebrew word for heavens is in the plural form, and the consistent rendering chosen is “new heavens and a new earth.” The Greek word for “heaven” also has a plural form; interestingly, the translators of the Greek Septuagint employed the singular form at both Isaiah 65:17 and 66:22. At 2 Peter 3:13, the apostle used the Greek plural; just before that, he spoke of the present wicked “heavens,” using the plural (2 Peter 3:7, 10, 12), so he was consistent. Moreover, he seems to have been quoting from the original of Isaiah 65:17, where the Hebrew is in the plural, just as at 2 Peter 2:22 he quoted from the Hebrew text of Proverbs 26:11. In slight contrast, at Revelation 21:1 the apostle John evidently drew on the rendering of Isaiah 65:17 in the Septuagint, which contained the Greek word for “heaven” in the singular form. These are grammatical details related to translation; there does not appear to be any difference in meaning whether one reads of, or speaks of, “new heavens” or “new heaven.”',
      scriptures: ['2 Peter 3:13', 'Revelation 21:1', 'Isaiah 65:17', 'Isaiah 66:22', '2 Peter 3:7, 10, 12']
    },
    {
      id: 'jesus-proverbs8', topic: 'jesus', src: 'qfr-proverbs8',
      stem: 'How do we know that the description of wisdom at Proverbs 8:22-31 applies to Jesus Christ in his prehuman existence?',
      options: [
        'It applies to the holy spirit, which was produced as the beginning of Jehovah’s way long ago.',
        'It is only a figure of speech for Jehovah’s own wisdom, which was never created or brought forth.',
        'It applies to the nation of Israel, which was produced as the beginning of Jehovah’s way.',
        'It applies to the written Word of God, which was produced before the mountains were settled.',
        'The wisdom described was created, speaks and acts as a person, and was beside God as a worker.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “How do we know that Proverbs 8:22-31 applies to Jesus in his prehuman existence?” (August 1, 2006, p. 31) says that the passage at Proverbs 8:22-31 cannot be speaking merely about divine wisdom or wisdom in the abstract. Why not? Because the wisdom that is here described was “produced,” or created, as the beginning of Jehovah’s way. Jehovah God has always existed and has always been wise (Psalm 90:1, 2); his wisdom had no beginning; it was neither created nor produced, and it was not “brought forth as with labor pains.” Furthermore, this wisdom is said to speak and act, representing a person (Proverbs 8:1). The book of Proverbs says that long ago wisdom was beside Jehovah, the Creator, as “a master worker.” That certainly applies to Jesus. Long before he came to earth, Jesus worked so closely with Jehovah that God’s Word says: “He is before all other things and by means of him all other things were made to exist” (Colossians 1:17; Revelation 3:14). Depicting the Son of God as wisdom is appropriate, since he was the One who revealed Jehovah’s wise purposes and decrees. During his prehuman existence, Jesus was God’s Word, or Spokesman (John 1:1). He is described as being “the power of God and the wisdom of God” (1 Corinthians 1:24, 30). What a beautiful description of the Son of God, whose fondness for mankind moved him to give his life as a ransom in their behalf (John 3:16).',
      scriptures: ['Proverbs 8:22-31', 'Psalm 90:1, 2', 'Colossians 1:17', 'Revelation 3:14', 'John 1:1', '1 Corinthians 1:24, 30']
    },
    {
      id: 'life-wolf-lamb', topic: 'life', src: 'qfr-wolf-lamb',
      stem: 'Why does Isaiah 11:6 say that “the wolf will actually reside for a while with the male lamb”? Will such peace not be permanent?',
      options: [
        'The animals will be at peace only when a little boy is present to lead them, as the verse says.',
        'The peace between the animals will last only a short time, and then the wolf will attack the lamb.',
        'The prophecy describes a temporary truce that will end when the Thousand Year Reign of Christ comes to an end.',
        'The wolf will live with the lamb permanently, as if it were a member of the same family.',
        'The peace will be permanent, but the animals will not be together constantly; the word means to sojourn.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “Why does Isaiah 11:6 say that the wolf will reside ‘for a while’ with the male lamb?” (September 15, 1991, p. 31) says that the refreshing peace in the animal creation prophesied at Isaiah 11:6-9 will be permanent. But a careful rendering of Isaiah 11:6 makes it clear that such animals will not be together constantly. The New World Translation reads: “The wolf will actually reside for a while with the male lamb, and with the kid the leopard itself will lie down, and the calf and the maned young lion and the well-fed animal all together; and a mere little boy will be leader over them.” Many Bible versions read something like: “The wolf also shall dwell with the lamb.” Such renderings might convey an image of a wolf and a lamb being continual companions, as if in a new family or living arrangement. However, the Hebrew word translated “dwell” or “live” means “to sojourn, to dwell for a time, to live as not at home, i.e. as a stranger, foreigner, guest,” according to lexicographer William Gesenius; the lexicon by Brown, Driver, and Briggs gives the meaning “sojourn, dwell for a (definite or indefinite) time, dwell as a new-comer . . . without original rights.” God used this word in telling Abraham to “reside as an alien” in Canaan; the patriarch would not own the land, but he could be a protected resident there (Genesis 26:3; Exodus 6:2-4; Hebrews 11:9, 13). Likewise, Jacob said that he was residing as an alien in the area of Haran, for he would return to Canaan (Genesis 29:4; 32:4). In the Paradise that God will soon establish, animals and humans will be at peace; the lamb will be at no risk to be with a wolf or a calf with a leopard. As if to show the contrast with the present, the language even allows for the idea that the wolf would be a resident protected by the lamb (Isaiah 35:9; Isaiah 65:25). Yet such animals might still have distinct habitats. Some animals are suited to the forests, others to the plains, still others to the coastal regions or mountains. Even at the time of the original Paradise, God spoke of domestic animals and wild beasts (Genesis 1:24); the wild beast, though not ferocious, apparently preferred to live away from mankind. So, as Isaiah’s prophecy foretells, the wolf will “reside for a while with the male lamb,” but it will not continuously be around such domestic animals.',
      scriptures: ['Isaiah 11:6-9', 'Genesis 26:3', 'Genesis 29:4', 'Isaiah 35:9', 'Isaiah 65:25', 'Genesis 1:24']
    },
    {
      id: 'living-not-peace', topic: 'living', src: 'qfr-not-peace',
      stem: 'What did Jesus mean when he said: “Do not think I came to bring peace to the earth; I came to bring, not peace, but a sword”? (Matthew 10:34, 35)',
      options: [
        'His teachings would cause divisions in some families; our love for God must come first.',
        'He meant that his followers should take up literal swords and fight against their relatives.',
        'He meant that Christians should no longer try to be peaceable with other people at all.',
        'He meant that he had come to start a war against the Roman Empire and its army.',
        'He meant that family ties would be broken only after his return in glory in the future.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “What did Jesus mean when he said: ‘Do not think I came to bring peace’?” (July 2022, p. 31) notes that Jesus’ ministry was a message of peace, yet he warned that his teaching would act like a sword within some households. Anyone deciding to become his disciple and be baptized needed to be aware of the consequences, because relatives might oppose the step, and holding on to his teaching in that situation could be hard. The counsel to be peaceable with all (Romans 12:18) is not set aside; the division arises when one family member accepts what Jesus taught while the others reject or resist it. In that case the members of the household become the new disciple’s “enemies” in the sense of Matthew 10:36. The situation can become a test of where our affection really lies — for example, when relatives who do not share our faith press us to join in a religious holiday. Jesus’ statement at Matthew 10:37 does not require his followers to love their parents less; it puts love for God in first place while love for family continues. Opposition from relatives can be very painful, but Jesus’ words at Matthew 10:38 show that such hostility is part of the suffering his disciples accept willingly. The same article encourages disciples to keep conducting themselves well, since that may soften the opposition and move the relatives to examine the Bible’s message for themselves (1 Peter 3:1, 2). The words of Matthew 10:34, 35 are the ones being explained.',
      scriptures: ['Matthew 10:34, 35', 'Matthew 10:36', 'Matthew 10:37', 'Matthew 10:38', 'Romans 12:18', '1 Peter 3:1, 2']
    },
    {
      id: 'jesus-psalm22', topic: 'jesus', src: 'qfr-psalm22',
      stem: 'Why did Jesus, just before his death, quote David’s words found at Psalm 22:1: “My God, my God, why have you forsaken me?”',
      options: [
        'He was disappointed in Jehovah and had a momentary lack of faith, as the psalm shows.',
        'We cannot be dogmatic; he may have drawn attention to the whole psalm and to his innocence.',
        'He was saying that Jehovah had abandoned him and that he would no longer be resurrected at all.',
        'He was predicting that David would be forsaken by Jehovah many years after his death.',
        'He was asking the crowd to recite the rest of the psalm for him on the stake.'
      ],
      answer: 1,
      why: 'The words of Psalm 22:1 appear on Jesus’ lips at Matthew 27:46 and Mark 15:34. The Watchtower’s Questions From Readers article “Why did Jesus just before his death quote David’s words found at Psalm 22:1?” (April 2021, pp. 30-31) cautions against reading the quotation as a sign of disappointment or of a brief loss of faith on Jesus’ part. He knew why he had to die and was willing to go through with it (Matthew 16:21; Matthew 20:28). He also understood that Jehovah would withdraw the protection He had given him (Job 1:10), so that Jesus could demonstrate his loyalty under the worst possible circumstances (Mark 14:35, 36). The same article does not try to settle the matter dogmatically; it lists several possible explanations. One is that Jesus was stressing that his death had to be accomplished without divine intervention, as a full human paying the ransom. Another is that he wanted his hearers to recall the entire psalm, which many Jews knew by heart; it contains a number of details that were fulfilled in his death and ends with Jehovah’s kingship reaching to the ends of the earth (Psalm 22:27-31). A third is that the words highlighted his innocence, since the trial that condemned him for blasphemy was held in haste late at night and did not meet the legal standards of the day. A fourth is that he was reminding his followers that David’s suffering did not mean that David had lost God’s approval; the psalm goes on to express confidence in Jehovah. A fifth is that he was giving voice to the anguish of being without God’s protection for the first time in his life, something that became necessary only after the first rebellion. A sixth is that he was helping his disciples to see why he had to die in that way, so that they would not stumble over a criminal’s death but recognize him as the Savior. Whatever his reason, he knew he was doing Jehovah’s will, and shortly afterward he said that it was accomplished (Luke 24:44).',
      scriptures: ['Psalm 22:1', 'Matthew 27:46', 'Mark 15:34', 'Matthew 16:21', 'Matthew 20:28', 'Job 1:10', 'Mark 14:35, 36', 'Psalm 22:27-31', 'Luke 24:44']
    },
    {
      id: 'living-lend', topic: 'living', src: 'qfr-lend',
      stem: 'When Jesus instructed his followers “to lend without interest, not hoping for anything back,” did he mean that they should not ask back even the principal? (Luke 6:35)',
      options: [
        'Yes — a Christian who lends money must never expect to receive the principal back.',
        'Yes — Christians should give loans only as gifts and never ask for any repayment.',
        'No — an interest-free loan may be made with a view to full repayment; a gift is also loving.',
        'No — Christians may charge interest to fellow believers, as the Mosaic Law allowed it.',
        'No — the words apply only to the Israelites who were under the Mosaic Law, and not to Christians today.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Did Jesus mean that his followers should not ask back even the principal of a loan?” (October 15, 2004, p. 29) sets Luke 6:35 against the background of the Mosaic Law, which required Israelites to lend to fellow Israelites who had fallen into poverty, without charging interest (Exodus 22:25; Leviticus 25:35-37). Such loans were acts of relief, not business transactions, and the lender was entitled to recover the principal, sometimes taking a pledge as security (Deuteronomy 15:7, 8). Jesus went further by saying that the helper should not count on getting anything back. Christians too can suffer financial hardship. When a brother is in dire need through no fault of his own, love moves others to help; a gift may be appropriate even if it is smaller than a loan would have been. The same article recalls the famine relief carried from Asia Minor to Judea in the first century, and notes that relief sent to needy brothers today also gives a good witness. The attitude of the one asking for help matters; Paul said that a person who does not want to work should not eat (2 Thessalonians 3:10). Where the need is temporary, an interest-free loan with full repayment in view is not contrary to Jesus’ words; the terms should be put in writing, and the borrower should do his best to repay. A lender or giver must also consider his own household, since caring for one’s family is a Scriptural obligation (1 Timothy 5:8).',
      scriptures: ['Luke 6:35', 'Exodus 22:25', 'Leviticus 25:35-37', 'Deuteronomy 15:7, 8', '2 Thessalonians 3:10', '1 Timothy 5:8']
    },
    {
      id: 'kingdom-narrow-door', topic: 'kingdom', src: 'qfr-narrow-door',
      stem: 'Jesus urged: “Exert yourselves vigorously to get in through the narrow door, because many will seek to get in but will not be able.” (Luke 13:24) What did he mean, and how does it apply today?',
      options: [
        'He meant that only a limited number of people can be saved, so most will never gain life.',
        'He meant that God puts obstacles in the way of those who want to enter the Kingdom.',
        'He meant that Christians should wait until the end comes before they start to serve God.',
        'The “many” were Jews who wanted God’s favor on their own terms; today we must give our all.',
        'He meant that the door is closed to all who do not expect to go to heaven in the future kingdom.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “What did Jesus mean by ‘exert yourselves vigorously to get in through the narrow door’?” (June 15, 1998, pp. 30-31) works from the setting of the words. About six months before his death, Jesus was in Jerusalem at the time of the temple rededication; he spoke of himself as the shepherd of God’s sheep and said that the Jews in general were not of his sheep because they would not listen (John 10:1-40). Later, in Perea, someone asked whether only a few were being saved (Luke 13:23); many Jews then thought that only a limited number would merit salvation. For about two years Jesus had offered them the opportunity to become heirs of the heavenly Kingdom, but pride in Abrahamic descent and in possessing the Law kept most from responding. Only a comparatively small number, mostly from the lowly class, accepted the message and stayed with him. At Pentecost 33 C.E. those were the ones who received the spirit (Acts 2:1-38). So in the first century the “many” were the Jews, especially their religious leaders, who claimed to want God’s favor but only on their own terms. The same article finds a further application in our time: many in Christendom have been taught that they will go to heaven, an unscriptural hope, and they too want God’s favor on their own terms. A relatively few have responded humbly to the Kingdom message and have become “sons of the kingdom” (Matthew 13:38). Luke 13:24 does not apply chiefly to those who do not expect to go to heaven, but it gives them wise counsel as well. Jesus was not saying that God or he puts obstacles in the way; God’s requirements simply exclude those who are unworthy. The expression “exert yourselves vigorously” calls for strenuous effort, like an athlete giving his all. Some might be tempted to slow down because the end has not yet come, but the apostles kept serving wholeheartedly until death, and Paul could say that he had fought the fine fight and run the course to the finish (2 Timothy 4:7).',
      scriptures: ['Luke 13:23', 'Luke 13:24', 'John 10:1-40', 'Acts 2:1-38', 'Matthew 13:38', '2 Timothy 4:7']
    },
    {
      id: 'jesus-prepare-place', topic: 'jesus', src: 'qfr-prepare-place',
      stem: 'What did Jesus do “to prepare a place” in heaven for his followers? (John 14:2)',
      options: [
        'He built many literal rooms in heaven for the apostles to stay in on their way to heaven.',
        'He went to heaven to create resting-places for the apostles on their journey to heaven.',
        'He prepared a place for all people, so that everyone will eventually go to heaven.',
        'He cast Satan out of heaven, which was the only thing needed to prepare the place.',
        'He presented to God the value of his lifeblood, so others could follow him to heaven.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “What did Jesus do ‘to prepare a place’ in heaven for his followers?” (May 15, 1988, p. 31) observes that Jesus spoke these words on the night of the Lord’s Evening Meal, shortly before he died; he was telling the apostles that he was returning to his Father (John 14:1-3). Some translations make John 14:2 sound as though the apostles would need resting places on the way to heaven or separate rooms there, but the Greek word simply denotes a place to abide, as a scholar quoted in the same article points out. Jesus was therefore promising permanent dwelling places in the spiritual heavens. The preparation consisted in his appearing before God on behalf of his followers. After his sacrificial death he entered heaven itself, not a copy made by hands, to present the value of his lifeblood (Hebrews 9:12, 24-28). Until that was done, no human could follow him there; the apostles were joint heirs with Christ (Romans 8:17) and their citizenship was in heaven (Philippians 3:20, 21). The same article adds that Jesus would later take up kingly power and expel Satan and his demons from heaven (Revelation 12:7-9) before the heavenly resurrection of the anointed, but it does not say whether that was included in the preparation. What is certain is that he prepared the way by presenting his precious blood to God (1 Peter 1:19), and on that basis the new covenant was made between Jehovah and the spirit-anointed Christians.',
      scriptures: ['John 14:1-3', 'John 14:2', 'Hebrews 9:12, 24-28', 'Romans 8:17', 'Philippians 3:20, 21', 'Revelation 12:7-9', '1 Peter 1:19']
    },
    {
      id: 'living-slaves-friends', topic: 'living', src: 'qfr-slaves-friends',
      stem: 'In view of Jesus’ words at John 15:15, should Christians view themselves as his “slaves,” or can we consider ourselves to be his “friends”?',
      options: [
        'They are slaves only, and it is wrong for Christians to think of themselves as friends of Christ.',
        'Both — slaves of God and of Christ, but also trusted friends to whom he makes things known.',
        'They are friends only, since Jesus said that he no longer calls them slaves.',
        'They are slaves of sin until they are baptized, and friends of Christ after that.',
        'They are friends of Christ if they are anointed, and slaves if they are not.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “Should Christians view themselves as Jesus’ ‘slaves,’ or as his ‘friends’?” (June 15, 1988, p. 31) answers that both descriptions apply. On his last night with the apostles, Jesus said that they were his friends if they did what he commanded, that he no longer called them slaves because a slave does not know what his master is doing, and that he had made known to them everything he had heard from his Father (John 15:13-15). He did not mean that the apostles were no longer slaves in any sense. They had once been slaves of sin, as all Adam’s descendants are, but his sacrifice provided release; yet because they were bought with a price, they became slaves of God and of Christ (1 Corinthians 6:20; 1 Corinthians 7:22, 23). John 15:20 shows that Jesus still regarded them as slaves. Such servitude is not oppressive; it is loving and life-preserving, and a Christian would face permanent death only if he rejected the sacrifice and returned to sin. The apostles were more than slaves because Jesus shared with them things that had been kept secret, as a friend confides in a friend (Matthew 13:10-12; Psalm 25:14). That warm intimacy was not to end with the apostles; Christians today may also be both slaves and trusted friends.',
      scriptures: ['John 15:13-15', 'John 15:20', '1 Corinthians 6:20', '1 Corinthians 7:22, 23', 'Matthew 13:10-12', 'Psalm 25:14']
    },
    {
      id: 'kingdom-all-israel', topic: 'kingdom', src: 'qfr-all-israel',
      stem: 'The apostle Paul stated that ‘all Israel would be saved’ (Romans 11:26). Did he mean that at some point all Jews would be converted to Christianity?',
      options: [
        'Yes — in the last days every Jewish person will accept Jesus as the Messiah.',
        'Yes — the nation of Israel will be restored and become a Christian nation.',
        'No — God’s purpose to have 144,000 spiritual Israelites ruling with Jesus would be fulfilled.',
        'No — he meant that only the Jews who lived in the first century would be saved.',
        'No — he meant that the natural descendants of Abraham would never be saved at all, in any age.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Did Paul mean that at some point all Jews would be converted to Christianity?” (June 15, 2008, p. 28) says no. The natural nation of Israel rejected Jesus, and it soon became evident that there would be no general conversion of the Jews. Jesus told the religious leaders that the Kingdom would be taken from them and given to a nation producing its fruits (Matthew 21:43); that new nation is a spiritual one, which Paul called “the Israel of God” (Galatians 6:16). Other scriptures show that it consists of 144,000 spirit-anointed Christians (Romans 8:15-17; Revelation 7:4), and that it is drawn from every tribe, tongue, people, and nation. Although the nation was rejected, individual Jews could still be reconciled to God, as the apostles and many early Christians were; they too had to be bought with Christ’s blood. The loss of the opportunity by most first-century Jews did not frustrate God’s purpose, for His word does not return to Him without results (Isaiah 55:11). He purposed that a complete number of 144,000 would rule with His Son, and not one would be missing (Revelation 14:1-5). So Paul’s statement at Romans 11:26 means that God’s purpose to have 144,000 spiritual Israelites in a saved condition, ruling as kings and priests in the Messianic Kingdom, would be fulfilled in His due time.',
      scriptures: ['Romans 11:26', 'Matthew 21:43', 'Galatians 6:16', 'Romans 8:15-17', 'Revelation 7:4', 'Revelation 14:1-5', 'Isaiah 55:11']
    },
    {
      id: 'worship-as-often', topic: 'worship', src: 'qfr-as-often',
      stem: 'What did Paul mean when he said: “As often as you eat this loaf and drink this cup, you keep proclaiming the death of the Lord”? (1 Corinthians 11:25, 26)',
      options: [
        'He used a word meaning “whenever,” not “frequently”; the Memorial is observed once a year.',
        'He meant that the Memorial should be celebrated as often as possible, even every day.',
        'He meant that the Memorial should be observed every Sunday, as the churches of Christendom do.',
        'He meant that the Memorial should be observed once a month, at the time of the new moon.',
        'He meant that each congregation may decide for itself how often to observe the Memorial.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “What did Paul mean when he said: ‘As often as you eat this loaf and drink this cup’?” (January 1, 2003, p. 31) notes that some readers take the word “often” to require frequent celebrations, more than once a year. But nearly two thousand years have passed since the Memorial was instituted, so even an annual observance has been “often” repeated. In 1 Corinthians 11:25, 26 Paul was discussing how the Memorial should be observed, not how many times. The Greek word he used means “as often as” or “whenever,” not “frequently”; his point was that every time they did this, they proclaimed the Lord’s death. The same article concludes that an annual observance is appropriate, since a memorial is normally kept once a year. Jesus died at the time of the annual Passover, and Paul called him “Christ our passover” (1 Corinthians 5:7), comparing the way his sacrifice opened life to spiritual Israel (Galatians 6:16) with the way the first Passover lamb preserved the firstborn in Egypt. Paul also linked Jesus’ death to the Day of Atonement, an annual sacrifice; Jesus offered himself once for all time, not repeatedly like the high priest (Hebrews 9:25, 26). The same article adds that second-century Christians in Asia Minor observed the Memorial on the fourteenth day of Nisan, and that more frequent celebrations came in later.',
      scriptures: ['1 Corinthians 11:25, 26', '1 Corinthians 5:7', 'Galatians 6:16', 'Hebrews 9:25, 26']
    },
    {
      id: 'bible-every-family', topic: 'bible', src: 'qfr-every-family',
      stem: 'Ephesians 3:14, 15 says that to God “every family in heaven and on earth owes its name.” Are there families in heaven, and does each human family somehow get its name from Jehovah?',
      options: [
        'Yes — angels marry and have children, so there are fleshly families in heaven.',
        'Yes — every human family on earth was given its name directly by Jehovah at the beginning.',
        'No — the words refer only to the nation of Israel and to no other family at all.',
        'A figurative family exists in heaven; on earth, Paul meant family lines from God.',
        'No — the words mean that family names are of no importance to Christians at all.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “Are there families in heaven, and does each human family get its name from Jehovah?” (January 15, 1996, p. 31) says there are no families in heaven like those on earth. Jesus said that those resurrected neither marry nor are given in marriage, and angels do not marry or have offspring (Matthew 22:30). Still, the Bible uses family language figuratively: Jehovah is spoken of as married to His heavenly organization, which has produced spirit sons such as the angels (Isaiah 54:5), and a new heavenly family is being formed, made up of Jesus and his bride of 144,000. As for the words at Ephesians 3:14, 15, Paul was not saying that each household receives its name directly from God. He was thinking of the larger family lines that carried a name down through the generations. The account at Joshua 7:16-19 illustrates the point: the search for Achan’s sin moved from the tribe of Judah to the Zerahite family and then to the household of Zabdi, so that Achan’s household was identified with the family line of his grandfather. Among the Hebrews, preserving such lines mattered greatly, and the Law made provision for a brother-in-law marriage so that a family name would not die out (Deuteronomy 25:5, 6). Only in a few cases, such as with Abraham and Isaac, did God personally name a family head. More generally, God originated the family arrangement when He told the first human pair to be fruitful and fill the earth (Genesis 1:28). So He can be called the Originator of family names in more than one sense. Even where family names are no longer preserved, Christians thank Jehovah for the family arrangement and work hard to make their own family a success.',
      scriptures: ['Ephesians 3:14, 15', 'Matthew 22:30', 'Isaiah 54:5', 'Joshua 7:16-19', 'Deuteronomy 25:5, 6', 'Genesis 1:28']
    },
    {
      id: 'jesus-name-above', topic: 'jesus', src: 'qfr-name-above',
      stem: 'At Philippians 2:9, Paul said that God “kindly gave him the name that is above every other name.” What is this name, and how is Jesus’ name above every other name if Jesus is inferior to Jehovah?',
      options: [
        'It is the name Jehovah, which proves that Jesus is the same person as Jehovah.',
        'It is the name Jesus, which was given to him before he came to the earth.',
        'It is the name Christ, which shows that he is equal to the Father in every way.',
        'It is the name Michael, which he received when he was exalted to heaven.',
        'It is the highest name of all God’s creatures, given after his resurrection.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “What is ‘the name that is above every other name’ that God gave to Jesus?” (November 15, 1995, p. 30) says the passage does not teach that Jesus is Jehovah. Philippians 2:8, 9 shows that Jesus was given his elevated name after his resurrection; he did not have it before, whereas Jehovah has always been supreme and His position has never changed. The fact that Jesus received a name higher than the one he had during his earthly service is itself proof that he is not the same as Jehovah. What Paul meant is that Jesus now has the highest name of all God’s creatures. Isaiah 9:6 helps us to see what that name involves: the Messiah’s name is given as Wonderful Counselor, Mighty God, Eternal Father, and Prince of Peace. The name therefore has to do with his high position and authority. Every knee is to bend in recognition of the authority Jehovah has given him, an authority higher than that of any other creature. The word “other” is not in the Greek, but it is implied by the sense: Jesus’ name is above every other creature’s name, not above Jehovah’s. We honor that name by subjecting ourselves to Jesus in the position Jehovah has given him, to the glory of God the Father (Philippians 2:11; Matthew 28:18).',
      scriptures: ['Philippians 2:8, 9', 'Philippians 2:11', 'Isaiah 9:6', 'Matthew 28:18']
    },
    {
      id: 'org-widow-one-husband', topic: 'org', src: 'qfr-widow',
      stem: 'How are we to understand Paul’s words that a widow must be “a wife of one husband” in order to qualify for assistance from the Christian congregation? (1 Timothy 5:9)',
      options: [
        'She must have been married only once in her life and never have remarried.',
        'She must have been a devoted and loyal wife, faithful to her husband while he lived.',
        'She must have been married to an elder or to a ministerial servant in the congregation.',
        'She must have had children who are all serving as Witnesses in the congregation.',
        'She must have been a widow for at least five years before she can be helped.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “How are we to understand that a widow must be ‘a wife of one husband’?” (April 1, 2007, p. 31) notes that the phrase at 1 Timothy 5:9 refers to the woman’s situation before her husband died. Some have taken it to mean that she must have been married only once, and in many cultures a widow who did not remarry was regarded as especially virtuous. But that view conflicts with Paul’s counsel elsewhere: he said that a widow is free to marry whom she wants, only in the Lord (1 Corinthians 7:39, 40), and he desired the younger widows to marry (1 Timothy 5:14), so no stigma attached to remarriage. The phrase occurs only here, and in the original language it reads “woman of one man.” Paul used a similar expression for overseers and ministerial servants, “husband of one wife” (1 Timothy 3:2, 12; Titus 1:6), where it means that a married man must be faithful to his wife and be morally irreprehensible. By the same token, the phrase about the widow points to her having been a devoted and loyal wife, faithful to her husband while he lived and free from moral lapses. The other qualifications Paul listed at 1 Timothy 5:10 fit that understanding.',
      scriptures: ['1 Timothy 5:9', '1 Timothy 5:10', '1 Timothy 5:14', '1 Corinthians 7:39, 40', '1 Timothy 3:2, 12', 'Titus 1:6']
    },
    {
      id: 'bible-word-of-god', topic: 'bible', src: 'qfr-word-of-god',
      stem: 'What is “the word of God” that Hebrews 4:12 says “is alive and exerts power”?',
      options: [
        'It is Jesus Christ himself, who is called the Word of God in the Bible.',
        'It is the holy spirit, which is active in the lives of Christians today.',
        'The context shows it is the message, or expression of God’s purpose, as in the Bible.',
        'It is the preaching work that Christians carry out in the world, and not the Bible itself.',
        'It is the Mosaic Law, which was given to the Israelites at Mount Sinai.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “What is ‘the word of God’ that Hebrews 4:12 says ‘is alive and exerts power’?” (September 2016, p. 13) says the context shows that Paul meant the message, or expression of God’s purpose, such as we find in the Bible. Hebrews 4:12 is often quoted to show that the Bible can change lives, and that application is proper, but the same article encourages reading the verse in its wider setting. Paul was urging Hebrew Christians to cooperate with God’s purposes, many of which were set out in the holy writings. He cited the Israelites who were delivered from Egypt and had the prospect of entering a land flowing with milk and honey (Exodus 3:8; Deuteronomy 12:9, 10). That was God’s expressed purpose, but most of them hardened their hearts and failed to enter that rest (Numbers 14:30; Hebrews 3:16-19). Paul argued that a promise of entering God’s rest still remained, and that promise is part of God’s expressed purpose. To show that it rests on the Scriptures, he quoted from Genesis 2:2 and Psalm 95:11. Today, people around the world study the Bible, learn of the expressions of God’s purpose, change their way of life, exercise faith, and get baptized; the effect on them demonstrates that God’s word is alive and exerts power (Hebrews 4:12).',
      scriptures: ['Hebrews 4:12', 'Exodus 3:8', 'Deuteronomy 12:9, 10', 'Numbers 14:30', 'Hebrews 3:16-19', 'Genesis 2:2', 'Psalm 95:11']
    },
    {
      id: 'spirit-storms-satan', topic: 'spirit', src: 'qfr-storms-satan',
      stem: 'Might Satan be responsible for some of the severe storms and floods that have been so destructive to life and property?',
      options: [
        'No — storms are caused only by natural forces, and Satan has no influence at all on human affairs today.',
        'No — since the time of Job, Jehovah has forbidden Satan to cause any storm or flood.',
        'Yes — the “air” over which Satan rules is the literal atmosphere, so he controls the weather.',
        'No — there is no clear Scriptural indication that he directly causes them; humans are often to blame.',
        'Yes — Satan directly causes every destructive storm, as he did in Job’s day.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “Might Satan be responsible for some of the severe storms and floods?” (December 1, 1974, pp. 735-736) notes that the Bible reports one case in which Satan brought a destructive storm that killed Job’s children (Job 1:12, 18, 19), but that happened by special divine permission, so we should not assume that Satan directly causes all destructive storms. Often humans themselves are to blame for “natural” disasters: poor management of the earth’s resources and interference with natural cycles affect weather and climate, and flood damage is worsened by removing trees that prevent erosion and by building in flood plains. Also, mankind in general has ignored God’s law, and people reap what they sow (Galatians 6:7). In an indirect way, however, Satan bears responsibility, because he has influenced people to act in selfish and greedy ways that ruin the environment (Ephesians 2:1, 2). The “air” over which he rules as “the ruler of the authority of the air” is not the literal atmosphere, since Christians are affected by literal storms too; it is the superterrestrial realm where wicked spirit forces operate (Ephesians 6:12). So there are no clear indications, Scriptural or otherwise, for attributing particular storms and floods directly to superhuman powers.',
      scriptures: ['Job 1:12, 18, 19', 'Galatians 6:7', 'Ephesians 2:1, 2', 'Ephesians 6:12']
    },
    {
      id: 'life-exodus21-abortion', topic: 'life', src: 'qfr-abortion-law',
      stem: 'Some Bible versions render Exodus 21:22, 23 so that it seems the only serious concern is the mother, not the fetus. What do those verses really say?',
      options: [
        'A fatal accident to the mother alone was punished by death; the fetus was not protected by the Law.',
        'Only a fine was ever required, no matter what happened to the mother or to the child in her womb.',
        'The verses refer only to a woman who is not pregnant, and so they say nothing about the unborn child.',
        'The verses show that an unborn child is only a piece of tissue until it is fully formed.',
        'The Hebrew does not limit the “fatal accident” to the mother; it could be the mother or the child.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “What do Exodus 21:22, 23 really say about hurting a pregnant woman?” (August 1, 1977, pp. 478-480) compares several renderings of Exodus 21:22, 23. The New World Translation speaks of men struggling and hurting a pregnant woman so that her children come out, with “no fatal accident,” in which case damages are imposed; but “if a fatal accident should occur,” the Law says “soul for soul.” Some other translations speak of a miscarriage and “no harm follows,” which can leave the impression that only the mother mattered and that causing an abortion was merely a fine. Josephus’ paraphrase reflects a similar Pharisaic view, while the Septuagint translators distinguished between an embryo not yet formed and a fully formed fetus. The same article goes back to the Hebrew. The word rendered “injury” or “harm” is defined by a lexicon as “mortal accident,” and its other occurrences bear this out (Genesis 42:4, 38; Genesis 44:29). The Hebrew does not restrict this “fatal accident” to the mother; as the commentary by Keil and Delitzsch notes, a fine sufficed only when no fatal accident befell either the woman or the child. Some translations insert “she” to limit the harm to the mother, but the Hebrew has no such word. So a fine was imposed when the child was born alive prematurely with no fatal result to mother or child, but if the blow took the life of either the mother or her child in the womb, the Law required “soul for soul.” This agrees with other scriptures showing that God does not view a living embryo or fetus as mere tissue (Psalm 139:13-16; Jeremiah 1:5). The same article concludes that the passage in no way minimizes the seriousness of abortion; it shows that the heavy penalty of “soul for soul” was set out in the Mosaic law for anyone who caused a “fatal accident” to a woman or to a child developing in her womb (Genesis 9:6).',
      scriptures: ['Exodus 21:22, 23', 'Genesis 42:4, 38', 'Genesis 44:29', 'Psalm 139:13-16', 'Jeremiah 1:5', 'Genesis 9:6']
    },
    {
      id: 'god-alpha-omega', topic: 'god', src: 'qfr-alpha-omega',
      stem: 'Revelation 22:13 speaks of “the Alpha and the Omega, the first and the last, the beginning and the end,” while Revelation 1:17 applies “the First and the Last” to Jesus. Whom does Revelation 22:13 refer to?',
      options: [
        'Jesus Christ, because verse 16 shows that Jesus is the one speaking in that chapter.',
        'Jehovah God; the title is used of him in its unlimited sense, and Jesus’ use of it is limited.',
        'The angel who delivered the revelation to John, since he speaks on behalf of both God and of Christ.',
        'Both Jehovah and Jesus, because the title is used indiscriminately for either one of them.',
        'The 144,000 anointed Christians, who are the beginning and the end of the new creation.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “Is the ‘Alpha and Omega’ of Revelation 22:13 Christ, or Jehovah?” (January 1, 1953, p. 31) answers that Revelation 22:13 refers to Jehovah God. Alpha is the first letter of the Greek alphabet and omega the last, so “the Alpha and the Omega,” “the first and the last,” and “the beginning and the end” are parallel expressions meaning the same thing. They are applied to Jehovah, who says through Isaiah: “I am the first, and I am the last; and besides me there is no God” (Isaiah 44:6). Revelation 1:8 also applies the title to Jehovah God, “the One who is and who was and who is coming, the Almighty.” The fact that the preceding verse speaks of the Alpha and Omega as coming does not mean it refers to Christ, whose second coming is often mentioned; Jehovah too is spoken of as coming, representatively through Christ (Revelation 4:8; Revelation 21:3, 6, 7). Some argue that verse 16 shows Jesus speaking, but the quotation marks in the New World Translation indicate a change of speaker between verses 15 and 16; the angel who passed on the revelation sometimes spoke for Jehovah and sometimes for Christ, so the context must be watched. When “First and Last” is applied to Jesus at Revelation 1:17, the context limits it to his death and resurrection: he was the first raised in the first resurrection and the last to be raised directly by Jehovah (John 6:40; 1 Corinthians 6:14). One ancient manuscript even reads “Firstborn” at Revelation 1:17, and Christ is the firstfruits of those asleep in death (1 Corinthians 15:20). But when the title is used of Jehovah, no such limitation is set. Trinitarians try to use the expression to show that God and Christ are the same, but the same article says that logic and reason do not allow that.',
      scriptures: ['Revelation 22:13', 'Isaiah 44:6', 'Revelation 1:8', 'Revelation 1:17', '1 Corinthians 15:20']
    },
    {
      id: 'worship-angels-jesus', topic: 'worship', src: 'qfr-angels-worship',
      stem: 'How are we to understand Hebrews 1:6, which says that all the angels are commanded to worship Jesus?',
      options: [
        'The Greek verb can mean obeisance; the angels bow to Jesus as God’s representative, not as a deity.',
        'The angels worship Jesus as a deity, in the same way that they worship Jehovah God.',
        'The verse refers to the angels who appeared to the apostles after Jesus’ resurrection in Jerusalem.',
        'The verse shows that Jesus is superior to the angels because he created them and they serve him.',
        'The command is figurative and means that the angels must simply acknowledge Jesus as the promised Messiah.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “How are we to understand that all the angels worship Jesus? (Hebrews 1:6)” (November 15, 1970, pp. 702-704) notes that at Hebrews 1:6 the writer quotes Psalm 97:7, where the Hebrew verb basically means “to bow down,” and the Septuagint reads “Worship him, all you his angels.” This seems to conflict with Jesus’ statement that it is Jehovah alone who must be worshipped (Matthew 4:10). The Hebrew term can denote respect shown to a king or a prophet, as when Abraham bowed to the sons of Heth, and it is also used of worship of the true God or of false gods; the context decides. The Greek verb corresponds closely, covering both obeisance to creatures and worship of a deity. Bowing to humans as an act of respect was allowed, but bowing to anyone other than Jehovah as a deity was forbidden (Exodus 23:24; Exodus 34:14), and worshipful bowing to images or created things was condemned (Exodus 20:4, 5). The same article examines many cases where people bowed to Jesus and concludes that the circumstances resemble the obeisance given to earlier prophets and kings; those involved recognized him as God’s representative, not as God. If the rendering “worship” is kept, it must be understood in a relative sense: since the resurrected Christ is “the reflection of God’s glory and the exact representation of his very being” (Hebrews 1:1-3), worship directed to the Son through him is really directed to Jehovah (Revelation 14:7). Renderings such as “bow before” and “pay homage” are equally in harmony with the original language. The New World Translation therefore reads “let all God’s angels do obeisance to him.”',
      scriptures: ['Hebrews 1:6', 'Psalm 97:7', 'Matthew 4:10', 'Exodus 20:4, 5', 'Hebrews 1:1-3', 'Revelation 14:7']
    },
    {
      id: 'jesus-raise-temple', topic: 'jesus', src: 'qfr-raise-temple',
      stem: 'Does John 2:19 indicate that Jesus would resurrect himself, when he said: “Break down this temple, and in three days I will raise it up”?',
      options: [
        'Yes — Jesus raised himself from the dead by his own power, as he said he would.',
        'No — the words refer to the Christian congregation, which Jesus raised up in three days.',
        'No — God resurrected him; Jesus spoke prophetically and had authority to receive life again.',
        'No — the words refer to the literal temple in Jerusalem, which Jesus rebuilt in three days’ time.',
        'Yes — he meant that he would raise his own body, but only after a thousand years.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “Does John 2:19 indicate that Jesus would resurrect himself?” (June 1, 1973, pp. 350-352) says that the context shows that John 2:19 refers to the death and resurrection of Jesus; he was speaking about the temple of his body (John 2:19-22). When the Bible reports the fulfillment, it does not say that he raised himself but that “he was raised up from the dead.” Other scriptures show that God was the One who resurrected his Son: Peter told Cornelius that “God raised this One up on the third day” (Acts 10:40); Hebrews 13:20 speaks of God as the One who brought up from the dead the great shepherd of the sheep; and Romans 8:11 says that the spirit of him who raised up Jesus from the dead dwells in us. So Jesus could not have meant that he would raise himself. Yet he knew in advance that he would die and be resurrected, as his words about the sign of Jonah show (Matthew 12:39, 40). Since he foretold it, it was as good as done, like Ezekiel’s prophecy that he would bring Jerusalem to ruin, which he did not carry out himself (Ezekiel 43:3; Jeremiah 1:10). Jesus could also speak of raising up the temple of his body in the sense that he had the authority to receive life again: he laid down his life of his own free will and had the right to receive it back, a charge he had received from his Father (John 10:17, 18). On the third day God commanded Jesus to rise, and he did so by receiving life at his Father’s hand; he also received the right to perfect human life that he had not forfeited, and he later presented the merit of his sacrifice to his Father in heaven (Hebrews 9:11-14, 24-28).',
      scriptures: ['John 2:19', 'John 2:19-22', 'Acts 10:40', 'Romans 8:11', 'Matthew 12:39, 40', 'John 10:17, 18']
    },
    {
      id: 'living-adultery-confess', topic: 'living', src: 'qfr-adultery-confess',
      stem: 'If a Christian commits adultery, repents and confesses his sin to the congregation’s judicial committee, must he also make his adultery known to his marriage mate?',
      options: [
        'No — it is enough to confess to the elders, and the innocent mate need not be told.',
        'No — the innocent mate should be told only if the elders decide that it is necessary.',
        'Yes — but only if the innocent mate is the one who reported the matter to the elders.',
        'No — confession to the innocent mate is required only if the couple decides to separate.',
        'Yes — he must tell the innocent mate before the elders can acknowledge his repentance.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “Must a Christian who commits adultery also confess it to his marriage mate?” (June 1, 1973, pp. 350-352) answers yes: the Christian is under obligation to make his transgression known to the innocent mate before the judicial committee can acknowledge his professed repentance as genuine. Adultery defiles the marriage bed and is serious enough to allow the innocent mate to divorce and be Scripturally free to remarry (Matthew 19:9), so the innocent mate has every right to know what happened. The same article points out that it is the adultery, not the confession, that hurts the innocent mate; the one who committed it should have considered the consequences beforehand. Learning of it does not necessarily end the marriage: the innocent mate may choose to forgive, and the confession gives both partners an opportunity to examine their marriage and work for improvement. The innocent mate may even have contributed to the unfaithfulness, for example by deliberately withholding the marital due (1 Corinthians 7:3-5). Confession can also prevent other serious problems: as long as the matter is hidden, the wrongdoer cannot have a good conscience toward his mate, and that can affect his relationship with God and his service.',
      scriptures: ['Matthew 19:9', '1 Corinthians 7:3-5']
    },
    {
      id: 'god-speak-to-adam', topic: 'god', src: 'qfr-speak-to-adam',
      stem: 'Did Jehovah God speak to Adam directly, or through an angel?',
      options: [
        'He spoke to Adam through the angel Michael, who was the first spirit son that God created.',
        'He likely spoke to Adam through His only-begotten Son, the Word, who became Jesus.',
        'He spoke to Adam directly, because no one else was present in the garden of Eden at that time.',
        'He spoke to Adam through the holy spirit, which is God’s active force.',
        'He spoke to Adam through a group of angels, as He later did when giving the Law to Moses.'
      ],
      answer: 1,
      why: 'The Watchtower’s Questions From Readers article “Did Jehovah God speak to Adam directly or through an angel?” (November 1, 1978, p. 31) answers that likely God spoke to Adam through his Son, who later became Jesus. The Bible shows that God often spoke to humans through an angel, who might even be spoken of as if he were Jehovah (Genesis 16:7-11; Judges 2:1-4), and the Law was transmitted through angels (Galatians 3:19; Hebrews 2:2, 3). But God’s chief spokesman was his only-begotten Son, called “the Word,” whom God often used to communicate with humans (John 1:1), and through whom God created all other things (John 1:3; Colossians 1:16). The Word would be the one to whom Jehovah said, “Let us make man in our image,” and the creation account says that God spoke to Adam and Eve (Genesis 1:26-28; Genesis 2:16; Genesis 3:8-13). So it is logical that God said these things through the Word, who was so involved with humans (Proverbs 8:31).',
      scriptures: ['Genesis 16:7-11', 'Galatians 3:19', 'John 1:1', 'John 1:3', 'Colossians 1:16', 'Genesis 1:26-28']
    },
    {
      id: 'life-predestined-die', topic: 'life', src: 'qfr-predestined-die',
      stem: 'Was it predetermined that Adam and Eve would have to die, since Hebrews 9:27 says that “it is reserved for men to die once for all time, but after this a judgment”?',
      options: [
        'Yes — God had already decided before creating them that they would die.',
        'No — the verse applies only to the angels, and not to human beings at all.',
        'No — it means that death comes only once to those who are judged and condemned.',
        'No — it refers to the high priest on Atonement Day; it can also describe inherited death.',
        'Yes — the verse shows that every human must die, including those who will live in the new world.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “Was it predetermined that Adam and Eve would have to die? (Hebrews 9:27)” (March 15, 1985, p. 31) answers no. Adam and Eve were created with the prospect of endless life on earth; had they obeyed God, they could have lived forever, and their death resulted from their willful sin (Genesis 2:15-17). The context shows that the primary application of Hebrews 9:27 is to the high priest in ancient Israel, who on Atonement Day foreshadowed Jesus Christ (Hebrews 4:14, 15). In Hebrews chapters 8 and 9, Paul shows that many details of the Mosaic Law were “a typical representation and a shadow of the heavenly things” (Hebrews 8:5). Only on the Day of Atonement could the high priest enter the Most Holy, and he risked his life in doing so; any failure in his sacrifice would have meant his death. Christ came as a high priest and entered heaven itself, and his sacrifice did not have to be repeated (Romans 6:9). The same article quotes the book Tabernacle Shadows, which explained that the “judgment” in this text was the judgment passed each year on the typical priests, and that Christ’s resurrection proved that his work stood the test of the divine judgment. So the verse is an observation on the superiority of Christ’s priestly service. It is also possible to apply the verse generally to mankind’s experience: Adam and Eve’s descendants were all born dying (Romans 5:12; Romans 6:23), so inherited death comes to mankind only once. If a resurrected person proves deserving of everlasting destruction during the thousand-year judgment, his death will result from his own wickedness, not from Adamic sin (Revelation 20:13-15); those who prove faithful receive the favorable judgment of everlasting life (Revelation 21:3-6). The verse therefore does not support the predestinarian view that Adam and Eve were destined to die before they were created.',
      scriptures: ['Genesis 2:15-17', 'Hebrews 4:14, 15', 'Romans 5:12', 'Romans 6:23', 'Revelation 20:13-15']
    },
    {
      id: 'bible-430-years', topic: 'bible', src: 'qfr-430-years',
      stem: 'Galatians 3:17 says the Law covenant was made 430 years after the Abrahamic covenant, and Exodus 12:40 speaks of Israel sojourning 430 years. How do the two statements fit together?',
      options: [
        'The sojourning was 430 years in all — about half in Canaan and half in Egypt.',
        'The 430 years were counted from the time that Jacob entered Egypt, not from Abraham.',
        'The two texts disagree, and the difference cannot be explained at all.',
        'The 430 years began when the Law covenant was made and ended when Israel entered Canaan.',
        'The sojourning in Egypt lasted 430 years, and the Abrahamic covenant was made after that.'
      ],
      answer: 0,
      why: 'The Watchtower’s Questions From Readers article “How do Galatians 3:17 and Exodus 12:40 fit together?” (March 1, 1953, p. 159) explains that the apparent clash comes from a hasty reading. The Abrahamic covenant was made in 1943 B.C.E., when Abraham entered Canaan and began to sojourn there; that marked the start of the 430-year period. Thirty years later, when Isaac was mocked by Ishmael, the 400-year period of affliction began (Genesis 15:13; Genesis 21:8, 9; Acts 7:6). In 1728 B.C.E. Jacob and his family joined Joseph in Egypt, after 215 years of sojourning in Canaan; then another 215 years passed before Israel was delivered in 1513 B.C.E., when the Law covenant was established. So 430 years elapsed between the two covenants, in harmony with Galatians 3:17. Exodus 12:40 does not say that Israel dwelt in Egypt for 430 years but that they sojourned for that period; the last half was in Egypt, but not all of it. The Septuagint rendering makes the thought clear: the sojourning of the children of Israel while they sojourned in the land of Egypt and the land of Canaan was 430 years. The Samaritan Pentateuch also includes the sojourning in Canaan. So the time between the making of the two covenants was not the same as the time spent in Egypt, and there is no clash between the two texts when Exodus 12:40 is correctly understood.',
      scriptures: ['Galatians 3:17', 'Exodus 12:40', 'Genesis 15:13', 'Genesis 21:8, 9', 'Acts 7:6']
    },
    {
      id: 'kingdom-judge-angels', topic: 'kingdom', src: 'qfr-judge-angels',
      stem: 'How is it that Christians “judge angels,” according to 1 Corinthians 6:3?',
      options: [
        'They are able to expel demons from people, as the first-century Christians sometimes did.',
        'Their good conduct condemns the debased angels by contrast with their own bad conduct.',
        'They will share with Christ in the future execution of judgment on the wicked angels.',
        'They will decide which angels will be allowed to return to heaven in the new world.',
        'They will rule over the angels as kings, since the angels will serve the 144,000 in heaven.'
      ],
      answer: 2,
      why: 'The Watchtower’s Questions From Readers article “How is it that Christians ‘judge angels’? (1 Corinthians 6:3)” (December 1, 1979, pp. 30-31) says this evidently refers to anointed Christians sharing with Christ in the future judgment of wicked angels, the demons. Paul was urging Christians to settle personal disputes with the help of mature brothers rather than going to secular courts, and he argued from the greater to the lesser: the holy ones will judge the world, so they should be able to try trivial matters (1 Corinthians 6:3). Some have thought that “judging” meant that Christians could expel demons, but they had already been empowered to do that on occasion, whereas Paul was pointing to the future (Matthew 10:8; Acts 16:16-18). Others feel that Paul meant that Christians’ exemplary conduct condemns the debased angels by contrast, but that was not something restricted to the future either, and the context seems to rule it out. The Bible shows that judgment awaits the Devil: his being bruised in the head (Genesis 3:15). Revelation 20:1-3 describes the first phase, when a powerful angel seizes the Devil and binds him for a thousand years, and Revelation 20:7-10 describes his release and final destruction. Although Revelation does not pointedly say that the anointed king-priests will take part in executing that judgment, it also does not mention that the demons will be abyssed along with the Devil, which the Bible elsewhere indicates (Luke 8:31). Romans 16:20 says that God will crush Satan under their feet shortly. So the same article concludes that the anointed will at least have a supportive role, approving of the judgment and standing behind Jesus.',
      scriptures: ['1 Corinthians 6:3', 'Genesis 3:15', 'Revelation 20:1-3', 'Revelation 20:7-10', 'Romans 16:20']
    },
    {
      id: 'bible-abraham-return', topic: 'bible', src: 'qfr-abraham-return',
      stem: 'If Abraham actually believed that he was going to sacrifice his son Isaac, why did he tell his attendants that he and Isaac would return to them? (Genesis 22:5)',
      options: [
        'He was only trying to keep his attendants from following him to the place of sacrifice.',
        'He had decided that he would not go through with the sacrifice after all.',
        'He was speaking about his return alone, and Isaac was to stay behind as an offering.',
        'He expected that God would resurrect Isaac so that the promised seed could come through him.',
        'He believed that God would provide another son in place of Isaac before they reached the altar.'
      ],
      answer: 3,
      why: 'The Watchtower’s Questions From Readers article “Why did Abraham say that he and Isaac would return? (Genesis 22:5)” (November 1, 1968, p. 672) says that whether Abraham fully appreciated the truthfulness of his statement at Genesis 22:5 at the time, we do not know, but what he said was as if prophetic of what actually took place. Abraham did not doubt that Isaac would be offered up; he fully intended to obey God, and he had full faith in Jehovah and His power. He knew that he and Sarah had been as good as dead in regard to procreative ability, and yet God had brought that ability to life again so that Isaac was born (Romans 4:19-21; Hebrews 11:11, 12). Jehovah had promised that through Abraham a great nation would come and that all the families of the ground would be blessed, and God had said specifically that the seed would be called through Isaac (Genesis 12:1-3; Genesis 21:12). If Isaac were sacrificed, then for the blessing to come through that seed, Jehovah would have to resurrect him. Paul wrote that Abraham “reckoned that God was able to raise him up even from the dead” (Hebrews 11:19). So Abraham expected that if Isaac died, God would in time resurrect him so that he could produce the promised seed, and his words to his attendants reflected that confidence.',
      scriptures: ['Genesis 22:5', 'Genesis 12:1-3', 'Genesis 21:12', 'Romans 4:19-21', 'Hebrews 11:11, 12', 'Hebrews 11:19']
    },
    {
      id: 'kingdom-birth-1925', topic: 'kingdom', src: 'kr-kingdom-light',
      stem: 'What did the 1925 Watch Tower article “Birth of the Nation” make clear about God’s Kingdom?',
      options: [
        'The Kingdom would be fully set up in October 1914, when the harvest of the anointed reached its climax.',
        'The Kingdom was born in 1914; until then Revelation 12 was read as a war between pagan and papal Rome.',
        'Christ’s presence began in 1874 and his heavenly rule in 1878, just as the Bible Students had taught.',
        'The Kingdom was born in 1918, when the war in heaven ended and the anointed were gathered to heaven in glory.',
        'The Kingdom is still future, because the events expected for 1914 did not take place as foretold.'
      ],
      answer: 1,
      why: 'Long before 1914 the Bible Students had pointed to that year as significant in Bible prophecy, yet they held that Christ’s presence had begun in 1874, that he had started to rule in heaven in 1878, and that the Kingdom would only be fully established in October 1914, when a harvest period running from 1874 would end with the gathering of the anointed to heaven. The 1925 Watch Tower article “Birth of the Nation” laid out convincing Scriptural evidence that the Messianic Kingdom had been born in 1914, fulfilling the prophetic picture of God’s heavenly woman giving birth, as recorded in Revelation chapter 12. Until then, that vision had been thought to describe a war between pagan Rome and papal Rome. That article further showed that the persecution and trouble that came upon Jehovah’s people during those war years were clear signs that Satan had been hurled down from heaven (Revelation 12:12). Chapter 5 of God’s Kingdom Rules! observes that such premature ideas do not cast doubt on whether Jesus was guiding those faithful ones; they prove willing to be corrected and humbly adjust their views (James 4:6).',
      scriptures: ['Revelation 12:12', 'James 4:6']
    },
    {
      id: 'kingdom-sheep-goats-1923', topic: 'kingdom', src: 'w-flashes-1',
      stem: 'In 1923, what did The Watchtower make clear about when Jesus’ parable of the sheep and the goats is fulfilled?',
      options: [
        'It is fulfilled during the Millennium, when Jesus Christ judges all the people of the earth.',
        'It was fulfilled in the first century, when the Jews rejected Jesus and the nations began to be gathered in.',
        'It has no fulfillment at all, because it is only a general lesson about showing kindness to the poor.',
        'It is fulfilled in the Lord’s day, whereas the Millennium was the setting previously thought.',
        'It is fulfilled only after the thousand years end, when Jehovah judges everyone who has ever lived.'
      ],
      answer: 3,
      why: 'Since 1919 in particular, Jehovah’s servants have received more and more flashes of light. At the 1922 Cedar Point convention, the Watch Tower Society’s second president, J. F. Rutherford, emphasized that their chief duty was to publicize the King and his Kingdom. The following year the parable of the sheep and the goats was understood in a new way: its fulfillment was in the Lord’s day then present, rather than in the Millennium to come, as had been assumed. The Watchtower article “Part 1—Flashes of Light—Great and Small” (May 15, 1995, pp. 15-20) reasons that during the Millennium Christ’s brothers would not be ill or in prison, so the treatment Jesus described could not apply then; and the judging at the end of the Millennium will be done by Jehovah, not by Jesus (Matthew 25:31-46).',
      scriptures: ['Matthew 25:31-46']
    },
    {
      id: 'kingdom-armageddon-1926', topic: 'kingdom', src: 'w-flashes-1',
      stem: 'In 1926, what did The Watchtower make clear about the war of Armageddon?',
      options: [
        'It is a war in which God displays his power, a fact the Bible Students had failed to discern.',
        'It is a social revolution in which the oppressed masses rise up and overthrow the rulers of this world by force.',
        'It is a literal battle fought at a place called Megiddo in the land of Israel in Bible times.',
        'It took place in 1914, when the nations entered their time of distress and the end began.',
        'It is only a symbolic struggle between good and evil that goes on in the heart of each Christian.'
      ],
      answer: 0,
      why: 'Earlier, the Bible Students had thought of Armageddon as a social revolution. In 1926 The Watchtower presented it differently: a war in which Jehovah makes his power so evident that everyone is left convinced that he is God (Revelation 16:14-16; Revelation 19:17-21). The Watchtower article “Part 1—Flashes of Light—Great and Small” (May 15, 1995, pp. 15-20) lists this among the flashes of light that have followed one another since 1919, along with the emphasis given at the 1922 Cedar Point convention to publicizing the King and his Kingdom.',
      scriptures: ['Revelation 16:14-16', 'Revelation 19:17-21']
    },
    {
      id: 'worship-christmas-1920s', topic: 'worship', src: 'w-flashes-1',
      stem: 'Not long after 1926, what led the Bible Students to stop celebrating Christmas?',
      options: [
        'The Bible forbids celebrating any day, since the Mosaic Law is still binding on Christians today.',
        'Christmas had never been celebrated by the Bible Students, so nothing really changed at that time.',
        'The churches of Christendom had begun to abandon Christmas, and the Bible Students followed their lead in the 1920s.',
        'A shortage of food made the festive celebration at Brooklyn headquarters impossible to continue.',
        'It was seen to be pagan in origin, and the Bible shows that shepherds were outdoors when Jesus was born.'
      ],
      answer: 4,
      why: 'Before that change, the Bible Students around the world observed Christmas, and the occasion was marked by special festivities at the Brooklyn headquarters. They came to see that the December 25 celebration was pagan in origin and that apostate Christendom had adopted it to make the conversion of pagans easier. Furthermore, the shepherds who were out in the fields with their flocks at the time of Jesus’ birth (Luke 2:8) would not have been doing so at night in late December, so his birth could not have been in winter; The Watchtower article “Part 1—Flashes of Light—Great and Small” (May 15, 1995, pp. 15-20) says the Scriptures point to about October 1. The visitors who came to see Jesus some two years after his birth were not the “wise men” of tradition but pagan magi. In time the conclusion was drawn that if the most important birth of all could not be celebrated, then no birthday should be; the Bible mentions just two birthday celebrations, those of Pharaoh and of Herod Antipas, and each one was accompanied by an execution (Genesis 40:20-22; Mark 6:21-28).',
      scriptures: ['Luke 2:8', 'Genesis 40:20-22', 'Mark 6:21-28']
    },
    {
      id: 'org-name-1931', topic: 'org', src: 'w-flashes-1',
      stem: 'Why did the Bible Students adopt the name “Jehovah’s Witnesses” in 1931?',
      options: [
        'A court case forced them to register a new name for their legal corporation in New York.',
        'The name was chosen by a vote of the members at a convention in Cedar Point, Ohio, in 1922.',
        'Their old name did them injustice, and Isaiah 43:10 supplied a Scriptural name.',
        'They wanted to be known as a denomination separate from other Bible students.',
        'The name was given to them by the churches of Christendom in mockery of their preaching work.'
      ],
      answer: 2,
      why: 'The Bible Students would not accept the nicknames others gave them — Russellites, Millennial Dawnists, “no hellers” — but they came to realize that the name they had chosen for themselves, International Bible Students, did not fit: they were more than students of the Bible, and many others studied the Bible without sharing their faith or hope. The Watch Tower had for years been giving prominence to the name Jehovah, so in 1931 it was appropriate for them to take the name found at Isaiah 43:10, where Jehovah says, “You are my witnesses,” and speaks of them as his servant whom he has chosen. The next verse, Isaiah 43:12, repeats that they are Jehovah’s witnesses.',
      scriptures: ['Isaiah 43:10', 'Isaiah 43:12']
    },
    {
      id: 'kingdom-restoration-1932', topic: 'kingdom', src: 'w-flashes-1',
      stem: 'In 1932, what was clarified about the restoration prophecies of Isaiah, Jeremiah and Ezekiel?',
      options: [
        'They apply to the fleshly Jews who were returning to Palestine in unbelief at that time.',
        'They were fulfilled completely when the Jews returned from Babylon in 537 B.C.E. under Zerubbabel and Joshua.',
        'They apply only to the future Paradise, so they have no fulfillment in the present day at all.',
        'They describe the restoration of the land of Israel after the war of Armageddon has ended.',
        'They apply to spiritual Israel’s restoration from 1919; the natural Jews’ return was a minor fulfillment.'
      ],
      answer: 4,
      why: 'The second volume of Vindication, issued in 1932, explained that the promises of restoration recorded by Isaiah, Jeremiah, Ezekiel and other prophets were not about the natural Jews who were then going back to Palestine in unbelief and with political aims, as had previously been assumed. Those prophecies had a smaller fulfillment when the Jews returned from Babylonian captivity in 537 B.C.E.; their major fulfillment is the deliverance and restoration of spiritual Israel that began in 1919, with the spiritual prosperity God’s servants enjoy today. Spiritual Israel is the Christian congregation, “the Israel of God” (Galatians 6:16).',
      scriptures: ['Galatians 6:16']
    },
    {
      id: 'kingdom-great-crowd-1935', topic: 'kingdom', src: 'w-great-crowd-origin',
      stem: 'How was the understanding of the great crowd of Revelation 7:9 corrected in 1935?',
      options: [
        'It is a secondary heavenly class of Christians who were not fully faithful to their calling.',
        'It is an earthly class, and the idea of a secondary heavenly class of the less faithful was wrong.',
        'It is the same group as the 144,000, viewed from a different angle in the vision that the apostle John saw.',
        'It is a group that will be gathered only after the great tribulation has come to its end.',
        'It consists of the ancient worthies, such as Abraham and Moses, who will rule over mankind.'
      ],
      answer: 1,
      why: 'For a while, the great multitude, or great crowd, was thought to be a class separate from the other sheep (John 10:16) and from the sheep of Jesus’ parable. Because Revelation 7:9 says they are “standing before the throne,” it was assumed that they would be in heaven — not on thrones ruling with Christ, but in a secondary position in front of the throne. They were regarded as less faithful Christians who lacked the spirit of true self-sacrifice. That view was corrected in 1935. Looking at Revelation 7:9 in the light of texts such as Matthew 25:31, 32 made it plain that people here on earth can be “before the throne.” And God does not have two standards of faithfulness: all who have his approval must keep integrity, so there is no such thing as being only partly faithful.',
      scriptures: ['Revelation 7:9', 'John 10:16', 'Matthew 25:31, 32']
    },
    {
      id: 'jesus-cross-1936', topic: 'jesus', src: 'w-flashes-1',
      stem: 'For decades the Bible Students used the cross as a symbol. What changed in 1936?',
      options: [
        'The cross-and-crown pin was dropped, but the cross was kept on the cover of the magazine.',
        'The Greek word stauros was shown to mean a two-beamed cross, confirming the traditional view.',
        'The use of the cross was left to each Bible Student’s conscience, with no official change at all.',
        'The book Riches showed that Jesus died on an upright stake, or pole, instead of a cross.',
        'The cross was retained, but only as a symbol of the Christian’s suffering.'
      ],
      answer: 3,
      why: 'For a long time the Bible Students treated the cross as a Christian symbol: they wore a “cross-and-crown” pin, and the emblem appeared on the cover of the Watch Tower for decades. Since the King James Version has Jesus telling his followers to take up their “cross” (Matthew 16:24), many concluded that he had been executed on one, as reflected in the account at Matthew 27:32. The book Riches, published by the Society in 1936, explained that Jesus was put to death on an upright pole, or stake, rather than on a cross. The Greek word rendered “cross” in the King James Version primarily denotes an upright pale or stake, according to a reference work quoted in The Watchtower article “Part 1—Flashes of Light—Great and Small” (May 15, 1995, pp. 15-20); it is different from the ecclesiastical cross with two beams, which came from ancient Chaldea and was the symbol of the god Tammuz. The same article concludes that the instrument on which Jesus was impaled should not be idolized but viewed with revulsion.',
      scriptures: ['Matthew 16:24', 'Matthew 27:32']
    },
    {
      id: 'bible-pyramid-1928', topic: 'bible', src: 'w-watchman',
      stem: 'After The Watchtower of November 15 and December 1, 1928, how was Isaiah 19:19, 20 understood?',
      options: [
        'The altar and the pillar have a spiritual meaning, and “Egypt” pictures Satan’s world.',
        'The Great Pyramid is the pillar, and its passages mark the time of the end.',
        'The literal altar and pillar will be rebuilt in Egypt during the Thousand Year Reign of Christ.',
        'The prophecy was fulfilled when the Jews returned from Babylon to rebuild Jerusalem in 537 B.C.E.',
        'The altar pictures the temple in Jerusalem, and the pillar pictures the nation of Israel.'
      ],
      answer: 0,
      why: 'C. T. Russell’s 1886 book, later called The Divine Plan of the Ages, included a chart that linked the ages of mankind with the Great Pyramid of Egypt, and the pyramid was thought to be the pillar of Isaiah 19:19, 20. For instance, the length of certain passages in the pyramid was said to show when the “great tribulation” of Matthew 24:21, as then understood, would begin, and some Bible Students measured its features to work out matters such as the day they would go to heaven. This “Bible in Stone” was valued for decades, until the Watchtower of November 15 and December 1, 1928, explained that Jehovah does not need a stone monument built by pagan pharaohs, with demonic signs of astrology, to confirm the Bible’s witness. Isaiah’s prophecy was seen to have a spiritual application: as at Revelation 11:8, “Egypt” stands for Satan’s world; the “altar to Jehovah” recalls the acceptable sacrifices of anointed Christians who live as temporary residents in the world (Romans 12:1); and the pillar at Egypt’s boundary points to the congregation of anointed Christians, which is “a pillar and support of the truth” (1 Timothy 3:15).',
      scriptures: ['Isaiah 19:19, 20', 'Matthew 24:21', 'Revelation 11:8', 'Romans 12:1', '1 Timothy 3:15']
    },
    {
      id: 'living-superior-1962', topic: 'living', src: 'w-flashes-2',
      stem: 'What did The Watchtower clarify in 1962 about “the superior authorities” of Romans 13:1?',
      options: [
        'They are Jehovah God and Jesus Christ, so Christians owe no obedience to any human government.',
        'They are the secular powers, and Christians must obey them absolutely, even in time of war.',
        'They are the secular powers, and Christians obey them only as long as God’s law allows.',
        'They are the congregation elders, who must be obeyed in everything they decide for the flock.',
        'They are the angels who carry out Jehovah’s judgments on the nations of the world.'
      ],
      answer: 2,
      why: 'The early Bible Students took “the higher powers” of Romans 13:1 to mean the civil authorities. They thought a Christian conscripted in wartime was obliged to wear a uniform, carry a weapon and go to the front, and that, because he could not kill a fellow human, he might have to shoot into the air. In reaction to that view, The Watch Tower of June 1 and 15, 1929, applied the expression to Jehovah God and Jesus Christ. It was chiefly that position which was set right in 1962. The Watchtower of November 15 and December 1, 1962, explained the matter by pointing to Jesus’ words at Matthew 22:21, “Pay back Caesar’s things to Caesar, but God’s things to God,” and to the apostles’ statement at Acts 5:29, “We must obey God as ruler rather than men.” So the superior authorities are the secular powers, but a Christian’s subjection to them is relative rather than absolute: he obeys them only as far as this does not mean going against God’s law.',
      scriptures: ['Romans 13:1', 'Matthew 22:21', 'Acts 5:29']
    },
    {
      id: 'kingdom-babylon-1963', topic: 'kingdom', src: 'kr-kingdom-light',
      stem: 'What did The Watchtower make clear in 1963 about the scope of “Babylon the Great”?',
      options: [
        'It is Christendom alone, the churches that claim to be Christian but teach false doctrine.',
        'It is the political powers of the world, including the United Nations and its member states.',
        'It is the commercial system of big business that exploits the peoples of the earth.',
        'It is ancient Babylon rebuilt in the land of Shinar during the last days of this system.',
        'It is the whole world empire of false religion, which is broader than Christendom alone.'
      ],
      answer: 4,
      why: 'Chapter 5 of God’s Kingdom Rules! notes that the faithful slave’s spiritual food has consistently called attention to the corruption of big business and warned God’s people against its materialism, and that the publications of the Watch Tower Bible and Tract Society have kept attention on the religious part of Satan’s organization. In 1963 The Watchtower made clear that “Babylon the Great” stands for more than Christendom: it is the entire world empire of false religion. The call to get out of her therefore reaches people in every land and culture, not only those in the churches of Christendom, and it has helped God’s people everywhere to cleanse themselves of false religious practices (Revelation 18:2, 4).',
      scriptures: ['Revelation 18:2, 4']
    },
    {
      id: 'living-tobacco-1973', topic: 'living', src: 'kr-moral-refinements',
      stem: 'How did the congregation’s handling of tobacco use change in 1973?',
      options: [
        'Tobacco use was still allowed in the congregation, though it barred one from Bethel service and the pioneer work.',
        'Using tobacco now barred a Witness from good standing, and those who refused to stop were removed.',
        'Tobacco use became a matter of personal conscience, with no congregation action of any kind.',
        'Only those who smoked in public were to be disciplined, while private use was overlooked.',
        'Tobacco users were required to move to a different congregation until they had stopped the habit.'
      ],
      answer: 1,
      why: 'Even before the last days began, Christ’s servants viewed tobacco unfavorably. In the Watch Tower of August 1, 1895, Brother Russell commented on 2 Corinthians 7:1 that he could not see how using tobacco in any form would bring glory to God or profit to a Christian. In 1935 The Watchtower spoke of tobacco in very strong terms and made clear that anyone who chewed or smoked it could not stay in the Bethel family or represent the organization as a pioneer or in the traveling ministry. The Watchtower of June 1, 1973, went further: a Witness who kept up this harmful and defiling habit could no longer remain in good standing in the congregation, and those who refused to stop were to be disfellowshipped, as removal from the congregation was then called.',
      scriptures: ['2 Corinthians 7:1']
    },
    {
      id: 'living-blood-fractions', topic: 'living', src: 'qfr-blood-fractions',
      stem: 'According to the June 15, 2000 Questions From Readers, how do Jehovah’s Witnesses view blood fractions?',
      options: [
        'Every fraction derived from blood is prohibited, so no Christian may accept any of them.',
        'Fractions are approved for all Witnesses, since they are no longer really blood in any sense.',
        'The elders of the congregation decide which fractions each member is permitted to accept.',
        'Fractions may be accepted only in life-threatening emergencies, and never for chronic conditions at all.',
        'The Bible is silent on details, so each Christian must make his own conscientious decision before God.'
      ],
      answer: 4,
      why: 'The Watchtower’s Questions From Readers article “Do Jehovah’s Witnesses accept any medical products derived from blood?” (June 15, 2000, pp. 29-31) begins by stating that Jehovah’s Witnesses do not accept blood, and that new questions have come up because blood can now be separated into four primary components — red cells, white cells, platelets and plasma — and into fractions taken from those components. When transfusions of whole blood became widespread after World War II, Witnesses saw that this was contrary to God’s law. Most transfusions today use one of the primary components rather than whole blood, and Witnesses hold that taking whole blood or any of those four primary components violates God’s law. On the matter of fractions the Bible gives no details; each Christian has to make his own conscientious decision before God. Some decline anything derived from blood, including fractions, because God’s law to Israel required that blood taken from a creature be poured out on the ground (Deuteronomy 12:22-24); their sincere, conscientious stand is to be respected. Others refuse whole blood and the primary components but may allow a doctor to treat them with a fraction extracted from those components. Either way, the matter is serious and each Christian must decide conscientiously, after careful and prayerful meditation (Acts 15:28, 29).',
      scriptures: ['Deuteronomy 12:22-24', 'Acts 15:28, 29']
    },
    {
      id: 'jesus-ransom-2011', topic: 'jesus', src: 'w-ransom-correspondence',
      stem: 'What did the June 15, 2011 study article clarify about the “corresponding ransom”?',
      options: [
        'Only Jesus’ perfect life corresponded to Adam’s; his life alone made up the ransom for all mankind.',
        'Jesus’ life plus the lives of all his potential perfect descendants together made up the ransom for mankind.',
        'The ransom consisted of Jesus’ blood alone, without reference to his perfect human life at all.',
        'The ransom was paid to Satan, who had the right to hold the human family in bondage to sin and death.',
        'The ransom included the lives of the angels who supported Jesus during his earthly ministry.'
      ],
      answer: 0,
      why: 'Paul describes Jesus’ sacrifice as “a corresponding ransom” (1 Timothy 2:6). Since Adam’s sin brought imperfection and death to billions of his descendants, and Jesus as a perfect man could have become the father of billions of perfect children, it used to be reasoned that the ransom consisted of Jesus’ life together with the lives of all those potential descendants — a sacrifice matching Adam and his imperfect offspring. The Watchtower article “God Recommends His Love to Us” (June 15, 2011, pp. 11-15) points out that the Bible says nothing about any potential children of Jesus forming part of the ransom. Romans 5:15-19 attributes the release to the death of one man: the correspondence is between Jesus’ perfect life and Adam’s, and the focus should be on Jesus Christ alone. His “one act of justification,” his course of obedience that went as far as death, made it possible for people of all kinds to receive the free gift of life (2 Corinthians 5:14, 15).',
      scriptures: ['1 Timothy 2:6', 'Romans 5:15-19', '2 Corinthians 5:14, 15']
    },
    {
      id: 'org-slave-2013', topic: 'org', src: 'w-faithful-slave',
      stem: 'What did the July 15, 2013 study article clarify about the faithful and discreet slave?',
      options: [
        'It is all anointed Christians on earth as a group, appointed at Pentecost 33 C.E. to feed the flock.',
        'It is the Governing Body alone, acting as a board of directors with a president at its head.',
        'It is every Christian who shares in the preaching work, whether anointed or of the other sheep.',
        'It is a small group of anointed brothers at headquarters who prepare and dispense spiritual food.',
        'It is a single individual who serves as the president of the Watch Tower Bible and Tract Society.'
      ],
      answer: 3,
      why: 'Earlier publications of Jehovah’s Witnesses said that Jesus appointed the faithful slave over his domestics at Pentecost 33 C.E.; that the slave stands for all anointed Christians on earth as a group at any one time since then; that the domestics are those same anointed ones viewed as individuals; and that in 1919 the slave was appointed “over all his belongings.” The Watchtower article “Who Really Is the Faithful and Discreet Slave?” (July 15, 2013, pp. 20-25) explained that the illustration is fulfilled only in the time of the end, after 1914, because it belongs to Jesus’ prophecy about the sign of his presence. The slave consists of a small group of anointed brothers who are directly involved in preparing and dispensing spiritual food during Christ’s presence. They have served together at headquarters throughout the last days, and in recent decades the slave has been closely identified with the Governing Body; the singular word “slave” shows that it is composite, and the Governing Body makes its decisions collectively. After Jesus and his Father inspected the spiritual temple from 1914 to early 1919 (Malachi 3:1-4), Jesus in 1919 chose capable anointed brothers from among the faithful Bible Students and appointed them over his domestics. The domestics are those who are fed: at first all anointed ones, and later the great crowd of other sheep as well (John 10:16); Governing Body members, as individuals, are domestics too. The second appointment, over all the Master’s belongings, comes when Jesus arrives for judgment during the great tribulation (Matthew 24:45-47), and the slave receives no greater heavenly reward than the rest of the 144,000 (Luke 22:28-30).',
      scriptures: ['Malachi 3:1-4', 'John 10:16', 'Matthew 24:45-47', 'Luke 22:28-30']
    },
    {
      id: 'kingdom-tribulation-2013', topic: 'kingdom', src: 'w-great-tribulation',
      stem: 'How was the timing of the great tribulation clarified in the July 15, 2013 study article?',
      options: [
        'It began in 1914 with World War I and was cut short in 1918, with Armageddon still to come.',
        'It begins when the United Nations attacks false religion; 1914 was the start of the pangs of distress.',
        'It began in 66 C.E. when the Roman army attacked Jerusalem and will never be repeated again in our day.',
        'It will begin with a war among the nations, followed later by the destruction of false religion.',
        'It is a long period that started at Pentecost 33 C.E. and will end at the battle of Armageddon.'
      ],
      answer: 1,
      why: 'For a number of years the great tribulation was thought to have begun in 1914 with World War I, with Jehovah cutting the days short in 1918 when the war ended so that the remnant could preach to all nations. It was thought to have three phases: a beginning (1914-1918), an interruption (from 1918 onward) and a conclusion at Armageddon. Further study of Jesus’ prophecy showed that part of it has two fulfillments, one in Judea in the first century and a worldwide one in our day. The events that began in 1914 are therefore not the start of the great tribulation but the “beginning of pangs of distress” (Matthew 24:8), corresponding to what happened in Jerusalem and Judea from 33 C.E. to 66 C.E. The great tribulation will begin, not with a war among nations, but with an attack on false religion: the disgusting thing will “stand in a holy place” when the United Nations attacks Christendom and the rest of Babylon the Great (Matthew 24:15, 16; Revelation 17:16-18). Jehovah will cut that attack short so that true religion is not destroyed along with the false, and Armageddon will be the climax of the great tribulation (Matthew 24:21, 22).',
      scriptures: ['Matthew 24:8', 'Matthew 24:15, 16', 'Revelation 17:16-18', 'Matthew 24:21, 22']
    },
    {
      id: 'kingdom-christendom-2018', topic: 'kingdom', src: 'rr-christendom-jerusalem',
      stem: 'Why do the publications no longer call Christendom the antitypical Jerusalem?',
      options: [
        'The type-and-antitype method of interpreting Bible prophecy has been abandoned altogether in recent years.',
        'Jerusalem was never a centre of pure worship, so it cannot be a picture of anything else.',
        'The word “Christendom” is too modern to be used in connection with Bible prophecy.',
        'The antitype of Jerusalem is now understood to be the congregation of anointed Christians.',
        'Scripturally unsupported: Christendom has always taught false doctrine and has lacked God’s favor.'
      ],
      answer: 4,
      why: 'Earlier publications of the Watch Tower Bible and Tract Society called Christendom the antitype of apostate Jerusalem, and conditions in unfaithful Jerusalem — idolatry and widespread corruption — do remind us of Christendom. In recent years, though, the publications of Jehovah’s Witnesses — The Watchtower and the book Pure Worship of Jehovah—Restored At Last! among them — have avoided the type-antitype approach to prophecy unless the Bible gives a clear basis for it. Jerusalem was once a centre of pure worship before its inhabitants became apostate; Christendom has never practiced pure worship, having taught false doctrine from its beginning in the fourth century C.E. Moreover, after the Babylonians destroyed Jerusalem (2 Chronicles 36:17-20), Jehovah restored the city to his favor and it again became the centre of true worship. Christendom has never had God’s favor, and when it is destroyed during the great tribulation (Matthew 24:21), it will never rise again. So we may say that this or that prophecy fulfilled on unfaithful Jerusalem reminds us of what we see in Christendom, but there appears to be no Scriptural basis for calling Christendom the antitypical Jerusalem.',
      scriptures: ['2 Chronicles 36:17-20', 'Matthew 24:21']
    },
    {
      id: 'kingdom-north-2020', topic: 'kingdom', src: 'w-king-north',
      stem: 'Why did the 2020 study articles stop listing Emperor Aurelian and Queen Zenobia as kings of Daniel 11?',
      options: [
        'Daniel 11 names only rulers who directly influenced God’s people, and no such group existed then.',
        'Their reigns were too short to match the time periods that the prophecy of Daniel chapter 11 describes.',
        'They ruled west of the land of Israel, not north or south of it, as the prophecy requires.',
        'They were friendly to the Jews, so they could not have been enemies of God’s people at all.',
        'The book of Daniel was written after their time, so it could not have referred to them.'
      ],
      answer: 0,
      why: 'To understand Daniel chapter 11, we must remember, as The Watchtower article “The King of the North” in the Time of the End (May 2020, pp. 2-7) points out, that it names only rulers and governments that directly influenced God’s people. The angel told Daniel that he had come to explain what would befall “your people” in the final part of the days (Daniel 10:14). Three factors stayed constant: the kings dealt with God’s people in a significant way; their treatment of God’s people showed that they hated Jehovah; and the two kings struggled for power with each other. During the second century C.E. the true Christian congregation began to be overrun by false Christians, and from then until the late 19th century there was no organized group of God’s servants on earth (Matthew 13:36-43). The prophecy could not apply to rulers who held power between the second century and the second half of the 19th century, because there was no organized group of God’s people for them to attack. For that reason it is no longer considered appropriate to list Roman Emperor Aurelian (270-275 C.E.) as a king of the north or Queen Zenobia (267-272 C.E.) as a king of the south; this updates chapters 13 and 14 of the book Pay Attention to Daniel’s Prophecy! The kings would reappear in the late 19th century: God’s people began to organize from 1870 onward, and the king of the north reappeared in 1871 with the establishment of the German Empire.',
      scriptures: ['Daniel 10:14', 'Matthew 13:36-43']
    },
    {
      id: 'org-removed-help-2024', topic: 'org', src: 'w-removed-help',
      stem: 'What did the August 2024 study article say about helping those who have been removed from the congregation?',
      options: [
        'They are still called disfellowshipped, and no Witness may greet them or invite them to a congregation meeting.',
        'They are reinstated automatically after a few months if they have stopped the wrong conduct.',
        'The congregation no longer announces their removal, in order not to humiliate them before others.',
        'Elders visit them and appeal for them to return; greeting one at a meeting is a matter of conscience.',
        'They may continue to socialize with congregation members as long as they attend the meetings.'
      ],
      answer: 3,
      why: 'The Watchtower article “Help for Those Who Are Removed From the Congregation” (August 2024, pp. 26-31) takes its direction from Paul’s words at 1 Corinthians 5:13, “Remove the wicked person from among yourselves.” When an unrepentant wrongdoer is removed, an announcement is made — not to humiliate him, but so that the congregation can “stop keeping company” with him, “not even eating with” him (1 Corinthians 5:9-11). A footnote says that such ones will no longer be referred to as disfellowshipped; in harmony with Paul’s words, they are now spoken of as removed from the congregation. We do not socialize with a removed person, but we should view him as a lost sheep, not a lost cause. When the elders inform him that he will be removed, they explain what steps he can take to return, and in most cases they tell him that they would like to meet him again after a few months to see whether he has had a change of heart; even if he has not, they will make periodic efforts to contact him. Elders also try to locate and visit people who were removed in the past, offer to pray with them and warmly appeal for them to return; if a person who has been away for many years wants to return, they might arrange for someone to conduct a Bible study with him even before he is reinstated, and when a sinner repents and abandons his wrong course, he can be reinstated without delay (2 Corinthians 2:6-8). In the past, we would not greet a removed person; now each Christian uses his Bible-trained conscience in deciding whether to invite him to a meeting or to greet and welcome him there, though without an extended conversation or socializing. If a person is actively promoting apostate teachings or other wrongdoing, the elders would not arrange to visit him, and we would neither greet him nor invite him to a meeting (2 John 9-11).',
      scriptures: ['1 Corinthians 5:13', '1 Corinthians 5:9-11', '2 Corinthians 2:6-8', '2 John 9-11']
    },
    {
      id: 'living-education-2026', topic: 'living', src: 'w-additional-education',
      stem: 'What does the May 2026 study article say about deciding whether to obtain additional education?',
      options: [
        'Higher education is still discouraged for all Christians, since its dangers have not changed at all since 2005.',
        'It is a personal matter; each Christian weighs Bible principles and decides for himself before God.',
        'The elders must approve any course of study before a Christian may enrol in it.',
        'Only young people who plan to pioneer may pursue additional education after finishing school.',
        'Additional education is required for all Christians so that they can support the preaching work.'
      ],
      answer: 1,
      why: 'The Watchtower article “Make Wise Decisions Regarding Additional Education” (May 2026, pp. 14-19) recalls that in the past The Watchtower discouraged certain kinds of additional education; for example, “Parents—What Future Do You Want for Your Children?” in the October 1, 2005, Watchtower commented on the dangers of higher education. Those dangers still exist, but whether to obtain additional education is now presented as a personal matter. Each Christian — or, for young children, each family head — should prayerfully consider Bible principles and the particular circumstances of the educational program before deciding, and no Christian, elders included, should judge a fellow Christian’s personal decision (James 4:12). Since each person must “carry his own load of responsibility” (Galatians 6:5), each adult Christian makes his or her own decision, while parents are responsible for decisions about a young child’s education. Education is to be viewed as a means of supporting oneself while giving priority to serving Jehovah wholeheartedly (Matthew 6:33).',
      scriptures: ['James 4:12', 'Galatians 6:5', 'Matthew 6:33']
    },
    {
      id: 'god-trinity-1882', topic: 'god', src: 'w-insight-given',
      stem: 'What did the Watch Tower state about the Trinity in 1882?',
      options: [
        'The Father, the Son and the holy spirit are three persons in one God, just as the creeds say.',
        'The Trinity is not mentioned in the Bible, but it is a helpful way to describe the one God.',
        'The Son and the Father are the same person, so the Trinity is true in a sense.',
        'The Bible does not say whether the Trinity is true, so the matter was left open for study.',
        'The teaching of three Gods in one person, or one God in three persons, is unscriptural.'
      ],
      answer: 4,
      why: 'Christendom has long treated those who do not confess the Trinity as heretics. Jehovah’s servants, however, have held that the Holy Scriptures, not the creeds and traditions of uninspired men, are the standard for determining truth. On that basis, in 1882 the dedicated Bible students stated plainly in the Watch Tower that they believed in Jehovah God, Jesus and the holy spirit but rejected as totally unscriptural the teaching that these are three Gods in one person, or one God in three persons. They had looked beneath the surface and found the roots of Trinitarian belief in non-Christian religions. They also saw that where certain Bible texts appeared to support the Trinity, this was due to the translators’ bias rather than to the oldest original-language manuscripts. The teaching that claims to honor Jesus actually contradicts his words and dishonors Jehovah: the Son said he could do nothing on his own initiative (John 5:19), that the Father is greater than he is (John 14:28), and that he was ascending to his Father and their God (John 20:17).',
      scriptures: ['John 5:19', 'John 14:28', 'John 20:17']
    },
    {
      id: 'life-soul-origin-1894', topic: 'life', src: 'w-insight-given',
      stem: 'In 1894, what did the Watch Tower say about the origin of the teaching that human souls are immortal?',
      options: [
        'It is the essence of heathen religion, and its first teacher was Satan, as the Bible shows.',
        'It was first taught by the Greek philosophers Socrates and Plato, who made a philosophy out of it.',
        'It was taught by the ancient Egyptians and was later adopted by the nation of Israel.',
        'It originated with the apostles and was later corrupted by the churches of Christendom.',
        'It came from the Jews of the first century, who added it to the Law of Moses.'
      ],
      answer: 0,
      why: 'More than a century ago, the faithful and discreet slave came to see that the soul is not an intelligent, detachable spirit living inside a human but is the person himself. In 1880 the Watch Tower examined the original-language words rendered Sheol and Hades and concluded that they mean the grave; it also showed that those consigned to Gehenna are destroyed, not tormented. In 1894 the magazine asked where the popular notion that all humans possess immortality came from. Its answer was that the doctrine is not taught by God’s inspired witnesses but is the very essence of all heathen religions. Socrates and Plato were not its first teachers; they refined it and turned it into a philosophy, making it more attractive to the educated class. The earliest record of the false teaching is in the Bible itself, and its teacher was Satan. He led Eve to believe that she would not die at all (Genesis 3:1-5), and later he originated the teaching that humans have an immortal soul that survives the death of the body.',
      scriptures: ['Genesis 3:1-5']
    },
    {
      id: 'god-vindication', topic: 'god', src: 'w-flashes-2',
      stem: 'For a long time Witnesses spoke of “the vindication of Jehovah’s name.” Why is that expression no longer used?',
      options: [
        'The word “vindication” is not found in the Bible, so it was dropped from the vocabulary of the Witnesses.',
        'Jehovah’s name needs no vindication because it has already been sanctified by his faithful people.',
        'The name Jehovah is too sacred to be used in connection with any legal argument or court case.',
        'Jehovah’s sovereignty is what is vindicated, while his name is sanctified, as Jesus taught us to pray.',
        'The emphasis has shifted to the ransom, which is the central theme of the Bible’s message.'
      ],
      answer: 3,
      why: 'For a long time Witnesses spoke of the vindication of Jehovah’s name. The Watchtower article “Part 2—Flashes of Light—Great and Small” (May 15, 1995, pp. 21-26) asks whether Satan or any of his agents ever called the name into question, as if Jehovah had no right to it, and answers no. What was challenged was Jehovah’s right to rule, so The Watchtower and the Society’s other publications no longer speak of his name as being vindicated; they speak of his sovereignty as being vindicated and of his name as being sanctified. This agrees with the petition Jesus taught us to pray, “Let your name be sanctified” (Matthew 6:9). The prophets often tell of Jehovah sanctifying his name, which the Israelites did not challenge but profaned (Ezekiel 36:23). The 1971 book “The Nations Shall Know That I Am Jehovah”—How? drew this distinction, and the 1973 and 1975 books followed the same pattern.',
      scriptures: ['Matthew 6:9', 'Ezekiel 36:23']
    },
    {
      id: 'kingdom-four-classes-1917', topic: 'kingdom', src: 'kr-kingdom-light',
      stem: 'What did the 1917 book The Finished Mystery say about the four groups of people and their hopes?',
      options: [
        'There are two degrees of heavenly salvation and two degrees of earthly salvation, making four groups.',
        'There is one heavenly class of 144,000 rulers and one earthly class of the great crowd, making two groups.',
        'There are three groups: the 144,000, the great crowd, and the world of mankind in general.',
        'There are four earthly groups, each one ruling over the group below it during the Millennium.',
        'There is one group only, since all faithful people will go to heaven to rule with Jesus Christ.'
      ],
      answer: 0,
      why: 'The 1917 book claimed that there were two levels of heavenly salvation and two levels of earthly salvation. First, there were the 144,000, who would rule with Christ. Second, there was the great multitude, thought to be nominal Christians still in the churches of Christendom who had a measure of faith but not enough to take a firm stand of integrity; they would be given lesser positions in heaven. As to the earth, it was thought that a third group, the “ancient worthies” — such faithful ones as Abraham and Moses — would have positions of authority over the fourth group, the world of mankind. Chapter 5 of God’s Kingdom Rules! notes that before it was Christ’s time to reveal the identity of the great crowd, much that was said on the subject veered wide of the clear truths known today. Holy spirit guided Christ’s followers progressively: in 1923 The Watch Tower drew attention to a group with no heavenly aspirations who would live on earth under Christ’s reign; in 1932 it discussed Jonadab, who attached himself to God’s anointed Israelite King Jehu to support him in the war against false worship (2 Kings 10:15-17), and applied this to a class that Jehovah would take through the Armageddon trouble to live on the earth; and in 1935 the great multitude was identified as an earthly class, the same as the sheep in Jesus’ parable (Matthew 25:33-40).',
      scriptures: ['2 Kings 10:15-17', 'Matthew 25:33-40']
    },
    {
      id: 'life-first-resurrection', topic: 'life', src: 'w-first-resurrection',
      stem: 'According to the January 1, 2007 study article, when does “the first resurrection” of anointed Christians take place?',
      options: [
        'It began in 1914 and was completed when the last of the 144,000 were gathered to heaven in 1935.',
        'It takes place all at once at the battle of Armageddon, when Christ comes to judge the nations.',
        'It began early in Christ’s presence and has continued progressively since then, over a period of time.',
        'It began at Pentecost 33 C.E. and has continued through the centuries whenever an anointed Christian dies.',
        'It will not begin until the Thousand Year Reign of Christ starts, together with the earthly resurrection.'
      ],
      answer: 2,
      why: 'The Watchtower article “The First Resurrection”—Now Under Way! (January 1, 2007, pp. 25-30) presents strong evidence that the first resurrection is now under way. Anointed members of “the Israel of God” must join the Lord Jesus Christ in heavenly glory (Galatians 6:16; 1 Thessalonians 4:17). Revelation chapter 12 shows that the war in heaven began in 1914, and none of Christ’s anointed followers are said to be with Jesus in that heavenly war; but Revelation 17:14 says that “those called and chosen and faithful” will be with the Lamb when he conquers the nations after the destruction of Babylon the Great. Reasonably, then, anointed ones who die before Armageddon are resurrected sometime between 1914 and Armageddon. One of the 24 elders reveals the identity of the great crowd to John (Revelation 7:9-15); since the correct identity of the great crowd was made known to God’s anointed servants in 1935, that resurrected elder would have had to be in heaven by 1935 at the latest, indicating that the first resurrection began between 1914 and 1935. The spring of 1918 is a possible time, since Jesus was enthroned in the fall of 1914 and was resurrected three and a half years after his anointing. Paul wrote that “those who are dead in union with Christ will rise first” and that the living “who survive to the presence of the Lord” would not precede those who fell asleep in death (1 Thessalonians 4:15-17). So the first resurrection began early in Christ’s presence and continues “during his presence” (1 Corinthians 15:23); rather than occurring all at once, it takes place over a period of time. The white robes of Revelation 6:9-11 are given to the individuals whose blood was shed, showing that members of the 144,000 who died were raised to heavenly life.',
      scriptures: ['Galatians 6:16', '1 Thessalonians 4:15-17', 'Revelation 7:9-15', '1 Corinthians 15:23', 'Revelation 6:9-11']
    },
    {
      id: 'kingdom-tribulation-status-2024', topic: 'kingdom', src: 'w-future-judgments',
      stem: 'What did the May 2024 study article clarify about those who have not yet taken a stand for Jehovah when the great tribulation begins?',
      options: [
        'Once the great tribulation begins, the door is shut, so no unbeliever can ever take a stand for Jehovah and survive.',
        'The Flood is a prophetic type, so Noah’s ark shows exactly how God will judge people at that time.',
        'The Flood is not a prophetic type, and some may still have a change of heart and support Christ’s brothers.',
        'All who have not yet heard the good news will be resurrected, no matter how they later react.',
        'Only those who were already baptized before the great tribulation will be judged as sheep.'
      ],
      answer: 2,
      why: 'In the past, The Watchtower said that once the great tribulation begins, no unbelievers will be able to take their stand for Jehovah and survive Armageddon. That conclusion rested on viewing the Flood account as a prophetic type: just as Jehovah shut the door of the ark before the Flood, he would “shut the door” on Satan’s system at the beginning of the great tribulation, preventing any more people from being saved (Matthew 24:37-39). The Watchtower article “What Do We Know About Jehovah’s Future Judgments?” (May 2024, pp. 8-13) says the answer is no — there is no direct Scriptural support for treating the Flood as a prophetic type. Jesus compared “the days of Noah” to the time of his presence, but he did not imply that each person and each event had a corresponding antitype, or that the closing of the ark door had prophetic significance. What we do know is that at Armageddon people will be dealt with on the basis of how they have treated Christ’s brothers (Matthew 25:40), and that some of those brothers will still be on earth after the great tribulation starts and will not be taken to heaven until shortly before Armageddon; as long as they are on earth, honesthearted individuals may have the opportunity to support them and the work they are doing (Matthew 25:31, 32). Even after the great tribulation starts, some who see the destruction of Babylon the Great may recall that Jehovah’s Witnesses had long spoken of it and have a change of heart (Revelation 17:5), like the “vast mixed company” that joined Israel in the Exodus (Exodus 12:38). A person’s eternal future does not depend on when he happens to die or where he happens to live; Jehovah, the perfect Judge, will do what is right (Genesis 18:25). We do not know how Jehovah will deal with those who never had a chance to hear the good news, and we do not know whether some who die during the great tribulation from natural causes, accidents, or at the hands of other humans will be among the unrighteous who are resurrected; outright opposers whom Jehovah and his forces destroy at Armageddon will not be (2 Thessalonians 1:6-10).',
      scriptures: ['Matthew 24:37-39', 'Matthew 25:40', 'Matthew 25:31, 32', 'Revelation 17:5', 'Exodus 12:38', 'Genesis 18:25', '2 Thessalonians 1:6-10']
    },
    {
      id: 'kingdom-taken-along-2024', topic: 'kingdom', src: 'w-heeding-warnings',
      stem: 'How does the September 2024 study article apply Jesus’ words that one will be “taken along” and the other “abandoned”?',
      options: [
        'The one taken along is saved, and the other is abandoned to destruction when the world ends.',
        'Both expressions apply to people in general, one being taken to heaven and the other left on the earth.',
        'Both refer to the final judgment of the anointed; only faithful ones are taken along into the Kingdom.',
        'They describe the destruction of false religion, when some clergy are taken along and others abandoned.',
        'They apply only to the first century, when Christians were taken along and the Jewish nation was abandoned.'
      ],
      answer: 2,
      why: 'Before relating the three parables, Jesus described a final judgment of the anointed that would reveal who was approved. He spoke of two men working in a field and of two women working at a hand mill; in each case the two appear to be doing the same work, but one would be “taken along and the other abandoned” (Matthew 24:40, 41). He then urged his followers to keep on the watch (Matthew 24:42), and he said something similar after the parable of the virgins (Matthew 25:13). The Watchtower article “Are You Heeding the Warnings?” (September 2024, pp. 20-25) notes that these comments appear to be connected. So Jesus’ words apply to the final judgment of the anointed: only genuine, faithful anointed ones will be “taken along,” received by Jesus into the heavenly Kingdom (John 14:3). Any anointed ones who do not remain spiritually alert will not be gathered with the “chosen ones” (Matthew 24:31). By extension, all of God’s people, regardless of their hope, should view Jesus’ words as a warning to keep on the watch and remain faithful. Earlier publications of Jehovah’s Witnesses applied the words more generally: those who proved themselves ready would be “taken along,” or saved, when the ungodly world is destroyed, and others would be “abandoned” to destruction.',
      scriptures: ['Matthew 24:40, 41', 'Matthew 24:42', 'John 14:3', 'Matthew 24:31']
    },
    {
      id: 'bible-psalm-91', topic: 'bible', src: 'w-psalm-91',
      stem: 'How did the September 2026 study article adjust the understanding of the protection promised in Psalm 91?',
      options: [
        'It promises only spiritual security, not any protection from physical harm.',
        'It promises complete protection — spiritual, physical and emotional — for God’s people as a group.',
        'It promises that angels will shield every Christian from every injury, so that no servant of God can die.',
        'It applies only to the anointed, who will be kept safe from all harm during the great tribulation.',
        'It was fulfilled in the first century, so it has no application to Christians living in the last days.'
      ],
      answer: 1,
      why: 'As The Watchtower and the Society’s other publications had explained, Psalm 91 is a promise of spiritual security: Jehovah will always provide what his servants need so that they can protect themselves from spiritual dangers and safeguard their precious friendship with him. But The Watchtower article “Trust In Jehovah for Protection” (September 2026, pp. 2-7) asks whether the psalm promises only spiritual protection, and answers no: it is also a promise that Jehovah will protect his people as a group from physical and emotional harm at the hands of their enemies. Jesus’ response to Satan’s temptation shows this. Satan quoted Psalm 91:11, 12 as a promise of physical protection and tempted Jesus to jump off the temple battlement. Jesus did not say that the psalm does not promise physical protection; he replied, “You must not put Jehovah your God to the test” (Matthew 4:5-7). So Satan misused the psalm, not by referring to it as a promise of physical protection, but by using it to justify putting Jehovah to the test. Based on Jesus’ response, Psalm 91 is a promise of complete protection: spiritual as well as physical and emotional. The earlier view, cited in the September 2026 article from The Watchtower of December 1, 1974, p. 722, was that the psalm promised spiritual security and that Satan misused it by suggesting that it promised protection from physical harm.',
      scriptures: ['Psalm 91:11, 12', 'Matthew 4:5-7']
    },
    {
      id: 'spirit-bh10-origin', topic: 'spirit', src: 'bh-10',
      stem: 'Where did the angels come from, and how many are there, according to chapter 10 of What Does the Bible Really Teach?',
      options: [
        'They were made from the same substance as humans, but they are invisible to human eyes.',
        'They are a small group of ten thousand creatures who were created before the earth was made.',
        'Jehovah created them through his firstborn Son; hundreds of millions of them were created.',
        'They came into existence by themselves from the spirit realm and have existed from eternity.',
        'They are the spirits of faithful humans who died and were taken into the heavenly courts.'
      ],
      answer: 2,
      why: 'Chapter 10 of What Does the Bible Really Teach? says that Colossians 1:16 shows that all the spirit creatures called angels were individually created by Jehovah God through his firstborn Son. The Bible indicates that hundreds of millions of angels were created and that all of them are powerful (Psalm 103:20). When the earth was founded, “all the sons of God began shouting in applause,” which shows that angels existed before humans were created and even before the creation of the earth, and that they have feelings (Job 38:4-7).',
      scriptures: ['Colossians 1:16', 'Psalm 103:20', 'Job 38:4-7']
    },
    {
      id: 'spirit-bh10-support', topic: 'spirit', src: 'bh-10',
      stem: 'Which examples of angelic support does chapter 10 of What Does the Bible Really Teach? give from the Bible?',
      options: [
        'Angels healed every sick person in the first-century congregations and fed the crowds.',
        'Angels appeared to every believer in visions to tell them exactly what to do each day.',
        'Angels led Lot out of Sodom, shut the lions’ mouths for Daniel, and freed Peter from prison.',
        'Angels fought for Israel in every battle, and they made the sun stand still for Joshua at Gibeon.',
        'Angels wrote the books of the Bible for the prophets and carried them to Jerusalem.'
      ],
      answer: 2,
      why: 'Chapter 10 of What Does the Bible Really Teach? gives several examples. Two angels helped Lot and his daughters to survive the destruction of Sodom and Gomorrah (Genesis 19:15, 16). Daniel escaped the lions’ pit and said: “My God sent his angel and shut the mouth of the lions” (Daniel 6:22). In the first century, an angel freed the apostle Peter from prison (Acts 12:6-11). Angels also supported Jesus at the start of his earthly ministry (Mark 1:13), and shortly before his death an angel appeared and “strengthened him” (Luke 22:43).',
      scriptures: ['Genesis 19:15, 16', 'Daniel 6:22', 'Acts 12:6-11', 'Luke 22:43']
    },
    {
      id: 'spirit-bh10-demons', topic: 'spirit', src: 'bh-10',
      stem: 'How did some angels become demons, as chapter 10 of What Does the Bible Really Teach? explains?',
      options: [
        'They were created wicked from the beginning in order to test the obedience of the human family.',
        'They are the spirits of the giants who were born before the Flood and who later became gods.',
        'They were human kings who were worshiped as gods after their death and became powerful spirit creatures.',
        'They are fallen humans who were resurrected as spirits and who now live in the atmosphere.',
        'They left their place in God’s heavenly family and came to earth, taking on fleshly bodies.'
      ],
      answer: 4,
      why: 'Chapter 10 of What Does the Bible Really Teach? says that in Noah’s day other angels rebelled against Jehovah. They left their place in God’s heavenly family, came down to the earth, and took on fleshly bodies, as Genesis 6:2 reports: “The sons of the true God began to notice that the daughters of men were beautiful.” When God brought the global Flood, the rebellious angels were forced to abandon their fleshly bodies and return to heaven as spirit creatures (Genesis 7:17, 23). There they were treated as outcasts (2 Peter 2:4), and they put themselves on the side of the Devil, who became “the ruler of the demons” (Matthew 9:34).',
      scriptures: ['Genesis 6:2', 'Genesis 7:17, 23', '2 Peter 2:4', 'Matthew 9:34']
    },
    {
      id: 'spirit-bh10-divination', topic: 'spirit', src: 'bh-10',
      stem: 'What is divination, and why does chapter 10 of What Does the Bible Really Teach? say that we should avoid it?',
      options: [
        'It is the gift of prophecy that God gave to the first-century Christians in Jerusalem.',
        'It is a scientific method of predicting the weather that was used in Bible times.',
        'It is an attempt to learn the future or the unknown by astrology, tarot cards, or palm reading.',
        'It is the study of ancient prophecies, and it is harmless as long as no one is paid for it.',
        'It is a form of entertainment that is acceptable when it is practiced only on special occasions.'
      ],
      answer: 2,
      why: 'Chapter 10 of What Does the Bible Really Teach? says that the demons use spiritism to mislead people and that the Bible condemns spiritism and warns us to keep free from everything connected with it (Galatians 5:19-21). One type of bait used by the demons is divination, which is an attempt to find out about the future or about something unknown. Some forms are astrology, the use of tarot cards, crystal gazing, palmistry, and the search for omens in dreams. Acts 16:16-18 mentions “a demon of divination” that enabled a girl to practice fortune-telling; she lost this ability when the demon was cast out of her.',
      scriptures: ['Galatians 5:19-21', 'Acts 16:16-18']
    },
    {
      id: 'spirit-bh10-dead', topic: 'spirit', src: 'bh-10',
      stem: 'Why is it dangerous to try to communicate with the dead, according to chapter 10 of What Does the Bible Really Teach?',
      options: [
        'The dead are in a place of torment and may ask the living to pray for their release.',
        'The dead need the help of the living in order to move on to a better place in the spirit realm.',
        'The dead can become trapped between worlds and may return to haunt their own houses.',
        'The dead have ceased to exist, and demons can imitate a dead person’s voice to mislead people.',
        'The dead are angry when they are disturbed, and they can harm those who contact them.'
      ],
      answer: 3,
      why: 'Chapter 10 of What Does the Bible Really Teach? says that the demons mislead people by encouraging them to inquire of the dead. A spirit medium may give special information or speak in a voice that seems to be that of a dead person, but the demons can imitate that voice and give the medium information about the one who died (1 Samuel 28:3-19). Moreover, the dead have ceased to exist (Psalm 115:17). So “anyone who inquires of the dead” has been misled by wicked spirits and is acting contrary to the will of God (Deuteronomy 18:10, 11; Isaiah 8:19).',
      scriptures: ['1 Samuel 28:3-19', 'Psalm 115:17', 'Deuteronomy 18:10, 11', 'Isaiah 8:19']
    },
    {
      id: 'living-bh10-resist', topic: 'living', src: 'bh-10',
      stem: 'How can a person break free from wicked spirits, as chapter 10 of What Does the Bible Really Teach? explains?',
      options: [
        'By ignoring the problem, since wicked spirits have no real power and cannot harm anyone.',
        'By destroying everything related to spiritism, studying the Bible daily, and praying to Jehovah.',
        'By carrying an amulet for protection and by learning how to control the spirits for good purposes.',
        'By moving to another country and by avoiding all contact with other people for a time.',
        'By paying a medium to cast out the demon and by promising never to read the Bible again.'
      ],
      answer: 1,
      why: 'Chapter 10 of What Does the Bible Really Teach? points to the example of first-century Christians in Ephesus who practiced spiritism before becoming Christians. They brought their books on magic together and burned them up before everybody (Acts 19:19). Today, those who want to serve Jehovah need to get rid of everything related to spiritism, including books, magazines, movies, posters, music recordings, and amulets (1 Corinthians 10:21). They also need to take up “the large shield of faith” (Ephesians 6:16), which is strengthened by studying the Bible, and to carry on prayer on every occasion, using Jehovah’s name (Ephesians 6:18; Proverbs 18:10).',
      scriptures: ['Acts 19:19', '1 Corinthians 10:21', 'Ephesians 6:16', 'Ephesians 6:18', 'Proverbs 18:10']
    },
    {
      id: 'kingdom-bh3-purpose', topic: 'kingdom', src: 'bh-3',
      stem: 'What is God’s purpose for the earth, as chapter 3 of What Does the Bible Really Teach? explains it?',
      options: [
        'Jehovah wants the earth to remain mostly empty, with only a few survivors living in one garden.',
        'Jehovah wants the earth to be filled with happy, healthy people who live forever on it.',
        'Jehovah wants the earth destroyed by fire so that the righteous can live in heaven.',
        'Jehovah wants a small number of people to rule the earth while the rest are kept in ignorance.',
        'Jehovah wants people to live on the earth only for a short time before they pass into spirit life.'
      ],
      answer: 1,
      why: 'Chapter 3 of What Does the Bible Really Teach? says that God planted a garden in Eden and told Adam and Eve: “Be fruitful and become many, fill the earth and subdue it” (Genesis 1:28; 2:8, 9, 15). God’s purpose will be fulfilled, for he says, “I have spoken, and I will also carry it out” (Isaiah 46:9-11; 55:11), and he formed the earth to be inhabited (Isaiah 45:18). The righteous will possess the earth and live forever on it (Psalm 37:29; Revelation 21:3, 4).',
      scriptures: ['Genesis 1:28', 'Isaiah 45:18', 'Psalm 37:29']
    },
    {
      id: 'spirit-bh3-devil', topic: 'spirit', src: 'bh-3',
      stem: 'How did a powerful spirit son of God become Satan the Devil, according to chapter 3 of What Does the Bible Really Teach?',
      options: [
        'He came into existence by himself out of nothing and has always been equal to Jehovah in power.',
        'A wrong desire built up in his heart, and he acted on it by deceiving Eve with lies about God.',
        'God created him as a wicked creature from the beginning in order to test the first human pair.',
        'He was a mere animal, a literal serpent that was able to speak to Eve in the garden of Eden.',
        'He was the first human, Adam, who turned against God and was later called the Devil and Satan.'
      ],
      answer: 1,
      why: 'Chapter 3 of What Does the Bible Really Teach? explains that all of Jehovah’s creations are perfect, so the Devil was not created wicked. One of the powerful spirit sons of God allowed a wrong desire to build up in his heart, as James 1:13-15 describes, and then acted on it. He evidently heard God tell Adam and Eve to fill the earth (Genesis 1:27, 28) and wanted their worship for himself, so he deceived Eve with lies (Genesis 3:1-5). He thus became “Devil,” meaning “Slanderer,” and “Satan,” meaning “Opposer.”',
      scriptures: ['James 1:13-15', 'Genesis 3:1-5']
    },
    {
      id: 'god-bh3-challenge', topic: 'god', src: 'bh-3',
      stem: 'What challenge did Satan make when he led Adam and Eve into sin, as chapter 3 of What Does the Bible Really Teach? explains?',
      options: [
        'He challenged the right of humans to have children, claiming that the earth should stay empty.',
        'He challenged the truthfulness of the Bible, claiming that it was written by human liars.',
        'He challenged Jehovah’s way of ruling, claiming that humans can do better without God’s rule.',
        'He challenged Jehovah’s power, claiming that he was stronger than the Creator of the universe.',
        'He challenged the existence of the spirit realm, claiming that only material things are real.'
      ],
      answer: 2,
      why: 'Chapter 3 of What Does the Bible Really Teach? says that Satan led a rebellion and in effect charged: ‘God is a bad ruler. He tells lies and holds back good things from his subjects. Humans do not need to have God ruling over them. They can decide for themselves what is good and what is bad. And they will be better off under my rulership.’ It asks whether putting the rebels to death at once would have answered that challenge and proved that God’s way of ruling is right. Because God is just, he allowed time to answer the challenge and to show that the Devil is a liar. Each of us can support Jehovah’s side (Psalm 73:28; Proverbs 27:11).',
      scriptures: ['Psalm 73:28', 'Proverbs 27:11']
    },
    {
      id: 'kingdom-bh3-ruler', topic: 'kingdom', src: 'bh-3',
      stem: 'What evidence does chapter 3 of What Does the Bible Really Teach? give that Satan is the ruler of this world?',
      options: [
        'Satan rules only the spirit realm, while humans have always ruled themselves without his influence.',
        'Satan became the ruler of this world only after the destruction of Jerusalem in the year 70 C.E.',
        'Jesus called Satan “the ruler of this world” and did not deny that the kingdoms were Satan’s.',
        'The Bible says that Jehovah and Jesus are the rulers of this world and that Satan has no authority.',
        'Satan has never had any power over human governments, so the idea that he rules is a myth.'
      ],
      answer: 2,
      why: 'Chapter 3 of What Does the Bible Really Teach? points to the temptation in which Satan showed Jesus all the kingdoms of the world and offered them to him (Matthew 4:8, 9; Luke 4:5, 6). Jesus did not deny that these governments were Satan’s, which he surely would have done if Satan were not the power behind them. Jesus called Satan “the ruler of this world” (John 12:31; 14:30; 16:11), the Bible calls him “the god of this system of things” (2 Corinthians 4:3, 4), and 1 John 5:19 says that the whole world is lying in the power of the wicked one.',
      scriptures: ['Matthew 4:8, 9', 'John 12:31', '1 John 5:19']
    },
    {
      id: 'life-bh3-new-earth', topic: 'life', src: 'bh-3',
      stem: 'What does chapter 3 of What Does the Bible Really Teach? say the “new earth” is?',
      options: [
        'It is another name for heaven, the place where all faithful people will live with God.',
        'It is the land of Israel, which will be restored and given back to the natural Jews.',
        'It is a symbolic term for the Christian congregation, made up of the 144,000 alone.',
        'It is a society of people who receive God’s approval and live righteously on the earth.',
        'It is a new planet that God will create to replace the present earth after destroying it.'
      ],
      answer: 3,
      why: 'Chapter 3 of What Does the Bible Really Teach? quotes 2 Peter 3:13 and Isaiah 65:17 about “new heavens and a new earth.” It explains that sometimes “the earth” in the Bible means the people who live on the earth (Genesis 11:1), so the righteous “new earth” is a society of people who receive God’s approval. It describes the blessings that this society will enjoy: no more wickedness, war or crime (Psalm 37:10, 11; Psalm 46:9), security (Isaiah 32:18; Micah 4:4), abundant food (Psalm 72:16), a global paradise (Isaiah 65:21-24), peace with animals (Isaiah 11:6-9), and no sickness (Isaiah 33:24).',
      scriptures: ['2 Peter 3:13', 'Isaiah 65:17', 'Psalm 37:10, 11']
    },
    {
      id: 'jesus-bh4-messiah', topic: 'jesus', src: 'bh-4',
      stem: 'What do the titles “Messiah” and “Christ” mean, according to chapter 4 of What Does the Bible Really Teach?',
      options: [
        'Both titles mean “Anointed One,” one appointed by God to a special position.',
        'Both titles mean “Savior,” one who delivers people from the power of sin and death.',
        'Both titles mean “Prophet,” one who speaks to people on behalf of God the Father.',
        'Both titles mean “High Priest,” one who offers sacrifices to God for the people.',
        'Both titles mean “Son of Man,” one who rules over the nations of the earth.'
      ],
      answer: 0,
      why: 'Chapter 4 of What Does the Bible Really Teach? explains that “Messiah” comes from a Hebrew word and “Christ” from a Greek word, and both mean “Anointed One.” The promised One would be anointed, that is, appointed by God to a special position. The disciples were fully convinced that Jesus was the foretold Messiah; Simon Peter said: “You are the Christ” (Matthew 16:16). At Jesus’ baptism in 29 C.E., God’s spirit was poured out on him and a voice from heaven said, “This is my Son, the beloved, whom I have approved” (Matthew 3:16, 17); at that moment Jesus became the Messiah, or Christ.',
      scriptures: ['Matthew 16:16', 'Matthew 3:16, 17']
    },
    {
      id: 'jesus-bh4-prophecy', topic: 'jesus', src: 'bh-4',
      stem: 'Which two prophecies does chapter 4 of What Does the Bible Really Teach? cite as proof that Jesus was the promised Messiah?',
      options: [
        'Moses foretold that the Messiah would come out of Egypt, and Daniel 7 named the year 70.',
        'Zechariah foretold that the Messiah would be born in Nazareth, and Micah 5 named the year 1914.',
        'Amos foretold that the Messiah would be born in Hebron, and Isaiah 53 named the year 607 B.C.E.',
        'Micah foretold the Messiah’s birth in Bethlehem, and Daniel 9:25 pointed to the year 29 C.E.',
        'Isaiah foretold that the Messiah would be born in Jerusalem, and Psalm 2 named the year 33 C.E.'
      ],
      answer: 3,
      why: 'Chapter 4 of What Does the Bible Really Teach? gives two examples. More than 700 years in advance, Micah foretold that the promised One would be born in Bethlehem, a small town in Judah (Micah 5:2), and Jesus was born in that very town (Matthew 2:1, 3-9). Many centuries in advance, Daniel 9:25 pointed to the very year when the Messiah was to appear, 29 C.E. It notes that the fulfillment of these and other prophecies proves that Jesus was the promised Messiah, and that Jesus became the Messiah at his baptism (Matthew 3:16, 17).',
      scriptures: ['Micah 5:2', 'Daniel 9:25']
    },
    {
      id: 'jesus-bh4-firstborn', topic: 'jesus', src: 'bh-4',
      stem: 'What does chapter 4 of What Does the Bible Really Teach? say it means that Jesus is “the firstborn of all creation” and “the only-begotten Son”?',
      options: [
        'He was the first person to receive holy spirit, and he is the only one who can give it to others.',
        'He was God’s first creation, the only one God directly created and used to make all other things.',
        'He was the first human to be born again, and he is the only one who can be called a son of God.',
        'He is the oldest of all created beings, but he was not involved in creating anything else in heaven or on earth.',
        'He is the oldest of all created beings, but he was not involved in creating anything else at all.'
      ],
      answer: 1,
      why: 'Chapter 4 of What Does the Bible Really Teach? says that Jesus is called “the firstborn of all creation” because he was God’s first creation (Colossians 1:15). He is the “only-begotten Son” (John 3:16), which means that he is the only one directly created by God. Jesus is also the only one whom God used when He created all other things (Colossians 1:16), and he is called “the Word” (John 1:14), which tells us that he spoke for God. It adds that the Son is not equal to God: he was created and had a beginning, whereas Jehovah has no beginning or end (Psalm 90:2), and the Father is greater than the Son (John 14:28; 1 Corinthians 11:3).',
      scriptures: ['Colossians 1:15', 'John 3:16', 'Colossians 1:16']
    },
    {
      id: 'jesus-bh4-birth', topic: 'jesus', src: 'bh-4',
      stem: 'How did Jehovah’s only-begotten Son come to be born as a human, according to chapter 4 of What Does the Bible Really Teach?',
      options: [
        'Jehovah transferred his Son’s life to the womb of the virgin Mary; no human father was involved.',
        'Jehovah created a new human life in Mary, so the Son did not exist before he was born as a human.',
        'The Son took the form of a human spirit that looked like a man but had no real physical body.',
        'Mary conceived by natural means, and the Son entered the child at his birth in Bethlehem.',
        'The Son was born as a spirit creature in heaven and then appeared on earth as an adult man.'
      ],
      answer: 0,
      why: 'Chapter 4 of What Does the Bible Really Teach? says that Jesus willingly left heaven to live as a human, and that Jehovah performed a miracle: he transferred the life of his firstborn Son from heaven to the womb of a Jewish virgin named Mary, and no human father was involved (Luke 1:30-35). Mary thus gave birth to a perfect son and named him Jesus. It also shows that Jesus lived in heaven before coming to earth, as Micah 5:2 said his origin was “from ancient times” and as Jesus himself said (John 3:13; 6:38, 62; 17:4, 5).',
      scriptures: ['Luke 1:30-35', 'Micah 5:2', 'John 3:13']
    },
    {
      id: 'jesus-bh4-teaching', topic: 'jesus', src: 'bh-4',
      stem: 'What was Jesus’ primary message, and where did his teaching come from, as chapter 4 of What Does the Bible Really Teach? explains?',
      options: [
        'He taught that people should withdraw from society, and he kept his message to a few close friends.',
        'He taught a new philosophy that he himself had devised, and he asked his disciples to keep it secret.',
        'He taught that the Kingdom was only a future hope in the hearts of believers, not a real government at all.',
        'He taught the good news of the Kingdom, and he said that what he taught came from the One who sent him.',
        'He taught that the Law of Moses was the only way to please God, and he added his own rules to it.'
      ],
      answer: 3,
      why: 'Chapter 4 of What Does the Bible Really Teach? says that Jesus was well-known as “Teacher” and that his message was primarily “the good news of the Kingdom,” the heavenly government that will rule over the entire earth (Matthew 4:23). As to the source of his teaching, Jesus said: “What I teach is not mine, but belongs to him who sent me” (John 7:16). He taught wherever he found people, because it was God’s will for him and because he felt compassion for the crowds, who were neglected by their religious leaders (Matthew 9:35, 36).',
      scriptures: ['Matthew 4:23', 'John 7:16', 'Matthew 9:35, 36']
    },
    {
      id: 'jesus-bh5-ransom', topic: 'jesus', src: 'bh-5',
      stem: 'What is the ransom, as chapter 5 of What Does the Bible Really Teach? defines it?',
      options: [
        'Jehovah’s means to deliver humankind from sin and death, provided through Jesus’ sacrifice.',
        'A payment that Jesus made to Satan in order to buy the human family back from his control.',
        'A sacrifice that each Christian must offer to God in order to receive forgiveness of sins.',
        'A reward that God gives to those who keep the Law of Moses perfectly without any failure.',
        'A promise that God will remove all suffering from the earth without requiring anything of humans.'
      ],
      answer: 0,
      why: 'Chapter 5 of What Does the Bible Really Teach? says, simply, that the ransom is Jehovah’s means to deliver, or save, humankind from sin and death (Ephesians 1:7). It explains that a ransom involves two things: the price paid to bring about a release, and the price that covers the cost of something. Since a perfect human life was lost, no imperfect human life could buy it back (Psalm 49:7, 8); another perfect human life, a “corresponding ransom,” was required (1 Timothy 2:6). Jehovah provided it by sending his only-begotten Son, who was born as a perfect human (1 John 4:9, 10; Philippians 2:7; Luke 1:35).',
      scriptures: ['Ephesians 1:7', 'Psalm 49:7, 8', '1 Timothy 2:6']
    },
    {
      id: 'jesus-bh5-last-adam', topic: 'jesus', src: 'bh-5',
      stem: 'How could one man serve as a ransom for millions, according to chapter 5 of What Does the Bible Really Teach?',
      options: [
        'Jesus’ suffering itself, rather than his perfect life, made him worthy to be the ransom.',
        'Jesus, “the last Adam,” was a perfect human who never sinned, so he could pay for Adam’s sin.',
        'Jesus was a spirit creature who only appeared to be human, so his death had no real value.',
        'Jesus’ death paid for only a limited number of people, so most humans are beyond hope.',
        'Jesus earned merit by keeping the Law, and that merit is transferred to those who pay money to the priests.'
      ],
      answer: 1,
      why: 'Chapter 5 of What Does the Bible Really Teach? asks how one man could serve as a ransom for millions. It answers that millions became sinners because Adam lost perfect human life and could pass on only sin and death. Jesus, whom the Bible calls “the last Adam,” had a perfect human life and never sinned (1 Corinthians 15:45). In a sense, Jesus stepped into Adam’s place; by sacrificing his perfect life in flawless obedience to God, he paid the price for Adam’s sin and brought hope to Adam’s offspring (Romans 5:19; 1 Corinthians 15:21, 22).',
      scriptures: ['1 Corinthians 15:45', 'Romans 5:19', '1 Corinthians 15:21, 22']
    },
    {
      id: 'life-bh5-paid', topic: 'life', src: 'bh-5',
      stem: 'How and when was the ransom paid, according to chapter 5 of What Does the Bible Really Teach?',
      options: [
        'At his baptism in 29 C.E., Jesus offered his life to God and the ransom was paid at that moment.',
        'On Pentecost 33 C.E., the apostles paid the ransom price to God on behalf of all believers.',
        'After his resurrection, Jesus returned to earth and paid the ransom to the Jewish priests.',
        'The ransom is paid gradually as each person believes, so no payment was made in the first century.',
        'On Nisan 14, 33 C.E., Jesus sacrificed his perfect life and presented its value to God in heaven.'
      ],
      answer: 4,
      why: 'Chapter 5 of What Does the Bible Really Teach? says that on the 14th day of the Jewish month Nisan in 33 C.E., God allowed his perfect and sinless Son to be executed, and Jesus thus sacrificed his perfect human life “once for all time” (Hebrews 10:10). On the third day Jehovah raised him back to spirit life. In heaven, Jesus presented to God the value of his perfect human life sacrificed as a ransom in exchange for Adam’s offspring (Hebrews 9:24), and Jehovah accepted it as the ransom needed to deliver mankind from slavery to sin and death (Romans 3:23, 24).',
      scriptures: ['Hebrews 10:10', 'Hebrews 9:24', 'Romans 3:23, 24']
    },
    {
      id: 'living-bh5-appreciate', topic: 'living', src: 'bh-5',
      stem: 'How does chapter 5 of What Does the Bible Really Teach? say we can show appreciation for the ransom?',
      options: [
        'By making a large donation to the congregation and by lighting candles before an image of Jesus.',
        'By observing a weekly ceremony and by repeating a set prayer word for word each day.',
        'By giving up all worldly possessions and by living apart from other people in a monastery.',
        'By fasting for forty days each year and by making a pilgrimage to the place where Jesus died.',
        'By getting to know Jehovah, exercising faith in Jesus, and attending the annual Memorial.'
      ],
      answer: 4,
      why: 'Chapter 5 of What Does the Bible Really Teach? lists three ways. First, get to know the Great Giver, Jehovah (John 17:3), which deepens our love for him and moves us to please him (1 John 5:3). Second, exercise faith in Jesus’ ransom sacrifice, a faith that is shown by works, by imitating Jesus in what we say and do (John 3:36; James 2:26; John 13:15). Third, attend the annual observance of the Lord’s Evening Meal, which Jesus instituted on Nisan 14, 33 C.E., and commanded: “Keep doing this in remembrance of me” (1 Corinthians 11:20; Matthew 26:26-28; Luke 22:19).',
      scriptures: ['John 17:3', 'James 2:26', 'Luke 22:19']
    },
    {
      id: 'life-bh6-condition', topic: 'life', src: 'bh-6',
      stem: 'What does chapter 6 of What Does the Bible Really Teach? say happens to a person at death?',
      options: [
        'He continues to live as a spirit that can see, hear, and think apart from his physical body.',
        'He goes to a spirit realm where he can watch over and help the living members of his family.',
        'He is reborn in another body, and his actions in that new life depend on what he did in the previous one.',
        'He falls asleep in the grave but remains conscious of what happens on the earth around him.',
        'He ceases to exist; the dead do not see, hear, or think, and no part of us survives the body.'
      ],
      answer: 4,
      why: 'Chapter 6 of What Does the Bible Really Teach? notes that almost every religion teaches that some part of us survives the death of the body, but our senses and thoughts are linked to the brain, which stops working at death. The Bible’s clear teaching is that when a person dies, he ceases to exist; the dead do not see or hear or think, and we do not possess an immortal soul or spirit. Solomon wrote that “the dead know nothing at all” (Ecclesiastes 9:5, 6, 10), and Psalm 146:4 says that when a man dies, “his thoughts perish.”',
      scriptures: ['Ecclesiastes 9:5, 6, 10', 'Psalm 146:4']
    },
    {
      id: 'life-bh6-sleep', topic: 'life', src: 'bh-6',
      stem: 'How did Jesus describe death in the case of Lazarus, as chapter 6 of What Does the Bible Really Teach? explains?',
      options: [
        'He said that Lazarus had been reborn as a child and was living somewhere else on earth.',
        'He compared death to sleep, and Lazarus was at rest as if in a deep, dreamless sleep.',
        'He said that Lazarus had gone to heaven and was already awake in the presence of God.',
        'He said that Lazarus was suffering in a place of torment until he was resurrected.',
        'He said that Lazarus had become an angel who was watching over his sisters in Bethany.'
      ],
      answer: 1,
      why: 'Chapter 6 of What Does the Bible Really Teach? says that Jesus told his disciples, “Lazarus our friend has fallen asleep,” and when they thought he meant natural sleep, he explained, “Lazarus has died” (John 11:11-14). Jesus thus compared death to sleep. Lazarus was neither in heaven nor in a burning hell; he was not meeting angels or ancestors and was not being reborn. He was at rest in death, as though in a deep sleep without dreams. Other scriptures also compare death to sleep (Acts 7:60; 1 Corinthians 15:6).',
      scriptures: ['John 11:11-14', 'Acts 7:60', '1 Corinthians 15:6']
    },
    {
      id: 'life-bh6-dust', topic: 'life', src: 'bh-6',
      stem: 'What did Jehovah mean when he told Adam that he would “return to the dust,” according to chapter 6 of What Does the Bible Really Teach?',
      options: [
        'Adam would go to the spirit realm and live there as a disembodied spirit forever.',
        'Adam would be reincarnated as a lower form of life because of his disobedience in Eden.',
        'Adam would return to the garden of Eden and be made of dust once more by Jehovah.',
        'Adam would return to nonexistence, as lifeless as the dust from which he was made.',
        'Adam would be buried in the ground and then rise again in the body that he had on earth.'
      ],
      answer: 3,
      why: 'Chapter 6 of What Does the Bible Really Teach? says that Adam and Eve died, just as God had said, and that they ceased to exist; they did not pass on to the spirit realm. God told Adam: “You will return to the ground, for out of it you were taken. For dust you are and to dust you will return” (Genesis 3:19). Since God had made Adam from the dust of the ground (Genesis 2:7) and Adam did not exist before that, returning to dust meant returning to a state of nonexistence, as lifeless as the dust from which he was made.',
      scriptures: ['Genesis 3:19', 'Genesis 2:7']
    },
    {
      id: 'life-bh6-comfort', topic: 'life', src: 'bh-6',
      stem: 'Why does chapter 6 of What Does the Bible Really Teach? say that knowing the truth about the dead is comforting?',
      options: [
        'The dead have passed on to the spirit realm, where they can help their living relatives.',
        'The dead will soon be reincarnated, so there is no need to mourn their loss for long.',
        'The dead do not suffer and cannot harm us, and no religious leader can help them.',
        'The dead are in a better place and can still send messages to the living through dreams.',
        'The dead are aware of what happens on earth and can intercede for us before God.'
      ],
      answer: 2,
      why: 'Chapter 6 of What Does the Bible Really Teach? explains that the dead do not suffer pain or heartache, so there is no reason to be afraid of them; they cannot harm us, they do not need our help, and they cannot help us. We cannot speak with them, and they cannot speak with us. Many religious leaders falsely claim that they can help those who have died, and people who believe them give them money, but knowing the truth protects us from such deception. It also says that the teaching of eternal torment dishonors Jehovah, who is a God of love (1 John 4:8), and that only Jehovah, our Creator, is to be worshiped (Revelation 4:11).',
      scriptures: ['1 John 4:8', 'Revelation 4:11']
    },
    {
      id: 'life-bh6-why-die', topic: 'life', src: 'bh-6',
      stem: 'According to chapter 6 of What Does the Bible Really Teach?, why do humans die?',
      options: [
        'Death is a natural part of the cycle of life that God designed for the good of all living things.',
        'Humans die because the earth cannot support more people than it already has.',
        'Humans die because God’s original purpose was for them to live only for a short time.',
        'Adam’s sin and death were passed on to all his descendants, and death is an enemy to us.',
        'God purposed from the beginning that humans should grow old and die after a full life on earth.'
      ],
      answer: 3,
      why: 'Chapter 6 of What Does the Bible Really Teach? says that it was not God’s purpose for people to die; he made man to live forever on earth and put eternity in the human heart (Ecclesiastes 3:11). Adam and Eve could have been alive today, but they died because they chose to disobey God (Genesis 2:16, 17; 3:1-5). The reason we die is that Adam’s sinful condition as well as death was passed on to all his descendants (Romans 5:12). That sin is like a terrible inherited disease, and its consequence, death, is a curse and an enemy (1 Corinthians 15:26).',
      scriptures: ['Ecclesiastes 3:11', 'Romans 5:12', '1 Corinthians 15:26']
    },
    {
      id: 'life-bh7-lazarus-grief', topic: 'life', src: 'bh-7',
      stem: 'What does Jesus’ reaction to the death of Lazarus teach us, according to chapter 7 of What Does the Bible Really Teach?',
      options: [
        'Jesus refused to attend the funeral, showing that he did not care about Lazarus’ family.',
        'Jesus wept, showing that he and his Father hate death and feel the pain that it brings.',
        'Jesus remained unmoved, showing that Christians should not show grief when a loved one dies.',
        'Jesus said that death is a friend and that we should not be sad when someone dies.',
        'Jesus told the family that Lazarus had gone to heaven and that they should rejoice for him.'
      ],
      answer: 1,
      why: 'Chapter 7 of What Does the Bible Really Teach? says that Jesus was close to Lazarus and his sisters (John 11:5) and that when he saw them grieving he “groaned within himself and became troubled” and “gave way to tears” (John 11:33, 35). His grief did not mean that he had no hope, for he knew what was about to happen (John 11:3, 4). It says that Jesus’ grief is encouraging because it teaches us that Jesus and his Father hate death, and that Jehovah is able to fight and overcome that enemy.',
      scriptures: ['John 11:5', 'John 11:33, 35', 'John 11:3, 4']
    },
    {
      id: 'life-bh7-lazarus-silence', topic: 'life', src: 'bh-7',
      stem: 'What does the account of Lazarus’ resurrection confirm about the condition of the dead, as chapter 7 of What Does the Bible Really Teach? explains?',
      options: [
        'During the four days he was dead, Lazarus knew nothing at all; he was simply sleeping in death.',
        'Lazarus described what he had seen in heaven, proving that the dead are conscious in another realm.',
        'Lazarus told people about a burning hell, showing that the wicked suffer after death.',
        'Lazarus reported that he had met angels and ancestors in the spirit realm while he was dead.',
        'Lazarus said that he had watched his sisters from heaven during the four days of his death.'
      ],
      answer: 0,
      why: 'Chapter 7 of What Does the Bible Really Teach? says that the Bible teaches that “the dead know nothing at all” (Ecclesiastes 9:5); they are not alive and have no conscious existence anywhere. The account of Lazarus confirms this. When he returned to life, he did not describe heaven or tell of a burning hell; the Bible contains no such words from him. During the four days that he was dead, he knew “nothing at all,” and he had simply been sleeping in death (John 11:11).',
      scriptures: ['Ecclesiastes 9:5', 'John 11:11']
    },
    {
      id: 'life-bh7-memory', topic: 'life', src: 'bh-7',
      stem: 'What basis does chapter 7 of What Does the Bible Really Teach? give for believing that Jehovah can resurrect the dead?',
      options: [
        'He keeps a written record in heaven of every person’s deeds and will reward them accordingly in the end.',
        'He has promised never to bring back anyone who has died, so the dead remain at rest forever.',
        'As Creator of life, he remembers our dead loved ones in every detail and is eager to restore them.',
        'He keeps a written record in heaven of every person’s deeds and will reward them accordingly.',
        'He relies on the help of the angels, who preserve the souls of the dead until the resurrection.'
      ],
      answer: 2,
      why: 'Chapter 7 of What Does the Bible Really Teach? says that it is not unrealistic to accept the resurrection as a fact, for Jesus taught that “all those in the memorial tombs” will be resurrected (John 5:28). Jehovah is the Creator of all life, and much depends on his memory. Countless trillions of stars fill the universe, yet God knows the name of each one (Isaiah 40:26), so he can remember our dead loved ones in every detail and is ready to restore them to life. Job spoke of waiting in the grave until God would remember him and said: “You will call, and I will answer you. You will long for the work of your hands” (Job 14:13-15).',
      scriptures: ['John 5:28', 'Isaiah 40:26', 'Job 14:13-15']
    },
    {
      id: 'life-bh7-gehenna', topic: 'life', src: 'bh-7',
      stem: 'What is Gehenna, and what does it symbolize, according to chapter 7 of What Does the Bible Really Teach?',
      options: [
        'It was a garbage dump outside Jerusalem and symbolizes everlasting destruction.',
        'It is a literal place of fire where the wicked are tortured forever after they die.',
        'It is the name of the grave where all humans wait until the day of judgment.',
        'It is a symbolic term for the paradise earth that the righteous will inherit.',
        'It is a temporary place of correction where the unrighteous are purified by fire.'
      ],
      answer: 0,
      why: 'Chapter 7 of What Does the Bible Really Teach? says that not every human who ever lived will be resurrected. The Bible says that some of the dead are in “Gehenna” (Luke 12:5). Gehenna got its name from a garbage dump outside ancient Jerusalem, where dead bodies and garbage were burned. The dead whose bodies were thrown there were considered by the Jews to be unworthy of a burial and a resurrection. So Gehenna is a fitting symbol of everlasting destruction. Jehovah is the final Judge (Acts 10:42), and he will never resurrect those whom he judges to be wicked and unwilling to change.',
      scriptures: ['Luke 12:5', 'Acts 10:42']
    },
    {
      id: 'kingdom-bh7-little-flock', topic: 'kingdom', src: 'bh-7',
      stem: 'What does chapter 7 of What Does the Bible Really Teach? say about those who are resurrected to life in heaven?',
      options: [
        'Only Jesus and the angels have life in heaven; no human will ever be resurrected there.',
        'The 144,000 are a symbolic number for the great crowd who will live on the earth.',
        'Those who go to heaven do so as humans with physical bodies, not as spirit creatures.',
        'Jesus’ “little flock” of 144,000 are raised to heaven during the presence of Christ.',
        'All faithful Christians who have ever lived will be taken to heaven when they die.'
      ],
      answer: 3,
      why: 'Chapter 7 of What Does the Bible Really Teach? says that the Bible refers to another kind of resurrection, one to life as a spirit creature in heaven, and that only one example is recorded, that of Jesus Christ, who was “put to death in the flesh but made alive in the spirit” (1 Peter 3:18). Jesus spoke of those going to heaven as his “little flock” (Luke 12:32), and Revelation 14:1 shows 144,000 standing with the Lamb on Mount Zion. Their resurrection occurs during Christ’s presence (1 Corinthians 15:23). The vast majority of mankind, however, have the prospect of being resurrected to life in Paradise on earth.',
      scriptures: ['1 Peter 3:18', 'Luke 12:32', 'Revelation 14:1']
    },
    {
      id: 'kingdom-bh8-what', topic: 'kingdom', src: 'bh-8',
      stem: 'What is God’s Kingdom, and from where does it rule, according to chapter 8 of What Does the Bible Really Teach?',
      options: [
        'It is a human government that will be set up in Jerusalem and rule over the whole earth forever.',
        'It is a religious organization that will replace all the churches at the end of the age.',
        'It is a condition of the heart that Jesus set up in his disciples when he was on earth.',
        'It is an invisible influence that will slowly change human society from within.',
        'It is a government set up by Jehovah with Jesus as King, ruling from heaven over the earth.'
      ],
      answer: 4,
      why: 'Chapter 8 of What Does the Bible Really Teach? says that God’s Kingdom is a government established by Jehovah God with a King chosen by God, and that the King is Jesus Christ, who is called “the King of those who rule as kings and Lord of those who rule as lords” (1 Timothy 6:15). Since Jesus ascended to heaven (Acts 2:33), that is where God’s Kingdom is, which is why the Bible calls it a “heavenly Kingdom” (2 Timothy 4:18). Although it is in heaven, it will rule over the earth (Revelation 11:15).',
      scriptures: ['1 Timothy 6:15', '2 Timothy 4:18', 'Revelation 11:15']
    },
    {
      id: 'kingdom-bh8-king', topic: 'kingdom', src: 'bh-8',
      stem: 'What makes Jesus an outstanding King, as chapter 8 of What Does the Bible Really Teach? explains?',
      options: [
        'He will judge people only by what he hears from others, without considering their motives.',
        'He will share his throne with Satan, so that both powers will rule together over the earth.',
        'He will never die, and he will judge with fairness and compassion, not by outward appearances.',
        'He will rule for a thousand years and then hand his authority over to a council of human kings.',
        'He will use military force to bring peace and will reward only those who are rich and powerful.'
      ],
      answer: 2,
      why: 'Chapter 8 of What Does the Bible Really Teach? says that Jesus will never die; the Bible calls him “the one alone having immortality, who dwells in unapproachable light” (1 Timothy 6:16), so all the good that he does will last. It quotes Isaiah 11:2-4, which shows that he was to be a righteous and compassionate King: he will not judge by what appears to his eyes or reprove simply according to what his ears hear, but he will judge the lowly with fairness. It also says that Jesus knows what it is like to be human and to suffer, so he can sympathize with our weaknesses (Hebrews 4:15; 5:8).',
      scriptures: ['1 Timothy 6:16', 'Isaiah 11:2-4', 'Hebrews 4:15']
    },
    {
      id: 'kingdom-bh8-rev1210', topic: 'kingdom', src: 'bh-8',
      stem: 'What two important events does Revelation 12:10 describe, according to chapter 8 of What Does the Bible Really Teach?',
      options: [
        'The dead are resurrected, and the nations are gathered to the war of Armageddon.',
        'The heavens and the earth pass away, and a new heaven and a new earth are created.',
        'Jesus is born in Bethlehem, and the angels announce peace to those whom God approves.',
        'The temple in Jerusalem is destroyed, and the people are taken into exile in Babylon.',
        'God’s Kingdom begins to rule, and Satan and his demons are hurled down to the earth.'
      ],
      answer: 4,
      why: 'Chapter 8 of What Does the Bible Really Teach? quotes Revelation 12:10: “Now have come to pass the salvation and the power and the Kingdom of our God and the authority of his Christ, because the accuser of our brothers has been hurled down.” It points out two important events in that verse: first, God’s Kingdom under Jesus Christ begins to rule; second, Satan is cast out of heaven down to the earth. As a result, the heavens rejoice because God’s will is being done there, but Revelation 12:12 says there is woe for the earth because the Devil has come down with great anger, knowing that his time is short.',
      scriptures: ['Revelation 12:10', 'Revelation 12:12']
    },
    {
      id: 'kingdom-bh8-daniel2', topic: 'kingdom', src: 'bh-8',
      stem: 'What does the prophecy at Daniel 2:44 tell us about God’s Kingdom, as chapter 8 of What Does the Bible Really Teach? explains?',
      options: [
        'It will be given to the nation of Israel, which will rule over all the other peoples forever.',
        'It is set up while other kingdoms exist, lasts forever, and crushes all human governments.',
        'It will be set up only after all human governments have already disappeared from the earth.',
        'It will last for a thousand years and then be replaced by a government of human kings.',
        'It will share the earth with the governments of this world and gradually reform them.'
      ],
      answer: 1,
      why: 'Chapter 8 of What Does the Bible Really Teach? quotes Daniel 2:44: “In the days of those kings the God of heaven will set up a kingdom that will never be destroyed. And this kingdom will not be passed on to any other people. It will crush and put an end to all these kingdoms, and it alone will stand forever.” It draws three conclusions. First, the Kingdom was to be established while other kingdoms still existed. Second, it will last forever and will never be replaced. Third, there will be war between God’s Kingdom and the kingdoms of this world, and God’s Kingdom will be victorious.',
      scriptures: ['Daniel 2:44']
    },
    {
      id: 'kingdom-bh8-when', topic: 'kingdom', src: 'bh-8',
      stem: 'Why does chapter 8 of What Does the Bible Really Teach? say that God’s Kingdom did not begin to rule when Jesus was on earth or right after his resurrection?',
      options: [
        'The Kingdom could not be set up until the Jewish nation had accepted Jesus as the Messiah.',
        'The Bible gives no indication of when the Kingdom would begin, so no date can be known.',
        'The Kingdom was set up at Pentecost 33 C.E., but its existence was kept hidden from the apostles.',
        'Peter and Paul both said that Psalm 110:1 was fulfilled in Jesus, so a waiting period came.',
        'Jesus had not yet finished preaching, so he could not become King until the apostles had died.'
      ],
      answer: 3,
      why: 'Chapter 8 of What Does the Bible Really Teach? says that when Jesus told his followers to pray, “Let your Kingdom come,” it was clear that the Kingdom had not come at that time. It did not come when Jesus ascended to heaven, because both Peter and Paul said that after Jesus was resurrected, Psalm 110:1 was fulfilled in him: “Jehovah declared to my Lord: ‘Sit at my right hand until I place your enemies as a stool for your feet’” (Acts 2:32-35; Hebrews 10:12, 13). There was a waiting period, which ended in 1914, when Christ became King and God’s heavenly Kingdom began to rule (Psalm 110:2; Revelation 12:12).',
      scriptures: ['Psalm 110:1', 'Acts 2:32-35', 'Psalm 110:2']
    },
    {
      id: 'kingdom-bh9-sign', topic: 'kingdom', src: 'bh-9',
      stem: 'What did the disciples ask Jesus about the end, and what did he tell them, according to chapter 9 of What Does the Bible Really Teach?',
      options: [
        'They asked when the Kingdom would come, and he gave them the exact day and hour.',
        'They asked who would sit on his right hand, and he named the two apostles who would.',
        'They asked whether the end would come in their lifetime, and he said that it would not.',
        'They asked how the world would end, and he told them to work out the date for themselves.',
        'They asked for the sign of his presence, and he said only Jehovah knew the exact time.'
      ],
      answer: 4,
      why: 'Chapter 9 of What Does the Bible Really Teach? says that Jesus’ disciples asked him: “What will be the sign of your presence and of the conclusion of the system of things?” (Matthew 24:3). In reply, Jesus told them that only Jehovah God knew exactly when the end of this system of things would come (Matthew 24:36), but he did foretell things that would take place on earth just before the Kingdom would bring true peace and security to mankind. It says that what he foretold is now taking place.',
      scriptures: ['Matthew 24:3', 'Matthew 24:36']
    },
    {
      id: 'spirit-bh9-war', topic: 'spirit', src: 'bh-9',
      stem: 'What took place in heaven soon after Jesus received Kingdom power in 1914, as chapter 9 of What Does the Bible Really Teach? explains?',
      options: [
        'War broke out in heaven, and Michael and his angels hurled Satan and his demons to earth.',
        'A great earthquake shook heaven, and the angels were judged and removed from their places.',
        'The ark of the covenant appeared in heaven, and the angels began to blow seven trumpets.',
        'The faithful angels were divided into two camps, and half of them left heaven with him.',
        'Nothing happened in heaven, because the war in heaven is still future and has not begun.'
      ],
      answer: 0,
      why: 'Chapter 9 of What Does the Bible Really Teach? says that Jesus Christ became King in heaven in 1914 (Daniel 7:13, 14) and that soon after he received Kingdom power, “war broke out in heaven”: “Michael and his angels battled with the dragon, and the dragon and its angels battled” (Revelation 12:7). Satan and his wicked angels, the demons, lost that war and were cast out of heaven to the earth. The result was woe for the earth, because the Devil came down with great anger, knowing that he has a short period of time (Revelation 12:9, 12).',
      scriptures: ['Daniel 7:13, 14', 'Revelation 12:7', 'Revelation 12:9, 12']
    },
    {
      id: 'kingdom-bh9-four', topic: 'kingdom', src: 'bh-9',
      stem: 'Which four features of the sign of the last days does chapter 9 of What Does the Bible Really Teach? list first?',
      options: [
        'Floods, droughts, volcanic eruptions, and meteor showers, as foretold in the book of Revelation.',
        'False prophets, religious wars, the rebuilding of Babylon, and the return of the Jews to Israel.',
        'A great apostasy, the rise of the Antichrist, the mark of the beast, and the battle of Gog.',
        'The darkening of the sun, the moon turning to blood, the falling of the stars, and the shaking of the heavens.',
        'Wars, food shortages, great earthquakes, and pestilences, as Jesus foretold at Matthew 24:7 and Luke 21:11.'
      ],
      answer: 4,
      why: 'Chapter 9 of What Does the Bible Really Teach? examines four features of the sign that Jesus said would mark the time in which we live. Jesus said: “Nation will rise against nation and kingdom against kingdom” and “there will be food shortages” (Matthew 24:7); he also said: “There will be great earthquakes” and “pestilences” (Luke 21:11). It cites reports showing that more than 100 million people have died in wars since 1914, that malnutrition plays a major role in the deaths of millions of children each year, that earthquakes have claimed over two million lives since 1900, and that old and new diseases continue to plague mankind.',
      scriptures: ['Matthew 24:7', 'Luke 21:11']
    },
    {
      id: 'living-bh9-traits', topic: 'living', src: 'bh-9',
      stem: 'How did the apostle Paul describe people in general during the last days, as chapter 9 of What Does the Bible Really Teach? explains?',
      options: [
        'As lovers of themselves and money, disobedient to parents, disloyal, and without self-control.',
        'As peaceful, generous, and devoted to God, so that the last days would be a time of great unity.',
        'As indifferent to religion, so that the last days would be marked by a decline in all worship.',
        'As more and more educated and moral, so that the world would gradually improve by itself.',
        'As divided only by language and nationality, with no change in personal character or values.'
      ],
      answer: 0,
      why: 'Chapter 9 of What Does the Bible Really Teach? says that the last days would be marked by a change in human society. Paul wrote that “critical times hard to deal with” would be here and listed traits such as being lovers of themselves, lovers of money, disobedient to parents, disloyal, having no natural affection, without self-control, fierce, and lovers of pleasures rather than lovers of God (2 Timothy 3:1-5). It notes that such traits show that God will soon act, for Psalm 92:7 says that the wicked sprout like weeds and flourish only in order to be annihilated forever.',
      scriptures: ['2 Timothy 3:1-5', 'Psalm 92:7']
    },
    {
      id: 'kingdom-bh9-positive', topic: 'kingdom', src: 'bh-9',
      stem: 'What positive developments among Jehovah’s worshippers does chapter 9 of What Does the Bible Really Teach? point to in the last days?',
      options: [
        'True knowledge has become abundant, and the good news is preached in all the inhabited earth.',
        'A great temple has been rebuilt in Jerusalem, and sacrifices have been offered there once more.',
        'All the churches have united in one religion, and a single world government has been set up.',
        'The nations have laid down their weapons, and hunger and disease have been eliminated everywhere.',
        'People no longer need the Bible, because God has written his law directly on every human heart.'
      ],
      answer: 0,
      why: 'Chapter 9 of What Does the Bible Really Teach? says that in this troubled world there are positive developments among the worshippers of Jehovah. Daniel foretold that “the true knowledge will become abundant” during “the time of the end” (Daniel 12:4), and especially since 1914 Jehovah has helped those who desire to serve him to grow in understanding. Jesus also foretold: “This good news of the Kingdom will be preached in all the inhabited earth” (Matthew 24:14), and it is being preached in over 230 lands and in hundreds of languages by Witnesses from “all nations and tribes and peoples and tongues” (Revelation 7:9).',
      scriptures: ['Daniel 12:4', 'Matthew 24:14', 'Revelation 7:9']
    },
    {
      id: 'living-bh12-friends', topic: 'living', src: 'bh-12',
      stem: 'Why did Jehovah consider Abraham, David, and Daniel to be his friends, as chapter 12 of What Does the Bible Really Teach? explains?',
      options: [
        'Because they were all kings who ruled over the nation of Israel with great power and authority.',
        'Because they never made a mistake and were sinless from the day they were born.',
        'Because they offered many sacrifices on the altar at the temple in Jerusalem.',
        'Because they were born into families that had served Jehovah for many generations.',
        'Because they listened to his voice and humbly did what he asked of them in all things.'
      ],
      answer: 4,
      why: 'Chapter 12 of What Does the Bible Really Teach? says that Jehovah called Abraham his friend (James 2:23), referred to David as “a man agreeable to my heart” (Acts 13:22), and viewed Daniel as “someone very precious” (Daniel 9:23). Why did he consider them his friends? He told Abraham: “You have listened to my voice” (Genesis 22:18), and he told the Israelites: “Obey my voice, and I will become your God, and you will become my people” (Jeremiah 7:23). So Jehovah draws close to those who humbly do what he asks of them.',
      scriptures: ['Genesis 22:18', 'Jeremiah 7:23', 'James 2:23']
    },
    {
      id: 'god-bh12-job', topic: 'god', src: 'bh-12',
      stem: 'What was Satan’s charge against humans, and how did Job answer it, according to chapter 12 of What Does the Bible Really Teach?',
      options: [
        'Satan claimed that Job was secretly worshiping idols, but Job proved that he was innocent.',
        'Satan claimed that God was unjust, but Job agreed with him and cursed the day he was born.',
        'Satan claimed that no human could obey God, but Job kept the Law of Moses perfectly.',
        'Satan claimed that Job was a hypocrite, but Job offered a sacrifice for his own sins.',
        'Satan claimed that people serve God only for what they get, but Job kept his integrity.'
      ],
      answer: 4,
      why: 'Chapter 12 of What Does the Bible Really Teach? explains that after Adam and Eve sinned, Satan questioned the motive of all humans, charging that people do not serve God because they love him. Job was an upright man of integrity (Job 1:8), and Satan said that if Job were tested he would curse God to his face (Job 1:10, 11). Job lost his animals, his servants, and his ten children, yet “Job did not sin or accuse God of doing anything wrong” (Job 1:22). Even when struck with a painful disease, he said: “Until I die, I will not renounce my integrity!” (Job 27:5).',
      scriptures: ['Job 1:8', 'Job 1:10, 11', 'Job 1:22', 'Job 27:5']
    },
    {
      id: 'living-bh12-involved', topic: 'living', src: 'bh-12',
      stem: 'How does chapter 12 of What Does the Bible Really Teach? show that Satan’s challenge involving Job applies to all humans?',
      options: [
        'Satan said that only Job was being tested, so no one else is involved in the challenge.',
        'Satan said that only the nation of Israel was being tested, so other peoples are exempt.',
        'Satan said that Job was the only faithful man on earth, so no one else could answer his charge.',
        'Satan said that the challenge ended when Job died, so later generations are not involved.',
        'Satan said that “a man” would give everything for his life, so his charge applies to everyone.'
      ],
      answer: 4,
      why: 'Chapter 12 of What Does the Bible Really Teach? says that the issue of integrity raised by Satan was not directed against Job alone. Proverbs 27:11 says: “Be wise, my son, and make my heart rejoice, so that I can make a reply to him who taunts me.” Satan also said, “A man will give everything that he has for his life” (Job 2:4). By saying “a man,” Satan made it clear that his charge applied to all humans. When we live in a way that pleases Jehovah, we help to give an answer to Satan’s false charges.',
      scriptures: ['Proverbs 27:11', 'Job 2:4']
    },
    {
      id: 'living-bh12-methods', topic: 'living', src: 'bh-12',
      stem: 'By what methods does Satan try to turn people away from God, as chapter 12 of What Does the Bible Really Teach? explains?',
      options: [
        'He attacks like a roaring lion, poses as an angel of light, and uses discouragement.',
        'He forces people to worship him openly and threatens them with immediate death.',
        'He appears visibly to each person and speaks to them in a voice from heaven.',
        'He takes away the free will of his servants so that they cannot choose to obey God.',
        'He sends disease and disaster only to those who have already stopped serving Jehovah.'
      ],
      answer: 0,
      why: 'Chapter 12 of What Does the Bible Really Teach? says that Satan uses various methods to turn people away from God. On the one hand, he attacks “like a roaring lion, seeking to devour someone” (1 Peter 5:8), and his influence may be seen when friends or relatives oppose your efforts to study the Bible (John 15:19, 20). On the other hand, he “keeps disguising himself as an angel of light” (2 Corinthians 11:14) and can use subtle means, including discouragement, to make you feel that you are not good enough to please God (Proverbs 24:10).',
      scriptures: ['1 Peter 5:8', '2 Corinthians 11:14', 'Proverbs 24:10']
    },
    {
      id: 'living-bh12-obey', topic: 'living', src: 'bh-12',
      stem: 'What is the main reason to obey Jehovah’s commandments, and why can we be sure that God does not ask too much of us?',
      options: [
        'Custom moves us to obey, and he has reduced his requirements for modern Christians.',
        'Love for God moves us to obey, and he never lets us be tempted beyond what we can bear.',
        'Fear of punishment moves us to obey, and he has promised to remove all temptation from us.',
        'Hope of wealth moves us to obey, and he gives his servants everything they ask for.',
        'Pride moves us to obey, and he has made his laws easy for the wise to keep.'
      ],
      answer: 1,
      why: 'Chapter 12 of What Does the Bible Really Teach? answers that the main reason to obey is love: “You must love Jehovah your God with all your heart and all your soul and all your strength” (Deuteronomy 6:5), and “this is what the love of God means, that we observe his commandments” (1 John 5:3). God never asks more of us than we can do (Deuteronomy 30:11-14). He will not let us be tempted beyond what we can bear but will make the way out (1 Corinthians 10:13), and he gives us strength (Philippians 4:13).',
      scriptures: ['Deuteronomy 6:5', '1 John 5:3', '1 Corinthians 10:13', 'Philippians 4:13']
    },
    {
      id: 'living-bh12-qualities', topic: 'living', src: 'bh-12',
      stem: 'What does chapter 12 of What Does the Bible Really Teach? say about developing godly qualities?',
      options: [
        'We should rely on our own conscience and ignore the counsel found in the Bible.',
        'We should wait until we are perfect before we try to please Jehovah in any way.',
        'We should love what God loves and display the fruitage of the spirit in our lives.',
        'We should avoid all contact with other people so that we can remain pure before God.',
        'We should copy the ways of the world so that we can win the respect of our neighbors.'
      ],
      answer: 2,
      why: 'Chapter 12 of What Does the Bible Really Teach? says that pleasing Jehovah involves more than avoiding what he hates; we also need to love what he loves (Romans 12:9). Psalm 15:1-5 describes those whom God considers his friends, and Jehovah’s friends display “the fruitage of the spirit,” which includes love, joy, peace, patience, kindness, goodness, faith, mildness, and self-control (Galatians 5:22, 23). Reading and studying the Bible regularly helps us to develop these qualities, and the psalmist wrote that in keeping God’s commandments “there is a large reward” (Psalm 19:11).',
      scriptures: ['Romans 12:9', 'Psalm 15:1-5', 'Galatians 5:22, 23', 'Psalm 19:11']
    },
    {
      id: 'god-bh13-life-gift', topic: 'god', src: 'bh-13',
      stem: 'How does chapter 13 of What Does the Bible Really Teach? describe life and the One who gives it?',
      options: [
        'Life is a gift from Jehovah, the Creator and Source of life, who sustains us daily.',
        'Life is a product of nature that came into being by chance and continues by itself.',
        'Life is a test that each person must pass alone without any help from the Creator.',
        'Life is a burden that God has placed on humans to see whether they can endure it.',
        'Life is a cycle that repeats itself endlessly, with no real purpose or lasting meaning.'
      ],
      answer: 0,
      why: 'Chapter 13 of What Does the Bible Really Teach? says that Jehovah is “the living God” (Jeremiah 10:10) and the Creator of all living things (Revelation 4:11). David sang: “With you is the source of life” (Psalm 36:9). Life is therefore a gift from God. Jehovah also sustains our lives (Acts 17:28); he provides the food we eat, the water we drink, the air we breathe, and the land we live on (Acts 14:15-17), and he has done this in a way that makes life enjoyable.',
      scriptures: ['Jeremiah 10:10', 'Revelation 4:11', 'Psalm 36:9', 'Acts 17:28']
    },
    {
      id: 'living-bh13-own-life', topic: 'living', src: 'bh-13',
      stem: 'Which practices does chapter 13 of What Does the Bible Really Teach? list as showing disrespect for our own life?',
      options: [
        'Enjoying music, reading good books, and spending time with close friends and family.',
        'Exercising each day, studying the Bible, and praying to God in the name of Jesus.',
        'Using tobacco, betel nut, or drugs for fun, and taking needless risks for pleasure.',
        'Working hard at a lawful job, caring for a family, and resting when we are tired.',
        'Eating meat, drinking water, and breathing fresh air when we are out in the country.'
      ],
      answer: 2,
      why: 'Chapter 13 of What Does the Bible Really Teach? says that some people risk death for the sake of pleasure, using tobacco, chewing betel nut, or taking drugs for recreational purposes. Such substances harm the body and often kill the users, so a person who makes a practice of using them does not view life as sacred. These practices are unclean in God’s eyes (Romans 6:19; 2 Corinthians 7:1). Respect for life also means being safety conscious, avoiding reckless driving and violent or dangerous sports (Psalm 11:5; Deuteronomy 22:8).',
      scriptures: ['Romans 6:19', '2 Corinthians 7:1', 'Psalm 11:5', 'Deuteronomy 22:8']
    },
    {
      id: 'living-bh13-animals', topic: 'living', src: 'bh-13',
      stem: 'How should we treat animals if we have respect for life, according to chapter 13 of What Does the Bible Really Teach?',
      options: [
        'We must never kill an animal for any reason, since all animal life is just as sacred to God as human life.',
        'We may kill them whenever we wish, since animals were made only for the use of humans.',
        'We should worship the spirits of animals and offer them food to keep them at peace.',
        'We may use them in any way we like, since they have no feelings and no real life.',
        'We may kill them for food, clothing, or protection, but cruelty and killing for sport are wrong.'
      ],
      answer: 4,
      why: 'Chapter 13 of What Does the Bible Really Teach? says that the life of an animal is sacred to the Creator. God permits the killing of animals to obtain food and clothing or to protect people from danger (Genesis 9:3). However, being cruel to animals or killing them just for sport is wrong and shows utter disregard for the sacredness of life (Proverbs 12:10).',
      scriptures: ['Genesis 9:3', 'Proverbs 12:10']
    },
    {
      id: 'living-bh13-transfusion', topic: 'living', src: 'bh-13',
      stem: 'Why does chapter 13 of What Does the Bible Really Teach? say that the command to abstain from blood includes blood transfusions?',
      options: [
        'The command was given only to the Jews, so Christians are free to accept a transfusion.',
        'The command applies only to animal blood, so human blood may be used in any way at all.',
        'The command was given only for the time of Moses, so it no longer applies to Christians.',
        'Abstaining from blood means not taking it into our bodies at all, not just not drinking it.',
        'The command applies only to eating blood, so accepting a transfusion would be a matter of conscience.'
      ],
      answer: 3,
      why: 'Chapter 13 of What Does the Bible Really Teach? says that the command to abstain from blood (Acts 15:28, 29) includes blood transfusions. It illustrates this with a doctor who tells a patient to abstain from alcoholic beverages: that would not mean that the patient could have alcohol injected into his veins. Likewise, abstaining from blood means not taking it into our bodies at all, so a Christian would not allow anyone to transfuse blood into his veins.',
      scriptures: ['Acts 15:28, 29']
    },
    {
      id: 'jesus-bh13-blood-use', topic: 'jesus', src: 'bh-13',
      stem: 'What was the only proper use of blood under the Mosaic Law, and what did it point to, as chapter 13 of What Does the Bible Really Teach? explains?',
      options: [
        'Sprinkling blood on the people; it pointed to the giving of the Law at Sinai.',
        'Storing blood in vessels for the priests; it pointed to the Levitical priesthood.',
        'Putting animal blood on the altar for atonement; it pointed to Jesus’ shed blood.',
        'Drinking blood as part of a sacred meal; it pointed forward to the yearly Passover lamb.',
        'Burning blood outside the camp; it pointed to the destruction of the temple.'
      ],
      answer: 2,
      why: 'Chapter 13 of What Does the Bible Really Teach? says that the Mosaic Law emphasized one proper use of blood: “The life of the flesh is in the blood, and I myself have given it on the altar for you to make atonement for yourselves” (Leviticus 17:11). When the Israelites sinned, they could obtain forgiveness by offering an animal and having some of its blood put on the altar. That use of blood pointed forward to Jesus’ precious sacrifice, for he offered the value of his shed blood to God once for all time (Hebrews 9:11, 12; 1 Peter 1:18, 19).',
      scriptures: ['Leviticus 17:11', 'Hebrews 9:11, 12', '1 Peter 1:18, 19']
    },
    {
      id: 'living-bh13-clean', topic: 'living', src: 'bh-13',
      stem: 'How can we be “clean from the blood of all men,” according to chapter 13 of What Does the Bible Really Teach?',
      options: [
        'By keeping ourselves separate from the world and refusing to speak about religion.',
        'By making sure that no one is ever harmed by anything that we say or do.',
        'By praying for the salvation of everyone who has died without knowing Jehovah.',
        'By eagerly telling others about the opportunity to gain everlasting life through Jesus.',
        'By avoiding all contact with people who do not yet know the truth about God and his purposes.'
      ],
      answer: 3,
      why: 'Chapter 13 of What Does the Bible Really Teach? says that godly concern for the lives of fellow humans should move us to tell others about the opportunity to gain everlasting life on the basis of faith in Jesus’ sacrifice (Ezekiel 3:17-21). If we diligently fulfill this responsibility, we will be able to say, as did the apostle Paul: “I am clean from the blood of all men, for I have not held back from telling you all the counsel of God” (Acts 20:26, 27).',
      scriptures: ['Ezekiel 3:17-21', 'Acts 20:26, 27']
    },
    {
      id: 'worship-bh15-two-roads', topic: 'worship', src: 'bh-15',
      stem: 'What did Jesus mean by the two roads, as chapter 15 of What Does the Bible Really Teach? explains?',
      options: [
        'The narrow road is for the clergy, the broad road is for the laity, and both lead to life.',
        'The narrow road leads to wealth, the broad road leads to poverty, and few choose the narrow.',
        'The narrow road leads to death, the broad road leads to life, and many find the narrow one.',
        'The narrow road leads to life, the broad road to destruction, and few find the narrow road.',
        'The narrow road leads to heaven, the broad road leads to earth, and most people find the narrow one.'
      ],
      answer: 3,
      why: 'Chapter 15 of What Does the Bible Really Teach? says that Jehovah gives everyone the opportunity to gain everlasting life, but we must worship God properly and live now in a way that is acceptable to him. Jesus said: “Go in through the narrow gate, because broad is the gate and spacious is the road leading off into destruction, and many are going in through it; whereas narrow is the gate and cramped the road leading off into life, and few are finding it” (Matthew 7:13, 14). True religion leads to everlasting life, and false religion leads to destruction, though Jehovah does not want anyone to be destroyed (2 Peter 3:9).',
      scriptures: ['Matthew 7:13, 14', '2 Peter 3:9']
    },
    {
      id: 'worship-bh15-bible', topic: 'worship', src: 'bh-15',
      stem: 'How do God’s servants view the Bible, and how did Jesus set the example, according to chapter 15 of What Does the Bible Really Teach?',
      options: [
        'They base their teachings on human wisdom, and Jesus quoted the Greek philosophers.',
        'They base their teachings on their own feelings, and Jesus never quoted the Bible.',
        'They base their teachings on the decisions of church councils, and Jesus avoided the Law.',
        'They base their teachings on the Bible, and Jesus said in prayer, “Your word is truth.”',
        'They base their teachings on church tradition, and Jesus never said, “It is written.”'
      ],
      answer: 3,
      why: 'Chapter 15 of What Does the Bible Really Teach? lists basing teachings on the Bible as the first feature of true religion. It quotes 2 Timothy 3:16, 17, which says that all Scripture is inspired of God and beneficial for teaching, and 1 Thessalonians 2:13, which says that the word was accepted not as the word of men but as the word of God. Jesus set the example by saying, “Your word is truth” (John 17:17), and he often said, “It is written,” and then quoted a scripture (Matthew 4:4, 7, 10). God’s people today do not teach their own ideas.',
      scriptures: ['2 Timothy 3:16, 17', '1 Thessalonians 2:13', 'John 17:17', 'Matthew 4:4, 7, 10']
    },
    {
      id: 'worship-bh15-love', topic: 'worship', src: 'bh-15',
      stem: 'How do true Christians show love for one another, as chapter 15 of What Does the Bible Really Teach? explains?',
      options: [
        'They show genuine, unselfish love that overcomes racial and national barriers.',
        'They show love only to those who belong to their own nation, race, and social class.',
        'They show love by taking up weapons to defend their Christian brothers in war.',
        'They show love by keeping apart from everyone who has not been baptized.',
        'They show love by giving money to the poor and ignoring the needs of the congregation.'
      ],
      answer: 0,
      why: 'Chapter 15 of What Does the Bible Really Teach? says that genuine love is another feature of true religion. Jesus said: “By this all will know that you are my disciples—if you have love among yourselves” (John 13:35). Godly love overcomes racial, social, and national barriers (Colossians 3:14). True Christians do not take up weapons to kill their Christian brothers or anyone else (1 John 3:10-12); they use their time, energy, and resources to help and encourage one another and “work what is good toward all” (Galatians 6:10).',
      scriptures: ['John 13:35', 'Colossians 3:14', '1 John 3:10-12', 'Galatians 6:10']
    },
    {
      id: 'living-bh15-no-part', topic: 'living', src: 'bh-15',
      stem: 'What does being no part of the world involve, according to chapter 15 of What Does the Bible Really Teach?',
      options: [
        'Christians must seek political office and work to reform the governments of this world.',
        'Christians are neutral in politics and law-abiding, but they obey God rather than men.',
        'Christians must join a political party and vote, and they must obey the government in all things.',
        'Christians must withdraw from society and refuse to pay taxes to any government.',
        'Christians must take up arms to defend their country and support its leaders in war.'
      ],
      answer: 1,
      why: 'Chapter 15 of What Does the Bible Really Teach? says that true worshippers are no part of the world. Jesus said: “My Kingdom is no part of this world” (John 18:36). His followers maintain strict neutrality in the world’s political affairs and take no part in its conflicts, but they are law-abiding because God’s Word commands them to be in subjection to the governmental superior authorities (Romans 13:1). Where there is a conflict between what God requires and what a political system requires, they follow the apostles, who said: “We must obey God as ruler rather than men” (Acts 5:29).',
      scriptures: ['John 18:36', 'Romans 13:1', 'Acts 5:29']
    },
    {
      id: 'worship-bh15-babylon', topic: 'worship', src: 'bh-15',
      stem: 'What is “Babylon the Great,” and why is it urgent to get out of her, as chapter 15 of What Does the Bible Really Teach? explains?',
      options: [
        'It is the government of the United Nations, which will be crushed by the Kingdom.',
        'It is the world empire of false religion, which God foretold would come to a sudden end.',
        'It is the ancient city of Babylon, which will be rebuilt and restored in the near future.',
        'It is the capital city of the antichrist, which will be destroyed by fire from heaven.',
        'It is a literal woman who ruled over the Roman Empire and will return to power.'
      ],
      answer: 1,
      why: 'Chapter 15 of What Does the Bible Really Teach? says that all the many forms of false religion are part of “Babylon the Great” (Revelation 17:5). The name calls to mind ancient Babylon, where false religion started after the Flood; many teachings common in false religion, such as the Trinity and the immortal soul, originated there. Since ancient Babylonian worship spread throughout the earth, modern-day Babylon the Great is the world empire of false religion. God has foretold that this empire will come to a sudden end, and he wants us to “get out of her” quickly (Revelation 18:4, 8).',
      scriptures: ['Revelation 17:5', 'Revelation 18:4, 8']
    },
    {
      id: 'living-bh15-gain', topic: 'living', src: 'bh-15',
      stem: 'What will you gain by serving Jehovah, according to chapter 15 of What Does the Bible Really Teach?',
      options: [
        'The respect of your neighbors and a peaceful life in this system of things.',
        'A worldwide family of true Christians who show genuine love, and the hope of life.',
        'Great riches and a high position in the government of the country where you live.',
        'The approval of your former religious leaders and the peaceful return of your old religious customs.',
        'A life free from all trials and problems, with no need for any further effort.'
      ],
      answer: 1,
      why: 'Chapter 15 of What Does the Bible Really Teach? says that as a result of leaving false religion, some may stop associating with you, but by serving Jehovah with his people you gain far more than you could ever lose. Like Jesus’ early disciples, you come to have many spiritual brothers and sisters and become part of a large worldwide family of true Christians who show genuine love, with the hope of everlasting life in the coming system of things (Mark 10:28-30). God will soon replace this wicked system with a righteous new world, where there will be only one true form of worship (2 Peter 3:13).',
      scriptures: ['Mark 10:28-30', '2 Peter 3:13']
    },
    {
      id: 'worship-bh16-images', topic: 'worship', src: 'bh-16',
      stem: 'What does the Bible teach about the use of images in worship, as chapter 16 of What Does the Bible Really Teach? explains?',
      options: [
        'Images are helpful aids to worship, so we should keep them in our homes as reminders of God.',
        'Images are required for true worship, so every Christian should have at least one of them in the home.',
        'Images should be used only by priests, so ordinary Christians may keep them in their homes.',
        'Images are harmless decorations, so we may keep them as long as we do not bow down to them.',
        'God does not want us to use images, so we should destroy any that are linked to false worship.'
      ],
      answer: 4,
      why: 'Chapter 16 of What Does the Bible Really Teach? says that God is the one who says how he should be worshipped, and the Bible teaches that he does not want us to use images (Exodus 20:4, 5; Isaiah 42:8; 1 John 5:21). A person can take a stand for true worship by destroying any items he owns that are connected with false worship, coming to view them as Jehovah does, as something detestable (Deuteronomy 27:15).',
      scriptures: ['Exodus 20:4, 5', 'Isaiah 42:8', '1 John 5:21', 'Deuteronomy 27:15']
    },
    {
      id: 'worship-bh16-ancestor', topic: 'worship', src: 'bh-16',
      stem: 'Why is ancestor worship futile, according to chapter 16 of What Does the Bible Really Teach?',
      options: [
        'The dead are reincarnated, so offerings should be given to them in their new bodies.',
        'The dead are conscious in an invisible realm, but God has forbidden us to contact them.',
        'The dead have no conscious existence, and messages from them really come from demons.',
        'The dead can hear our prayers, but they are too weak to help the living in any way.',
        'The dead become spirits that can harm the living unless they are offered food and gifts.'
      ],
      answer: 2,
      why: 'Chapter 16 of What Does the Bible Really Teach? says that some used to believe that the dead are conscious in an invisible realm and can help or harm the living. But the dead have no conscious existence anywhere, so attempts to communicate with them are of no use, and any messages that seem to come from a dead loved one really originate with the demons. Therefore, Jehovah forbade the Israelites to try to talk with the dead or to participate in any other form of spiritism (Deuteronomy 18:10-12).',
      scriptures: ['Deuteronomy 18:10-12']
    },
    {
      id: 'worship-bh16-origins', topic: 'worship', src: 'bh-16',
      stem: 'What illustration does chapter 16 of What Does the Bible Really Teach? use to show why the origins of holidays matter?',
      options: [
        'A river that flows from a dirty source is still clean, like a holiday with a pagan root.',
        'A house that was built on sand can still stand, like a holiday that has a false origin.',
        'Candy lying in the gutter is unclean, like the holidays picked up from unclean places.',
        'A coin that has been passed from hand to hand is still valuable, like a popular holiday.',
        'A tree that grows in a forest is still good, like a holiday that has a pagan origin.'
      ],
      answer: 2,
      why: 'Chapter 16 of What Does the Bible Really Teach? asks whether the origins of holidays really matter and answers yes. It illustrates this with a piece of candy lying in the gutter: you would not pick it up and eat it, because it is unclean. Like that candy, holidays may seem sweet, but they have been picked up from unclean places. To take a stand for true worship, we need to have the viewpoint of the prophet Isaiah, who told true worshippers: “Touch nothing unclean!” (Isaiah 52:11). Our chief concern should be to keep making sure of what is acceptable to the Lord (Ephesians 5:10).',
      scriptures: ['Isaiah 52:11', 'Ephesians 5:10']
    },
    {
      id: 'living-bh16-greeting', topic: 'living', src: 'bh-16',
      stem: 'How can a Christian respond if a holiday greeting is extended or a gift is offered, as chapter 16 of What Does the Bible Really Teach? advises?',
      options: [
        'Explain that the holiday is pagan, and insist that the other person must stop celebrating it.',
        'Ignore the greeting and throw the gift away, since accepting it would mean taking part in it.',
        'Be tactful and gracious, and make clear that you are not against gift-giving or gatherings.',
        'Refuse the greeting and return the gift, since any contact with the holiday is wrong.',
        'Accept the greeting and the gift, and take part in the celebration to avoid offending anyone.'
      ],
      answer: 2,
      why: 'Chapter 16 of What Does the Bible Really Teach? says that good judgment is needed in each situation. If a holiday greeting is casually extended, you could simply thank the well-wisher; if you see the person regularly, you might choose to say more. In all cases, be tactful, and let your words be gracious, seasoned with salt (Colossians 4:6). If someone wants to give you a gift, much depends on the circumstances; accepting it may not be the same as taking part in the holiday, but it would be wise not to accept a gift given to show that you would compromise for material gain.',
      scriptures: ['Colossians 4:6']
    },
    {
      id: 'living-bh16-family', topic: 'living', src: 'bh-16',
      stem: 'How can a Christian be tactful when family members do not share his beliefs about holidays, according to chapter 16 of What Does the Bible Really Teach?',
      options: [
        'Join in their celebrations for the sake of peace, since family ties matter more than truth.',
        'Demand that they stop celebrating at once, and refuse to speak with them until they do.',
        'Move out of the home and cut off all contact with them until they accept the truth.',
        'Respect their right to their views, avoid taking part, and maintain a good conscience.',
        'Make an issue of every custom they observe, and refuse to attend any family gathering.'
      ],
      answer: 3,
      why: 'Chapter 16 of What Does the Bible Really Teach? says that if family members do not share your beliefs, there is no need to make an issue of every custom or celebration they choose to observe. Respect their right to their views, just as you want them to respect yours (Matthew 7:12). Avoid any actions that would make you a participant in the holiday, but be reasonable in matters that do not amount to actual celebration, always acting in a way that leaves you with a good conscience (1 Timothy 1:18, 19).',
      scriptures: ['Matthew 7:12', '1 Timothy 1:18, 19']
    },
    {
      id: 'living-bh16-meetings', topic: 'living', src: 'bh-16',
      stem: 'How does attending Christian meetings help a person to take a stand for true worship, as chapter 16 of What Does the Bible Really Teach? explains?',
      options: [
        'Meetings are places for debate, where Christians argue about which doctrines are true.',
        'Meetings are social events, where Christians make business contacts and friends.',
        'Meetings are happy occasions for worship, where Christians encourage one another.',
        'Meetings are optional, so a Christian may stop attending once he has learned the basics.',
        'Meetings are times for entertainment, where Christians relax and forget about the Bible.'
      ],
      answer: 2,
      why: 'Chapter 16 of What Does the Bible Really Teach? says that taking a stand for true worship includes attending Christian meetings. It quotes Hebrews 10:24, 25, which urges us to consider one another so as to incite to love and fine works and not to forsake meeting together. Christian meetings are happy occasions for worship in the way God approves (Psalm 122:1), and at such meetings there is “an interchange of encouragement” among faithful Christians (Romans 1:12).',
      scriptures: ['Hebrews 10:24, 25', 'Psalm 122:1', 'Romans 1:12']
    },
    {
      id: 'worship-bh17-why-pray', topic: 'worship', src: 'bh-17',
      stem: 'Why should we pray to Jehovah, as chapter 17 of What Does the Bible Really Teach? explains?',
      options: [
        'He commands us to pray at set hours, and prayer is a duty rather than a privilege.',
        'He needs our prayers to learn what is happening on the earth and to decide what to do.',
        'He hears only the prayers of those who are already perfect in his sight.',
        'He answers only the prayers that are repeated word for word from a prayer book.',
        'He invites us to pray, and regular prayer strengthens our relationship with him.'
      ],
      answer: 4,
      why: 'Chapter 17 of What Does the Bible Really Teach? says that prayer is a great privilege because the almighty Creator is near to all those calling on him in truth (Psalm 145:18, 19). One reason to pray is that God invites us to do so (Philippians 4:6, 7). Another is that regular prayer strengthens our relationship with him; true friends do not communicate only when they need something, and prayer lets us express our thoughts and innermost feelings to our heavenly Father (James 4:8).',
      scriptures: ['Psalm 145:18, 19', 'Philippians 4:6, 7', 'James 4:8']
    },
    {
      id: 'worship-bh17-requirements', topic: 'worship', src: 'bh-17',
      stem: 'What requirements must we meet for Jehovah to listen to our prayers, according to chapter 17 of What Does the Bible Really Teach?',
      options: [
        'We must know the whole Bible by heart and never miss a congregation meeting.',
        'We must give money to the congregation and pray in a language that few understand.',
        'We must be perfect in every respect and have never committed a serious sin.',
        'We must have faith, be humble and sincere, and act in harmony with our prayers.',
        'We must be baptized, wear special clothing, and pray at the same hour every single day.'
      ],
      answer: 3,
      why: 'Chapter 17 of What Does the Bible Really Teach? notes that Jehovah does not listen to all prayers; he told rebellious Israelites, “Although you offer many prayers, I am not listening; your hands are filled with blood” (Isaiah 1:15). A primary requirement is faith ( Hebrews 11:6), which is proved by our actions (James 2:26). We must also approach God with humility and sincerity (Matthew 6:7, 8) and act in harmony with what we pray for (Matthew 6:11; Colossians 3:5).',
      scriptures: ['Isaiah 1:15', 'Hebrews 11:6', 'James 2:26', 'Matthew 6:7, 8']
    },
    {
      id: 'worship-bh17-posture', topic: 'worship', src: 'bh-17',
      stem: 'Does the Bible require a special position or posture when we pray, as chapter 17 of What Does the Bible Really Teach? explains?',
      options: [
        'Yes; we must close our eyes and repeat the same words whenever we pray to God.',
        'No; we may pray sitting, bowing, kneeling, or standing, and the heart attitude matters.',
        'Yes; we must kneel on both knees and fold our hands before we can be heard by God in prayer.',
        'Yes; we must stand with our arms raised whenever we pray in the name of Jesus.',
        'Yes; we must bow with our face to the ground whenever we pray to the Father.'
      ],
      answer: 1,
      why: 'Chapter 17 of What Does the Bible Really Teach? says that Jehovah does not require any specific position of the hands or of the whole body. The Bible shows that it is acceptable to pray sitting, bowing, kneeling, and standing (1 Chronicles 17:16; Nehemiah 8:6; Daniel 6:10; Mark 11:25). What is important is not a posture that can be seen by others but the right heart attitude, and during daily activities or in an emergency we may offer a silent prayer wherever we are (Nehemiah 2:1-6).',
      scriptures: ['1 Chronicles 17:16', 'Nehemiah 8:6', 'Daniel 6:10', 'Mark 11:25']
    },
    {
      id: 'worship-bh17-what', topic: 'worship', src: 'bh-17',
      stem: 'What may we pray for, according to chapter 17 of What Does the Bible Really Teach?',
      options: [
        'Only material things, since God does not care about our spiritual needs or our feelings.',
        'Only the needs of other people, since praying for ourselves is displeasing to God.',
        'Only matters that affect the whole congregation, since private matters are too small for God.',
        'Anything in line with God’s will, including our own concerns and the needs of others.',
        'Only the words of the model prayer, since asking for anything else is a sign of selfishness.'
      ],
      answer: 3,
      why: 'Chapter 17 of What Does the Bible Really Teach? says that we may pray for anything that is in harmony with God’s will (1 John 5:14). Praying can be much like talking to a close friend, and we may pour out our heart to God (Psalm 62:8). It is proper to ask for holy spirit (Luke 11:13), for guidance in making wise decisions, for strength in coping with difficulties (James 1:5), and for forgiveness on the basis of Christ’s sacrifice (Ephesians 1:3, 7). We should also pray for others (Acts 12:5).',
      scriptures: ['1 John 5:14', 'Psalm 62:8', 'Luke 11:13', 'James 1:5']
    },
    {
      id: 'worship-bh17-amen', topic: 'worship', src: 'bh-17',
      stem: 'Why should we say “Amen” at the end of a prayer, as chapter 17 of What Does the Bible Really Teach? explains?',
      options: [
        'It means “so be it” and affirms that the prayer was sincere or that we agree to it.',
        'It is a magic word that makes the prayer effective and forces God to grant the request.',
        'It is a title of respect that may be used only by the person who offers the prayer.',
        'It is a command to the angels to carry the prayer to the throne of God in heaven.',
        'It is a repetition of the last words of the prayer that helps the speaker to finish.'
      ],
      answer: 0,
      why: 'Chapter 17 of What Does the Bible Really Teach? says that the word “amen” means “surely,” or “so be it.” Scriptural examples show that it is appropriate to say “Amen” at the close of personal and public prayers (1 Chronicles 16:36; Psalm 41:13). By saying it at the end of our own prayer, we affirm that our expressions were made with sincerity; by saying it at the end of someone else’s public prayer, we indicate that we agree with the thoughts expressed (1 Corinthians 14:16).',
      scriptures: ['1 Chronicles 16:36', 'Psalm 41:13', '1 Corinthians 14:16']
    },
    {
      id: 'worship-bh17-answers', topic: 'worship', src: 'bh-17',
      stem: 'How does Jehovah answer the prayers of his servants, according to chapter 17 of What Does the Bible Really Teach?',
      options: [
        'He answers only after the one who prayed has waited for many years without any change.',
        'He may use his angels, his earthly servants, his holy spirit, or his Word to answer.',
        'He answers only by speaking audibly from heaven, so any other answer is only a coincidence.',
        'He answers only by removing every trial from the life of the one who prayed to him.',
        'He answers only when the prayer is repeated many times and is spoken in a loud voice.'
      ],
      answer: 1,
      why: 'Chapter 17 of What Does the Bible Really Teach? says that Jehovah, the “Hearer of prayer,” answers sincere prayers in a variety of ways (Psalm 65:2). He uses his angels and his earthly servants (Hebrews 1:13, 14); many have prayed for help to understand the Bible and were soon contacted by one of Jehovah’s servants, which gives evidence of angelic direction of the preaching work (Revelation 14:6). He also uses his holy spirit and his Word to guide and strengthen us (2 Corinthians 4:7). If he seems to delay, he answers according to his will and in his due time (Luke 11:5-10; Philippians 4:13).',
      scriptures: ['Psalm 65:2', 'Hebrews 1:13, 14', 'Revelation 14:6', '2 Corinthians 4:7']
    },
    {
      id: 'worship-bh18-how', topic: 'worship', src: 'bh-18',
      stem: 'How is Christian water baptism performed, according to chapter 18 of What Does the Bible Really Teach?',
      options: [
        'The candidate is washed by a river and then receives a certificate from the church.',
        'The candidate is fully dipped, or immersed, in water, as Jesus’ own example shows.',
        'The candidate is sprinkled with a few drops of water by a minister or a priest.',
        'The candidate has a little water poured over the head while standing on dry ground.',
        'The candidate is anointed with oil on the forehead and then confirmed by a bishop.'
      ],
      answer: 1,
      why: 'Chapter 18 of What Does the Bible Really Teach? says that Jesus told his followers: “Go and make disciples of people of all the nations, baptizing them” (Matthew 28:19). Jesus himself set the example by being baptized in water; he was not sprinkled, and water was not just poured over his head (Matthew 3:16). The word “baptize” comes from a Greek term meaning “dip under water,” so Christian baptism means being fully dipped, or immersed, in water.',
      scriptures: ['Matthew 28:19', 'Matthew 3:16']
    },
    {
      id: 'worship-bh18-knowledge', topic: 'worship', src: 'bh-18',
      stem: 'How much Bible knowledge is needed to qualify for baptism, as chapter 18 of What Does the Bible Really Teach? explains?',
      options: [
        'You need to know and accept the basic Bible teachings, but you will keep on learning.',
        'You must know the entire Bible by heart before you can ask to be baptized in water.',
        'You need no Bible knowledge at all, since baptism is a ceremony that replaces study.',
        'You must finish a three-year course at a theological school before you can be baptized.',
        'You must be able to explain every verse in the Bible to the elders before you are baptized.'
      ],
      answer: 0,
      why: 'Chapter 18 of What Does the Bible Really Teach? says that the first step toward baptism is coming to know Jehovah and Jesus Christ (John 17:3) and being filled with accurate knowledge of God’s will (Colossians 1:9), with congregation meetings helping (Hebrews 10:24, 25). You do not need to know everything in the Bible; the Ethiopian court official had some knowledge but needed help (Acts 8:30, 31). Before baptism, however, you need to know and accept at least the basic Bible teachings (Hebrews 5:12), and you will never stop learning.',
      scriptures: ['John 17:3', 'Colossians 1:9', 'Acts 8:30, 31', 'Hebrews 5:12']
    },
    {
      id: 'worship-bh18-repentance', topic: 'worship', src: 'bh-18',
      stem: 'Why are repentance and conversion necessary before baptism, according to chapter 18 of What Does the Bible Really Teach?',
      options: [
        'All humans are sinners, so we must regret our wrong course and turn to do what is right.',
        'Only people who have lived an immoral life need to repent; a clean life needs no change.',
        'Repentance means feeling sorry for a moment, and conversion is optional for those who are moral.',
        'Repentance is needed only by those who have committed serious crimes against the state.',
        'Conversion means joining a church, and repentance is a ceremony performed by the clergy.'
      ],
      answer: 0,
      why: 'Chapter 18 of What Does the Bible Really Teach? quotes Peter: “Repent and turn around so as to get your sins blotted out” (Acts 3:19). To repent is to feel sincere regret over something you have done. Repentance is necessary even for those who have lived a relatively clean life, because all humans are sinners and need God’s forgiveness (Romans 3:23; Romans 5:12). Repentance must be followed by conversion, or turning around: rejecting your former way of life and being firmly determined to do what is right from now on.',
      scriptures: ['Acts 3:19', 'Romans 3:23', 'Romans 5:12']
    },
    {
      id: 'worship-bh18-dedication', topic: 'worship', src: 'bh-18',
      stem: 'What does it mean to dedicate yourself to Jehovah, as chapter 18 of What Does the Bible Really Teach? explains?',
      options: [
        'In earnest prayer you promise to give Jehovah your exclusive devotion for all time.',
        'You promise to attend every congregation meeting and to give a fixed amount.',
        'You promise to become a member of an organization and to obey its leaders for life.',
        'You promise to give up all worldly possessions and to live apart from other people.',
        'You promise to serve God for a set number of years and then to return to your old life.'
      ],
      answer: 0,
      why: 'Chapter 18 of What Does the Bible Really Teach? says that before getting baptized you must dedicate yourself to Jehovah in earnest prayer, promising to give him your exclusive devotion forever (Deuteronomy 6:15). It compares this to a man who courts a woman and, drawn by love, asks her to marry him. Anyone who follows Jesus has to “disown himself” (Mark 8:34), making sure that personal desires do not stand in the way of complete obedience, so that doing God’s will is his main purpose in life (1 Peter 4:2). We do not have to be perfect to make a dedication (Psalm 103:14).',
      scriptures: ['Deuteronomy 6:15', 'Mark 8:34', '1 Peter 4:2', 'Psalm 103:14']
    },
    {
      id: 'worship-bh18-symbol', topic: 'worship', src: 'bh-18',
      stem: 'What does water baptism symbolize, according to chapter 18 of What Does the Bible Really Teach?',
      options: [
        'Going under the water means that we have been adopted as children of the church.',
        'Going under the water means that we have reached the end of our earthly probation.',
        'Going under the water means dying to our former course; coming up means doing God’s will.',
        'Going under the water means that we have become a member of a religious organization for life.',
        'Going under the water means that our sins are washed away by the water itself.'
      ],
      answer: 2,
      why: 'Chapter 18 of What Does the Bible Really Teach? says that baptism is not a mere bath but a symbol of something very important. Going beneath the water symbolizes that you have died to your former life course, and being raised up out of the water indicates that you are now alive to do the will of God. The dedication is made to Jehovah himself, not to a work, a cause, other humans, or an organization (Psalm 25:14). Baptism is only a beginning and does not guarantee salvation, for we must keep working out our own salvation with fear and trembling (Philippians 2:12).',
      scriptures: ['Psalm 25:14', 'Philippians 2:12']
    },
    {
      id: 'living-bh18-publisher', topic: 'living', src: 'bh-18',
      stem: 'What must a person do to qualify as an unbaptized publisher of the good news, as chapter 18 of What Does the Bible Really Teach? explains?',
      options: [
        'Understand and believe basic Bible teachings, live by God’s principles, and avoid serious sins.',
        'Be baptized first, since no one can preach the good news before being baptized in water as a Christian.',
        'Complete a full course in a Bible school and receive a diploma from the congregation elders.',
        'Be a member of the congregation for at least five years and be approved by the whole body.',
        'Be at least thirty years old and have a clean record with the government of the country.'
      ],
      answer: 0,
      why: 'Chapter 18 of What Does the Bible Really Teach? says that a person who wants to share in the organized preaching work should talk things over with the Witness who is teaching him. Arrangements will then be made to meet with two congregation elders, who shepherd the flock of God (Acts 20:28; 1 Peter 5:2, 3). If they see that he understands and believes basic Bible teachings, is living in harmony with God’s principles, and truly wants to be one of Jehovah’s Witnesses, he qualifies as an unbaptized publisher. He may need to make changes, such as stopping serious sins (1 Corinthians 6:9, 10).',
      scriptures: ['Acts 20:28', '1 Peter 5:2, 3', '1 Corinthians 6:9, 10']
    },
    {
      id: 'living-bh19-refuge', topic: 'living', src: 'bh-19',
      stem: 'How can we make Jehovah our refuge, as chapter 19 of What Does the Bible Really Teach? explains?',
      options: [
        'By avoiding all contact with the world and refusing to speak to anyone outside.',
        'By trusting in him and remaining in his love, keeping a loving bond with him.',
        'By building a secure shelter in a safe place and staying away from other people.',
        'By storing up food and water so that we can survive any disaster on our own.',
        'By moving to a country where there are no wars and no natural disasters at all.'
      ],
      answer: 1,
      why: 'Chapter 19 of What Does the Bible Really Teach? says that we are living in stormy times, but there is a secure shelter: “I will say to Jehovah: ‘You are my refuge and my stronghold, my God, in whom I trust’” (Psalm 91:2). We make Jehovah our refuge by trusting in him and by keeping ourselves in God’s love (Jude 21), maintaining a loving bond with our heavenly Father. Even if we are harmed, Jehovah can undo all the bad effects.',
      scriptures: ['Psalm 91:2', 'Jude 21']
    },
    {
      id: 'living-bh19-love', topic: 'living', src: 'bh-19',
      stem: 'Is loving God only a feeling, according to chapter 19 of What Does the Bible Really Teach?',
      options: [
        'Yes; love is a feeling that comes and goes, and no one can control it at all.',
        'No; love is shown only by words, and actions are not needed to prove it.',
        'No; love is a duty that has no feeling, and it is shown only by strict rules.',
        'No; the feeling is only a beginning, and real love must be shown in actions.',
        'Yes; love is only an emotion, and actions have nothing to do with loving God.'
      ],
      answer: 3,
      why: 'Chapter 19 of What Does the Bible Really Teach? says that love for God is much more than a feeling. A feeling of love is essential, but it is only the beginning, like an apple seed that is essential to an apple tree. The Bible teaches: “This is what the love of God means, that we observe his commandments; and yet his commandments are not burdensome” (1 John 5:3). To be genuine, love for God must bear fine fruit and be expressed in actions (Matthew 7:16-20). Jesus said that the greatest command is to love Jehovah with our whole heart, soul, and mind (Matthew 22:37).',
      scriptures: ['1 John 5:3', 'Matthew 7:16-20', 'Matthew 22:37']
    },
    {
      id: 'living-bh19-cool', topic: 'living', src: 'bh-19',
      stem: 'How can we prevent our love for Jehovah and Bible truth from cooling off, as chapter 19 of What Does the Bible Really Teach? explains?',
      options: [
        'By avoiding all contact with other believers and studying the Bible only in private.',
        'By taking a break from Bible study so that our feelings can recover by themselves.',
        'By setting a limit on how much we learn so that we do not become overburdened with knowledge.',
        'By repeating the same prayer every day without thinking about the words we say.',
        'By continuing to learn, meditating on God’s Word, and praying regularly from the heart.'
      ],
      answer: 4,
      why: 'Chapter 19 of What Does the Bible Really Teach? says that learning about Jehovah is a process that should never stop; as wood fuels a fire, so “the knowledge of God” keeps our love for Jehovah strong (Proverbs 2:1-5). Jesus foretold that “the love of the greater number will grow cold” (Matthew 24:12). To prevent our love from cooling off, we continue to learn about Jehovah and Jesus (John 17:3), meditate on what we learn (1 Timothy 4:15), and pray regularly, speaking openly and from the heart (1 Thessalonians 5:17; Psalm 62:8).',
      scriptures: ['Proverbs 2:1-5', 'Matthew 24:12', 'John 17:3', '1 Timothy 4:15']
    },
    {
      id: 'living-bh19-ministry', topic: 'living', src: 'bh-19',
      stem: 'Why may we view the Kingdom-preaching work as a privilege and a treasure, according to chapter 19 of What Does the Bible Really Teach?',
      options: [
        'It is a way to earn money and to gain a high position in the Christian congregation.',
        'It is a duty that brings no joy at all, but it must be done if we want to avoid punishment.',
        'It is a task for a small group of specially trained preachers, not for all Christians.',
        'It is a way to win arguments with people who belong to other religions around us.',
        'It serves the best Master, helps others to gain life, and strengthens our own faith.'
      ],
      answer: 4,
      why: 'Chapter 19 of What Does the Bible Really Teach? says that preaching the good news of the Kingdom is an important assignment given to all true Christians (Matthew 24:14). Paul viewed his ministry as a treasure (2 Corinthians 4:7). Talking to people about Jehovah and his purposes is service to the best Master; it helps honesthearted people to draw close to God and get on the road to everlasting life, and it increases our own faith and love. The work is urgent, for the great day of Jehovah is near (Zephaniah 1:14).',
      scriptures: ['Matthew 24:14', '2 Corinthians 4:7', 'Zephaniah 1:14']
    },
    {
      id: 'living-bh19-congregation', topic: 'living', src: 'bh-19',
      stem: 'How can we strengthen the bonds of love in the congregation, as chapter 19 of What Does the Bible Really Teach? explains?',
      options: [
        'Compare yourself with others, and withdraw from those who seem to be less spiritual.',
        'Wait until the congregation is perfect before you associate with its members at all.',
        'Look for the good in one another, do not expect perfection, and build close friendships.',
        'Expect every believer to be perfect, and correct every mistake in front of the whole group.',
        'Keep to yourself, avoid close friendships, and attend meetings only when you feel like it.'
      ],
      answer: 2,
      why: 'Chapter 19 of What Does the Bible Really Teach? says that Jehovah wants us to worship him publicly in association with true Christians, as Hebrews 10:24, 25 urges. As we associate with other worshippers, we strengthen the bonds of love and friendship. We should look for the good in one another, as Jehovah looks for the good in us, and not expect perfection, since all are at different stages of spiritual growth and everyone makes mistakes (Colossians 3:13). Seeking close friendships with those who love Jehovah intensely will help us to grow spiritually.',
      scriptures: ['Hebrews 10:24, 25', 'Colossians 3:13']
    },
    {
      id: 'life-bh19-real-life', topic: 'life', src: 'bh-19',
      stem: 'What is “the real life” that Paul urged Christians to get a firm hold on, according to chapter 19 of What Does the Bible Really Teach?',
      options: [
        'A life of wealth and comfort that God gives to his servants in this system.',
        'A life of strict rule-keeping that earns the reward of life by human effort.',
        'A secret spiritual existence that begins the moment a person is baptized.',
        'Everlasting life in the fullest sense on a paradise earth, which we hope for.',
        'The present life of eating and drinking, which is all that humans can ever enjoy.'
      ],
      answer: 3,
      why: 'Chapter 19 of What Does the Bible Really Teach? says that God’s Word urges us to “get a firm hold on the real life” (1 Timothy 6:19). Those words indicate that “the real life” is something we hope to attain in the future. When we are perfect, living on a paradise earth in complete health, peace, and happiness, we will at last enjoy “the real life,” everlasting life (1 Timothy 6:12). Paul also urged Christians to be rich in fine works, but such prospects depend on receiving undeserved kindness from God, not on earning life by works (Romans 5:15).',
      scriptures: ['1 Timothy 6:19', '1 Timothy 6:12', 'Romans 5:15']
    },
    {
      id: 'god-bh1-titles', topic: 'god', src: 'bh-1',
      stem: 'Chapter 1 of What Does the Bible Really Teach? discusses three titles of Jehovah. What do “the Almighty,” “King of eternity,” and “Creator” tell us about him?',
      options: [
        'He is stronger than other gods, he lives a long time, and he made the nations.',
        'His power is shared with the angels, he measures time by the stars, and he made only the earth together with the sea.',
        'He became almighty only after he created the universe, and his kingship began when Israel asked for a human king.',
        'He rules as king over just one nation, keeps a record of the years, and created only the visible things on earth.',
        'His power is supreme, he alone has always existed, and every created thing owes its existence to him.'
      ],
      answer: 4,
      why: 'Chapter 1 of What Does the Bible Really Teach? points to Revelation 15:3, where Jehovah is called “the Almighty” and “King of eternity.” The title “the Almighty” shows that his power is supreme, and “King of eternity” reminds us that he alone has always existed, for Psalm 90:2 says: “From everlasting to everlasting, you are God.” The title “Creator” belongs to him alone, since Revelation 4:11 says that all things came into existence because of his will.',
      scriptures: ['Revelation 15:3', 'Psalm 90:2', 'Revelation 4:11']
    },
    {
      id: 'god-bh1-love', topic: 'god', src: 'bh-1',
      stem: 'Why does chapter 1 of What Does the Bible Really Teach? say that our concern over injustice tells us something about God?',
      options: [
        'Because humans were made in God’s image, so our sense of right and wrong reflects the God who is love.',
        'Because God gave humans a conscience, which replaced his standards after the Flood of Noah’s day.',
        'Because only humans can feel pity, while God is described in the Bible as being completely without emotion.',
        'Because God wants us to solve every injustice ourselves, since he has no interest in the problems of humans.',
        'Because our sense of justice comes from human teachers, who passed it down from one generation to the next.'
      ],
      answer: 0,
      why: 'Chapter 1 of What Does the Bible Really Teach? says that man was made in God’s image (Genesis 1:26), so our good qualities reflect his. Since “God is love” (1 John 4:8), our wish to see suffering end reflects his own feeling, and the Bible promises that he will end suffering and injustice.',
      scriptures: ['Genesis 1:26', '1 John 4:8']
    },
    {
      id: 'god-bh1-justice', topic: 'god', src: 'bh-1',
      stem: 'What does chapter 1 of What Does the Bible Really Teach? say about how Jehovah feels when people suffer unjustly?',
      options: [
        'He feels the pain of injustice far less than humans do, because he already sees the final outcome of every human life.',
        'He is troubled only by injustice against his worshippers and pays no attention to the suffering of others.',
        'He loves justice and was saddened when badness filled the earth, and he still cares about those who suffer.',
        'He is neutral about human suffering, since he decided long ago not to become involved in human affairs.',
        'He allows suffering only when people deserve it, and he is never grieved by what happens to wicked people.'
      ],
      answer: 2,
      why: 'Chapter 1 of What Does the Bible Really Teach? says that Jehovah “loves justice” (Psalm 37:28) and that his “heart was saddened” when badness filled the world before the Flood (Genesis 6:5, 6). He has not changed, and the Bible assures us that “he cares for you” (1 Peter 5:7).',
      scriptures: ['Psalm 37:28', 'Genesis 6:5, 6', '1 Peter 5:7']
    },
    {
      id: 'worship-bh1-close', topic: 'worship', src: 'bh-1',
      stem: 'How can a person begin to draw close to Jehovah, according to chapter 1 of What Does the Bible Really Teach?',
      options: [
        'By joining a religious group whose leaders claim to have seen God face to face in visions.',
        'By performing a pilgrimage to a holy place at least once in a lifetime, as the Law required.',
        'By waiting for a personal sign from heaven that shows which religion has God’s approval today.',
        'By separating from family and friends so that nothing can distract a person from religious study and prayer.',
        'By learning about him from the Bible, since he is not far off from each of us and invites us to draw close.'
      ],
      answer: 4,
      why: 'Chapter 1 of What Does the Bible Really Teach? says that Jehovah “is not far off from each one of us” (Acts 17:27) and invites us: “Draw close to God, and he will draw close to you” (James 4:8). We begin by learning about him, since Jesus said that taking in knowledge of God and of his Son leads to everlasting life (John 17:3).',
      scriptures: ['Acts 17:27', 'James 4:8', 'John 17:3']
    },
    {
      id: 'god-bh1-questions', topic: 'god', src: 'bh-1',
      stem: 'Chapter 1 of What Does the Bible Really Teach? encourages readers to keep asking questions. What examples does it give?',
      options: [
        'Solomon advised young people to question everything their parents taught them, since each generation must decide for itself.',
        'Jesus said that we should be humble like a little child, and the Beroeans carefully checked the Scriptures.',
        'The Pharisees were praised for asking many questions about the Law and for testing everything they heard.',
        'Timothy was told to stop asking questions and to accept without doubt whatever his teachers told him.',
        'The apostles refused to ask Jesus for explanations, preferring to work out the meaning of his words alone.'
      ],
      answer: 1,
      why: 'Chapter 1 of What Does the Bible Really Teach? reminds us that Jesus said it is good to be humble like a little child (Matthew 18:2-4), and children ask many questions. It also praises those who “carefully [checked] the Scriptures” to make sure that what they were learning was the truth (Acts 17:11).',
      scriptures: ['Matthew 18:2-4', 'Acts 17:11']
    },
    {
      id: 'jesus-app2-483', topic: 'jesus', src: 'bh-app2',
      stem: 'How did Daniel’s prophecy of “7 weeks, also 62 weeks” point to the year Jesus became the Messiah, as the appendix of What Does the Bible Really Teach? explains?',
      options: [
        'The 70 weeks were counted from the temple’s rebuilding in 537 B.C.E. and ended at Jesus’ birth.',
        'The weeks were symbolic of the 69 kings of Judah who ruled between David and the birth of the Messiah.',
        'The prophecy counted 483 sabbath years, which ended when Jerusalem was destroyed by the Romans in 70 C.E.',
        'The 69 weeks were weeks of years, so they amounted to 483 years from 455 B.C.E., ending in 29 C.E.',
        'The 69 weeks were literal weeks of days, so they pointed to a date only 483 days after the command was given.'
      ],
      answer: 3,
      why: 'The appendix “How Daniel’s Prophecy Foretells the Messiah’s Arrival” in What Does the Bible Really Teach? explains that the 69 weeks of Daniel 9:25 were weeks of years, or 483 years. Counted from 455 B.C.E., they ended in 29 C.E., the year Jesus was baptized and became the Messiah (Luke 3:1, 2, 21, 22).',
      scriptures: ['Daniel 9:25', 'Luke 3:1, 2, 21, 22']
    },
    {
      id: 'bible-app2-start', topic: 'bible', src: 'bh-app2',
      stem: 'What starting point does the appendix of What Does the Bible Really Teach? use for Daniel’s prophecy about the Messiah?',
      options: [
        'The baptism of Jesus in the Jordan River, which the Gospel of Luke dates to the fifteenth year of Tiberius.',
        'The word to restore and rebuild Jerusalem, issued in the 20th year of King Artaxerxes, or 455 B.C.E.',
        'The decree of King Cyrus that allowed the Jews to return from Babylon, which historians date to 537 B.C.E.',
        'The day Nehemiah finished rebuilding the walls of Jerusalem, which the Bible dates to the year 455 B.C.E.',
        'The birth of Jesus in Bethlehem, from which the 69 weeks are counted backward to Persia.'
      ],
      answer: 1,
      why: 'The appendix “How Daniel’s Prophecy Foretells the Messiah’s Arrival” in What Does the Bible Really Teach? says the period began “from the issuing of the word to restore and to rebuild Jerusalem” (Daniel 9:25). Nehemiah received that word “in the 20th year of King Artaxerxes” (Nehemiah 2:1, 5-8), which historians place at 455 B.C.E.',
      scriptures: ['Daniel 9:25', 'Nehemiah 2:1, 5-8']
    },
    {
      id: 'bible-app2-weeks', topic: 'bible', src: 'bh-app2',
      stem: 'Why does the appendix of What Does the Bible Really Teach? say that Daniel’s “weeks” were weeks of years?',
      options: [
        'Because the Jews were familiar with seven-year units, such as the Sabbath year observed every seventh year.',
        'Because Daniel was told that each week represented a thousand years in the plan of God for Israel.',
        'Because the Hebrew word for week can also mean a month, and the prophecy uses it in that sense here.',
        'Because the angel Gabriel explained to Daniel that the weeks stood for the complete years of the Babylonian exile.',
        'Because the 70 weeks match the 70 years that the Israelites spent as captives in the land of Babylon.'
      ],
      answer: 0,
      why: 'The appendix “How Daniel’s Prophecy Foretells the Messiah’s Arrival” in What Does the Bible Really Teach? notes that several translations show these to be weeks of years, each week standing for seven years. That idea was familiar to the Jews, who observed a Sabbath year every seventh year (Exodus 23:10, 11), so 69 weeks meant 483 years.',
      scriptures: ['Exodus 23:10, 11']
    },
    {
      id: 'jesus-app3-egypt', topic: 'jesus', src: 'bh-app3',
      stem: 'Which prophecy about the Messiah’s childhood was fulfilled when Joseph took Jesus to Egypt and later returned, as the appendix of What Does the Bible Really Teach? notes?',
      options: [
        'Jeremiah’s words about Rachel weeping for her children, which were fulfilled when Herod killed the boys.',
        'Malachi’s words about a messenger who would prepare the way, which were fulfilled by John the Baptizer.',
        'Hosea’s words “Out of Egypt I called my son,” which Matthew says was fulfilled after Herod died.',
        'Micah’s words about Bethlehem Ephrathah, which were fulfilled when Jesus was born in that town.',
        'Isaiah’s words about a child born to a virgin, which were fulfilled at the time of Jesus’ birth in Judea.'
      ],
      answer: 2,
      why: 'The appendix “Jesus Christ—The Promised Messiah” in What Does the Bible Really Teach? shows that the child Jesus was taken into Egypt and brought back after Herod’s death, fulfilling Hosea 11:1, quoted at Matthew 2:15: “Out of Egypt I called my son.”',
      scriptures: ['Hosea 11:1', 'Matthew 2:15']
    },
    {
      id: 'jesus-app3-bethlehem', topic: 'jesus', src: 'bh-app3',
      stem: 'Why did Micah’s prophecy name “Bethlehem Ephrathah” rather than simply Bethlehem, as the appendix of What Does the Bible Really Teach? explains?',
      options: [
        'Because there were two towns named Bethlehem in Israel, and the added name identified the one near Jerusalem.',
        'Because the town had two names in the Hebrew Scriptures, and the prophets used both of them together.',
        'Because Ephrathah was the name of the field where the shepherds were watching their flocks at night.',
        'Because Micah wanted to show that the Messiah would be born in a town that belonged to the ancient tribe of Ephraim.',
        'Because the name Ephrathah means fruitful, pointing to the prosperity that the Messiah’s rule would bring.'
      ],
      answer: 0,
      why: 'The appendix “Jesus Christ—The Promised Messiah” in What Does the Bible Really Teach? notes that at the time of Jesus’ birth there were two towns named Bethlehem. The one near Jerusalem in Judah was formerly called Ephrathah, and that is the town Micah named (Micah 5:2) and the town where Jesus was born (Matthew 2:1).',
      scriptures: ['Micah 5:2', 'Matthew 2:1']
    },
    {
      id: 'bible-app3-fulfilled', topic: 'bible', src: 'bh-app3',
      stem: 'What did Jesus say about the prophecies that foretold details of his life, as the appendix of What Does the Bible Really Teach? points out?',
      options: [
        'He said that the prophets had written about him, but that some details would be fulfilled after his death.',
        'He said that the prophecies were written after his resurrection by his followers, who wanted to honor him.',
        'He said that only the prophecies of Isaiah applied to him personally, since the other prophets spoke about the nation of Israel.',
        'He said that all the things written about him in the Law of Moses, the Prophets, and the Psalms must be fulfilled.',
        'He said that most of the prophecies about the Messiah were fulfilled during his ministry in Galilee.'
      ],
      answer: 3,
      why: 'The appendix “Jesus Christ—The Promised Messiah” in What Does the Bible Really Teach? quotes Jesus’ words at Luke 24:44: “All the things written about me in the Law of Moses and in the Prophets and Psalms must be fulfilled.” Those prophecies were written down hundreds of years before his birth, and they were fulfilled in every detail.',
      scriptures: ['Luke 24:44']
    },
    {
      id: 'jesus-app5-stauros', topic: 'jesus', src: 'bh-app5',
      stem: 'What does the appendix of What Does the Bible Really Teach? say about the Greek word stauros, which is translated “cross” in many Bibles?',
      options: [
        'It means a tree with spreading branches, which is why some translations render the word as “tree” in the Gospels.',
        'It basically means an upright pole or stake, and nothing in the Greek text implies two pieces of timber.',
        'It refers to a wooden frame shaped like the letter T, which the Romans used for executions in Judea.',
        'It describes a single beam that was carried by the condemned man and later laid on the ground outside the city.',
        'It is a word used only by the Gospel writers, while other Bible writers use a different term for the cross.'
      ],
      answer: 1,
      why: 'The appendix “Why True Christians Do Not Use the Cross in Worship” in What Does the Bible Really Teach? says the Greek word stauros basically means “an upright pale or stake.” It quotes The Companion Bible, which states that stauros never means two pieces of timber placed across one another at any angle. Other Bible writers use a different Greek word for the instrument of Jesus’ death, such as at Acts 5:30, and that word simply means “timber” or “a stick, club, or tree.”',
      scriptures: ['Acts 5:30']
    },
    {
      id: 'jesus-app5-constantine', topic: 'jesus', src: 'bh-app5',
      stem: 'According to the appendix of What Does the Bible Really Teach?, when did the cross begin to be promoted among those claiming to be Christians?',
      options: [
        'In the fourth century, when the pagan Emperor Constantine promoted the cross as the symbol of Christianity.',
        'In the first century, when the apostle Paul used the cross as a way of identifying true Christians.',
        'In the second century, when Christians began to decorate their meeting places with images of Christ’s death on a cross.',
        'In the Middle Ages, when the crusaders adopted the cross as the emblem on their shields and banners.',
        'In the days of the apostles, when Jesus’ followers adopted the cross to remember his sacrifice each year.'
      ],
      answer: 0,
      why: 'The appendix “Why True Christians Do Not Use the Cross in Worship” in What Does the Bible Really Teach? says there is no evidence that the cross was used in worship during the first 300 years after Christ’s death. In the fourth century, Emperor Constantine became a convert to apostate Christianity and promoted the cross as its symbol. Since devotion to any pagan symbol is clearly condemned (2 Corinthians 6:14-18) and the Scriptures forbid all forms of idolatry (Exodus 20:4, 5), true Christians do not use the cross in worship.',
      scriptures: ['2 Corinthians 6:14-18', 'Exodus 20:4, 5']
    },
    {
      id: 'worship-app6-annual', topic: 'worship', src: 'bh-app6',
      stem: 'When and how often should the Memorial of Christ’s death be observed, according to the appendix of What Does the Bible Really Teach?',
      options: [
        'Once a year, after sundown on Nisan 14, since Jesus instituted it on the night of the Passover in 33 C.E.',
        'Every week, on the first day of the week, since that is when the early Christians met to break bread.',
        'Every day, since Jesus told his followers to keep on doing this in remembrance of him wherever they happened to meet together.',
        'Twice a year, at the Passover and at Pentecost, following the festivals that the Law of Moses commanded.',
        'Once a year, on the day of Pentecost, when the holy spirit was poured out on the disciples in Jerusalem.'
      ],
      answer: 0,
      why: 'The appendix “The Lord’s Evening Meal—An Observance That Honors God” in What Does the Bible Really Teach? explains that Jesus instituted this observance on the night of the Jewish Passover in 33 C.E. Because that meal replaced the Passover, which was held once a year on Nisan 14, it should be observed only once a year (1 Corinthians 11:20).',
      scriptures: ['1 Corinthians 11:20']
    },
    {
      id: 'worship-app6-partake', topic: 'worship', src: 'bh-app6',
      stem: 'Who partakes of the bread and the wine at the Memorial, according to the appendix of What Does the Bible Really Teach?',
      options: [
        'Only those who were baptized as adults and who have served Jehovah faithfully for many years in the congregation.',
        'Only those in the new covenant, who have the heavenly hope and are convinced by God’s spirit of their selection.',
        'All baptized members of the congregation, since the emblems are a sign of their dedication to Jehovah.',
        'Only the elders, since they represent the congregation and are responsible for teaching the flock of God.',
        'Everyone present, since Jesus invited all his followers to eat the bread and to drink from the cup.'
      ],
      answer: 1,
      why: 'The appendix “The Lord’s Evening Meal—An Observance That Honors God” in What Does the Bible Really Teach? explains that only those in the new covenant, who have the hope of going to heaven, should partake. God’s holy spirit convinces such ones that they have been selected (Romans 8:16). Those with an earthly hope attend as respectful observers.',
      scriptures: ['Romans 8:16']
    },
    {
      id: 'worship-app6-symbols', topic: 'worship', src: 'bh-app6',
      stem: 'What do the bread and the wine at the Memorial represent, as the appendix of What Does the Bible Really Teach? explains?',
      options: [
        'The bread pictures the manna that Israel ate in the wilderness, and the wine pictures the water from the rock.',
        'The bread pictures God’s Word, and the wine pictures the holy spirit that guides Christians today.',
        'The bread pictures Jesus’ sinless body, and the wine pictures the blood that makes the new covenant valid.',
        'The bread pictures the body of Christ in a literal sense, and the wine is changed into his literal blood.',
        'The bread pictures the congregation of anointed Christians, and the wine pictures their share in the Kingdom.'
      ],
      answer: 2,
      why: 'The appendix “The Lord’s Evening Meal—An Observance That Honors God” in What Does the Bible Really Teach? says both emblems are only symbols. The unleavened bread represents Jesus’ perfect body, which was free of sin (1 Peter 2:22), and the red wine represents his blood, which makes the new covenant valid (Hebrews 9:14).',
      scriptures: ['1 Peter 2:22', 'Hebrews 9:14']
    },
    {
      id: 'life-app7-nephesh', topic: 'life', src: 'bh-app7',
      stem: 'According to the appendix of What Does the Bible Really Teach?, what does the Bible’s word for “soul” basically refer to?',
      options: [
        'An invisible part of a human that survives the death of the body and lives on in another realm.',
        'The breath that a person breathes, which returns to God at death and is kept in his memory until the resurrection.',
        'The conscience, which the Bible describes as the inner voice that tells a person what is right and wrong.',
        'The heart, which the Bible uses as a symbol for the feelings and motives that guide human conduct.',
        'People, animals, or the life that a person or an animal has, as shown by how the word is used in the Bible.'
      ],
      answer: 4,
      why: 'The appendix “‘Soul’ and ‘Spirit’—What Do These Terms Really Mean?” in What Does the Bible Really Teach? says the Hebrew word neʹphesh and the Greek word psy·kheʹ appear well over 800 times and basically refer to people, animals, or the life a person or animal has. For example, 1 Peter 3:20 speaks of “eight souls,” meaning eight people.',
      scriptures: ['1 Peter 3:20']
    },
    {
      id: 'life-app7-spirit', topic: 'life', src: 'bh-app7',
      stem: 'How does the appendix of What Does the Bible Really Teach? describe the “spirit” that gives life to a body?',
      options: [
        'As an invisible force, like electricity in a radio, that animates the body but has no feeling and cannot think.',
        'As a small invisible person inside the body, which leaves at death and continues to live somewhere else.',
        'As the breath of life that God breathes into each newborn child, giving that child a personality and a conscience.',
        'As a guardian angel assigned to each person at birth, who returns to God when the person dies.',
        'As the spark of life that is passed from parents to children and that survives the death of the body.'
      ],
      answer: 0,
      why: 'The appendix “‘Soul’ and ‘Spirit’—What Do These Terms Really Mean?” in What Does the Bible Really Teach? compares the spirit to electricity in a radio: it brings the body to life but has no feeling and cannot think. Psalm 104:29 says that when God takes away their spirit, they die, and James 2:26 says that “the body without spirit is dead.”',
      scriptures: ['Psalm 104:29', 'James 2:26']
    },
    {
      id: 'life-app7-mortal', topic: 'life', src: 'bh-app7',
      stem: 'Why does the appendix of What Does the Bible Really Teach? say that the soul is mortal?',
      options: [
        'Because the soul must be purified by suffering after death before it can enter into God’s favor.',
        'Because the Bible never links “immortal” or “everlasting” with the soul, and it says that a soul dies.',
        'Because the soul ceases to exist at death and has no hope of being brought back to life by God.',
        'Because the soul is passed on from parents to children and becomes weaker with each generation.',
        'Because the soul is kept in a place called Sheol, where it waits in darkness until the day of the final judgment.'
      ],
      answer: 1,
      why: 'The appendix “‘Soul’ and ‘Spirit’—What Do These Terms Really Mean?” in What Does the Bible Really Teach? observes that nowhere in the Bible are the terms “immortal” or “everlasting” linked with the word “soul.” Instead, the Scriptures say that a soul is mortal, for Ezekiel 18:4 states that “the soul that is sinning—it itself will die.”',
      scriptures: ['Ezekiel 18:4']
    },
    {
      id: 'life-app8-sheol', topic: 'life', src: 'bh-app8',
      stem: 'What do the words “Sheol” and “Hades” refer to, according to the appendix of What Does the Bible Really Teach?',
      options: [
        'A literal place under the earth where the souls of the dead are kept in darkness and silence.',
        'A family grave where several generations of the same family are buried together near their home.',
        'The place of eternal torment where the wicked are punished forever after they are judged by God at the end.',
        'The mass grave outside Jerusalem where the bodies of criminals were thrown after execution.',
        'The common grave of dead mankind, a figurative place where most of mankind are sleeping in death.'
      ],
      answer: 4,
      why: 'The appendix “What Are Sheol and Hades?” in What Does the Bible Really Teach? shows that Sheol and Hades are not a specific burial site but the common grave of dead mankind. Isaiah 5:14 says that the Grave has opened its mouth wide without limit, and Proverbs 27:20 says that it is never satisfied.',
      scriptures: ['Isaiah 5:14', 'Proverbs 27:20']
    },
    {
      id: 'life-app8-resurrection', topic: 'life', src: 'bh-app8',
      stem: 'How does the Bible teaching of the resurrection help us understand Sheol and Hades, as the appendix of What Does the Bible Really Teach? explains?',
      options: [
        'Sheol was emptied when Jesus died, so no one has been buried there since the first century.',
        'Sheol refers only to the graves of the patriarchs, whose hope of a resurrection was mentioned by Job.',
        'Those in Sheol include the righteous and the unrighteous, and both will be raised from the dead.',
        'Only faithful worshippers of Jehovah are in Sheol, since the wicked go to a place of fiery torment.',
        'Those in Sheol will be raised only if they were baptized, since baptism is required for a resurrection.'
      ],
      answer: 2,
      why: 'The appendix “What Are Sheol and Hades?” in What Does the Bible Really Teach? associates Sheol and Hades with the kind of death from which there will be a resurrection. It says the Bible teaches “a resurrection of both the righteous and the unrighteous” (Acts 24:15), and those in Sheol include both groups.',
      scriptures: ['Acts 24:15']
    },
    {
      id: 'life-app9-thousand', topic: 'life', src: 'bh-app9',
      stem: 'What is Judgment Day, according to the appendix of What Does the Bible Really Teach?',
      options: [
        'A single day of twenty-four hours at the end of the world, when all people are judged at once.',
        'A period of forty days after Christ’s return, during which the nations are gathered before his throne.',
        'A thousand years of peace that begins before Armageddon, when the earth is restored to paradise.',
        'A final test at the end of the thousand years, when Satan is released to mislead the nations of earth.',
        'A period of a thousand years after Armageddon during which Jesus judges the living and the dead.'
      ],
      answer: 4,
      why: 'The appendix “Judgment Day—What Is It?” in What Does the Bible Really Teach? shows that Judgment Day begins after Armageddon (Revelation 16:16) and lasts a thousand years, not a mere 24 hours. During that time Jesus “judge[s] the living and the dead” (2 Timothy 4:1) and the 144,000 rule as kings with him (Revelation 20:1-4).',
      scriptures: ['2 Timothy 4:1', 'Revelation 20:1-4', 'Revelation 16:16']
    },
    {
      id: 'life-app9-scrolls', topic: 'life', src: 'bh-app9',
      stem: 'What do the “scrolls” opened at Judgment Day represent, according to the appendix of What Does the Bible Really Teach?',
      options: [
        'The names of those who will rule with Christ, which the apostle John saw written in the scroll of life.',
        'The Law of Moses, which will be the standard of judgment for all the nations during the thousand years.',
        'The books of the Bible, which will be read aloud to the resurrected so that they can learn what God requires of them.',
        'God’s further requirements, since those resurrected start with a clean slate and are judged by what they do then.',
        'The record of each person’s past life, which will be used as the basis for judging the resurrected.'
      ],
      answer: 3,
      why: 'The appendix “Judgment Day—What Is It?” in What Does the Bible Really Teach? explains that the scrolls are not a record of past deeds. Since “the one who has died has been acquitted from his sin” (Romans 6:7), the scrolls must represent God’s further requirements, and people will be judged by what they do during Judgment Day (Revelation 20:12).',
      scriptures: ['Romans 6:7', 'Revelation 20:12']
    },
    {
      id: 'life-app9-judge', topic: 'life', src: 'bh-app9',
      stem: 'Who is the Judge on Judgment Day, according to the appendix of What Does the Bible Really Teach?',
      options: [
        'The angels are the judges, since Jesus said that they will separate the wicked people from the righteous ones.',
        'Each person judges himself or herself, since the scrolls contain the record of each person’s own deeds.',
        'The elders of each congregation judge the people in their area during the thousand-year reign of Christ.',
        'Jehovah is the ultimate Judge, but he has appointed his resurrected Son, Jesus Christ, to judge mankind.',
        'The 144,000 heavenly joint heirs judge mankind by themselves, since they rule as kings with Christ.'
      ],
      answer: 3,
      why: 'The appendix “Judgment Day—What Is It?” in What Does the Bible Really Teach? says Jehovah is the ultimate Judge, but he delegates the work of judging. Acts 17:31 says that God will judge the earth “by a man whom he has appointed,” and John 5:22 shows that this appointed Judge is Jesus Christ.',
      scriptures: ['Acts 17:31', 'John 5:22']
    },
    {
      id: 'kingdom-app10-tree', topic: 'kingdom', src: 'bh-app10',
      stem: 'What did King Nebuchadnezzar’s dream of a great tree picture, according to the appendix of What Does the Bible Really Teach?',
      options: [
        'How the Jewish people would be taken captive to Babylon and remain there for seventy years.',
        'How the Messiah’s rule would begin in heaven and then be extended to the whole earth for all eternity.',
        'How the kingdom of Babylon would be replaced by Medo-Persia and later by Greece and then by Rome.',
        'How God’s rulership through the kings at Jerusalem would be interrupted for a period called “seven times.”',
        'How the nations of the world would rise and fall one after another until the very end of human history arrives.'
      ],
      answer: 3,
      why: 'The appendix “1914—A Significant Year in Bible Prophecy” in What Does the Bible Really Teach? explains that trees sometimes represent rulership in the Bible, as in Ezekiel 31:2-5. So the chopping down of the tree at Daniel 4:10-16 showed that God’s rulership through the kings at Jerusalem would be interrupted for “seven times.”',
      scriptures: ['Daniel 4:10-16', 'Ezekiel 31:2-5']
    },
    {
      id: 'kingdom-app10-2520', topic: 'kingdom', src: 'bh-app10',
      stem: 'How long were the “seven times,” and when did they end, according to the appendix of What Does the Bible Really Teach?',
      options: [
        '3,600 years, counted from the days of Abraham, ending when the Messiah appeared in 29 C.E.',
        '2,520 years, counted from the rebuilding of the temple in 537 B.C.E., ending in the year 1914.',
        '2,520 years, counted from October 607 B.C.E., ending in October 1914 when Jesus became King.',
        '2,520 days, counted from the fall of Jerusalem, ending when the Jews returned from Babylon.',
        '1,260 years, counted from the fall of Jerusalem, ending when the temple was rebuilt in 537 B.C.E.'
      ],
      answer: 2,
      why: 'The appendix “1914—A Significant Year in Bible Prophecy” in What Does the Bible Really Teach? reasons that the “seven times” of Daniel 4:16 amount to 2,520 days, which on the basis of “a day for a year” (Numbers 14:34; Ezekiel 4:6) become 2,520 years. They began in October 607 B.C.E. and ended in October 1914.',
      scriptures: ['Daniel 4:16', 'Numbers 14:34', 'Ezekiel 4:6']
    },
    {
      id: 'kingdom-app10-legal-right', topic: 'kingdom', src: 'bh-app10',
      stem: 'Whom does the appendix of What Does the Bible Really Teach? identify as “the one who has the legal right” to the Davidic crown?',
      options: [
        'Zedekiah, the last king of Jerusalem, who was told to remove his turban and take off his crown.',
        'Nebuchadnezzar of Babylon, whom Jehovah used to punish the unfaithful city of Jerusalem.',
        'The high priest Joshua, who was given a crown as a symbol of the coming Branch in Zechariah’s day.',
        'Any descendant of David who could prove his ancestry and claim the throne in the city of Jerusalem.',
        'Christ Jesus, the permanent heir of David’s line, to whom Jehovah gave the kingship over mankind.'
      ],
      answer: 4,
      why: 'The appendix “1914—A Significant Year in Bible Prophecy” in What Does the Bible Really Teach? quotes Ezekiel 21:26, 27, where Jerusalem’s last king is told that the crown “will not belong to anyone until the one who has the legal right comes.” That one is Christ Jesus, of whom Luke 1:32, 33 says that Jehovah will give him the throne of David.',
      scriptures: ['Ezekiel 21:26, 27', 'Luke 1:32, 33']
    },
    {
      id: 'worship-app13-shepherds', topic: 'worship', src: 'bh-app13',
      stem: 'Why does the appendix of What Does the Bible Really Teach? conclude that Jesus was not born in December?',
      options: [
        'Because the Gospel of Luke dates the birth to the summer, when King Herod was visiting Jerusalem.',
        'Because December was a month of mourning for the Jews, so no joyful events were recorded in that month.',
        'Because shepherds were living out of doors with their flocks at night, which does not fit Bethlehem’s cold, rainy winter.',
        'Because the Roman census would not have been taken in winter, when travel to Bethlehem with a pregnant wife was too difficult.',
        'Because the Bible says that Jesus was born in the spring, at the time of the Passover festival in Jerusalem.'
      ],
      answer: 2,
      why: 'The appendix “Was Jesus Born in December?” in What Does the Bible Really Teach? notes that at the time of Jesus’ birth shepherds were “living out of doors and keeping watch in the night over their flocks” near Bethlehem (Luke 2:8-12). That does not fit the chilly, rainy weather of December in that region.',
      scriptures: ['Luke 2:8-12']
    },
    {
      id: 'worship-app13-chislev', topic: 'worship', src: 'bh-app13',
      stem: 'What does the appendix of What Does the Bible Really Teach? say about the weather in Bethlehem during the month of Chislev?',
      options: [
        'It was cold and rainy, and people gathered in Jerusalem were shivering because of the heavy rain.',
        'It was warm and dry, so shepherds could sleep in the fields with their flocks without any shelter.',
        'It was the beginning of the harvest, so farmers were working in the fields both day and night.',
        'It was a month of snow, when travel was impossible and the roads to Jerusalem were closed.',
        'It was the hottest month of the year, which is why the crowds chose to gather in Jerusalem only at night.'
      ],
      answer: 0,
      why: 'The appendix “Was Jesus Born in December?” in What Does the Bible Really Teach? says that Chislev, corresponding to November and December, was a month of cold and rainy weather. Ezra 10:9, 13 shows that people gathered in Jerusalem at that time were “shivering . . . because of the heavy rain,” and they said: “It is not possible to stand outside.”',
      scriptures: ['Ezra 10:9, 13']
    },
    {
      id: 'worship-app13-ecc7', topic: 'worship', src: 'bh-app13',
      stem: 'What does the Bible emphasize about Jesus’ birth and death, according to the appendix of What Does the Bible Really Teach?',
      options: [
        'It records the month of his birth in the book of Micah but leaves the year of his death uncertain.',
        'It gives few details about the time of his birth but tells us precisely when he died.',
        'It gives the exact date of his birth but nothing about the year of his death.',
        'It gives the exact dates of both events, which is why his birth can be calculated from the Gospel of Luke.',
        'It gives no information about either event, since such details are not important for Christians today.'
      ],
      answer: 1,
      why: 'The appendix “Was Jesus Born in December?” in What Does the Bible Really Teach? observes that God’s Word tells us precisely when Jesus died but gives little direct indication as to when he was born. This fits Solomon’s words: “The day of death is better than the day of birth” (Ecclesiastes 7:1).',
      scriptures: ['Ecclesiastes 7:1']
    },
    {
      id: 'worship-app14-easter', topic: 'worship', src: 'bh-app14',
      stem: 'What does the appendix of What Does the Bible Really Teach? say about the origin of Easter customs?',
      options: [
        'Easter replaced the Jewish Passover in the second century and kept only the customs that were Christian.',
        'Easter began as a harvest festival in Europe, which later became a celebration of Christ’s resurrection.',
        'Easter was first observed in the fourth century, when Constantine set a date for the whole empire.',
        'The New Testament does not mention an Easter festival, and customs such as the bunny come from pagan worship.',
        'Easter was instituted by the apostles themselves to commemorate the resurrection of Jesus on the first day of the week.'
      ],
      answer: 3,
      why: 'The appendix “Should We Celebrate Holidays?” in What Does the Bible Really Teach? quotes The Encyclopædia Britannica as saying that there is no indication of the observance of the Easter festival in the New Testament. It adds that Easter is rooted in pagan worship, and that the rabbit has always been a pagan emblem of fertility. God’s Word tells his people: “Get out of her, my people” (Revelation 18:4).',
      scriptures: ['Revelation 18:4']
    },
    {
      id: 'worship-app14-newyear', topic: 'worship', src: 'bh-app14',
      stem: 'According to the appendix of What Does the Bible Really Teach?, what is the origin of New Year’s celebrations on January 1?',
      options: [
        'The early Christians chose January 1 to mark the beginning of the year and to honor the birth of Jesus.',
        'The Jews adopted the Roman calendar after the exile and kept the first day of January as a festival.',
        'January 1 was chosen by the church during the Middle Ages to replace a pagan festival that was held in December.',
        'The date comes from the Babylonians, who began their year with a festival in honor of the sun god Shamash.',
        'Julius Caesar set the date in 46 B.C.E., and the Romans dedicated the day to Janus, their god of beginnings.'
      ],
      answer: 4,
      why: 'The appendix “Should We Celebrate Holidays?” in What Does the Bible Really Teach? quotes The World Book Encyclopedia, which says that Julius Caesar established January 1 as New Year’s Day in 46 B.C.E. The Romans dedicated that day to Janus, the god of gates, doors and beginnings, so the celebration is founded on pagan traditions. The Bible also says that holidays exalting humans are not acceptable to Jehovah (Jeremiah 17:5-7).',
      scriptures: ['Jeremiah 17:5-7']
    },
    {
      id: 'spirit-fruitage-only', topic: 'spirit', src: 'q-fruitage',
      stem: 'A student asks whether the nine qualities at Galatians 5:22, 23 are the complete “fruitage of the spirit.” What does the June 2020 Questions From Readers answer say?',
      options: [
        'They are examples chosen by Paul from the Law, and each one has a matching work of the flesh.',
        'They are the only qualities that God’s spirit produces, although other good qualities come from study alone.',
        'They are not a complete list, since Paul wrote of “such things” and other passages name further qualities.',
        'They are the complete list, and no other quality can be called part of the spirit’s fruitage.',
        'They are a complete list only for anointed Christians, while the other sheep need further qualities.'
      ],
      answer: 2,
      why: 'The June 2020 Questions From Readers explains that Paul was not trying to list every fine quality. Just as he ended his list of “works of the flesh” with “and things like these” (Galatians 5:19-21), so after the nine qualities he wrote, “Against such things there is no law.” Ephesians 5:8, 9 speaks of “every sort of goodness and righteousness and truth,” and 1 Timothy 6:11 names six qualities that Timothy was to pursue. The list at Galatians 5:22, 23 is therefore not exhaustive.',
      scriptures: ['Galatians 5:19-21', 'Galatians 5:22, 23', 'Ephesians 5:8, 9', '1 Timothy 6:11']
    },
    {
      id: 'spirit-fruitage-timothy', topic: 'spirit', src: 'q-fruitage',
      stem: 'What point does the June 2020 Questions From Readers make about the six qualities Paul told Timothy to pursue at 1 Timothy 6:11?',
      options: [
        'The six qualities were given to Timothy alone as an elder, since they were not required of any other Christians.',
        'The six qualities replaced the fruitage of the spirit after Pentecost, when the Law was taken away.',
        'The six qualities were natural abilities that Timothy already had before he became a believer.',
        'Only faith, love and mildness appear in the Galatians list, yet Timothy also needed the spirit for the others.',
        'All six appear in the list at Galatians 5:22, 23, which shows that the two passages are parallel.'
      ],
      answer: 3,
      why: 'The June 2020 Questions From Readers notes that Paul urged Timothy to “pursue righteousness, godly devotion, faith, love, endurance, and mildness” (1 Timothy 6:11). Only three of those—faith, love and mildness—are named as aspects of “the fruitage of the spirit,” yet Timothy would also need the spirit’s help to develop righteousness, godly devotion and endurance. Compare Colossians 3:12 and 2 Peter 1:5-7. See Galatians 5:22, 23.',
      scriptures: ['1 Timothy 6:11', 'Galatians 5:22, 23', 'Colossians 3:12', '2 Peter 1:5-7']
    },
    {
      id: 'spirit-both-classes', topic: 'spirit', src: 'q-spirit-equally',
      stem: 'Can Christians with the earthly hope have as much of God’s spirit as anointed Christians? What did the June 15, 1996 Questions From Readers say?',
      options: [
        'Yes, but the spirit works only through the congregation meetings, not in their personal lives.',
        'Yes, faithful ones of the other sheep can share equally in receiving holy spirit, though it operates differently.',
        'No, the other sheep receive only a small measure of the spirit until the great tribulation begins.',
        'Yes, but only from the time they are appointed as elders, since that appointment includes a special anointing of the spirit.',
        'No, the spirit is given only to the 144,000, while the other sheep rely on the anointed for guidance.'
      ],
      answer: 1,
      why: 'The June 15, 1996 Questions From Readers answers, “Fundamentally, the answer is, yes,” citing John 10:16, where Jesus speaks of “other sheep.” It quotes the April 15, 1952 Watchtower as saying that “the Lord’s spirit is available in equal portions to both classes.” All of God’s servants, whatever their hope, must “keep getting filled with spirit” (Ephesians 5:18).',
      scriptures: ['John 10:16', 'Ephesians 5:18']
    },
    {
      id: 'spirit-operates', topic: 'spirit', src: 'q-spirit-equally',
      stem: 'If all of God’s servants can receive holy spirit equally, does that mean the spirit always operates in the same way? What does the June 15, 1996 Questions From Readers explain?',
      options: [
        'Yes, the spirit produces exactly the same gifts in every Christian who receives it today.',
        'No, only the anointed receive gifts of the spirit, while the other sheep receive none at all.',
        'Yes, but the gifts appear only at baptism and never change during a person’s life.',
        'No, the gifts of the spirit ended with the apostles and are no longer available to anyone.',
        'No, the spirit distributes gifts to each one just as it wills, as the gifts at Corinth show.'
      ],
      answer: 4,
      why: 'The June 15, 1996 Questions From Readers points to 1 Corinthians chapter 12, where Paul says that “all these operations the one and the same spirit performs, making a distribution to each one respectively just as it wills” (1 Corinthians 12:11). It also notes that faithful servants before Christ received the spirit, as at Judges 13:24, 25, even though they were not of the anointed class.',
      scriptures: ['1 Corinthians 12:11', 'Judges 13:24, 25']
    },
    {
      id: 'spirit-grieve-how', topic: 'spirit', src: 'q-grieve-spirit',
      stem: 'How can a Christian grieve God’s holy spirit, even though the spirit is not a person?',
      options: [
        'By praying to Jehovah without a set form of words, since the spirit requires exact wording.',
        'By reading the Bible without a teacher, since the spirit speaks only through congregation elders.',
        'By feeling sad about personal mistakes, since the spirit shares the feelings of every Christian.',
        'By singing at meetings without musical accompaniment, since the spirit works through instruments.',
        'By ignoring spirit-inspired counsel and drifting toward a course that could lead to willful sin.'
      ],
      answer: 4,
      why: 'The May 15, 2004 Questions From Readers explains that God’s holy spirit is his invisible active force (Genesis 1:2), not a person, so grieving it does not mean hurting its feelings. Paul’s warning at Ephesians 4:30 means that if we ignore Scriptural counsel penned under the spirit’s guidance, we could develop traits leading to willful sin against the spirit (Matthew 12:31, 32).',
      scriptures: ['Ephesians 4:30', 'Genesis 1:2', 'Matthew 12:31, 32']
    },
    {
      id: 'spirit-grieve-unity', topic: 'spirit', src: 'q-grieve-spirit',
      stem: 'Which congregation habits would grieve God’s holy spirit, according to the May 15, 2004 Questions From Readers?',
      options: [
        'Using a different Bible translation, since the spirit works only through one approved English version and no other.',
        'Serving in the ministry in a foreign language, since the spirit is given for one language.',
        'Spreading harmful gossip, encouraging cliques and undermining respect for spirit-appointed men.',
        'Attending meetings irregularly, since the spirit is present only at every single meeting.',
        'Asking questions about the Scriptures, since the spirit has already explained every verse.'
      ],
      answer: 2,
      why: 'The May 15, 2004 Questions From Readers says that Jehovah’s spirit promotes unity in the congregation. Spreading harmful gossip or encouraging cliques would work against the spirit’s leadings, as happened in Corinth (1 Corinthians 1:10; 3:1-4). We would also grieve the spirit by deliberately undermining respect for spirit-appointed men (Acts 20:28; Jude 8).',
      scriptures: ['1 Corinthians 1:10', 'Acts 20:28', 'Jude 8']
    },
    {
      id: 'jesus-camel-needle', topic: 'jesus', src: 'q-camel-needle',
      stem: 'When Jesus spoke of a camel going through a needle’s eye, did he have in mind a small gate in Jerusalem’s wall?',
      options: [
        'Yes, he meant a gap in the city wall through which pack animals could be led with difficulty.',
        'No, he meant a rope made of camel hair, which was a common figure for something impossible.',
        'Yes, he meant the narrow passage between the stones at the temple’s Beautiful Gate.',
        'No, he meant a real sewing needle, as Luke’s wording “the eye of a sewing needle” shows.',
        'Yes, he meant the small pedestrian gate that was opened at night beside the main gate.'
      ],
      answer: 3,
      why: 'The May 15, 2004 Questions From Readers says that Jesus apparently referred to a sewing needle, since bone and metal needles of ancient origin have been found in that region. Luke 18:25 removes any doubt: “It is easier, in fact, for a camel to get through the eye of a sewing needle than for a rich man to get into the kingdom of God.” The Greek word at Matthew 19:24 and Mark 10:25 comes from a verb meaning “sew.”',
      scriptures: ['Matthew 19:24', 'Mark 10:25', 'Luke 18:25']
    },
    {
      id: 'god-family-names', topic: 'god', src: 'q-family-names',
      stem: 'Does Ephesians 3:14, 15 mean that Jehovah gives each human family its own name directly?',
      options: [
        'Yes, every family name is chosen by Jehovah before a child is born, and parents merely accept it.',
        'Yes, each surname is recorded in heaven and will restore family identity in the resurrection.',
        'No, the verse refers only to the tribes of Israel, whose names were fixed at Mount Sinai.',
        'No, family names were invented by humans after the Flood and have no connection with God.',
        'No, Paul had in mind extended family lines that preserved a name, as with Achan’s household.'
      ],
      answer: 4,
      why: 'The January 15, 1996 Questions From Readers says that at Ephesians 3:14, 15 Paul evidently had in mind extended family lines that preserve a name. Joshua 7:16-19 shows guilt narrowed from the tribe of Judah to the family of the Zerahites and then to Achan’s household, which preserved the name of his ancestor Zerah. Jehovah literally named a few family heads, as with Abraham and Isaac (Genesis 17:5, 19), but those were exceptions; he originated the family unit when he told Adam and Eve to fill the earth (Genesis 1:28).',
      scriptures: ['Ephesians 3:14, 15', 'Joshua 7:16-19', 'Genesis 17:5, 19', 'Genesis 1:28']
    },
    {
      id: 'god-family-heaven', topic: 'god', src: 'q-family-names',
      stem: 'Are there really families in heaven, since Ephesians 3:15 speaks of “every family in heaven and on earth”?',
      options: [
        'Not fleshly families, but Jehovah is figuratively married to his heavenly organization, which produced angels.',
        'Yes, the angels live in family units with fathers, mothers and children, just as humans do on the earth.',
        'Yes, the 144,000 form literal families in heaven, each with a father, a mother and children.',
        'No, the verse is a figure of speech with no meaning beyond the human families on the earth.',
        'No, the angels were created as one single family, which is why the Bible never calls them sons anywhere in its pages.'
      ],
      answer: 0,
      why: 'The January 15, 1996 Questions From Readers says there are no fleshly families in heaven, for angels do not marry (Matthew 22:30). However, the Bible speaks figuratively of Jehovah as married to his heavenly organization (Isaiah 54:5), which produced offspring such as the angels (Job 1:6; 38:4-7). A new figurative family is also developing—Jesus Christ and his congregational bride of 144,000 (2 Corinthians 11:2), who look forward to “the marriage of the Lamb” (Revelation 19:7).',
      scriptures: ['Matthew 22:30', 'Isaiah 54:5', 'Revelation 19:7']
    },
    {
      id: 'god-not-deceptive', topic: 'god', src: 'q-trickery',
      stem: 'Do Jeremiah 4:10 and 20:7 mean that Jehovah uses trickery or deception with people?',
      options: [
        'No, he is never deceptive; he allowed false prophets to speak and used Jeremiah beyond his strength.',
        'Yes, Jehovah sometimes misleads people so that they will reveal what is really in their hearts.',
        'Yes, the prophets were told to mislead the nations in order to accomplish God’s purpose for ancient Israel.',
        'No, but he does deceive the wicked by hiding his purposes until the day of judgment arrives.',
        'No, those verses are copyists’ errors that should read “you have been deceived” instead.'
      ],
      answer: 0,
      why: 'The May 1, 1989 Questions From Readers says the Creator is not deceptive, devious or cunning. At Jeremiah 4:10 the point is that Jehovah did not prevent false prophets from announcing “Peace is what you people will come to have” (Jeremiah 23:16, 17), and the people loved it that way (Jeremiah 5:31). At Jeremiah 20:7 the prophet felt fooled because God used his strength to accomplish what Jeremiah could not do himself, as shown at Jeremiah 20:11. Both verses harmonize with Job 34:12.',
      scriptures: ['Jeremiah 4:10', 'Jeremiah 20:7', 'Jeremiah 23:16, 17', 'Job 34:12']
    },
    {
      id: 'bible-jeremiah-410', topic: 'bible', src: 'q-trickery',
      stem: 'What did Jeremiah mean when he said that Jehovah had “absolutely deceived this people” at Jeremiah 4:10?',
      options: [
        'The people chose to believe self-made prophets who promised peace, and God did not stop them.',
        'Jehovah had promised peace through Jeremiah and then changed his mind without telling anyone.',
        'The false prophets were sent by Jehovah with a message that he knew to be untrue from the start.',
        'Jeremiah had misunderstood the earlier prophecies and admitted that his own message was wrong.',
        'The nation had been deceived by the Babylonians, and Jeremiah blamed God for the invasion.'
      ],
      answer: 0,
      why: 'The May 1, 1989 Questions From Readers explains the words at Jeremiah 4:10. While Jehovah sent Jeremiah to foretell calamity (Jeremiah 1:10, 15-19), others claimed to be prophets and said: “No calamity will come upon you people” (Jeremiah 23:16, 17). Jehovah did not send them, but neither did he stop them, so the people had to choose between the hard but true prophecies and the pleasant lies of men like Hananiah (Jeremiah 28:1-4, 11).',
      scriptures: ['Jeremiah 4:10', 'Jeremiah 1:10, 15-19', 'Jeremiah 23:16, 17', 'Jeremiah 28:1-4, 11']
    },
    {
      id: 'god-mercy-justice', topic: 'god', src: 'q-mercy-justice',
      stem: 'Is it accurate to say that Jehovah’s mercy tempers his justice, as some have put it?',
      options: [
        'No, mercy has no place in Jehovah’s dealings, since justice requires that every sin be punished.',
        'No, mercy and justice never meet in the same act, so only one quality is shown at a time.',
        'No, the wording suggests that justice is harsh and needs softening, but both qualities are perfect.',
        'Yes, mercy is the stronger quality in Jehovah, and it holds back the punishment justice demands.',
        'Yes, justice belongs to the Law, while mercy belongs to the Christian arrangement that was introduced later on.'
      ],
      answer: 2,
      why: 'The March 1, 2002 Questions From Readers says it is best to avoid the expression, since it implies that Jehovah’s mercy softens or restrains a harsher justice. Jehovah’s justice is not harsh, and his justice and mercy are both perfect and work together harmoniously (Exodus 34:6, 7; Psalm 116:5). Isaiah 30:18 shows that Jehovah’s justice motivates acts of mercy rather than the reverse.',
      scriptures: ['Exodus 34:6, 7', 'Psalm 116:5', 'Isaiah 30:18']
    },
    {
      id: 'bible-james-mercy', topic: 'bible', src: 'q-mercy-justice',
      stem: 'What does James mean when he says that “mercy exults triumphantly over judgment,” and to whom does it apply?',
      options: [
        'He speaks of the angels, who plead for mercy on behalf of the nations during the great tribulation.',
        'He speaks of the Law of Moses, which taught that mercy was more important than every sacrifice.',
        'He speaks of the final judgment, when all sins will be overlooked because of Christ’s sacrifice.',
        'He speaks of Christians who show mercy, whose conduct Jehovah notes and mercifully forgives.',
        'He speaks of Jehovah’s own mercy, which cancels the judgment that his justice requires.'
      ],
      answer: 3,
      why: 'The March 1, 2002 Questions From Readers notes that James 2:13b is not speaking of Jehovah but of Christians who show mercy, for example toward the afflicted and the poor (James 1:27; 2:1-9). When such merciful ones are brought into judgment, Jehovah takes note of their conduct and mercifully forgives them on the basis of his Son’s sacrifice (Matthew 5:7; 6:12).',
      scriptures: ['James 2:13', 'James 1:27', 'Matthew 5:7']
    },
    {
      id: 'living-matchmaking-risks', topic: 'living', src: 'q-matchmaking',
      stem: 'What dangers does the July 2021 Questions From Readers point out about using matchmaking websites to find a marriage mate?',
      options: [
        'The time spent online, which is better used in the field ministry during the same hours.',
        'Fake accounts and scams, emotional exploitation, and no way to verify a person’s real character.',
        'The high cost of subscriptions, which makes dating sites unfair to Christians who have very little money.',
        'The requirement to post photographs, which the Bible forbids because it encourages vanity.',
        'The possibility of meeting someone from another country, which would require moving abroad.'
      ],
      answer: 1,
      why: 'The July 2021 Questions From Readers warns that some have been taken advantage of emotionally by strangers met online and that dishonest people set up fake accounts to scam naive ones, at times claiming to be Witnesses. It adds that mathematical algorithms have no proven value and that meeting online makes it hard to know a person’s real character, so Proverbs 22:3 and 14:15 apply.',
      scriptures: ['Proverbs 22:3']
    },
    {
      id: 'living-matchmaking-better', topic: 'living', src: 'q-matchmaking',
      stem: 'What better ways of becoming acquainted does the July 2021 Questions From Readers recommend to those who want to marry?',
      options: [
        'Attending public events where many unbelievers gather, since this widens the choice of partners.',
        'Getting acquainted in person at meetings, assemblies, conventions and other gatherings of Witnesses.',
        'Using private chat groups arranged by relatives, since family members can check a person’s past.',
        'Corresponding by letter for a full year, since written words reveal more about a person than speech does.',
        'Asking the elders to choose a mate, since they know the spiritual condition of everyone in the area.'
      ],
      answer: 1,
      why: 'The July 2021 Questions From Readers recommends meeting potential mates in person while attending congregation meetings, assemblies, conventions and other gatherings, where a person’s participation and expressions of faith can be observed. When such gatherings are not possible, virtual meetings and social gatherings with groups of Witnesses can reveal a person’s true character (1 Peter 3:4), and Proverbs 18:22 promises that finding a good mate brings Jehovah’s favor.',
      scriptures: ['1 Peter 3:4', 'Proverbs 18:22']
    },
    {
      id: 'living-gambling-small', topic: 'living', src: 'q-gambling',
      stem: 'Is it wrong for Christians to bet small amounts of money while playing a friendly game with relatives?',
      options: [
        'No, because the Bible discusses gambling only in connection with large sums of money and with professional players.',
        'No, because a friendly game among relatives is entertainment, and the amount bet is irrelevant.',
        'Yes, but only where the law of the land forbids betting, since Christians must obey the law.',
        'Yes, but only for elders, who must avoid any appearance of greed because of their example.',
        'Yes, because gambling feeds greed, rivalry and superstition, and small bets have led many to addiction.'
      ],
      answer: 4,
      why: 'The November 1, 2002 Questions From Readers says all gambling is incompatible with Bible principles. It incites greed, and the Bible says that greedy persons will not inherit God’s Kingdom (1 Corinthians 6:9, 10; Colossians 3:5); it also stirs up egotism and competition (Galatians 5:26) and encourages superstitious reliance on luck, like those who set a table for the god of Good Luck (Isaiah 65:11). Many compulsive gamblers began with petty bets, as Luke 16:10 warns.',
      scriptures: ['1 Corinthians 6:9, 10', 'Colossians 3:5', 'Galatians 5:26', 'Isaiah 65:11', 'Luke 16:10']
    },
    {
      id: 'living-gambling-children', topic: 'living', src: 'q-gambling',
      stem: 'Why is small-scale betting especially dangerous for children, according to the November 1, 2002 Questions From Readers?',
      options: [
        'Many gambling addicts started as children with small bets, then were tempted to risk larger sums.',
        'Children cannot legally enter a contract, so any bet they make creates a debt their parents owe.',
        'Children are more likely to win small bets, which gives them a false idea of their own ability.',
        'Children imitate their schoolteachers, who often organize card games during the lunch break.',
        'Children are naturally competitive, and a small bet teaches them to accept losing with good humor and grace.'
      ],
      answer: 0,
      why: 'The November 1, 2002 Questions From Readers cites studies showing that many gambling addicts began at an early age by placing small bets on sports or card games with family and friends, and that 30 percent of children who gambled started before their eleventh birthday. It notes that the excitement of winning a small bet can tempt a child to go for larger sums (1 Timothy 6:10), which is why Christians avoid this snare (Proverbs 27:12).',
      scriptures: ['1 Timothy 6:10', 'Proverbs 27:12']
    },
    {
      id: 'org-service-year', topic: 'org', src: 'q-service-report',
      stem: 'What period does the “service year” cover in the annual report, according to the August 15, 2011 Questions From Readers?',
      options: [
        'It runs from October to September, so that the report matches the start of the preaching campaign.',
        'It runs from September 1 of one year through August 31 of the next, and the Yearbook reports it later.',
        'It runs from January 1 through December 31, and the report appears in the Yearbook published at the end of that same year.',
        'It runs from Passover to the Festival of Ingathering, following the calendar of ancient Israel.',
        'It runs from the Memorial to the following Memorial, since that is the start of the Christian year.'
      ],
      answer: 1,
      why: 'The August 15, 2011 Questions From Readers explains that the service year extends from September of one year through August of the next. The Yearbook contains the report for the preceding service year, so the 2011 Yearbook covers the 2010 service year, which ran from September 1, 2009, to August 31, 2010. After all, the report reflects the willing service of God’s people (Psalm 110:3).',
      scriptures: ['Psalm 110:3']
    },
    {
      id: 'org-service-peak', topic: 'org', src: 'q-service-report',
      stem: 'What does “peak publishers” mean in the annual service report, and why might some publishers be counted twice?',
      options: [
        'It is the total number of publishers who reported every month of the service year without a break.',
        'It is the number of publishers who reached the pioneer hour requirement during the service year.',
        'It is the number of unbaptized publishers who later qualified for baptism during that year.',
        'It is the number of publishers who reported at least one hour in the ministry every month during that service year.',
        'It is the highest number reporting in any one month, and late reports may add some publishers twice.'
      ],
      answer: 4,
      why: 'The August 15, 2011 Questions From Readers says that “publishers” includes baptized Witnesses as well as unbaptized ones who qualify to preach. “Peak publishers” is the highest number reporting in any one month and may include late reports not added to the previous month, so some may be counted twice. The peak does not include publishers who shared in the ministry but forgot to report, which is why prompt reporting matters. All of it is part of the work of preaching the good news (Matthew 24:14).',
      scriptures: ['Matthew 24:14']
    },
    {
      id: 'org-memorial-partakers', topic: 'org', src: 'q-service-report',
      stem: 'Does the number of Memorial partakers in the annual report show exactly how many anointed Christians are on earth?',
      options: [
        'No, because the report counts only partakers in a few countries where the Memorial is observed.',
        'No, because the figure counts only those who partook in the countries where the Memorial was reported.',
        'No, some may mistakenly think they have the heavenly calling, and the Governing Body keeps no list.',
        'Yes, since each partaker is interviewed by the elders and confirmed before the emblems are passed.',
        'Yes, because the emblems are offered only to those whose anointing the Governing Body has already verified.'
      ],
      answer: 2,
      why: 'The August 15, 2011 Questions From Readers says the total does not necessarily represent the number of anointed ones on earth. Past religious beliefs or even mental or emotional imbalance might cause some to assume mistakenly that they have the heavenly calling, so “we have no way of knowing the exact number of anointed ones on earth; nor do we need to know.” The Governing Body does not keep a list of partakers, but Revelation 7:1-3 assures us that some anointed ones will still be on earth when the great tribulation begins.',
      scriptures: ['Revelation 7:1-3']
    },
    {
      id: 'org-posting-material', topic: 'org', src: 'q-posting-publications',
      stem: 'Why is it not permissible to post our publications on a personal website or on social media, according to the April 2018 Questions From Readers?',
      options: [
        'It makes the material available to people who have not yet been baptized as Jehovah’s Witnesses.',
        'It is allowed only for elders, since they are the ones authorized to teach from the publications.',
        'It is permitted only for elders, since they alone are authorized to teach from the publications.',
        'It violates the Terms of Use and weakens the legal protection against opposers and commercial misuse.',
        'It uses too much computer storage, which the organization has to pay for on behalf of every single user.'
      ],
      answer: 3,
      why: 'The April 2018 Questions From Readers explains that all the material on our websites is copyrighted, and the Terms of Use forbid posting artwork, publications, trademarks, music, photos, videos or articles on any website or social network. Apostates and other opposers use our publications on their sites to sow doubts (Psalm 26:4; Proverbs 22:5), and if we knowingly allowed such posting, the courts might not support efforts to stop commercial misuse.',
      scriptures: ['Psalm 26:4', 'Proverbs 22:5']
    },
    {
      id: 'org-official-sources', topic: 'org', src: 'q-posting-publications',
      stem: 'Why is it potentially dangerous to download our publications from anywhere other than jw.org, as the April 2018 Questions From Readers explains?',
      options: [
        'Because downloads from other sites are slower and often stop before the file is completely saved.',
        'Because the organization cannot track how many people are reading the publications on those sites.',
        'Because the organization cannot track how many people are reading the publications on those other sites.',
        'Because the faithful slave publishes only through jw.org, wol.jw.org and the JW Library app, where food is unaltered.',
        'Because other websites charge money for the publications that Jehovah’s Witnesses offer free of charge to the general public.'
      ],
      answer: 3,
      why: 'The April 2018 Questions From Readers says that Jehovah has entrusted the providing of spiritual food to “the faithful and discreet slave” alone (Matthew 24:45), and that slave uses only its official websites—jw.org and wol.jw.org—along with one official app, JW Library. If spiritual food passes through other channels, there is no guarantee that it has not been altered or contaminated (Psalm 18:26; 19:8).',
      scriptures: ['Matthew 24:45', 'Psalm 18:26']
    },
    {
      id: 'bible-wilderness-food', topic: 'bible', src: 'q-wilderness-food',
      stem: 'Besides manna and quail, what other food did the Israelites have during their 40 years in the wilderness, according to the October 2023 Questions From Readers?',
      options: [
        'Fish from the springs of Rephidim, which the Bible says the people caught in large numbers.',
        'Barley bread baked by angels, which the Bible says was left for the people at the camp each week.',
        'Dates from palm trees at oases such as Elim, dough brought from Egypt, and some milk and meat.',
        'Wild honey and locusts, which the Israelites gathered daily in the desert along with the manna.',
        'Grain that fell with the dew each morning, which they ground into flour and baked on stones.'
      ],
      answer: 2,
      why: 'The October 2023 Questions From Readers says manna was the main food (Exodus 16:35), but Jehovah sometimes led his people to a resting-place that provided natural supplies. One was the oasis at Elim, “where there were 12 springs of water and 70 palm trees” (Exodus 15:27), no doubt date palms. The Israelites also brought along flour dough, kneading troughs and livestock (Exodus 12:34-39), which may have provided milk and occasionally meat.',
      scriptures: ['Exodus 16:35', 'Exodus 15:27', 'Exodus 12:34-39']
    },
    {
      id: 'bible-wilderness-manna', topic: 'bible', src: 'q-wilderness-food',
      stem: 'For what purpose did Jehovah provide the manna, according to Moses’ words quoted in the October 2023 Questions From Readers?',
      options: [
        'To make the people strong enough to build a permanent camp at Kadesh before the conquest began.',
        'To teach the people that man does not live by bread alone but by every expression from Jehovah’s mouth.',
        'To test whether the people would obey the Sabbath law by not gathering any food at all on the seventh day.',
        'To prove to the surrounding nations that Israel’s God was more powerful than the gods of Egypt.',
        'To keep the people alive until they could plant crops in the land of Canaan after the conquest.'
      ],
      answer: 1,
      why: 'The October 2023 Questions From Readers quotes Deuteronomy 8:3, where Moses told the Israelites that Jehovah had fed them with manna “in order to make [them] know that man does not live by bread alone but man lives by every expression from Jehovah’s mouth.” The manna continued until the people entered the Promised Land and ate the produce of the land (Joshua 5:10-12).',
      scriptures: ['Deuteronomy 8:3', 'Joshua 5:10-12']
    },
    {
      id: 'kingdom-gog-identity', topic: 'kingdom', src: 'q-gog',
      stem: 'Who is Gog of Magog, according to the May 15, 2015 Questions From Readers?',
      options: [
        'A coalition of nations that attacks God’s people, not Satan himself as was once explained.',
        'Satan the Devil after he is cast out of heaven, as the book of Revelation shows.',
        'The king of the north alone, since Daniel identifies him as the final human ruler, as some have claimed..',
        'The demons who are released from the abyss at the end of the thousand years.',
        'A single world leader who will be destroyed before the great tribulation begins.'
      ],
      answer: 0,
      why: 'The May 15, 2015 Questions From Readers notes that our publications long explained Gog as Satan after his ouster from heaven, but that raised problems. Jehovah says of Gog: “I will give you as food to all kinds of birds of prey” (Ezekiel 39:4) and “I will give Gog a burial place there in Israel” (Ezekiel 39:11), which could not apply to a spirit creature. At Revelation 20:8 Satan is shown misleading “Gog and Magog,” so he cannot be Gog. The name therefore refers to a coalition of nations.',
      scriptures: ['Ezekiel 39:4', 'Ezekiel 39:11', 'Revelation 20:8']
    },
    {
      id: 'kingdom-gog-attacks', topic: 'kingdom', src: 'q-gog',
      stem: 'How does the May 15, 2015 Questions From Readers connect the attack of Gog of Magog with “the king of the north” and “the kings of the earth”?',
      options: [
        'They are likely the same final attack described under different names, since all nations are involved.',
        'They are three separate attacks that occur at intervals during the great tribulation and after it, as some have claimed..',
        'They describe only past attacks on Israel, which were fulfilled before the Christian era began.',
        'They are three names for Satan’s attacks on individual Christians rather than on the organization.',
        'They refer to attacks that will take place only after the thousand years have ended on the earth.'
      ],
      answer: 0,
      why: 'The May 15, 2015 Questions From Readers compares Ezekiel 38:2, 10-13 with Daniel 11:40, 44, 45 and Revelation 17:14 and 19:19. Since all the nations of the earth are involved in the final attack that leads to Armageddon (Revelation 16:14, 16), the Bible is evidently describing the same event under different names. Whether the coalition will be led by the figurative “king of the north” cannot be stated with certainty.',
      scriptures: ['Ezekiel 38:2, 10-13', 'Daniel 11:40, 44, 45', 'Revelation 16:14, 16']
    },
    {
      id: 'kingdom-gog-revelation20', topic: 'kingdom', src: 'q-gog',
      stem: 'Who are “Gog and Magog” at Revelation 20:8, after the thousand years have ended?',
      options: [
        'The kings of the earth who survived Armageddon and were kept alive for the final test.',
        'Rebels who show the same murderous attitude as the nations that attack God’s people before Armageddon.',
        'The same coalition of nations that fought at Armageddon, raised again for a second final test, as some have claimed..',
        'Satan and his demons, who are named Gog and Magog once they are released from the abyss.',
        'The resurrected wicked, who are judged and destroyed at the great white throne of judgment.'
      ],
      answer: 1,
      why: 'The May 15, 2015 Questions From Readers answers the question raised by Revelation 20:8. During the final test, those who rebel against Jehovah manifest the same murderous attitude as “Gog of Magog,” the nations that attack God’s people at the end of the great tribulation. The outcome for both groups is the same—everlasting death, as Revelation 19:20, 21 and Revelation 20:9 show. It seems fitting, then, that all those rebels be called “Gog and Magog.”',
      scriptures: ['Revelation 20:8', 'Revelation 19:20, 21', 'Revelation 20:9']
    },
    {
      id: 'living-hunting-attitude', topic: 'living', src: 'q-hunting',
      stem: 'What does the Bible say about killing animals for sport, according to the December 1, 2007 Questions From Readers?',
      options: [
        'The Bible permits any use of animals, since God gave humans authority over every living creature.',
        'Hunting for sport is acceptable as long as the meat is eaten and nothing is left to waste.',
        'Only fishing is acceptable, since Jesus and his apostles were fishermen by trade in Galilee.',
        'Animals were given to humans as food, so how they are killed does not matter to God.',
        'Christians respect life as coming from God, so they do not kill animals merely for sport or fun.'
      ],
      answer: 4,
      why: 'The December 1, 2007 Questions From Readers notes that Jehovah permitted Noah and his descendants to kill and eat animals, provided they bled them first (Genesis 9:3, 4). That directive emphasized that animal life originated with God, so Christians do not kill animals merely for sport or for fun and with wanton disregard for life, for “the righteous one takes care of his domestic animal” (Proverbs 12:10).',
      scriptures: ['Genesis 9:3, 4', 'Proverbs 12:10']
    },
    {
      id: 'living-hunting-spirit', topic: 'living', src: 'q-hunting',
      stem: 'What attitude should a Christian avoid in hunting or fishing, according to the December 1, 2007 Questions From Readers?',
      options: [
        'Hunting only in foreign lands, since local laws make the practice unlawful for Christians.',
        'Hunting is acceptable if the animal is eaten, since nothing is wasted and no life is lost.',
        'Bragging about prowess or competing to prove manhood and to enjoy the thrill of the kill.',
        'Hunting or fishing at all, since the Bible forbids the taking of any animal life today.',
        'Fishing with nets, since Jesus told his disciples to use a different method after his resurrection.'
      ],
      answer: 2,
      why: 'The December 1, 2007 Questions From Readers notes that the apostles who were fishermen were likely gratified by a good catch, but there is no indication that they bragged about their prowess or competed with others to prove their manhood or to have the thrill of the chase, the fight or the kill. Jehovah hates “anyone loving violence” (Psalm 11:5), and Paul warned against egotism and competition (Galatians 5:26).',
      scriptures: ['Psalm 11:5', 'Galatians 5:26']
    },
    {
      id: 'living-hunting-priorities', topic: 'living', src: 'q-hunting',
      stem: 'What priorities does the December 1, 2007 Questions From Readers say a Christian who hunts or fishes should keep?',
      options: [
        'Hunt only with brothers, since close association with unbelievers is the main danger.',
        'Report catches to the authorities, since fish and game belong to the government first.',
        'Family and recreation come first, since Jehovah understands that we need rest and enjoyment.',
        'Obey all hunting laws and never let the sport take priority over God’s interests or family.',
        'Stop hunting during the preaching season only, since the rest of the year is free for recreation.'
      ],
      answer: 3,
      why: 'The December 1, 2007 Questions From Readers says we show faith when we do not let anything take priority over God’s interests (Matthew 6:33). Christians obey all of “Caesar’s” laws on hunting and fishing whether the authorities enforce them or not (Matthew 22:21; Romans 13:1), and they ask whether the sport causes them to neglect their family or to keep close association with unbelievers.',
      scriptures: ['Matthew 6:33', 'Matthew 22:21', 'Romans 13:1']
    },
    {
      id: 'kingdom-great-crowd-court', topic: 'kingdom', src: 'q-great-crowd-temple',
      stem: 'In which part of Jehovah’s spiritual temple does the “great crowd” render sacred service, according to the May 1, 2002 Questions From Readers?',
      options: [
        'A spiritual equivalent of the Court of the Gentiles that existed in Jesus’ day.',
        'The temple building itself, since Revelation says that the sanctuary was opened for them.',
        'One of the earthly courtyards, corresponding to the outer courtyard of Solomon’s temple.',
        'The Most Holy, since Revelation says that the temple sanctuary was opened in heaven.',
        'The inner courtyard, where the priests performed their duties in the earthly temple.'
      ],
      answer: 2,
      why: 'The May 1, 2002 Questions From Readers answers the question raised by Revelation 7:9-15. It says it is reasonable to conclude that the great crowd worships Jehovah in one of the earthly courtyards of his great spiritual temple, specifically the one corresponding to the outer courtyard of Solomon’s temple. It adds that the great crowd is not in the inner courtyard, which represents the condition of perfect, righteous human sonship of the “holy priesthood” while on earth (1 Peter 2:5).',
      scriptures: ['Revelation 7:9-15', '1 Peter 2:5']
    },
    {
      id: 'kingdom-great-crowd-gentiles', topic: 'kingdom', src: 'q-great-crowd-temple',
      stem: 'Why does the May 1, 2002 Questions From Readers reject the idea that the great crowd is in a spiritual Court of the Gentiles?',
      options: [
        'That court was built by Herod to glorify himself, was not part of God’s temple plans, and was open to anyone.',
        'That court was reserved for women, and Revelation shows that men and women serve together in the temple, as some have claimed..',
        'That court was destroyed before Jesus’ ministry, so it could not picture anything in the Christian era.',
        'That court was used only for teaching, while the great crowd is shown actually offering sacrifices.',
        'That court was built only for Gentiles, and the great crowd is made up of Jews and Gentiles alike.'
      ],
      answer: 0,
      why: 'The May 1, 2002 Questions From Readers gives five reasons. Neither Solomon’s temple nor Ezekiel’s visionary temple had a Court of the Gentiles; Herod built his to glorify himself and to curry favor with Rome; almost anyone—the blind, the lame and uncircumcised Gentiles—could enter it (Matthew 21:14, 15); and the Greek word used of it (hi·e·ronʹ) refers to the whole complex rather than to the temple itself.',
      scriptures: ['Matthew 21:14, 15']
    },
    {
      id: 'kingdom-other-sheep-broader', topic: 'kingdom', src: 'q-other-sheep',
      stem: 'According to the April 15, 1995 Questions From Readers, how do “other sheep” and “great crowd” differ?',
      options: [
        '“Other sheep” refers only to the anointed, while “great crowd” refers to all Christians with an earthly hope.',
        'The two terms are exactly equivalent, and the article says they may be used interchangeably.',
        '“Great crowd” is the broader term, since it includes the anointed as well as the other sheep.',
        'The two terms describe the same group, but one is used in the Gospels and the other in Revelation.',
        '“Other sheep” is the broader term; “great crowd” describes those who survive the tribulation.'
      ],
      answer: 4,
      why: 'The April 15, 1995 Questions From Readers explains that “other sheep” at John 10:16 is the broader term, encompassing all of God’s servants who hope to live forever on earth, including faithful ones of pre-Christian times such as Abraham and Noah. The “great crowd” of Revelation 7:9 is more limited: “These are the ones that come out of the great tribulation” (Revelation 7:14).',
      scriptures: ['John 10:16', 'Revelation 7:9', 'Revelation 7:14']
    },
    {
      id: 'kingdom-great-crowd-today', topic: 'kingdom', src: 'q-other-sheep',
      stem: 'Why may the term “great crowd” be applied today to those with earthly hopes, according to the April 15, 1995 Questions From Readers?',
      options: [
        'Because the great tribulation has already begun, so the crowd is now being gathered out of it.',
        'Because the number of the great crowd was completed at Pentecost, when the spirit was poured out, as some have claimed..',
        'Because the great crowd is the same as the little flock, only described with a different picture.',
        'Because to survive the coming tribulation they must already be true worshippers serving Jehovah now.',
        'Because Revelation 7:9 describes the crowd as standing before the throne in heaven right now.'
      ],
      answer: 3,
      why: 'The April 15, 1995 Questions From Readers notes that Revelation 7:9 describes the crowd after the tribulation. But for these to survive, they must earlier have washed their robes in the blood of the Lamb and become true worshipers, so the term may be applied to all with earthly hopes who are rendering Jehovah sacred service now, just before the tribulation breaks out.',
      scriptures: ['Revelation 7:9']
    },
    {
      id: 'living-funeral-church', topic: 'living', src: 'q-funeral-church',
      stem: 'What does the May 15, 2002 Questions From Readers say about attending a funeral or wedding held in a church?',
      options: [
        'A Christian may attend and take part in the singing, since hymns are not false worship.',
        'A Christian may attend as a quiet observer in some cases but must never share in the religious ceremonies.',
        'A Christian may attend and join in the prayers, since showing respect for the dead honors God, as many today assume..',
        'A Christian must never attend, even as an observer, since the building itself is unclean.',
        'A Christian may attend only if the service is held for a close relative and no hymns are sung.'
      ],
      answer: 1,
      why: 'The May 15, 2002 Questions From Readers says that taking part in any form of false religion is displeasing to Jehovah (2 Corinthians 6:14-17; Revelation 18:4). A church funeral may include a sermon on the immortality of the soul, the sign of the cross or joining in prayer with the priest. If an unbelieving husband insists, a Christian wife might attend as a mere observer, but she must not share in the ceremonies, sing hymns or bow her head, and the decision is hers to make with a clean conscience (1 Timothy 1:19).',
      scriptures: ['2 Corinthians 6:14-17', 'Revelation 18:4', '1 Timothy 1:19']
    },
    {
      id: 'living-funeral-conscience', topic: 'living', src: 'q-funeral-church',
      stem: 'What else should a Christian weigh besides personal conscience when deciding whether to attend a religious funeral?',
      options: [
        'The effect on fellow believers, whose resistance to idolatry might be weakened by the example.',
        'The opinion of the undertaker, who is responsible for the conduct of everyone present.',
        'The number of people attending, since a large crowd makes a Christian’s presence unnoticed.',
        'The cost of the flowers, since gifts to the family are expected at every religious funeral.',
        'The view of the local priest, who decides whether a Christian may be present at the service, as many today assume..'
      ],
      answer: 0,
      why: 'The May 15, 2002 Questions From Readers says we must not overlook the effect our attending a service in a religious building might have on fellow believers. Could it injure the conscience of some, or weaken their resistance to idolatry? Paul admonished: “Make sure of the more important things, so that you may be flawless and not be stumbling others up to the day of Christ” (Philippians 1:10).',
      scriptures: ['Philippians 1:10']
    },
    {
      id: 'living-funeral-flowers', topic: 'living', src: 'q-funeral-flowers',
      stem: 'Is it proper for a Christian to give or send flowers when someone dies, according to the October 15, 1991 Questions From Readers?',
      options: [
        'Yes, provided the flowers are given privately and never displayed at the funeral home.',
        'No, because the Bible never mentions flowers except in connection with false worship.',
        'Yes, provided the flowers are white, since other colors were used in pagan ceremonies.',
        'Yes, flowers are part of God’s good gifts, though forms with a religious meaning locally should be avoided.',
        'No, because flowers were used in the worship of pagan goddesses and are therefore unclean, as many today assume..'
      ],
      answer: 3,
      why: 'The October 15, 1991 Questions From Readers acknowledges that flowers have been used in false religion, but says they are part of God’s good gifts for the living to enjoy (Acts 14:15-17; James 1:17), and floral beauty was used in true worship—the tabernacle lampstand was decorated with “flowers of almond” (Exodus 25:31-34). A Christian would, however, avoid forms that are well known locally to have a false religious meaning.',
      scriptures: ['Acts 14:15-17', 'James 1:17', 'Exodus 25:31-34']
    },
    {
      id: 'living-funeral-customs', topic: 'living', src: 'q-funeral-flowers',
      stem: 'What principle does the October 15, 1991 Questions From Readers give for judging whether a funeral custom is acceptable?',
      options: [
        'Consult the encyclopedia in every case, since only scholars can judge a custom’s origin.',
        'Avoid all funeral customs, since every one of them began in false religion at some time.',
        'Ask what the common view of the custom is where you live, since the time and place affect its meaning.',
        'Avoid every custom that any nation has ever linked with religion, since the risk is too great.',
        'Follow the local custom exactly, since Paul said that we should become all things to all people, as many today assume..'
      ],
      answer: 2,
      why: 'The October 15, 1991 Questions From Readers says that a custom might have had a false religious meaning millenniums ago or might have such meaning today in a distant land. Without time-consuming investigation, the Christian should ask, “What is the common view where I live?” (compare 1 Corinthians 10:25-29). If it is well known that a custom has a false religious meaning, he avoids it.',
      scriptures: ['1 Corinthians 10:25-29']
    },
    {
      id: 'bible-jericho-grain', topic: 'bible', src: 'q-jericho',
      stem: 'What archaeological evidence supports the Bible’s account of a short siege of Jericho, according to the November 15, 2015 Questions From Readers?',
      options: [
        'Egyptian records describe the Israelite attack and give the exact number of days it lasted.',
        'The city was found empty of any food, showing that the siege lasted until the people starved.',
        'Large supplies of grain were found in the ruins, which a long siege would have consumed or plundered.',
        'The walls of the city were found intact on every side, showing that no battle took place there, as some scholars say..',
        'Coins stamped with Joshua’s name were found in the lowest layer of the ruined city.'
      ],
      answer: 2,
      why: 'The November 15, 2015 Questions From Readers quotes Biblical Archaeology Review as saying that “the most abundant item found in the destruction, apart from pottery, was grain,” which is exceptional in Palestinian archaeology. The Israelites had good reason not to plunder it, since Jehovah had forbidden them to do so (Joshua 6:17, 18). They attacked in the spring after harvesttime (Joshua 3:15-17; Joshua 5:10), the grain that remained shows that the siege was of short duration.',
      scriptures: ['Joshua 6:17, 18', 'Joshua 3:15-17', 'Joshua 5:10']
    },
    {
      id: 'bible-jericho-march', topic: 'bible', src: 'q-jericho',
      stem: 'How did the Israelites capture Jericho, as the November 15, 2015 Questions From Readers summarizes the account?',
      options: [
        'They entered through a gate opened by Rahab, who had made a covenant with the spies.',
        'They marched around the city once a day for six days and seven times on the seventh, then Jehovah made the walls fall.',
        'They surrounded the city for forty days, cutting off its water supply until the people surrendered.',
        'They built siege towers against the walls at night and entered through a breach made by battering rams, as some scholars say..',
        'They tunneled under the walls during the night and opened the city gate for the rest of the army.'
      ],
      answer: 1,
      why: 'The November 15, 2015 Questions From Readers summarizes Joshua 6:10-15 and Joshua 6:20: the Israelite forces marched around Jericho once a day for six days, and on the seventh day they went around the city seven times. Then God caused Jericho’s formidable walls to fall, which allowed the Israelites to enter and conquer the city.',
      scriptures: ['Joshua 6:10-15', 'Joshua 6:20']
    },
    {
      id: 'jesus-forgiven-woman', topic: 'jesus', src: 'q-forgiven-woman',
      stem: 'Since the ransom had not yet been offered, on what basis could Jesus tell the sinful woman that her sins were forgiven?',
      options: [
        'Her pardon was only a picture of the forgiveness that baptism would bring later.',
        'The ransom was certain to be paid, so from God’s viewpoint it was already as good as paid.',
        'Jesus forgave her sins by his own authority as a prophet, without any need for a sacrifice.',
        'The woman had already offered the sacrifices required by the Law of Moses for her sin.',
        'Jesus was granting her only a temporary pardon that would expire when he died.'
      ],
      answer: 1,
      why: 'The August 15, 2010 Questions From Readers explains that the first prophecy after the rebellion spoke of a “seed” who would be bruised (Genesis 3:15). Since nothing can prevent Jehovah from accomplishing his purpose, the ransom was as good as paid from God’s viewpoint as soon as those words were spoken, so he could forgive those who exercised faith. Romans 3:25, 26 shows that God was thus righteous when declaring righteous the man who has faith in Jesus.',
      scriptures: ['Genesis 3:15', 'Romans 3:25, 26']
    },
    {
      id: 'jesus-debt-illustration', topic: 'jesus', src: 'q-forgiven-woman',
      stem: 'What point did Jesus make with his illustration of the two debtors in the house of Simon the Pharisee?',
      options: [
        'The size of a person’s sin determines whether he can ever be forgiven by God.',
        'Lenders who forgive debts are more righteous than those who insist on payment.',
        'The two debtors picture the Jews and the Gentiles, who owe different amounts to God, as some readers think..',
        'Sin is like a debt we cannot repay, and the one forgiven more will show greater love.',
        'God requires that every debt be repaid before he will consider forgiving a sinner.'
      ],
      answer: 3,
      why: 'The August 15, 2010 Questions From Readers says Jesus likened sin to a debt too big to be repaid. Two men owed five hundred and fifty denarii; when they could not pay, the lender freely forgave both, and the one forgiven more would love him more (Luke 7:41-43). We all owe God obedience, so when we sin we fail to pay what is due him, and Jesus taught his followers to pray: “Forgive us our debts” (Matthew 6:12).',
      scriptures: ['Luke 7:41-43', 'Matthew 6:12']
    },
    {
      id: 'jesus-woman-sinner', topic: 'jesus', src: 'q-forgiven-woman',
      stem: 'What does it mean that the woman at Luke 7:37 “was known in the city to be a sinner”?',
      options: [
        'Her sins were notorious, and she was likely a prostitute, though all humans are imperfect.',
        'She had been convicted of theft in the local court and was required to make restitution.',
        'She was a Gentile, and the Jews regarded every Gentile as a sinner by definition.',
        'She had been disfellowshipped from the synagogue for refusing to pay the temple tax.',
        'She was a Samaritan woman, and the Jews of that time would not associate with Samaritans, as some readers think..'
      ],
      answer: 0,
      why: 'The August 15, 2010 Questions From Readers notes that every imperfect human is a sinner, but the Scriptures usually use the term to describe a person whose sins are notorious or who has a reputation for sinning. In this case the woman was likely a prostitute, and it was to such a person that Jesus said: “Your sins are forgiven” (Luke 7:36-38; Luke 7:48).',
      scriptures: ['Luke 7:36-38', 'Luke 7:48']
    },
    {
      id: 'jesus-john-lesser', topic: 'jesus', src: 'q-john-baptizer',
      stem: 'Why did Jesus say that “a person that is a lesser one in the kingdom of the heavens is greater” than John the Baptizer?',
      options: [
        'John belonged to the tribe of Levi, and only members of Judah can rule with Christ in heaven.',
        'John had already received a heavenly reward, so he could not serve on earth any longer.',
        'John would die before Pentecost 33 C.E., so he would not be anointed to rule with Christ in heaven.',
        'John had committed a serious sin by questioning whether Jesus was really the promised Messiah, as some readers think..',
        'John was not baptized, and baptism is required before a person can enter the Kingdom.'
      ],
      answer: 2,
      why: 'The February 15, 1992 Questions From Readers explains that when Jesus spoke the words of Matthew 11:11, John was already imprisoned. Jesus made known that this prophet was lesser than the least one who would serve as a king-priest in the heavens. John was to die before the “new” way to heavenly life was opened (Hebrews 10:19, 20), so he would not survive until Pentecost 33 C.E., when the anointing with spirit began.',
      scriptures: ['Matthew 11:11', 'Hebrews 10:19, 20']
    },
    {
      id: 'bible-impalement-order', topic: 'bible', src: 'q-impalement',
      stem: 'Under the Mosaic Law, was a criminal first impaled and then left to die, as the May 15, 2013 Questions From Readers explains?',
      options: [
        'Yes, the body was hung on a stake first and then stoned by the people of the city.',
        'No, he was first put to death and then his dead body was hung on a stake or a tree.',
        'Yes, impalement on a stake was the ordinary method of execution among the Israelites.',
        'No, the Law did not allow any body to be hung on a stake under any circumstance.',
        'Yes, but only for idolaters, who were hung alive on a stake until they died of exposure.'
      ],
      answer: 1,
      why: 'The May 15, 2013 Questions From Readers quotes Deuteronomy 21:22, 23: “In case there comes to be in a man a sin deserving the sentence of death, and he has been put to death, and you have hung him upon a stake, his dead body should not stay all night on the stake.” Evidently, then, the person was first put to death and afterward hung on a stake or a tree.',
      scriptures: ['Deuteronomy 21:22, 23']
    },
    {
      id: 'bible-impalement-stoning', topic: 'bible', src: 'q-impalement',
      stem: 'What was the principal method of execution among the early Israelites, according to the May 15, 2013 Questions From Readers?',
      options: [
        'Impalement on a wooden stake, as shown in the account of the Gibeonites in Joshua.',
        'Drowning in the Jordan River, as shown in the account of Naaman the leper.',
        'Impalement on a wooden stake, as shown in the account of the Gibeonites.',
        'Burning at the stake, as shown in the account of Achan and his family in Joshua chapter seven.',
        'Stoning, as shown in the laws about Molech worship and about an engaged girl who sinned.'
      ],
      answer: 4,
      why: 'The May 15, 2013 Questions From Readers says that among the early Israelites, stoning was the principal method of executing those guilty of an atrocious crime. Leviticus 20:2 says that anyone who gave offspring to Molech “should be pelted to death with stones,” and Deuteronomy 22:23, 24 gives the same penalty for a girl engaged to a man who did not scream for help in the city.',
      scriptures: ['Leviticus 20:2', 'Deuteronomy 22:23, 24']
    },
    {
      id: 'bible-impalement-warning', topic: 'bible', src: 'q-impalement',
      stem: 'What purpose did hanging an executed criminal’s body on a stake serve among the Israelites?',
      options: [
        'It allowed the family to claim the body only after the priests had pronounced it clean.',
        'It marked the place where the person’s property would be given to the poor.',
        'It fulfilled the requirement that every criminal be buried outside the camp of Israel.',
        'It kept wild animals away from the city, since they feared the smell of a dead body.',
        'It showed that the person was accursed of God and served as a warning to others.'
      ],
      answer: 4,
      why: 'The May 15, 2013 Questions From Readers notes that Deuteronomy 21:23 says, “Something accursed of God is the one hung up.” The public display of the corpse of a vile person who was “accursed of God” would surely have had an effect on the Israelites, and hanging the body on a stake or a tree served as a warning to others.',
      scriptures: ['Deuteronomy 21:23']
    },
    {
      id: 'bible-lff3-fact', topic: 'bible', src: 'lff-3',
      stem: 'What does lesson 3 of Enjoy Life Forever! say about the Bible being a record of fact rather than fiction?',
      options: [
        'It states that its first chapters are poetry and its later chapters are accurate history.',
        'It admits that its writers could not check the facts and relied on traditions they had heard.',
        'Its writers copied from older Babylonian records, yet they claimed that God guided them to record only what was true.',
        'It calls itself “accurate words of truth” and relates real events that involved real people.',
        'It presents its stories as parables, which teach lessons without claiming to be history.'
      ],
      answer: 3,
      why: 'Lesson 3 of Enjoy Life Forever! notes that the Bible claims to be a record of “accurate words of truth” (Ecclesiastes 12:10), and it relates real events that involved real people, as Luke shows by naming rulers and dates (Luke 1:3; 3:1, 2). Many historians and archaeologists have confirmed the accuracy of important dates, people, places and events described in it.',
      scriptures: ['Ecclesiastes 12:10', 'Luke 1:3']
    },
    {
      id: 'bible-lff3-science', topic: 'bible', src: 'lff-3',
      stem: 'Which two examples does lesson 3 of Enjoy Life Forever! give to show that the Bible agrees with modern science?',
      options: [
        'The earth is round, and the sun is shown to be larger than the moon and the stars combined.',
        'The human body is made of dust, and the moon is shown to govern the seasons of the year.',
        'The oceans are deeper than the mountains are high, and the wind blows in fixed circles.',
        'The earth is suspended in space, and rain, rivers, and oceans are shown to be parts of one continuous cycle.',
        'The earth hangs upon nothing, and the water cycle is described in a simple but accurate way.'
      ],
      answer: 4,
      why: 'Lesson 3 of Enjoy Life Forever! points to Job 26:7, which says that God is “hanging the earth upon nothing,” a striking statement for a book written some 3,500 years ago. It also points to Job 36:27, 28, a simple description of the water cycle that was not well understood until the 1800’s. Such passages show that the Bible is “always reliable, now and forever” (Psalm 111:8).',
      scriptures: ['Job 26:7', 'Job 36:27, 28', 'Psalm 111:8']
    },
    {
      id: 'bible-lff3-babylon', topic: 'bible', src: 'lff-3',
      stem: 'Which prophecy about Babylon does lesson 3 of Enjoy Life Forever! use to show that the Bible foretells the future?',
      options: [
        'Daniel foretold that Babylon would fall to Greece in the days of Alexander the Great.',
        'Isaiah foretold the conqueror’s name, the diverting of the river, and the fact that the city gates would be left open.',
        'Isaiah foretold that Babylon would fall to a ruler named Cyrus and that its river gates would be left open.',
        'Jeremiah foretold that Babylon would be rebuilt by the Medes and become their capital city.',
        'Ezekiel foretold that Babylon would be spared destruction because its king honored Jehovah.'
      ],
      answer: 2,
      why: 'Lesson 3 of Enjoy Life Forever! says the Bible foretold details of Babylon’s fall some 200 years in advance (Isaiah 44:27–45:2). History confirms that King Cyrus of Persia conquered the city in 539 B.C.E.: his army diverted the river that protected it and entered through gates that had been left open. The Bible also foretold that Babylon would become uninhabited ruins (Isaiah 13:19, 20), which is what it is today.',
      scriptures: ['Isaiah 44:27–45:2', 'Isaiah 13:19, 20']
    },
    {
      id: 'god-lff4-name', topic: 'god', src: 'lff-4',
      stem: 'What does lesson 4 of Enjoy Life Forever! say about God’s name, Jehovah?',
      options: [
        'It means “The Eternal One,” and it appears fewer than a hundred times in the Hebrew text.',
        'It is a title given to God by the Israelites, and it replaced the name he had revealed to Moses.',
        'It was first used by Christian scholars in the Middle Ages and later accepted by the Jews.',
        'It is only a title meaning “Lord,” and many nations used it for their gods.',
        'It means “He Causes to Become,” and God included it in the Bible over 7,000 times.'
      ],
      answer: 4,
      why: 'Lesson 4 of Enjoy Life Forever! says God introduces himself with the words “I am Jehovah. That is my name” (Isaiah 42:8). “Jehovah” is the translation of a Hebrew name that evidently means “He Causes to Become,” and God included his name over 7,000 times in the Bible. He also told Moses that this is his name forever (Exodus 3:15).',
      scriptures: ['Isaiah 42:8', 'Exodus 3:15']
    },
    {
      id: 'god-lff4-unique', topic: 'god', src: 'lff-4',
      stem: 'Why is Jehovah the only true God, according to lesson 4 of Enjoy Life Forever!?',
      options: [
        'He alone is Most High, he alone is Almighty, he alone created the universe and all life, and he has always existed.',
        'He alone is the Most High, he is the Almighty, he created all things, and he has always existed.',
        'He alone is worshipped by more people than any other god, and his name is the oldest recorded name.',
        'He alone has a personal name, since all other gods are merely forces of nature without names.',
        'He alone answers prayers today, while the other gods spoken of in the Bible never existed at all.'
      ],
      answer: 1,
      why: 'Lesson 4 of Enjoy Life Forever! gives several reasons. Jehovah has supreme authority and is “the Most High over all the earth” (Psalm 83:18); he is “the Almighty,” with power to do whatever he chooses; he “created all things” (Revelation 4:11); and, unlike anyone else, he has always existed and will exist forever (Psalm 90:2).',
      scriptures: ['Psalm 83:18', 'Revelation 4:11', 'Psalm 90:2']
    },
    {
      id: 'god-lff4-titles', topic: 'god', src: 'lff-4',
      stem: 'What point does lesson 4 of Enjoy Life Forever! make about God’s titles compared with his name?',
      options: [
        'Titles are more important than the name, since the Bible uses “Lord” far more often than “Jehovah”.',
        'A title shows what a person is or does, while a name identifies who he is, and Jehovah revealed his personal name.',
        'Titles such as “Lord” describe a position, but “Jehovah” is a personal name that identifies him.',
        'Titles are older than the name Jehovah, since the name was revealed only after the exile in Babylon.',
        'Titles are the same as names in Hebrew, so both can be used interchangeably.'
      ],
      answer: 2,
      why: 'Lesson 4 of Enjoy Life Forever! explains the difference between a title, such as “Lord,” and a name. The Bible acknowledges that people worship many gods and lords (Psalm 136:1-3), but Jehovah is “the God of gods and the Lord of lords,” and he wants people to use his name, for “everyone who calls on the name of Jehovah will be saved” (Romans 10:13).',
      scriptures: ['Psalm 136:1-3', 'Romans 10:13']
    },
    {
      id: 'god-lff7-spirit-being', topic: 'god', src: 'lff-7',
      stem: 'Why can no one see God, according to lesson 7 of Enjoy Life Forever!?',
      options: [
        'Because God lives on a distant planet that is too far away for any telescope to observe.',
        'Because God made himself invisible after the Flood, when humans became too wicked to see him.',
        'Because Jehovah is a Spirit, he has no physical body, and he lives in a heaven that human eyes are not able to see.',
        'Because “God is a Spirit,” without a physical body, and he lives in a heaven we cannot see.',
        'Because God hides himself behind a bright cloud that no human eye is able to look at directly.'
      ],
      answer: 3,
      why: 'Lesson 7 of Enjoy Life Forever! says plainly that “God is a Spirit” (John 4:24). Jehovah does not have a physical body; he is a Spirit who lives in heaven, a place that we cannot see. Even so, he is a real Person with qualities that endear him to those who know him.',
      scriptures: ['John 4:24']
    },
    {
      id: 'god-lff7-qualities', topic: 'god', src: 'lff-7',
      stem: 'How does lesson 7 of Enjoy Life Forever! describe the way Jehovah feels about people and their conduct?',
      options: [
        'He loves justice but remains unmoved by human feelings, since a perfect judge cannot show emotion.',
        'He is merciful to the faithful but indifferent to the suffering of those who do not yet serve him.',
        'He is pleased by every person who worships him, whatever their conduct may be toward others.',
        'He loves justice, shows tender affection and mercy, draws close to the brokenhearted, and is saddened by human wrongdoing.',
        'He loves justice, is tender and merciful, is close to the brokenhearted, and is saddened by wrongdoing.'
      ],
      answer: 4,
      why: 'Lesson 7 of Enjoy Life Forever! says that “Jehovah loves justice, and he will not abandon his loyal ones” (Psalm 37:28). He is “very tender in affection and merciful” (James 5:11) and is “close to the brokenhearted” (Psalm 34:18). He is also affected by the way we act: wrongdoing makes him sad (Psalm 78:40, 41), while a person who does what is right makes him happy (Proverbs 27:11).',
      scriptures: ['Psalm 37:28', 'James 5:11', 'Psalm 34:18', 'Proverbs 27:11']
    },
    {
      id: 'spirit-lff7-active-force', topic: 'spirit', src: 'lff-7',
      stem: 'How does lesson 7 of Enjoy Life Forever! describe the holy spirit?',
      options: [
        'As God’s active force, which he uses to accomplish things, not as a person equal to God.',
        'As a person who speaks to prophets and who intercedes for Christians before God’s throne.',
        'As the breath of life that every human receives at birth and that returns to God at death.',
        'As the power that God gave to the angels so that they could create the universe under him.',
        'It is a person, distinct from God, whom he sends to teach his worshippers.'
      ],
      answer: 0,
      why: 'Lesson 7 of Enjoy Life Forever! says that just as we use our hands to do work, Jehovah uses his holy spirit. The Bible shows that holy spirit is, not a person, but the force God uses to get things done. God will “pour out” his spirit on those who ask for it (Luke 11:13; Acts 2:17), and he used it to create the universe and to inspire the Bible writers (Psalm 33:6; 2 Peter 1:20, 21).',
      scriptures: ['Luke 11:13', 'Acts 2:17', 'Psalm 33:6', '2 Peter 1:20, 21']
    },
    {
      id: 'worship-lff9-whom', topic: 'worship', src: 'lff-9',
      stem: 'To whom should we pray, and what may we pray about, according to lesson 9 of Enjoy Life Forever!?',
      options: [
        'We should pray only to Jehovah, our heavenly Father, and we may pray about anything in harmony with his will.',
        'Only to our heavenly Father, about practically anything that is in harmony with his will.',
        'To Jesus as our mediator, about matters that concern the congregation and its elders.',
        'To any member of the Trinity, since the three persons share the same divine nature.',
        'To angels, since they carry our requests before the throne of God and present them.'
      ],
      answer: 1,
      why: 'Lesson 9 of Enjoy Life Forever! says that Jesus taught his followers to pray only to our heavenly Father: “You must pray, then, this way: ‘Our Father in the heavens’” (Matthew 6:9). We can pray about practically any matter, but for God to answer, our prayers must be in harmony with his will, for “no matter what we ask according to [God’s] will, he hears us” (1 John 5:14).',
      scriptures: ['Matthew 6:9', '1 John 5:14']
    },
    {
      id: 'worship-lff9-how', topic: 'worship', src: 'lff-9',
      stem: 'What does lesson 9 of Enjoy Life Forever! say about the way we should pray?',
      options: [
        'We should pray only in the morning, since that is when Jehovah is said to hear his servants.',
        'We should pour out our hearts sincerely, aloud or silently, in any respectful position, at any time, and in any place.',
        'We should pour out our hearts sincerely, aloud or silently, in any respectful position and place.',
        'We should pray only while kneeling and facing Jerusalem, as the Israelites did after the exile.',
        'We should use a set form of words so that every prayer contains the same important expressions.'
      ],
      answer: 2,
      why: 'Lesson 9 of Enjoy Life Forever! says the Bible encourages us to “pour out [our] hearts before [God]” (Psalm 62:8), so our prayers should be sincere and heartfelt. We can pray aloud or silently, in any respectful body position, at any time and in any location. We should avoid saying “the same things over and over again” (Matthew 6:7), and the word “amen” means “so be it” (1 Chronicles 16:36).',
      scriptures: ['Psalm 62:8', 'Matthew 6:7', '1 Chronicles 16:36']
    },
    {
      id: 'jesus-lff15-firstborn', topic: 'jesus', src: 'lff-15',
      stem: 'Why is Jesus called “the firstborn of all creation,” according to lesson 15 of Enjoy Life Forever!?',
      options: [
        'Jehovah created him before everything else, and Jesus then worked alongside his Father in creating all other things.',
        'Because Jehovah created him before everything else and then used him to create all other things.',
        'Because he was born first in Bethlehem, ahead of the other children in his family.',
        'Because he was the first person to be raised from the dead and the first to enter heaven.',
        'Because he is the firstborn of the nation of Israel, which God called his firstborn son.'
      ],
      answer: 1,
      why: 'Lesson 15 of Enjoy Life Forever! says that Jesus is a powerful spirit who lives in heaven, and that he was created by Jehovah God before everything else (Colossians 1:15). He is God’s “only-begotten Son” because Jesus alone was directly created by Jehovah (John 3:16), and he worked closely with his Father in creating all other things (Proverbs 8:30).',
      scriptures: ['Colossians 1:15', 'John 3:16', 'Proverbs 8:30']
    },
    {
      id: 'jesus-lff15-not-always', topic: 'jesus', src: 'lff-15',
      stem: 'What does lesson 15 of Enjoy Life Forever! say about Jesus’ position in relation to Jehovah?',
      options: [
        'He is greater than Jehovah in authority now, since Jehovah gave him all judgment.',
        'He is a human who was adopted as God’s Son only after his resurrection from the dead.',
        'He became God’s only Son at his baptism, and he was a mere man before that.',
        'He is a powerful spirit creature who is subject to his God and Father, Jehovah.',
        'He is equal to Jehovah in power and authority, since he shares the same throne in heaven.'
      ],
      answer: 3,
      why: 'Lesson 15 of Enjoy Life Forever! teaches that although Jesus is a powerful spirit creature in heaven, he is subject to his God and Father, Jehovah. The angel called him “Son of the Most High” (Luke 1:30-32); at his baptism a voice from heaven said, “This is my Son, the beloved” (Matthew 3:16, 17); and Jesus himself said, “The Father is greater than I am” (John 14:28).',
      scriptures: ['Luke 1:30-32', 'Matthew 3:16, 17', 'John 14:28']
    },
    {
      id: 'jesus-lff15-messiah', topic: 'jesus', src: 'lff-15',
      stem: 'How do we know that Jesus is the Messiah, according to lesson 15 of Enjoy Life Forever!?',
      options: [
        'Prophecies about the Messiah’s birthplace and death were all fulfilled in him.',
        'His disciples declared him to be the Messiah after he rose from the dead and appeared to them.',
        'The Roman authorities recorded his claim to be the Messiah in the official archives of Judea.',
        'He alone fulfilled the Law of Moses perfectly, as no other man ever did.',
        'The place of his birth and the details of his death were foretold centuries in advance, and all of them came true.'
      ],
      answer: 0,
      why: 'Lesson 15 of Enjoy Life Forever! says that all the Bible’s prophecies about the Messiah were fulfilled in Jesus, enabling people to identify him as “the Christ, the Son of the living God” (Matthew 16:16). Micah foretold his birthplace (Micah 5:2; Matthew 2:1), and Psalm 34:20 and Zechariah 12:10 foretold details of his death that came true at John 19:33-37.',
      scriptures: ['Matthew 16:16', 'Micah 5:2', 'Matthew 2:1', 'John 19:33-37']
    },
    {
      id: 'life-qfr-soul-eden', topic: 'life', src: 'q-soul-eden',
      stem: 'Did Satan introduce the teaching of the immortality of the soul when he spoke to Eve in Eden?',
      options: [
        'Yes, because the serpent told Eve that her soul would be carried to a place of torment after death.',
        'No, since the account shows that Satan said nothing at all about what would happen after death.',
        'He did not say that Eve would merely appear to die while an invisible part of her kept living somewhere else.',
        'Apparently not, since he said she would not die at all, not that part of her would survive.',
        'Yes, for his words implied that an invisible part of Eve would live on.'
      ],
      answer: 3,
      why: 'The December 2019 Questions From Readers says the Devil did not tell Eve that she would only appear to die while an invisible part of her kept living elsewhere. Speaking through the serpent, he claimed that if she ate the fruit she “certainly [would] not die” at all, as Genesis 2:17 and Genesis 3:3-5 show, implying that she would keep living on earth, independent of God.',
      scriptures: ['Genesis 2:17', 'Genesis 3:3-5']
    },
    {
      id: 'life-qfr-soul-after-flood', topic: 'life', src: 'q-soul-eden',
      stem: 'When did the teaching that humans have an immortal soul arise, according to the December 2019 Questions From Readers?',
      options: [
        'After the Flood, since false worship was wiped out then and the idea spread after Babel.',
        'Before the Flood, since the wicked angels taught it to their children in the days of Noah.',
        'In Egypt, since the Israelites learned the idea while they were slaves there.',
        'In the first century, since Greek philosophers introduced it to the early Christian congregation.',
        'All false worship was wiped out in the Flood, so the idea must have spread again after the languages were confused.'
      ],
      answer: 0,
      why: 'The December 2019 Questions From Readers observes that all false worship was wiped out in the Flood, since only Noah and his family survived. So in its present form the teaching must have come about after the Flood. When God confused the languages at Babel, people scattered over the earth and no doubt carried the idea with them (Genesis 11:8, 9). Behind it all was “the father of the lie,” Satan (John 8:44).',
      scriptures: ['Genesis 11:8, 9', 'John 8:44']
    },
    {
      id: 'worship-qfr-head-covering', topic: 'worship', src: 'q-head-covering',
      stem: 'When should a Christian woman wear a head covering, according to the July 15, 2002 Questions From Readers?',
      options: [
        'When she handles worship duties that would normally be performed by her husband or a baptized man.',
        'Whenever she attends a congregation meeting, since Paul told women to cover their heads in public.',
        'Whenever she preaches from door to door, since she is then representing the congregation.',
        'Whenever she prays privately at home, since prayer always requires a sign of authority on the head.',
        'When she handles matters of worship that ordinarily would be handled by her husband or by a baptized brother.'
      ],
      answer: 0,
      why: 'The July 15, 2002 Questions From Readers explains the principle of headship at 1 Corinthians 11:3-10: “The head of a woman is the man.” Praying or preaching in the congregation is normally the responsibility of a man, so when a Christian woman cares for matters of worship that ordinarily would be performed by her husband or by a baptized man, she should wear a head covering.',
      scriptures: ['1 Corinthians 11:3-10']
    },
    {
      id: 'worship-qfr-head-covering-not', topic: 'worship', src: 'q-head-covering',
      stem: 'In which situations does the July 15, 2002 Questions From Readers say a sister does not need a head covering?',
      options: [
        'When conducting a Bible study with her unbaptized children while her unbelieving husband is at home.',
        'When praying aloud at a meeting for field service where no baptized brothers are present.',
        'When conducting a scheduled Bible study in her home with a baptized brother present.',
        'When she reads paragraphs at a meeting, translates a talk, relates an experience, or preaches with a brother present.',
        'When translating, reading paragraphs, giving demonstrations, or preaching to outsiders with a brother present.'
      ],
      answer: 4,
      why: 'The July 15, 2002 Questions From Readers says sisters handling oral or sign-language translation, publicly reading paragraphs from a study aid, taking part in demonstrations, relating experiences or handling student talks are not presiding or teaching, so no covering is required. Nor is one needed when a sister speaks about God’s Word to outsiders in the presence of a male Witness, since both men and women preach outside the congregation (Matthew 24:14; Matthew 28:19, 20).',
      scriptures: ['Matthew 24:14', 'Matthew 28:19, 20']
    },
    {
      id: 'worship-lff10-why-meet', topic: 'worship', src: 'lff-10',
      stem: 'What does lesson 10 of Enjoy Life Forever! give as the most important reason for meeting together?',
      options: [
        'To receive counsel from the elders about personal problems and decisions.',
        'To show the community that Jehovah’s Witnesses are a united religious group.',
        'To learn the rules of the congregation before a person can be baptized.',
        'To praise Jehovah in the great congregation, singing and praying to him each week, as the Bible writer resolved to do.',
        'To praise Jehovah in the congregation, just as the psalmist resolved to do.'
      ],
      answer: 4,
      why: 'Lesson 10 of Enjoy Life Forever! points to the psalmist’s words, “In the great congregation, I will praise Jehovah” (Psalm 26:12). Jehovah’s Witnesses find great joy in meeting together to praise God, to sing and to pray, and a few times each year they also attend larger gatherings for worship.',
      scriptures: ['Psalm 26:12']
    },
    {
      id: 'worship-lff10-what-learn', topic: 'worship', src: 'lff-10',
      stem: 'What is the focus of the teaching at the meetings of Jehovah’s Witnesses, according to lesson 10?',
      options: [
        'God’s own Word, which is read aloud and then clearly explained, with its meaning made plain to everyone who attends.',
        'God’s Word, which is read and then clearly explained with its meaning made plain.',
        'The writings of the Governing Body, which are studied paragraph by paragraph.',
        'Current world events, which are compared with the headlines of the daily news.',
        'The experiences of congregation members, which are related from the platform.'
      ],
      answer: 1,
      why: 'Lesson 10 of Enjoy Life Forever! says that at the meetings we focus on God’s Word, “clearly explaining it and putting meaning into it” (Nehemiah 8:8). By attending, a person learns about Jehovah and his qualities and discovers how he can help us to have a satisfying life (Isaiah 48:17, 18).',
      scriptures: ['Nehemiah 8:8', 'Isaiah 48:17, 18']
    },
    {
      id: 'worship-lff10-free', topic: 'worship', src: 'lff-10',
      stem: 'What does lesson 10 of Enjoy Life Forever! say about the cost of attending meetings?',
      options: [
        'The meetings are free, since no admission is charged and no collection plate is passed.',
        'A small admission fee is charged to cover the cost of literature and the hall.',
        'A collection plate is passed twice at each meeting to pay the congregation’s bills.',
        'The meetings are free, but only for guests who have been invited by a publisher.',
        'The meetings cost nothing at all: no admission is charged and no collection plate is ever passed.'
      ],
      answer: 0,
      why: 'Lesson 10 of Enjoy Life Forever! lists among the features of the meetings: “Our meetings are free. Jehovah’s Witnesses do not charge admission or pass a collection plate.” This reflects 2 Corinthians 9:7, which Lesson 10 of Enjoy Life Forever! has readers consider on why the meetings are free of charge.',
      scriptures: ['2 Corinthians 9:7']
    },
    {
      id: 'bible-lff11-meditate', topic: 'bible', src: 'lff-11',
      stem: 'What does lesson 11 of Enjoy Life Forever! say we must do to benefit most from reading the Bible?',
      options: [
        'Read as many chapters as possible each day so that we finish the Bible quickly.',
        'Read only the passages that our teacher assigns for the next study session.',
        'Read the Bible in the original languages so that no meaning is lost in translation.',
        'Pause and think carefully about what we have just read, asking how it applies to us, since we must meditate on it.',
        'Pause and think about what we read, meditating on it as we go through the passage.'
      ],
      answer: 4,
      why: 'Lesson 11 of Enjoy Life Forever! says that to benefit the most from reading the Bible, we need to pause and think about what we are reading; we should both read it and “meditate on it” (Joshua 1:8, footnote). It suggests asking: What does this tell me about Jehovah? How can I apply it? How can I use these verses to help others?',
      scriptures: ['Joshua 1:8']
    },
    {
      id: 'bible-lff11-time', topic: 'bible', src: 'lff-11',
      stem: 'How does lesson 11 of Enjoy Life Forever! suggest making time for Bible reading?',
      options: [
        'Set aside a specific time each day, whether early in the morning, during a lunch break, or in the evening before going to bed.',
        'Set aside a specific time each day, such as early morning or before going to bed.',
        'Wait until a large block of free time opens up, and then read several chapters.',
        'Read only on the day of the congregation meetings, when the schedule is lighter.',
        'Let the Bible reading happen whenever you happen to feel a strong desire to read.'
      ],
      answer: 1,
      why: 'Lesson 11 of Enjoy Life Forever! encourages us to make “the best use of your time” (Ephesians 5:16) by setting aside a specific time to read the Bible each day. Some read early in the morning, others during a lunch break, and still others in the evening before going to bed.',
      scriptures: ['Ephesians 5:16']
    },
    {
      id: 'bible-lff11-prepare', topic: 'bible', src: 'lff-11',
      stem: 'Which method does lesson 11 of Enjoy Life Forever! give for preparing a lesson in the Enjoy Life Forever! course?',
      options: [
        'Watch the video for the lesson first, then read the lesson aloud to your teacher.',
        'Read the summary and the review questions only, since these contain the answers.',
        'Read the opening paragraphs, look up the cited scriptures, then highlight the key words answering each question.',
        'Read the opening paragraphs, look up the scriptures, and then highlight the key words.',
        'Memorize the review questions first, then read the lesson from the end backward.'
      ],
      answer: 3,
      why: 'Lesson 11 of Enjoy Life Forever! gives a three-step method: read the opening paragraphs of each lesson; look up and read the scriptures and try to understand how they relate to the material; and highlight key words or phrases that answer each question, which will help you to discuss it with your teacher. It also suggests praying first, as Psalm 119:34 shows.',
      scriptures: ['Psalm 119:34']
    },
    {
      id: 'bible-lff12-valuable', topic: 'bible', src: 'lff-12',
      stem: 'Why is Bible study valuable, according to lesson 12 of Enjoy Life Forever!?',
      options: [
        'Because the word of God is alive and exerts power; it reveals Jehovah’s thoughts and feelings and helps us to become his friend.',
        'The word of God is alive and exerts power, revealing God’s thoughts and feelings.',
        'It guarantees success in this life, since God rewards every student with prosperity.',
        'It replaces the need for prayer and for attending congregation meetings.',
        'It gives a person knowledge of Hebrew and Greek, which no other book can give.'
      ],
      answer: 1,
      why: 'Lesson 12 of Enjoy Life Forever! quotes Hebrews 4:12, “The word of God is alive and exerts power.” The Bible is valuable because it reveals God’s thoughts and his feelings toward you, helps you to gain wisdom and hope, and most important, helps you to become Jehovah’s friend. Bible truths are like treasures, so we are urged to “buy truth and never sell it” (Proverbs 23:23).',
      scriptures: ['Hebrews 4:12', 'Proverbs 23:23']
    },
    {
      id: 'bible-lff12-priority', topic: 'bible', src: 'lff-12',
      stem: 'What illustration does lesson 12 of Enjoy Life Forever! use to show the value of putting Bible study first?',
      options: [
        'A bucket filled first with large rocks, which then still has room for sand.',
        'A lamp that is kept burning only if a person adds oil to it every morning.',
        'A house that stands firm in a storm because its foundation is dug deep.',
        'A field that produces a crop only when the seed is planted in good soil.',
        'A bucket that is filled with large rocks first and then with sand, since the rocks would never fit if the sand went in first.'
      ],
      answer: 0,
      why: 'Lesson 12 of Enjoy Life Forever! uses a bucket of rocks and sand. If you fill the bucket with sand first, the rocks will not fit; but if you put the rocks in first, there is room for most of the sand. Similarly, if you put “the more important things” first in your life (Philippians 1:10), you can accomplish them and still have time for other things.',
      scriptures: ['Philippians 1:10']
    },
    {
      id: 'bible-lff12-jehovah-helps', topic: 'bible', src: 'lff-12',
      stem: 'How does lesson 12 of Enjoy Life Forever! say Jehovah helps a person to keep studying the Bible?',
      options: [
        'He removes all obstacles, so that no one ever faces any opposition again.',
        'He gives the student a natural talent for languages and for memorizing.',
        'He can give both the desire and the power to act, providing motivation to study and strength to overcome obstacles.',
        'He can give both the desire and the power to act, especially in answer to prayer.',
        'He sends an angel to study the Bible with each person who asks for help.'
      ],
      answer: 3,
      why: 'Lesson 12 of Enjoy Life Forever! says that Jehovah, as our almighty Creator and Friend, wants to help us learn about him. He can give us “both the desire and the power to act” (Philippians 2:13), providing motivation to study and strength to overcome obstacles or opposition, and we should regularly ask him in prayer to help us continue (1 Thessalonians 5:17).',
      scriptures: ['Philippians 2:13', '1 Thessalonians 5:17']
    },
    {
      id: 'bible-lff12-opposition', topic: 'bible', src: 'lff-12',
      stem: 'According to lesson 12 of Enjoy Life Forever!, how should a student respond when someone is unhappy about the Bible study?',
      options: [
        'By reporting the person to the elders, who will then visit him formally.',
        'With gentle and mild words, and with patience, just as Paul instructed Timothy when others oppose the truth of God’s Word.',
        'With gentleness and mildness, as Paul told Timothy to instruct opponents.',
        'By ending the discussion at once and never speaking of the Bible again.',
        'By arguing from the Scriptures until the other person admits he is wrong.'
      ],
      answer: 2,
      why: 'Lesson 12 of Enjoy Life Forever! has the student read 2 Timothy 2:24, 25 and discuss how to respond when someone is not happy about the study. Its summary says to continue to rely on Jehovah, who rewards those “earnestly seeking him” (Hebrews 11:6), even when friends or family react badly.',
      scriptures: ['2 Timothy 2:24, 25', 'Hebrews 11:6']
    },
    {
      id: 'worship-lff13-teachings', topic: 'worship', src: 'lff-13',
      stem: 'How has false religion misrepresented God by its teachings, according to lesson 13?',
      options: [
        'It has exchanged the truth of God for the lie, failing to use his name and wrongly claiming that terrible events are his will.',
        'It has exchanged the truth of God for the lie, hiding his name and blaming him for evil.',
        'It has taught that God is too distant to be interested in the conduct of ordinary people.',
        'It has added books to the Bible, while leaving the Bible’s own teachings untouched.',
        'It has taught that God created the earth recently, while the Bible says it is ancient.'
      ],
      answer: 1,
      why: 'Lesson 13 of Enjoy Life Forever! says false religion has “exchanged the truth of God for the lie” (Romans 1:25). Most religions have not taught their followers God’s name, although the Bible says it must be used (Romans 10:13, 14). Some leaders say that when something terrible happens it is God’s will, but God is never the source of evil (James 1:13).',
      scriptures: ['Romans 1:25', 'Romans 10:13, 14', 'James 1:13']
    },
    {
      id: 'worship-lff13-actions', topic: 'worship', src: 'lff-13',
      stem: 'What actions does lesson 13 of Enjoy Life Forever! mention as evidence that false religion does not represent God?',
      options: [
        'Refusing to accept money from members, which makes its work impossible.',
        'Meddling in politics, supporting wars, and enjoying a lavish lifestyle at the expense of their followers.',
        'Meddling in politics, supporting wars, and amassing wealth from their followers.',
        'Building hospitals and schools, which it uses mainly to attract new members.',
        'Translating the Bible into modern languages without approval from scholars.'
      ],
      answer: 2,
      why: 'Lesson 13 of Enjoy Life Forever! says false religion’s “sins have massed together clear up to heaven” (Revelation 18:5). For centuries religions have meddled in politics, supported wars, and caused or approved the death of countless people, and some leaders enjoy a lavish lifestyle and demand money from their followers. Such actions prove that they do not even know God (1 John 4:8).',
      scriptures: ['Revelation 18:5', '1 John 4:8']
    },
    {
      id: 'worship-lff13-destroyed', topic: 'worship', src: 'lff-13',
      stem: 'What does lesson 13 of Enjoy Life Forever! say God will do about false religion?',
      options: [
        'He will purify it gradually by raising up honest leaders within its ranks.',
        'He will leave it in place until the end of the Thousand Year Reign of Christ.',
        'He will merge it with true worship after all the nations have been judged.',
        'He will put an end to it completely, so that Babylon the Great will never be found again, just as Revelation foretells.',
        'He will destroy it completely, so that it will never be found again anywhere.'
      ],
      answer: 4,
      why: 'Lesson 13 of Enjoy Life Forever! says Jehovah is angry with religious leaders who misrepresent him and mistreat their followers. He promises that false religion will be destroyed and “will never be found again” (Revelation 18:21); soon God will put an end to all of it (Revelation 18:8). He also invites honest people to get out of it so that they can be saved (Revelation 18:4).',
      scriptures: ['Revelation 18:21', 'Revelation 18:8', 'Revelation 18:4']
    },
    {
      id: 'worship-lff13-narrow-road', topic: 'worship', src: 'lff-13',
      stem: 'How does lesson 13 of Enjoy Life Forever! answer the idea that all religions are roads leading to God?',
      options: [
        'The Bible compares religions to rivers, all of which flow into the same sea.',
        'It points out that the Bible describes the road to life as cramped and narrow, not as many roads leading to God.',
        'The Bible describes the road leading to life as cramped, and few are finding it.',
        'The Bible names no particular religion, so any sincere worship is accepted.',
        'The Bible says all roads reach God as long as the worshipper is sincere.'
      ],
      answer: 2,
      why: 'Lesson 13 of Enjoy Life Forever! asks whether religions are like different roads that all lead to God, and has the student read Matthew 7:13, 14, which describes the road leading to life as cramped and few as finding it. It then considers the video on whether God accepts all forms of worship, showing that he does not.',
      scriptures: ['Matthew 7:13, 14']
    },
    {
      id: 'worship-lff14-basis', topic: 'worship', src: 'lff-14',
      stem: 'On what should our worship be based, according to lesson 14 of Enjoy Life Forever!?',
      options: [
        'On the decisions of the congregation elders, who interpret the Bible for us.',
        'On God’s inspired Word, since Jesus himself said to God in prayer, “Your word is truth,” and God rejects traditions.',
        'On the Bible itself, since Jesus said to God in prayer, “Your word is truth.”',
        'On the traditions that the church has handed down since the first century.',
        'On the conscience of each individual worshipper and his own understanding.'
      ],
      answer: 2,
      why: 'Lesson 14 of Enjoy Life Forever! says our worship should be based on the Bible, for Jesus said to God, “Your word is truth” (John 17:17). Some religions ignore that truth and replace it with human teachings and traditions, but Jehovah is not pleased with those who “disregard the commandment of God” (Mark 7:9).',
      scriptures: ['John 17:17', 'Mark 7:9']
    },
    {
      id: 'worship-lff14-no-images', topic: 'worship', src: 'lff-14',
      stem: 'What does lesson 14 of Enjoy Life Forever! say about the use of images in worship?',
      options: [
        'Images are permitted if they are used only as aids to help a person concentrate.',
        'Images are forbidden in public worship but allowed in private prayer at home.',
        'Images of Jesus are acceptable, since he is the visible image of the invisible God.',
        'Jehovah deserves exclusive devotion, so he must be loved and worshipped without the use of any idol, image, or icon at all.',
        'Jehovah deserves exclusive devotion, so worship must be without any idol or image.'
      ],
      answer: 4,
      why: 'Lesson 14 of Enjoy Life Forever! says that as our Creator, Jehovah deserves our exclusive devotion (Revelation 4:11). That means we must love him and worship only him, without the use of any idol, image or icon (Isaiah 42:8), and Lesson 14 of Enjoy Life Forever! has the student read Exodus 20:4-6 and Psalm 106:35, 36 on how Jehovah views images.',
      scriptures: ['Revelation 4:11', 'Isaiah 42:8', 'Exodus 20:4-6', 'Psalm 106:35, 36']
    },
    {
      id: 'worship-lff14-moral', topic: 'worship', src: 'lff-14',
      stem: 'What does it mean for our worship to be “holy and acceptable” to Jehovah, according to lesson 14?',
      options: [
        'It means living by his moral standards, including his standards for marriage and family life.',
        'It means attending every meeting, regardless of how a person lives at home.',
        'It means dressing formally for worship and avoiding casual clothing at the hall.',
        'It means giving generously to the congregation so that the hall can be maintained.',
        'It means living by Jehovah’s moral standards, including his standards for marriage, and avoiding tobacco and drugs.'
      ],
      answer: 0,
      why: 'Lesson 14 of Enjoy Life Forever! says our worship must be “holy and acceptable” to Jehovah (Romans 12:1), which means that we need to live by his moral standards. For example, those who love Jehovah love and follow his standards for marriage, and they avoid harmful practices such as the use of tobacco or the misuse of drugs or alcohol.',
      scriptures: ['Romans 12:1']
    },
    {
      id: 'worship-lff14-singing', topic: 'worship', src: 'lff-14',
      stem: 'How do we praise Jehovah at congregation meetings, according to lesson 14 of Enjoy Life Forever!?',
      options: [
        'By singing praises to God and by giving upbuilding comments, so that all present are encouraged and drawn closer to him.',
        'By singing praises to him and by giving heartfelt comments that build others up.',
        'By listening quietly, since only the brothers may speak at the meetings.',
        'By reciting the Lord’s Prayer together at the start of every single meeting.',
        'By reading the week’s Bible reading aloud, with one verse for each person.'
      ],
      answer: 1,
      why: 'Lesson 14 of Enjoy Life Forever! says our weekly meetings give us the opportunity to “praise Jehovah . . . in the congregation” (Psalm 111:1, 2). One way we do this is by singing praises to God (Psalm 104:33), and we also build each other up by giving comments (Psalm 22:22).',
      scriptures: ['Psalm 111:1, 2', 'Psalm 104:33', 'Psalm 22:22']
    },
    {
      id: 'spirit-sons-of-god-identity', topic: 'spirit', src: 'q-sons-of-god',
      stem: 'Who were “the sons of the true God” mentioned at Genesis 6:2, 4, according to the June 15, 2013 Questions From Readers?',
      options: [
        'Spirit sons of God, that is, angels, who came to the earth before the Flood.',
        'The descendants of Seth, who married the daughters of Cain and corrupted the line.',
        'The giants born to the daughters of men, who became mighty men of old.',
        'The faithful men of old, such as Enoch and Noah, who walked with God faithfully.',
        'Spirit sons of God, namely angels, who left their proper place and came to the earth in the days before the Flood.'
      ],
      answer: 0,
      why: 'The June 15, 2013 Questions From Readers says the evidence is that this expression refers to spirit sons of God. The “sons of the true God” at Job 1:6 were spirit creatures assembled in God’s presence, and the “sons of God” at Job 38:4-7 shouted in applause when God laid the earth’s cornerstone, so they were angelic sons, since humans did not yet exist. Psalm 89:6 likewise describes heavenly creatures.',
      scriptures: ['Job 1:6', 'Job 38:4-7', 'Psalm 89:6']
    },
    {
      id: 'spirit-sons-of-god-bodies', topic: 'spirit', src: 'q-sons-of-god',
      stem: 'How does the June 15, 2013 Questions From Readers explain that angels could have sexual relations with women?',
      options: [
        'The account is symbolic, describing the attraction of faithful men to idolatrous women.',
        'The angels possessed the bodies of wicked men and acted through them on earth.',
        'Angels had on occasion materialized human bodies, even eating and drinking with men, so in such a form they could do this.',
        'Angels had on occasion materialized human bodies, even eating and drinking with men.',
        'Angels were originally created with physical bodies, which they later abandoned.'
      ],
      answer: 3,
      why: 'The June 15, 2013 Questions From Readers acknowledges that some find it hard to accept that angels might be interested in sexual relations, since Jesus’ words at Matthew 22:30 show that marriage and sex relations do not exist in heaven. Yet angels have on occasion materialized human bodies, even eating and drinking with men (Genesis 18:1-8; 19:1-3). Hence it is reasonable to conclude that in such a form they could have sexual relations with women.',
      scriptures: ['Matthew 22:30', 'Genesis 18:1-8']
    },
    {
      id: 'spirit-sons-of-god-evidence', topic: 'spirit', src: 'q-sons-of-god',
      stem: 'Which scriptures does the June 15, 2013 Questions From Readers use to show that some angels did sin in Noah’s day?',
      options: [
        'Matthew 24:37-39 and Luke 17:26, 27, which compare our day to the days of Noah.',
        'Ezekiel 14:14 and Isaiah 54:9, which mention Noah with Daniel and Job.',
        'Jude 6, 7, which compares their sin to Sodom’s, and 1 Peter 3:19, 20, which links these angels with Noah’s days.',
        'Jude 6, 7 and 1 Peter 3:19, 20, together with 2 Peter 2:4, 5, which link them to Noah.',
        'Genesis 6:9 and Hebrews 11:7, which praise Noah as a preacher of righteousness.'
      ],
      answer: 3,
      why: 'The June 15, 2013 Questions From Readers says Jude 6, 7 compares the sin of the men of Sodom with that of “the angels that did not keep their original position but forsook their own proper dwelling place,” since both “committed fornication excessively and [went] out after flesh for unnatural use.” A similar passage at 1 Peter 3:19, 20 links disobedient angels with “Noah’s days,” and 2 Peter 2:4, 5 makes the same connection.',
      scriptures: ['Jude 6, 7', '1 Peter 3:19, 20', '2 Peter 2:4, 5']
    },
    {
      id: 'spirit-prison-preaching', topic: 'spirit', src: 'q-sons-of-god',
      stem: 'What did Jesus’ preaching to “the spirits in prison” mean, according to the June 15, 2013 Questions From Readers?',
      options: [
        'It was the preaching that Jesus did through Noah to the people of that generation.',
        'It was a proclamation of judgment, made after his resurrection, to the disobedient angels who had sinned in Noah’s day.',
        'It was a proclamation of judgment to the disobedient angels of Noah’s day.',
        'It was an offer of salvation to the wicked who had died before the Flood.',
        'It was a sermon preached to the dead in Sheol during the three days in the tomb.'
      ],
      answer: 2,
      why: 'The June 15, 2013 Questions From Readers identifies these spirits as those who had “once been disobedient when the patience of God was waiting in Noah’s days” (1 Peter 3:20), that is, spirit creatures who joined Satan’s rebellion. Sometime after his resurrection (1 Peter 3:18, 19) Jesus made a proclamation to them regarding the punishment they are due; it held out no hope but was a preaching of judgment. As Jude 6 notes, such angels are reserved for judgment. They await destruction, when they will be thrown into the abyss with Satan (Revelation 20:1-3).',
      scriptures: ['1 Peter 3:20', 'Jude 6', 'Revelation 20:1-3']
    },
    {
      id: 'bible-lff5-authors', topic: 'bible', src: 'lff-5',
      stem: 'How does lesson 5 of Enjoy Life Forever! explain that God is the Author of the Bible although men wrote it?',
      options: [
        'Its writers copied the Law of Moses and added the teachings of the prophets.',
        'Some 40 writers from many backgrounds produced it over about 1,600 years, yet all of it agrees.',
        'Some 40 writers produced it over about 1,600 years, all of them moved by holy spirit.',
        'One writer compiled it from older books that had been kept in the temple.',
        'Its writers were all prophets who lived at the same time and compared notes.'
      ],
      answer: 2,
      why: 'Lesson 5 of Enjoy Life Forever! says the Bible was written by some 40 writers over a span of about 1,600 years, from 1513 B.C.E. to about 98 C.E., and they came from many backgrounds. Yet all parts agree because God is the Author. The writers did not record their own thoughts; they “spoke from God as they were moved by holy spirit” (2 Peter 1:21), for all Scripture is inspired of God (2 Timothy 3:16; 1 Thessalonians 2:13).',
      scriptures: ['1 Thessalonians 2:13', '2 Peter 1:21', '2 Timothy 3:16']
    },
    {
      id: 'bible-lff5-available', topic: 'bible', src: 'lff-5',
      stem: 'What does lesson 5 of Enjoy Life Forever! say about who can benefit from the Bible?',
      options: [
        'Only those who can read Hebrew or Greek, since translations change the meaning.',
        'Mainly people in lands where Christianity has long been the majority religion.',
        'Only baptized members of a church, since the Bible is meant for worshippers.',
        'Every nation and tribe and tongue and people, since God made sure it would be available in more languages than any other book.',
        'Every nation and tribe and tongue and people, since it is translated into many languages.'
      ],
      answer: 4,
      why: 'Lesson 5 of Enjoy Life Forever! quotes Revelation 14:6, which speaks of good news for “every nation and tribe and tongue and people.” God made sure that the Bible would be available in more languages than any other book in history, so almost everyone has access to it, no matter where they live or what language they speak.',
      scriptures: ['Revelation 14:6']
    },
    {
      id: 'bible-lff5-preserved', topic: 'bible', src: 'lff-5',
      stem: 'How has Jehovah preserved the Bible, according to lesson 5 of Enjoy Life Forever!?',
      options: [
        'Governments protected it by law, so that no one was ever able to ban or burn it.',
        'Lovers of the Bible copied it by hand, and others risked their lives to safeguard it when powerful men tried to destroy it.',
        'Lovers of the Bible copied it by hand, and some risked their lives to safeguard it.',
        'The original manuscripts were kept in a secure vault and never had to be copied.',
        'Printing presses were invented early so that copies would never wear out or be lost.'
      ],
      answer: 2,
      why: 'Lesson 5 of Enjoy Life Forever! notes that the Bible was written on materials that do not last long, such as leather and papyrus, but men who loved it carefully copied and recopied it by hand. Even though powerful people tried to eliminate it, others were willing to risk their lives to safeguard it, for “the word of our God endures forever” (Isaiah 40:8).',
      scriptures: ['Isaiah 40:8']
    },
    {
      id: 'bible-lff5-secretary', topic: 'bible', src: 'lff-5',
      stem: 'Which illustration does lesson 5 of Enjoy Life Forever! use to show how God could use human writers?',
      options: [
        'A builder who follows an architect’s plan that was drawn up by another man.',
        'A secretary who types a letter at his employer’s dictation, so that the words are his employer’s even though he wrote them.',
        'A secretary who types a letter at his employer’s dictation, so the message is his employer’s.',
        'A teacher who writes on a board while his students carefully copy the words.',
        'A farmer who sows seed that grows without his knowing just how it happens.'
      ],
      answer: 2,
      why: 'Lesson 5 of Enjoy Life Forever! says: “A secretary may write the letter, but its message came from the person who dictated it. Likewise, humans wrote the Bible, but its message came from God.” It also has the student consider 2 Timothy 3:16 on all Scripture being inspired of God and so profitable for teaching.',
      scriptures: ['2 Timothy 3:16']
    },
    {
      id: 'creation-lff6-universe', topic: 'bible', src: 'lff-6',
      stem: 'How did the universe begin, according to lesson 6 of Enjoy Life Forever!?',
      options: [
        'God created the heavens and the earth, and he used his “active force,” his holy spirit, to make everything in the universe.',
        'God created the heavens and the earth, using his holy spirit as his active force.',
        'God shaped matter that had always existed, organizing it into stars and planets.',
        'The universe began when God spoke to the angels, who then built it under him.',
        'The universe came about through random events that God later adopted as his own.'
      ],
      answer: 1,
      why: 'Lesson 6 of Enjoy Life Forever! quotes Genesis 1:1, “In the beginning God created the heavens and the earth,” and notes that most scientists agree that the universe had a beginning. How did God create it? He used his “active force,” his holy spirit, to make everything in the universe, including galaxies, stars and planets (Genesis 1:2).',
      scriptures: ['Genesis 1:1', 'Genesis 1:2']
    },
    {
      id: 'creation-lff6-earth-purpose', topic: 'bible', src: 'lff-6',
      stem: 'Why did God create the earth, according to lesson 6 of Enjoy Life Forever!?',
      options: [
        'He did not create it simply for nothing; he formed it to be inhabited, as a comfortable and permanent home for humans.',
        'He formed it to be inhabited, a comfortable and permanent home for humans.',
        'He made it as a testing ground where humans could prove worthy of heaven.',
        'He created it to be a garden for the angels to enjoy and to tend carefully.',
        'He formed it so that it would one day be destroyed and replaced in heaven.'
      ],
      answer: 1,
      why: 'Lesson 6 of Enjoy Life Forever! quotes Isaiah 45:18, that Jehovah “did not create [the earth] simply for nothing, but formed it to be inhabited.” He made our planet to be a comfortable and permanent home for humans, and science shows that the earth is unique, the only known planet that can sustain human life (Isaiah 40:28; 42:5).',
      scriptures: ['Isaiah 45:18', 'Isaiah 40:28']
    },
    {
      id: 'creation-lff6-humans', topic: 'bible', src: 'lff-6',
      stem: 'What makes humans unlike the animals, according to lesson 6 of Enjoy Life Forever!?',
      options: [
        'They are made in God’s image and can reflect his qualities and worship their Creator.',
        'They have larger brains and can therefore learn more quickly than animals.',
        'They were created after the animals and were given the earth as a reward.',
        'They alone were given a spirit that survives the death of the body forever.',
        'They are made in God’s image, can reflect his love and justice, appreciate art and music, and worship their Creator.'
      ],
      answer: 0,
      why: 'Lesson 6 of Enjoy Life Forever! says that after filling the earth with plants and animals, “God went on to create the man in his image” (Genesis 1:27). Because we are made in God’s image, we can reflect his qualities, such as love and justice; he also created us with the ability to learn languages, appreciate art and enjoy music, and unlike any animal, we can worship our Creator.',
      scriptures: ['Genesis 1:27']
    },
    {
      id: 'creation-lff6-kinds', topic: 'bible', src: 'lff-6',
      stem: 'What does lesson 6 of Enjoy Life Forever! say about whether God used evolution to create life?',
      options: [
        'He created all the basic kinds of life, rather than letting one form evolve.',
        'He started life as a single cell and then guided its gradual evolution.',
        'He used evolution for the animals but created humans directly and instantly.',
        'He left the question open, since the Bible says nothing about how kinds arose.',
        'He created all the basic “kinds” of life himself, rather than making one simple life-form that then evolved.'
      ],
      answer: 0,
      why: 'Lesson 6 of Enjoy Life Forever! has the student read Genesis 1:21, 25, 27 and ask whether God made a simple life-form and let it evolve into fish, mammals and humans, or whether he created all the basic “kinds” of life. Its review question answers it plainly: Jehovah created the universe and all life, including each of the different kinds.',
      scriptures: ['Genesis 1:21']
    },
    {
      id: 'worship-lff8-invitation', topic: 'worship', src: 'lff-8',
      stem: 'What invitation does Jehovah offer, according to lesson 8 of Enjoy Life Forever!?',
      options: [
        '“Draw close to God, and he will draw close to you,” an invitation to become his friend even though we cannot see him.',
        '“Draw close to God, and he will draw close to you,” an invitation to become his friend.',
        '“Serve God with your whole heart, and he will reward you with riches.”',
        '“Fear God and keep his commandments, for this is the whole duty of man.”',
        '“Wait for God’s Kingdom, and he will then reveal himself to all mankind.”'
      ],
      answer: 1,
      why: 'Lesson 8 of Enjoy Life Forever! quotes James 4:8, “Draw close to God, and he will draw close to you,” and explains that Jehovah is inviting us to become his friend. Though some find it hard to imagine being friends with someone they cannot see, Jehovah reveals what we need to know about his personality in the Bible, and our friendship with him grows as we read it (Psalm 25:14).',
      scriptures: ['James 4:8', 'Psalm 25:14']
    },
    {
      id: 'worship-lff8-best-friend', topic: 'worship', src: 'lff-8',
      stem: 'Why is Jehovah the best Friend a person can have, according to lesson 8 of Enjoy Life Forever!?',
      options: [
        'He never asks anything of his friends, so they are free to live as they wish.',
        'He protects his friends from every difficulty, so that they never suffer loss.',
        'He reveals the future to his friends, so that they can prepare for what is coming.',
        'No one loves you more than he does; he wants you to be happy, and he is always ready to support and comfort his friends.',
        'No one loves you more, and he invites you to throw all your anxiety on him because he cares.'
      ],
      answer: 4,
      why: 'Lesson 8 of Enjoy Life Forever! says no one loves you more than Jehovah does. He wants you to be happy and to turn to him whenever you need help, so you can “throw all your anxiety on him, because he cares for you” (1 Peter 5:7). He is always ready to support, comfort and listen to his friends (Psalm 94:18, 19).',
      scriptures: ['1 Peter 5:7', 'Psalm 94:18, 19']
    },
    {
      id: 'worship-lff8-expects', topic: 'worship', src: 'lff-8',
      stem: 'What does Jehovah expect of his friends, according to lesson 8 of Enjoy Life Forever!?',
      options: [
        'That they try to do what he views as good and avoid what he considers bad, while he accepts those doing their best.',
        'That they try to do what he views as good and avoid what he considers bad, though he is large-hearted.',
        'That they attend a certain number of meetings each year to remain in his favor.',
        'That they give a tenth of their income to the congregation as a sign of loyalty.',
        'That they learn Hebrew so that they can read his Word in the original language.'
      ],
      answer: 1,
      why: 'Lesson 8 of Enjoy Life Forever! says Jehovah loves people in general, “but His close friendship is with the upright” (Proverbs 3:32). He expects his friends to try to do things he views as good and to avoid things he considers bad, and obeying him may mean changing our conduct or personality traits (Isaiah 48:17, 18). Yet he is large-hearted and accepts everyone who truly loves him and does his best (Psalm 147:11; Acts 10:34, 35).',
      scriptures: ['Proverbs 3:32', 'Isaiah 48:17, 18', 'Acts 10:34, 35']
    },
    {
      id: 'bible-lff8-communication', topic: 'worship', src: 'lff-8',
      stem: 'How does communication work in a friendship with Jehovah, according to lesson 8 of Enjoy Life Forever!?',
      options: [
        'We speak to him through prayer, and he speaks to us through his Word, the Bible.',
        'We speak to him through the elders, and he answers through the congregation.',
        'We speak to him in our hearts, and he answers through dreams and visions.',
        'We speak to him at the meetings, and he answers through the words of the speaker.',
        'We speak to Jehovah through prayer, and he speaks to us through his Word, the Bible, so that the friendship keeps growing.'
      ],
      answer: 0,
      why: 'Lesson 8 of Enjoy Life Forever! says that communication strengthens bonds of friendship, and has the student read Psalm 86:6, 11 to discuss how we can communicate with Jehovah and how he communicates with us. It summarizes: “We speak to Jehovah through prayer; he speaks to us through the Bible.”',
      scriptures: ['Psalm 86:6, 11']
    },
    {
      id: 'life-qfr-120-lifespan', topic: 'life', src: 'q-120-years',
      stem: 'Did the “hundred and twenty years” at Genesis 6:3 limit the human life span, according to the December 15, 2010 Questions From Readers?',
      options: [
        'Yes, since Moses later confirmed that the human life span had become 120 years.',
        'Only for the wicked generation of Noah’s day, whose lives were cut short then.',
        'No, for Noah lived to be 950 and Arpachshad died at 438, and by Moses’ time the span was down to 70 or 80 years.',
        'No, since people before and after the Flood lived far longer than 120 years.',
        'Yes, since from that time on no human ever lived longer than 120 years.'
      ],
      answer: 3,
      why: 'The December 15, 2010 Questions From Readers answers no. Prior to the Flood many humans lived for centuries: Noah was 600 when the Flood came and lived to be 950 (Genesis 7:6; 9:29), and some born after the Flood also lived much longer than 120 years, such as Arpachshad at 438 and Shelah at 433 (Genesis 11:10-15). By Moses’ time the normal span was 70 or 80 years (Psalm 90:10), so Genesis 6:3 was not fixing a maximum or normal life span.',
      scriptures: ['Genesis 7:6', 'Genesis 11:10-15', 'Psalm 90:10']
    },
    {
      id: 'life-qfr-120-not-noah', topic: 'life', src: 'q-120-years',
      stem: 'Was Genesis 6:3 a divine comment to Noah about preaching for 120 years, according to the December 15, 2010 Questions From Readers?',
      options: [
        'Yes, for Peter says that God’s patience waited 120 years while the ark was built.',
        'No, for the verse is part of a speech that Noah gave to the people of his day.',
        'No, for the verse does not mention Noah, nor does it say that God was addressing him; it is a simple expression of God’s purpose.',
        'No, for the verse does not mention Noah or say that God was addressing him at all.',
        'Yes, for the context shows that Jehovah was warning Noah of the coming Flood.'
      ],
      answer: 3,
      why: 'The December 15, 2010 Questions From Readers notes that on a number of occasions God did speak to Noah, as at Genesis 6:13 and 7:1, but Genesis 6:3 reads differently: it does not mention Noah, nor does it say that God was addressing him. It can be taken as a simple expression of God’s purpose or determination, like similar statements where “God went on to say” though no human was yet on earth (Genesis 1:6, 9, 14, 20, 24; compare Genesis 8:21).',
      scriptures: ['Genesis 6:3', 'Genesis 6:13', 'Genesis 8:21']
    },
    {
      id: 'life-qfr-120-decree', topic: 'life', src: 'q-120-years',
      stem: 'What did Genesis 6:3 actually mean, according to the December 15, 2010 Questions From Readers?',
      options: [
        'God decreed that the ark would take exactly 120 years to build before the Flood came.',
        'God decreed that the wicked angels would be given 120 years to repent before judgment.',
        'God decreed that humans would be given 120 years to fill the earth before the Flood.',
        'God issued a judicial decree to end the corrupt system of things on earth in 120 years, though Noah did not yet know it.',
        'God decreed that he would end the corrupt system in 120 years, and he waited patiently.'
      ],
      answer: 4,
      why: 'The December 15, 2010 Questions From Readers concludes that Genesis 6:3 expresses God’s resolve to end the corrupt system of things on earth, a judicial decree to do so in 120 years, though Noah was not yet aware of it. Peter explains why God waited: “The patience of God was waiting in Noah’s days, while the ark was being constructed” (1 Peter 3:20). Some 20 years later Noah began to have children (Genesis 5:32; 7:6), they grew up and married, and the ark had to be built, so that eight faithful humans could be carried safely through the water.',
      scriptures: ['1 Peter 3:20', 'Genesis 5:32']
    },
    {
      id: 'bible-qfr-judah-tamar', topic: 'bible', src: 'q-tamar',
      stem: 'Why did Judah have relations with a woman he thought was a harlot, according to the January 15, 2004 Questions From Readers?',
      options: [
        'Judah had gone to a pagan shrine and there met a woman who served there.',
        'Tamar was a Canaanite woman whom Judah intended to marry after the harvest.',
        'Judah mistook his daughter-in-law for his own wife, who had recently died.',
        'Tamar disguised herself as a temple prostitute and sat by the road, so Judah did not know who she was.',
        'Tamar disguised herself as a temple prostitute to obtain an heir from Judah.'
      ],
      answer: 4,
      why: 'The January 15, 2004 Questions From Readers recounts Genesis chapter 38. Judah’s firstborn was put to death as bad in Jehovah’s eyes (Genesis 38:7), and the custom of brother-in-law marriage required a brother to provide the widow with an heir. Onan refused and died under divine judgment, so Judah sent Tamar home until Shelah was old enough, but as the years passed he failed to give Shelah to her. After Judah lost his wife, Tamar disguised herself as a temple prostitute and sat by the road he would pass (Genesis 38:15, 16).',
      scriptures: ['Genesis 38:7', 'Genesis 38:15, 16']
    },
    {
      id: 'bible-qfr-judah-verdict', topic: 'bible', src: 'q-tamar',
      stem: 'How did the January 15, 2004 Questions From Readers judge the conduct of Judah and Tamar?',
      options: [
        'Judah sinned by withholding Shelah, but Tamar’s course was not an immoral one at all.',
        'Both were equally guilty, since both had relations outside of marriage.',
        'Tamar sinned by deceiving Judah, while Judah acted in good faith throughout.',
        'Neither sinned, since the Law of Moses had not yet been given to Israel.',
        'Judah acted wrongly in withholding Shelah and in going to a supposed prostitute, but Tamar’s course was not an immoral one.'
      ],
      answer: 0,
      why: 'The January 15, 2004 Questions From Readers says Judah acted wrongly in that he did not give Tamar to Shelah as promised, and he also had relations with a woman he thought was a temple prostitute, which was contrary to God’s purpose that sexual relations belong only in marriage (Genesis 2:24). As for Tamar, her course was not an immoral one; her twin sons were not considered sons of fornication, and Perez is listed among the ancestors of Jesus Christ (Matthew 1:1-3; Luke 3:23-33).',
      scriptures: ['Genesis 2:24', 'Matthew 1:1-3']
    },
    {
      id: 'worship-qfr-seduction-law', topic: 'worship', src: 'q-unengaged-virgin',
      stem: 'What did God’s Law require of a man who had sex relations with an unengaged virgin, according to the November 15, 1989 Questions From Readers?',
      options: [
        'He had to appear before the elders, who decided whether he must marry the girl.',
        'He had to marry her only if her father demanded it, and he could later divorce her.',
        'He had to give the girl’s father fifty silver shekels and marry her, and he was not allowed to divorce her all his days.',
        'He had to give her father fifty silver shekels and marry her, never divorcing her.',
        'He had to give her father a hundred silver shekels and then leave her family alone.'
      ],
      answer: 3,
      why: 'The November 15, 1989 Questions From Readers quotes Deuteronomy 22:28, 29: the man “must also give the girl’s father fifty silver shekels, and she will become his wife due to the fact that he humiliated her. He will not be allowed to divorce her all his days.” The same law appears at Exodus 22:16, 17. Some have claimed it seems unsympathetic toward women, but it actually encouraged a high moral standard for both men and women.',
      scriptures: ['Deuteronomy 22:28, 29', 'Exodus 22:16, 17']
    },
    {
      id: 'worship-qfr-seduction-purpose', topic: 'worship', src: 'q-unengaged-virgin',
      stem: 'What purposes did that law serve, according to the November 15, 1989 Questions From Readers?',
      options: [
        'It increased the number of children born in Israel so that the nation would grow.',
        'It punished the woman as well as the man, so that both would learn a lesson.',
        'It deterred fornication by making the man weigh lifelong consequences, and it lessened the problem of illegitimacy in Israel.',
        'It deterred fornication by making a man weigh lifelong consequences, and it lessened illegitimacy.',
        'It ensured that every Israelite man would eventually marry within his own tribe.'
      ],
      answer: 3,
      why: 'The November 15, 1989 Questions From Readers explains that the option of divorce disappeared after such premarital fornication, which might cause a man or a woman to resist temptation, since a man could not think, ‘She is pretty and exciting, so I’ll have a good time with her.’ The law also lessened illegitimacy, since God decreed that “no illegitimate son may come into the congregation of Jehovah” (Deuteronomy 23:2). Christians are not under the Mosaic Law, but premarital fornication is still a sin to be avoided (1 Thessalonians 4:3-6; Hebrews 13:4).',
      scriptures: ['Deuteronomy 23:2', '1 Thessalonians 4:3-6', 'Hebrews 13:4']
    },
    {
      id: 'bible-lff1-questions', topic: 'bible', src: 'lff-1',
      stem: 'Which questions does lesson 1 of Enjoy Life Forever! say the Bible answers?',
      options: [
        'Who wrote each of its books, when they were written, and who copied them.',
        'How life began, why we are here, why innocent people suffer, what happens when a person dies, and what will happen to the earth.',
        'How life began, why we are here, why the innocent suffer, and what happens at death.',
        'Which nation will rule next, how to become rich, and how to defeat one’s enemies.',
        'How to build a house, how to raise livestock, and how to travel safely by sea.'
      ],
      answer: 2,
      why: 'Lesson 1 of Enjoy Life Forever! lists the important questions the Bible answers: How did life begin? Why are we here? Why do innocent people suffer? What happens when a person dies? If everyone wants peace, why is there so much war? What will happen to the earth in the future? The Bible encourages us to seek such answers (Matthew 7:7), and millions have found its answers very satisfying.',
      scriptures: ['Matthew 7:7']
    },
    {
      id: 'bible-lff1-daily', topic: 'bible', src: 'lff-1',
      stem: 'How does the Bible help with daily life, according to lesson 1 of Enjoy Life Forever!?',
      options: [
        'It promises wealth and health to everyone who reads it every single day.',
        'It explains the meaning of dreams, which is its main practical value today.',
        'It teaches families how to be truly happy and offers advice on dealing with stress and on how to enjoy our work.',
        'It teaches families how to be truly happy and gives advice on stress and on enjoying work.',
        'It settles every legal dispute, since its laws apply to all governments today.'
      ],
      answer: 3,
      why: 'Lesson 1 of Enjoy Life Forever! says the Bible gives us good advice: it teaches families how to be truly happy, and it offers advice on how to deal with stress and how to enjoy our work. One may come to agree that “all Scripture [everything in the Bible] is . . . beneficial” (2 Timothy 3:16).',
      scriptures: ['2 Timothy 3:16']
    },
    {
      id: 'bible-lff1-light', topic: 'bible', src: 'lff-1',
      stem: 'To what does lesson 1 of Enjoy Life Forever! compare the Bible when describing its guidance?',
      options: [
        'A sword that cuts through the clever arguments of false teachers everywhere.',
        'A powerful light that we can use to see how to make good decisions and to help us see what lies ahead.',
        'A powerful light that shows us how to make good decisions and to see what lies ahead.',
        'A map that marks every city, every road and every border of the ancient world.',
        'A mirror that shows a person what he is really like deep inside himself.'
      ],
      answer: 2,
      why: 'Lesson 1 of Enjoy Life Forever! says the Bible is like a powerful light. We can use it to show us how to make good decisions and to help us see what lies ahead, and it has the student read Psalm 119:105, where the psalmist calls God’s word a lamp to his foot and a light to his roadway.',
      scriptures: ['Psalm 119:105']
    },
    {
      id: 'bible-lff1-help-needed', topic: 'bible', src: 'lff-1',
      stem: 'Which Bible account does lesson 1 of Enjoy Life Forever! use to show that others can help us understand the Bible?',
      options: [
        'Philip explaining the Scriptures to the Ethiopian man who was reading in his chariot.',
        'Paul reasoning with the philosophers on the Areopagus in the city of Athens.',
        'Ezra reading the Law to the assembled people from a wooden platform in the square.',
        'Jesus reading from Isaiah in the synagogue at Nazareth on the Sabbath day.',
        'Philip the evangelizer, who explained the Scriptures to the Ethiopian man when he asked how he could understand them.'
      ],
      answer: 0,
      why: 'Lesson 1 of Enjoy Life Forever! has the student read Acts 8:26-31 and note verses 30 and 31, where Philip asks the Ethiopian whether he understands what he is reading and the man replies, “How could I ever do so, unless someone guided me?” Many have found, as he did, that discussing the Bible with others is helpful.',
      scriptures: ['Acts 8:26-31']
    },
    {
      id: 'bible-lff2-hope', topic: 'bible', src: 'lff-2',
      stem: 'How does the Bible give hope, according to lesson 2 of Enjoy Life Forever!?',
      options: [
        'It teaches that suffering is caused by fate, which no one is able to change.',
        'It explains why the world is full of problems and says that they are temporary and will soon be gone.',
        'It explains why the world is full of problems and says they will soon be gone.',
        'It shows that problems are permanent, so we should learn to accept them calmly.',
        'It promises that believing people will escape every problem in this life immediately.'
      ],
      answer: 2,
      why: 'Lesson 2 of Enjoy Life Forever! says the Bible not only explains why the world is filled with problems but also shares the good news that these problems are temporary and will soon be gone, so its promises can “give you a future and a hope” (Jeremiah 29:11, 12). Those promises help us to cope, to keep a positive attitude and to find lasting happiness.',
      scriptures: ['Jeremiah 29:11, 12']
    },
    {
      id: 'bible-lff2-future', topic: 'bible', src: 'lff-2',
      stem: 'What kind of future does the Bible describe, according to lesson 2 of Enjoy Life Forever!?',
      options: [
        'A time when poverty will end but sickness and death will continue as before.',
        'A time when all people will enjoy perfect health for a thousand years and then die.',
        'A time when “death will be no more, neither will mourning nor outcry nor pain be anymore,” and life forever in Paradise.',
        'A time when death will be no more and humans will live forever in Paradise on earth.',
        'A time when the earth will be replaced and the faithful will live in heaven.'
      ],
      answer: 3,
      why: 'Lesson 2 of Enjoy Life Forever! quotes Revelation 21:4, that “death will be no more, neither will mourning nor outcry nor pain be anymore.” The problems that make life seem hopeless today, such as poverty, injustice, sickness and death, will no longer exist, and the Bible promises that humans will enjoy life forever in Paradise on earth (Psalm 37:29).',
      scriptures: ['Revelation 21:4', 'Psalm 37:29']
    },
    {
      id: 'bible-lff2-examine', topic: 'bible', src: 'lff-2',
      stem: 'How can a person build up trust in the hope the Bible gives, according to lesson 2 of Enjoy Life Forever!?',
      options: [
        'By waiting for a sign that confirms the promises in a personal and visible way.',
        'By trusting the explanations of religious leaders rather than reading the Bible.',
        'By “carefully examining the Scriptures,” as the Beroeans did, so that a person can decide for himself whether to believe them.',
        'By carefully examining the Scriptures for himself, as the noble-minded Beroeans did.',
        'By accepting the promises on faith alone, without asking any questions.'
      ],
      answer: 3,
      why: 'Lesson 2 of Enjoy Life Forever! notes that many people hope for good things without being sure their hopes will be fulfilled, but what the Bible promises is different. We can build up our trust in what it says by “carefully examining the Scriptures” (Acts 17:11). As we study, we will be able to decide for ourselves whether to believe what it says about the future.',
      scriptures: ['Acts 17:11']
    },
    {
      id: 'life-lff2-resurrection', topic: 'life', src: 'lff-2',
      stem: 'Which promise about the dead does lesson 2 of Enjoy Life Forever! list among the Bible’s hopes for the future?',
      options: [
        'The dead are conscious in another realm and can communicate with the living.',
        'The dead will be remembered forever in the memory of God but never raised.',
        'Only the faithful of old will be raised, and they will rule with Christ in heaven.',
        'Dead loved ones will be resurrected and brought back to life on earth, as John 5:28, 29 promises.',
        'Dead loved ones will be resurrected and brought back to life here on the earth.'
      ],
      answer: 4,
      why: 'Lesson 2 of Enjoy Life Forever! lists Bible promises for the future, including that everyone will see dead loved ones resurrected and brought back to life on earth, with John 5:28, 29 cited. Other promises in the same list say that no one will feel pain, weaken with age or have to die (Isaiah 25:8) and that everyone will enjoy good health and youthful energy (Job 33:25).',
      scriptures: ['John 5:28, 29', 'Isaiah 25:8', 'Job 33:25']
    },
    {
      id: 'jesus-lff16-main-work', topic: 'jesus', src: 'lff-16',
      stem: 'What was Jesus’ main work while on earth, according to lesson 16 of Enjoy Life Forever!?',
      options: [
        'To restore the kingdom of Israel and to free the Jews from Roman rule entirely.',
        'To declare the good news of the Kingdom of God, which he shared tirelessly for three and a half years.',
        'To declare the good news of the Kingdom of God, which he did for three and a half years.',
        'To heal the sick, since his preaching was only a means to gather crowds.',
        'To train twelve apostles who would later write the entire New Testament.'
      ],
      answer: 2,
      why: 'Lesson 16 of Enjoy Life Forever! says Jesus’ main work was to “declare the good news of the Kingdom of God” (Luke 4:43). He preached that God would establish a kingdom, or government, that would solve all of humankind’s problems, and he tirelessly shared this positive message for three and a half years (Matthew 9:35).',
      scriptures: ['Luke 4:43', 'Matthew 9:35']
    },
    {
      id: 'jesus-lff16-miracles', topic: 'jesus', src: 'lff-16',
      stem: 'What was the purpose of Jesus’ miracles, according to lesson 16 of Enjoy Life Forever!?',
      options: [
        'They made it clear that God had sent Jesus, and they showed that Jehovah has the power to solve all our problems.',
        'They made it clear that God had sent him and that God can solve our problems.',
        'They proved that Jesus was Almighty God, since only God can perform miracles.',
        'They were meant to impress the religious leaders so that they would accept him.',
        'They were given mainly to reward the faith of the people who followed him.'
      ],
      answer: 1,
      why: 'Lesson 16 of Enjoy Life Forever! refers to the “powerful works and wonders and signs that God did through [Jesus]” (Acts 2:22). With God’s power Jesus controlled the weather, fed thousands, healed the sick and even raised the dead. His miracles made it clear that God had sent him, and they showed that Jehovah has the power to solve all our problems (John 5:36).',
      scriptures: ['Acts 2:22', 'John 5:36']
    },
    {
      id: 'jesus-lff16-model', topic: 'jesus', src: 'lff-16',
      stem: 'What can we learn from the way Jesus lived, according to lesson 16 of Enjoy Life Forever!?',
      options: [
        'He avoided difficult situations, so that his life was free of opposition.',
        'He kept his beliefs private, so that no one could accuse him of anything.',
        'He relied on the religious leaders of his day to guide all his decisions.',
        'He obeyed Jehovah in every situation, even under opposition, leaving “a model for [us] to follow his steps closely.”',
        'He obeyed Jehovah in every situation, leaving a model for his followers to imitate.'
      ],
      answer: 4,
      why: 'Lesson 16 of Enjoy Life Forever! says Jesus obeyed Jehovah in every situation (John 8:29). Despite opposition, he faithfully did what his Father asked right up until his death, proving that it is possible for humans to serve God even under difficult conditions, and so he left “a model for [us] to follow his steps closely” (1 Peter 2:21).',
      scriptures: ['John 8:29', '1 Peter 2:21']
    },
    {
      id: 'jesus-lff16-gospels', topic: 'jesus', src: 'lff-16',
      stem: 'What does lesson 16 of Enjoy Life Forever! say about the four Gospels?',
      options: [
        'Each writer included different details, and together they give a full picture.',
        'They were all written by the same man, who used four different names for himself.',
        'They were written centuries later from memory and contain many errors.',
        'They repeat one another almost word for word, with no unique details at all.',
        'Each Gospel writer included different details, and those details all fit together to provide a fascinating picture of his life.'
      ],
      answer: 0,
      why: 'In its “Did you know?” box, lesson 16 of Enjoy Life Forever! says most of what we know about Jesus comes from the four Gospels: Matthew, Mark, Luke and John. Each writer included different details, and these details all fit together to provide a fascinating picture of his life. Matthew emphasizes Jesus’ teaching about the Kingdom (Matthew 9:35), Mark is the shortest and fast-moving, Luke gives attention to prayer and to how Jesus treated women, and John relates many conversations.',
      scriptures: ['Matthew 9:35']
    },
    {
      id: 'bible-qfr-clean-beasts', topic: 'bible', src: 'q-clean-beasts',
      stem: 'How many of the clean beasts did Noah take into the ark, according to the March 15, 2007 Questions From Readers?',
      options: [
        'Seven of each clean beast, since the Hebrew expression “seven seven” is distributive and does not mean seven pairs.',
        'Seven of each clean beast, since the Hebrew text literally reads “seven seven.”',
        'Seven pairs of each clean beast, that is, fourteen animals of each kind.',
        'Two of each clean beast, just as with every unclean beast taken aboard.',
        'Fourteen pairs of each clean beast, so that sacrifice would be possible.'
      ],
      answer: 1,
      why: 'The March 15, 2007 Questions From Readers explains that Jehovah told Noah, “Of every clean beast you must take to yourself by sevens” (Genesis 7:1, 2). In the original language the expression “sevens” literally reads “seven seven,” and the repetition of a number in Hebrew expresses a distributive relation rather than addition, just as the repeated “six” at 2 Samuel 21:20 does not mean six pairs of fingers. So clean animals went in “by sevens,” while of the unclean ones “just two” were taken.',
      scriptures: ['Genesis 7:1, 2', '2 Samuel 21:20']
    },
    {
      id: 'bible-qfr-clean-beasts-sacrifice', topic: 'bible', src: 'q-clean-beasts',
      stem: 'Why did Noah need a seventh animal of each clean kind, according to the March 15, 2007 Questions From Readers?',
      options: [
        'So that he could offer sacrifices to Jehovah after coming out of the ark.',
        'So that the extra animal could be used to test whether the ark was safe.',
        'So that the extra animal could be used to test whether the ark was safe and dry.',
        'So that the seventh could replace any animal that died during the Flood.',
        'So that he would have an animal for sacrifice after the Flood, leaving three mated pairs to multiply on the earth.'
      ],
      answer: 0,
      why: 'The March 15, 2007 Questions From Readers explains that the clean beasts were preserved not strictly for procreation. Genesis 8:20 tells us that after coming out of the ark, “Noah began to build an altar to Jehovah and to take some of all the clean beasts and of all the clean flying creatures and to offer burnt offerings upon the altar.” Having the seventh animal from each clean kind gave Noah an animal for sacrifice, leaving three mated pairs to propagate their kind.',
      scriptures: ['Genesis 8:20']
    },
    {
      id: 'bible-qfr-zipporah-life', topic: 'bible', src: 'q-zipporah',
      stem: 'Whose life was in danger at Exodus 4:24-26, according to the March 15, 2004 Questions From Readers?',
      options: [
        'The life of Zipporah, since she had objected to the act of circumcision.',
        'The life of the angel, who was threatened by Zipporah and her flint knife.',
        'The life of Moses’ uncircumcised son, since Moses had neglected to circumcise him as the covenant required.',
        'The life of Moses’ uncircumcised son, not the life of Moses himself at all.',
        'The life of Moses, since he had delayed in returning to the land of Egypt.'
      ],
      answer: 3,
      why: 'The March 15, 2004 Questions From Readers says the account does not explicitly state whose life was in danger, but it was reasonably not Moses’ life, for he had just received a divine commission to lead Israel out of Egypt (Exodus 3:10). It therefore would be the life of one of his sons, for the law given to Abraham said that an uncircumcised male “must be cut off from his people” (Genesis 17:14). Moses had apparently neglected to circumcise his son, so the boy’s life was threatened by Jehovah’s angel.',
      scriptures: ['Genesis 17:14', 'Exodus 3:10']
    },
    {
      id: 'bible-qfr-zipporah-feet', topic: 'bible', src: 'q-zipporah',
      stem: 'Whose feet were touched when Zipporah cut off her son’s foreskin, according to the March 15, 2004 Questions From Readers?',
      options: [
        'The feet of Moses, so that he would know what his wife had done for their son.',
        'The feet of the boy, since the sign was for his own benefit and future.',
        'The feet of Zipporah’s father, who had come out from Midian to meet the family.',
        'The feet of Jehovah’s angel, who had the power to put the uncircumcised son to death, as evidence of compliance.',
        'The feet of Jehovah’s angel, who had power to put the uncircumcised boy to death.'
      ],
      answer: 4,
      why: 'The March 15, 2004 Questions From Readers reasons that it was the angel of Jehovah who had the power to put the uncircumcised son to death. Exodus 4:25, 26 records that Zipporah “caused it to touch his feet,” and logically she would have presented the foreskin to the angel as evidence that she had complied with the covenant.',
      scriptures: ['Exodus 4:25, 26']
    },
    {
      id: 'bible-qfr-zipporah-bridegroom', topic: 'bible', src: 'q-zipporah',
      stem: 'What did Zipporah’s words “you are a bridegroom of blood to me” indicate, according to the March 15, 2004 Questions From Readers?',
      options: [
        'She acknowledged a covenant relationship with Jehovah and accepted a wifely position in it, with God as the husband.',
        'She acknowledged a covenant relationship with Jehovah and her submission to it.',
        'She was complaining that the circumcision had cost her husband too much blood.',
        'She was giving her son a new name in memory of the event at the lodging place.',
        'She was expressing anger at Moses for having brought them on such a journey.'
      ],
      answer: 1,
      why: 'The March 15, 2004 Questions From Readers calls the expression unusual. By complying with the requirements of the circumcision covenant, Zipporah acknowledged a covenant relationship with Jehovah. The Law covenant later made with Israel showed that in such a relationship Jehovah can be thought of as a husband and the other party as a wife (Jeremiah 31:32), so in addressing Jehovah through his angel as “a bridegroom of blood,” she appears to have been acknowledging her own submission to the covenant’s terms.',
      scriptures: ['Jeremiah 31:32']
    },
    {
      id: 'jesus-lff17-like-father', topic: 'jesus', src: 'lff-17',
      stem: 'In what ways is Jesus like his Father, according to lesson 17 of Enjoy Life Forever!?',
      options: [
        'He learned his Father’s ways only after he came to earth and lived as a man.',
        'He reflects his Father’s personality so perfectly that he could say, “Whoever has seen me has seen the Father also.”',
        'He thinks, feels and acts just like his Father, so seeing him is like seeing Jehovah.',
        'He looks like his Father, since spirit creatures have a form that can be seen.',
        'He shares his Father’s power but not his personality or his feelings for people.'
      ],
      answer: 2,
      why: 'Lesson 17 of Enjoy Life Forever! says that in heaven Jesus watched his loving Father and learned from him for billions of years, so he thinks, feels and acts just like him (John 5:19). Jesus reflects his Father’s personality so perfectly that he said, “Whoever has seen me has seen the Father also” (John 14:9), so learning about Jesus’ personality helps us to know Jehovah better.',
      scriptures: ['John 5:19', 'John 14:9']
    },
    {
      id: 'jesus-lff17-loves-father', topic: 'jesus', src: 'lff-17',
      stem: 'How did Jesus show that he loves Jehovah, according to lesson 17 of Enjoy Life Forever!?',
      options: [
        'By obeying his Father even when it was difficult and by helping others to cultivate a friendship with him.',
        'By obeying him even when it was difficult and by talking about him to others.',
        'By keeping his Father’s name secret until after his resurrection from the dead.',
        'By offering sacrifices in the temple each year, as the Law of Moses required.',
        'By teaching that the Father is too distant for humans to know personally.'
      ],
      answer: 1,
      why: 'Lesson 17 of Enjoy Life Forever! quotes Jesus: “For the world to know that I love the Father, I am doing just as the Father has commanded me to do” (John 14:31). While on earth he showed his love by obeying his Father even when it was difficult, and he also loved to talk about his Father and to help others cultivate a friendship with him (John 14:23).',
      scriptures: ['John 14:31', 'John 14:23']
    },
    {
      id: 'jesus-lff17-loves-people', topic: 'jesus', src: 'lff-17',
      stem: 'How did Jesus show that he loves people, according to lesson 17 of Enjoy Life Forever!?',
      options: [
        'He healed only those who first proved themselves worthy by their good conduct.',
        'He helped people mainly when it also served to advertise his message widely.',
        'He avoided contact with the sick, since the Law forbade touching them.',
        'He encouraged and selflessly helped people, performing miracles that showed not only power but also compassion.',
        'He treated people kindly and impartially, and his miracles showed his compassion.'
      ],
      answer: 4,
      why: 'Lesson 17 of Enjoy Life Forever! says the Bible calls Jesus “especially fond of mankind” (Proverbs 8:31, footnote). He demonstrated that love by encouraging and selflessly helping people, and his miracles showed not only his power but also his compassion (Mark 1:40-42). He treated people kindly and impartially, his words gave comfort and hope, and he was willing to suffer and die out of love for mankind (John 15:13, 14).',
      scriptures: ['Proverbs 8:31', 'Mark 1:40-42', 'John 15:13, 14']
    },
    {
      id: 'jesus-lff17-generous', topic: 'jesus', src: 'lff-17',
      stem: 'What did Jesus say about happiness and giving, according to lesson 17 of Enjoy Life Forever!?',
      options: [
        'There is more happiness in giving than there is in receiving, as Jesus said.',
        'Happiness comes from receiving generous gifts from others, especially from God.',
        'Happiness depends on how much a person owns, so Jesus urged his disciples to save.',
        'Happiness comes from being praised by others for the good things we do.',
        'There is more happiness in giving than in receiving, as Jesus said, even if a person has little materially.'
      ],
      answer: 0,
      why: 'Lesson 17 of Enjoy Life Forever! notes that Jesus was generous even though he did not have many material things, and that he encouraged us to be generous. It has the student read Acts 20:35, where Jesus is quoted as saying, “There is more happiness in giving than there is in receiving.”',
      scriptures: ['Acts 20:35']
    },
    {
      id: 'worship-lff18-what-is-christian', topic: 'worship', src: 'lff-18',
      stem: 'What is a Christian, according to lesson 18 of Enjoy Life Forever!?',
      options: [
        'Anyone who was baptized in a church and attends its services regularly.',
        'Anyone who lives in a country where Christianity is the traditional religion.',
        'Anyone who performs miracles in Jesus’ name and calls him Lord publicly.',
        'A disciple, or follower, of Jesus Christ who remains in his word, obeys his teachings and bases beliefs on the Bible.',
        'A disciple of Jesus who remains in his word and bases beliefs on the Bible.'
      ],
      answer: 4,
      why: 'Lesson 18 of Enjoy Life Forever! says Christians are disciples, or followers, of Jesus Christ (Acts 11:26). Jesus said, “If you remain in my word, you are really my disciples” (John 8:31), which means that real Christians must obey Jesus’ teachings. And just as Jesus relied on the Scriptures, real Christians base their beliefs on the Bible (Luke 24:27).',
      scriptures: ['Acts 11:26', 'John 8:31', 'Luke 24:27']
    },
    {
      id: 'worship-lff18-love', topic: 'worship', src: 'lff-18',
      stem: 'How do real Christians show love, according to lesson 18 of Enjoy Life Forever!?',
      options: [
        'They do more than talk about love; they show it by their words and actions.',
        'They say that they love one another, which is the main test Jesus gave.',
        'They give money to the poor, since Jesus said that love means charity only.',
        'They avoid contact with outsiders, so that their love stays within the group.',
        'They do more than talk about love: they show by their words and actions that they love one another, as Jesus loved them.'
      ],
      answer: 0,
      why: 'Lesson 18 of Enjoy Life Forever! quotes Jesus’ command, “Love one another just as I have loved you” (John 15:12). Jesus showed his love by spending time with his disciples, encouraging them and helping them, and he even gave up his life for them (1 John 3:16). Similarly, real Christians do more than talk about love; they show by their words and actions that they love one another.',
      scriptures: ['John 15:12', '1 John 3:16']
    },
    {
      id: 'worship-lff18-preaching', topic: 'worship', src: 'lff-18',
      stem: 'In what activity are real Christians busy, according to lesson 18 of Enjoy Life Forever!?',
      options: [
        'They preach only inside their places of worship, to those who come to them.',
        'They print literature but leave it to others to explain the Bible’s message.',
        'They preach only to their own families and close neighbors and friends.',
        'They preach the Kingdom of God publicly, in other public places and at the homes of people, just as the early Christians did.',
        'They preach the Kingdom of God in public places and from house to house.'
      ],
      answer: 4,
      why: 'Lesson 18 of Enjoy Life Forever! says Jesus gave his disciples work: “He sent them out to preach the Kingdom of God” (Luke 9:2). The early Christians preached not only in their places of worship but also in other public places and at people’s homes (Acts 5:42; 17:17). Real Christians today likewise preach Bible truth wherever people are, because they love their neighbors (Mark 12:31).',
      scriptures: ['Luke 9:2', 'Acts 5:42', 'Mark 12:31']
    },
    {
      id: 'worship-lff18-practice', topic: 'worship', src: 'lff-18',
      stem: 'What means more to Jesus, according to lesson 18 of Enjoy Life Forever!?',
      options: [
        'What we prove by our actions, not what we merely claim to believe, since not everyone calling him Lord enters the Kingdom.',
        'What we prove by our actions, not what we merely claim to believe about him at all.',
        'What we claim to believe, since Jesus accepted everyone who publicly called him Lord.',
        'How often we attend meetings, since that is the main measure of loyalty.',
        'How well we can quote the Scriptures from memory when we are in front of others.'
      ],
      answer: 1,
      why: 'Lesson 18 of Enjoy Life Forever! says actions speak louder than words. It has the student read Matthew 7:21, where Jesus says that not everyone saying “Lord, Lord” will enter the Kingdom, but the one doing the will of his Father. So it is what we prove by our actions, not what we merely claim, that means more to him.',
      scriptures: ['Matthew 7:21']
    },
    {
      id: 'worship-lff19-basis', topic: 'worship', src: 'lff-19',
      stem: 'On what do Jehovah’s Witnesses base their beliefs, according to lesson 19 of Enjoy Life Forever!?',
      options: [
        'On the ancient creeds that were agreed at the great church councils of the past.',
        'On the traditions passed down from one generation of members to the next.',
        'On God’s Word, the Bible, which they have always held to be truth, even when their beliefs differed from church doctrines.',
        'On the Bible, since they hold that God’s word is truth and that it must guide what they believe.',
        'On the writings of their founders, which they study alongside the Bible.'
      ],
      answer: 3,
      why: 'Lesson 19 of Enjoy Life Forever! quotes Jesus’ words to God, “[God’s] word is truth” (John 17:17), and says that like Jesus, Jehovah’s Witnesses have always based their beliefs on God’s Word. In the late 19th century a group of Bible students carefully began to examine the Bible and based their beliefs on what it said, even when those beliefs differed from church doctrines.',
      scriptures: ['John 17:17']
    },
    {
      id: 'worship-lff19-name', topic: 'worship', src: 'lff-19',
      stem: 'When and why did the Bible Students adopt the name Jehovah’s Witnesses, according to lesson 19?',
      options: [
        'In 1914, when Jesus began to rule as King in the midst of his enemies.',
        'In 1945, after the end of the Second World War and the persecutions that came with it.',
        'In 1931, because Jehovah calls his worshippers his witnesses, who tell the truth about him, and Jesus is “the Faithful Witness.”',
        'In 1931, because Jehovah calls his worshippers his witnesses, who tell the truth about him.',
        'In 1879, when the first issue of the Watchtower magazine was published.'
      ],
      answer: 3,
      why: 'Lesson 19 of Enjoy Life Forever! says Jehovah refers to his worshippers as his witnesses because they tell the truth about him (Hebrews 11:4–12:1). In ancient times God told his people, “You are my witnesses” (Isaiah 43:10), and Jesus is called “the Faithful Witness” (Revelation 1:5). Thus, in 1931 the Bible Students adopted the name Jehovah’s Witnesses.',
      scriptures: ['Isaiah 43:10', 'Revelation 1:5']
    },
    {
      id: 'worship-lff19-love-family', topic: 'worship', src: 'lff-19',
      stem: 'How do Jehovah’s Witnesses imitate Jesus’ love, according to lesson 19 of Enjoy Life Forever!?',
      options: [
        'They meet only in small local groups and rarely cooperate across borders.',
        'They help one another mainly by providing literature and meeting facilities.',
        'They greet one another warmly but keep their help within their own nation.',
        'They are a united worldwide family, which is why they call one another brother and sister and help fellow believers in need.',
        'They are a united worldwide family who call one another brother and sister.'
      ],
      answer: 4,
      why: 'Lesson 19 of Enjoy Life Forever! notes that Jesus loved his disciples so much that they were like family to him (Mark 3:35). Similarly, Jehovah’s Witnesses are a united, worldwide family, which is why they call each other brother and sister (Philemon 1, 2), and they obey the command, “Have love for the whole association of brothers” (1 Peter 2:17), helping fellow believers in times of need.',
      scriptures: ['Mark 3:35', '1 Peter 2:17']
    },
    {
      id: 'bible-qfr-kid-milk', topic: 'worship', src: 'q-kid-milk',
      stem: 'What did the law “You must not boil a kid in its mother’s milk” teach about Jehovah, according to the April 1, 2006 Questions From Readers?',
      options: [
        'It applied only to the priests, who alone offered boiled offerings at the temple.',
        'It taught respect for the natural order, since the mother’s milk was provided to nourish the kid and help it grow.',
        'It taught respect for the bond Jehovah established between a mother and her young.',
        'It prevented Israelites from eating meat that had been cooked in any milk.',
        'It forbade the Israelites to keep goats or sheep in their households at all.'
      ],
      answer: 2,
      why: 'The April 1, 2006 Questions From Readers says this directive of the Mosaic Law, which appears three times, helps us appreciate Jehovah’s sense of propriety, his compassion and his tenderness (Exodus 23:19; 34:26; Deuteronomy 14:21). To boil a young goat in its mother’s milk would be contrary to Jehovah’s natural arrangement of things, since he provided the mother’s milk to nourish the kid and help it grow.',
      scriptures: ['Exodus 23:19', 'Deuteronomy 14:21']
    },
    {
      id: 'worship-qfr-kid-milk-pagan', topic: 'worship', src: 'q-kid-milk',
      stem: 'What may that prohibition also have guarded the Israelites against, according to the April 1, 2006 Questions From Readers?',
      options: [
        'It may have been a pagan ritual meant to produce rain, so the law kept Israel from it.',
        'It was a custom of the Egyptians, who offered boiled meat to their gods.',
        'It was required at Israel’s annual festivals, so the law limited its use.',
        'It was practiced only by the priests of Baal during long periods of drought and famine.',
        'Some suggest it was a pagan ritual meant to produce rain, so the prohibition protected Israel from heartless practices.'
      ],
      answer: 0,
      why: 'The April 1, 2006 Questions From Readers notes that some suggest boiling a kid in its mother’s milk may have been a pagan ritual performed to produce rain. If so, the prohibition would have protected the Israelites from the senseless and heartless religious practices of surrounding nations, for the Law specifically forbade them to walk in the statutes of those nations (Leviticus 20:23). The Law also contained similar injunctions against cruelty to animals (Leviticus 22:27, 28; Deuteronomy 22:6, 7).',
      scriptures: ['Leviticus 20:23', 'Leviticus 22:27, 28', 'Deuteronomy 22:6, 7']
    },
    {
      id: 'worship-qfr-fatty-things', topic: 'worship', src: 'q-fatty-things',
      stem: 'How are Nehemiah 8:10 (“eat the fatty things”) and Leviticus 3:17 (“You must not eat any fat”) harmonized, according to the December 15, 2008 Questions From Readers?',
      options: [
        'The fat ban applied only to animals offered at the temple in Jerusalem.',
        'Nehemiah spoke to priests, who were allowed to eat fat on festival days.',
        'The Hebrew word rendered “fat” differs from the one rendered “the fatty things,” which refers to rich food.',
        'Two different Hebrew words are used, one for animal fat and one for rich food.',
        'The text at Nehemiah is a copyist’s error, so it should read “fat” as well.'
      ],
      answer: 3,
      why: 'The December 15, 2008 Questions From Readers explains that in the original language the words translated “the fatty things” at Nehemiah 8:10 and “fat” at Leviticus 3:17 are different. The Hebrew word cheʹlev, translated “fat” at Leviticus 3:17, refers to the layers of fat around the intestines and kidneys and upon the loins, which belonged to Jehovah (Leviticus 3:14-16). The word at Nehemiah, mash·man·nimʹ, seems to refer to food prepared with a large quantity of oil.',
      scriptures: ['Nehemiah 8:10', 'Leviticus 3:17', 'Leviticus 3:14-16']
    },
    {
      id: 'worship-qfr-fatty-things-rich', topic: 'worship', src: 'q-fatty-things',
      stem: 'What did “the fatty things” at Nehemiah 8:10 mean, according to the December 15, 2008 Questions From Readers?',
      options: [
        'It referred to rich, tasty food, perhaps prepared with a large quantity of olive oil.',
        'It referred to the layers of fat that were removed from sacrificial animals.',
        'It referred to the firstfruits, which were eaten only at the temple courts.',
        'It referred to meat that had first been offered to idols before being sold in the market.',
        'It seems to refer to food prepared with a large quantity of oil, and it may have included meat with traces of fat.'
      ],
      answer: 0,
      why: 'The December 15, 2008 Questions From Readers says the word mash·man·nimʹ is derived from a verb meaning “be fat, grow fat,” and the group of words related to it conveys prosperity and well-being. As used at Nehemiah 8:10 it seems to refer to food prepared with a large quantity of oil and may even have included meat with traces of fat but not layers of pure animal fat, so the Israelites could eat rich, tasty food.',
      scriptures: ['Nehemiah 8:10']
    },
    {
      id: 'bible-qfr-jashar', topic: 'bible', src: 'q-jashar',
      stem: 'Were “the book of Jashar” and “the book of the Wars of Jehovah” inspired writings that were lost, according to the March 15, 2009 Questions From Readers?',
      options: [
        'They were written by prophets whose writings were later added to the Bible.',
        'They seem to have been existing documents that were not inspired, so Jehovah did not see to their preservation.',
        'They seem to have been existing documents that were not inspired at all, so God did not preserve them.',
        'They were inspired books that were lost when Jerusalem was destroyed by the Babylonians.',
        'They are other names for the books of Joshua and Numbers in our Bibles.'
      ],
      answer: 2,
      why: 'The March 15, 2009 Questions From Readers says there is no reason to conclude that those two books were produced under inspiration and later lost (Joshua 10:13; Numbers 21:14). They seem to have been existing documents that were not inspired, and because of that Jehovah did not see to their preservation. What he did preserve is “the word of our God,” which “will last to time indefinite” (Isaiah 40:8).',
      scriptures: ['Joshua 10:13', 'Numbers 21:14', 'Isaiah 40:8']
    },
    {
      id: 'bible-qfr-jashar-content', topic: 'bible', src: 'q-jashar',
      stem: 'What were those two books probably, according to the March 15, 2009 Questions From Readers?',
      options: [
        'They were likely collections of poetry or songs dealing with conflicts between Israel and its foes.',
        'They were likely collections of poetry or songs about the conflicts of Israel with its foes.',
        'They were legal codes that governed the kings of Israel and of Judah in turn.',
        'They were genealogies that traced the tribes back to the twelve sons of Jacob.',
        'They were temple records that listed the sacrifices offered year after year.'
      ],
      answer: 1,
      why: 'The March 15, 2009 Questions From Readers says the Biblical references to those two books lead scholars to conclude that they were collections of poetry or songs dealing with conflicts between Israel and its foes (2 Samuel 1:17-27). One Bible encyclopedia suggests their contents may have been “the familiar oral repertoire of professional singers in ancient Israel who preserved Israel’s epic and lyric traditions.”',
      scriptures: ['2 Samuel 1:17-27']
    },
    {
      id: 'org-lff20-head', topic: 'org', src: 'lff-20',
      stem: 'Who is the head of the congregation, according to lesson 20 of Enjoy Life Forever!?',
      options: [
        'The circuit overseer, who visits congregations and appoints the elders.',
        'Christ, who is head of the congregation and from heaven oversees the activities of Jehovah’s people worldwide.',
        'Christ, who from heaven oversees the activities of Jehovah’s people worldwide.',
        'The Governing Body, which rules the organisation from its headquarters.',
        'The local body of elders, since they are the ones who know the flock best.'
      ],
      answer: 2,
      why: 'Lesson 20 of Enjoy Life Forever! quotes Ephesians 5:23, “Christ is head of the congregation.” From heaven he oversees the activities of Jehovah’s people worldwide, and he appointed “the faithful and discreet slave,” a small group of mature elders also known as the Governing Body (Matthew 24:45-47). Like the first-century apostles and elders in Jerusalem, these men give direction (Acts 15:2), but they are not the leaders of the organisation; they look to Jehovah and his Word and submit to Jesus’ headship.',
      scriptures: ['Ephesians 5:23', 'Matthew 24:45-47', 'Acts 15:2']
    },
    {
      id: 'org-lff20-elders', topic: 'org', src: 'lff-20',
      stem: 'What is the role of the elders, according to lesson 20 of Enjoy Life Forever!?',
      options: [
        'They rule the congregation and decide which members may attend the meetings.',
        'They serve for a fixed term of years and then hand over to newly elected men.',
        'They teach from the Scriptures and shepherd Jehovah’s people by helping and encouraging them, serving willingly and without pay.',
        'They teach from the Scriptures and shepherd the flock, serving willingly and unpaid.',
        'They form a clergy class that is supported by the contributions of the congregation.'
      ],
      answer: 3,
      why: 'Lesson 20 of Enjoy Life Forever! says elders are mature Christian men who teach from the Scriptures and shepherd Jehovah’s people by helping and encouraging them. They are not paid for their work; rather, they serve “willingly before God; not for love of dishonest gain, but eagerly” (1 Peter 5:1, 2). They are assisted by ministerial servants, who in time may qualify to serve as elders themselves.',
      scriptures: ['1 Peter 5:1, 2']
    },
    {
      id: 'org-lff20-every-witness', topic: 'org', src: 'lff-20',
      stem: 'What is the role of each Witness in the congregation, according to lesson 20?',
      options: [
        'To wait quietly until he is given a public assignment by the body of elders.',
        'To contribute money regularly, since that is the main way to support the congregation.',
        'To attend only the Memorial each year, since meetings are for the appointed men.',
        'To praise the name of Jehovah by commenting at meetings and sharing in the ministry according to their circumstances.',
        'To praise the name of Jehovah by commenting at meetings and sharing in the ministry.'
      ],
      answer: 4,
      why: 'Lesson 20 of Enjoy Life Forever! says that all in the congregation “praise the name of Jehovah” by participating at congregation meetings and sharing in the ministry according to their circumstances, and it has the student read Psalm 148:12, 13, where young men and maidens, old men and boys, are all urged to praise the name of Jehovah.',
      scriptures: ['Psalm 148:12, 13']
    },
    {
      id: 'org-lff20-cooperate', topic: 'org', src: 'lff-20',
      stem: 'Why does the Bible encourage us to cooperate with the elders, according to lesson 20 of Enjoy Life Forever!?',
      options: [
        'They are keeping watch over our souls and must render an account for us to God.',
        'They hold authority by appointment, so obedience is required without question.',
        'They decide who will receive everlasting life, so their favour must be earned.',
        'They speak for Jehovah directly, so their counsel is equal to Scripture.',
        'They are keeping watch over our souls as those who will render an account, so we should be obedient and submissive.'
      ],
      answer: 0,
      why: 'Lesson 20 of Enjoy Life Forever! has the student read Hebrews 13:17, which says that those taking the lead are keeping watch over our souls as those who will render an account, and it asks whether it is reasonable for the Bible to encourage obedience and submission to them. It also uses Luke 16:10 to show why it is important to cooperate with the elders even in seemingly small matters.',
      scriptures: ['Hebrews 13:17', 'Luke 16:10']
    },
    {
      id: 'org-lff21-worldwide', topic: 'org', src: 'lff-21',
      stem: 'How is Matthew 24:14 being fulfilled today, according to lesson 21 of Enjoy Life Forever!?',
      options: [
        'A few large congregations preach it in the principal cities of each land.',
        'The message is spread mainly by radio and television in a few languages.',
        'The good news is being preached in all the inhabited earth, worldwide, in over a thousand languages, with Jehovah’s help.',
        'The good news is being preached worldwide in over a thousand languages right now.',
        'The good news has already been preached to every person now living on the earth.'
      ],
      answer: 3,
      why: 'Lesson 21 of Enjoy Life Forever! quotes Jesus’ words at Matthew 24:14, “This good news of the Kingdom will be preached in all the inhabited earth.” Jehovah’s Witnesses are happy to share in that work, preaching the good news worldwide in over 1,000 languages. Lesson 21 of Enjoy Life Forever! says this colossal work requires tremendous effort and organisation and could not be done without Jehovah’s help.',
      scriptures: ['Matthew 24:14']
    },
    {
      id: 'org-lff21-methods', topic: 'org', src: 'lff-21',
      stem: 'What methods of preaching does lesson 21 of Enjoy Life Forever! describe?',
      options: [
        'From house to house, as the first-century Christians did, and also in many public places, always looking for opportunities.',
        'From house to house and also in many public places, wherever people are found.',
        'Mainly by inviting people to come to the Kingdom Hall on Sundays and listen.',
        'By mailing printed sermons to every household in a territory once a year.',
        'By holding large public conventions and letting interested ones approach us.'
      ],
      answer: 1,
      why: 'Lesson 21 of Enjoy Life Forever! says we preach wherever we can find people. Like first-century Christians, we preach “from house to house” (Acts 5:42), a systematic method that reaches millions each year. Since people are not always at home, we also preach in many public places, always looking for opportunities to tell others about Jehovah and his purposes.',
      scriptures: ['Acts 5:42']
    },
    {
      id: 'org-lff21-free', topic: 'org', src: 'lff-21',
      stem: 'Who has the responsibility to preach, and at what cost, according to lesson 21?',
      options: [
        'All real Christians, who preach as much as their circumstances allow and do the work free of charge, since they received free.',
        'All real Christians, who preach free of charge, since they received free.',
        'Only full-time pioneers, who are supported by the congregation’s funds.',
        'Only the elders, since they are the appointed teachers of the congregation.',
        'Any Witness who volunteers, and each is paid a small sum for his time.'
      ],
      answer: 1,
      why: 'Lesson 21 of Enjoy Life Forever! says all real Christians have the responsibility to share the good news, and we preach as much as our personal circumstances allow because we realise that lives are at stake (1 Timothy 4:16). We are not paid to do this work, for the Bible says, “You received free, give free” (Matthew 10:7, 8). Not everyone accepts the message, but we continue because preaching is part of our worship and it makes Jehovah happy.',
      scriptures: ['1 Timothy 4:16', 'Matthew 10:7, 8']
    },
    {
      id: 'worship-lff22-starting', topic: 'worship', src: 'lff-22',
      stem: 'How can a student begin sharing what he has learned, according to lesson 22 of Enjoy Life Forever!?',
      options: [
        'By waiting until he has completed every lesson in the course before saying anything.',
        'By preaching only to strangers, since relatives are usually not interested.',
        'By giving public talks at the Kingdom Hall as soon as he has studied for a month.',
        'By looking for opportunities to tell family and friends respectfully what he has learned, perhaps with a scripture.',
        'By respectfully telling family and friends what he has learned when opportunities arise.'
      ],
      answer: 4,
      why: 'Lesson 22 of Enjoy Life Forever! quotes the disciples’ words, “We cannot stop speaking about the things that we have seen and heard” (Acts 4:20). It suggests looking for opportunities to tell family and friends respectfully what you have learned (Colossians 4:6), for example by saying, “I learned something interesting this week,” sharing an encouraging scripture with a sick friend, or showing friends the jw.org website.',
      scriptures: ['Acts 4:20', 'Colossians 4:6']
    },
    {
      id: 'worship-lff22-by-twos', topic: 'worship', src: 'lff-22',
      stem: 'Why is preaching with the congregation a worthwhile goal, according to lesson 22 of Enjoy Life Forever!?',
      options: [
        'It allows a student to count his hours so that he can qualify for baptism.',
        'It is required before a person may comment at the congregation meetings.',
        'It gives the elders a way to check whether a student is ready for baptism.',
        'Jesus sent his disciples out by twos into every city, and that organised preaching work brought much joy to them.',
        'Jesus sent his disciples out by twos, and the organised work brought them joy.'
      ],
      answer: 4,
      why: 'Lesson 22 of Enjoy Life Forever! notes that Jesus’ disciples did more than share the good news with people they knew: Jesus “sent them out by twos ahead of him into every city” to preach (Luke 10:1). That organised work gave many more people an opportunity to hear the good news, and preaching together also brought much joy to the disciples (Luke 10:17).',
      scriptures: ['Luke 10:1', 'Luke 10:17']
    },
    {
      id: 'worship-lff22-respectful', topic: 'worship', src: 'lff-22',
      stem: 'How should a Christian share the good news, according to lesson 22 of Enjoy Life Forever!?',
      options: [
        'With gentleness and deep respect, using tactful questions rather than forceful statements, as Paul and Peter advised.',
        'With gentleness and deep respect, using tactful questions rather than force.',
        'With bold statements that leave no room for the other person to reply.',
        'By quoting as many scriptures as possible in a single brief conversation.',
        'By avoiding the subject of religion unless the other person asks first.'
      ],
      answer: 1,
      why: 'Lesson 22 of Enjoy Life Forever! says that when sharing the good news we should consider not only what to say but also how to say it, and it has the student read 2 Timothy 2:24 and 1 Peter 3:15. It asks why it might be better to use tactful questions rather than forceful statements, and how to act when family or friends do not agree.',
      scriptures: ['2 Timothy 2:24', '1 Peter 3:15']
    },
    {
      id: 'worship-lff23-what-is-baptism', topic: 'worship', src: 'lff-23',
      stem: 'What is baptism, according to lesson 23 of Enjoy Life Forever!?',
      options: [
        'A public declaration made without water, since water is only a symbol.',
        'Being fully dipped, or immersed, in water, since “baptize” comes from a Greek term meaning “to dip” under water.',
        'Complete immersion in water, since the Greek word means “to dip” under water.',
        'A sprinkling of water on the head, following the practice of the early church.',
        'A ceremony in which a person is marked with water on the forehead only.'
      ],
      answer: 2,
      why: 'Lesson 23 of Enjoy Life Forever! explains that the word “baptize” comes from a Greek term meaning “to dip” under water. When Jesus was baptized he was immersed in the Jordan River and then came “up out of the water” (Mark 1:9, 10). Similarly, true Christians are baptized by being fully dipped, or immersed, in water.',
      scriptures: ['Mark 1:9, 10']
    },
    {
      id: 'worship-lff23-dedication', topic: 'worship', src: 'lff-23',
      stem: 'What does baptism show, according to lesson 23 of Enjoy Life Forever!?',
      options: [
        'That the person has been chosen by God for life in heaven with Christ.',
        'That the person has dedicated himself to Jehovah in a private prayer, promising to serve him forever and to do his will.',
        'That the person has already dedicated himself to Jehovah in a private prayer.',
        'That the congregation has voted to accept the person as one of its members.',
        'That the person has finished the Bible course and knows every doctrine.'
      ],
      answer: 2,
      why: 'Lesson 23 of Enjoy Life Forever! says that by getting baptized a person shows he has dedicated himself to Jehovah. Before baptism, in a private prayer, he tells Jehovah that he wants to serve Him forever, promises to worship only Jehovah and to make God’s will the most important thing in his life, and chooses to “disown himself and . . . keep following” Jesus (Matthew 16:24).',
      scriptures: ['Matthew 16:24']
    },
    {
      id: 'worship-lff23-progress', topic: 'worship', src: 'lff-23',
      stem: 'How can a person progress toward baptism, according to lesson 23 of Enjoy Life Forever!?',
      options: [
        'By learning about Jehovah and building faith, so that love grows and he lives worthily of Jehovah in order to please him fully.',
        'By learning about Jehovah, building faith in him, and living worthily of him.',
        'By attending a set number of meetings until the elders announce his readiness.',
        'By memorising the answers to all the review questions in the whole course.',
        'By preaching for a full year before he can be considered for baptism at all.'
      ],
      answer: 1,
      why: 'Lesson 23 of Enjoy Life Forever! says a person can prepare for baptism by learning about Jehovah and building faith in him (Hebrews 11:6). As knowledge and faith grow, so will love for Jehovah, and the person will want to preach about him and live by his standards (2 Timothy 4:2; 1 John 5:3). Once he is living “worthily of Jehovah in order to please him fully,” he may decide to dedicate his life to God and get baptized (Colossians 1:9, 10).',
      scriptures: ['Hebrews 11:6', '1 John 5:3', 'Colossians 1:9, 10']
    },
    {
      id: 'bible-qfr-moses-allowed', topic: 'bible', src: 'q-moses-allowed',
      stem: 'Why does the New World Translation say Moses was “no more allowed” rather than “no longer able” to lead Israel?',
      options: [
        'Because the Hebrew word can mean only “able,” and the translators made a mistake.',
        'Because Moses had sinned by striking the rock, which removed his physical strength.',
        'Because Moses was still strong at 120, so he stopped leading Israel because Jehovah did not allow it, not because of infirmity.',
        'Because Moses was still strong at 120; Jehovah simply did not allow him to lead.',
        'Because Moses had become too weak at 120 to carry out the work of leading.'
      ],
      answer: 3,
      why: 'The October 1, 2006 Questions From Readers notes that some translations suggest Moses was infirm at the end of his life, but Deuteronomy 34:7 shows otherwise: “Moses was a hundred and twenty years old at his death. His eye had not grown dim, and his vital strength had not fled.” He was physically able to lead, but it was not Jehovah’s will for him to continue, as Moses went on to say: “Jehovah has said to me, ‘You will not cross this Jordan’” (Deuteronomy 31:2), apparently reiterating what had been decreed at the waters of Meribah (Numbers 20:9-12).',
      scriptures: ['Deuteronomy 31:2', 'Deuteronomy 34:7', 'Numbers 20:9-12']
    },
    {
      id: 'bible-qfr-moses-three-periods', topic: 'bible', src: 'q-moses-allowed',
      stem: 'How does the October 1, 2006 Questions From Readers divide Moses’ 120 years?',
      options: [
        'Thirty years in Egypt, thirty in Midian, and sixty leading the nation.',
        'Forty years in Egypt, forty years in Midian, and forty years guiding and governing the Israelites.',
        'Forty years in Egypt, forty in Midian, and forty years leading the nation of Israel.',
        'Forty years in Egypt, twenty years in Midian, and sixty years leading Israel.',
        'Eighty years in Egypt and forty years leading Israel through the wilderness.'
      ],
      answer: 2,
      why: 'The October 1, 2006 Questions From Readers says Moses’ long life can be divided into three periods. For 40 years he lived in Egypt, where he was “instructed in all the wisdom of the Egyptians” and was “powerful in his words and deeds” (Acts 7:20-22). For another 40 years he resided in Midian, where he cultivated the spiritual qualities needed to lead Jehovah’s people. Finally, for 40 years he guided and governed the Israelites, until Jehovah decided that Joshua would lead the nation across the Jordan (Deuteronomy 31:3).',
      scriptures: ['Acts 7:20-22', 'Deuteronomy 31:3']
    },
    {
      id: 'bible-qfr-david-captives', topic: 'bible', src: 'q-david-captives',
      stem: 'Did David treat his Ammonite captives savagely, according to the February 15, 2005 Questions From Readers?',
      options: [
        'No, he consigned them to forced labour, as victorious kings commonly did in his day.',
        'Yes, he had them sawn apart and burned in the brickkiln of the captured city.',
        'Yes, he copied the brutal war customs of the Ammonites against their enemies.',
        'No, he released them all unharmed, since the Law forbade taking captives.',
        'No, he merely consigned the Ammonite captives to forced labour, which was standard practice for victorious kings of that time.'
      ],
      answer: 0,
      why: 'The February 15, 2005 Questions From Readers answers no: David merely consigned the Ammonite captives to forced labour. His actions have been misunderstood because of the way some translations render 2 Samuel 12:31 and 1 Chronicles 20:3. The New World Translation reads that he “brought out that he might put them at sawing stones and at sharp instruments of iron and at axes of iron, and he made them serve at brickmaking.”',
      scriptures: ['2 Samuel 12:31', '1 Chronicles 20:3']
    },
    {
      id: 'bible-qfr-david-translation', topic: 'bible', src: 'q-david-captives',
      stem: 'Why do some translations make David appear cruel at 2 Samuel 12:31, according to the February 15, 2005 Questions From Readers?',
      options: [
        'A difference of one letter in the Hebrew allows “he put them into the saw.”',
        'The Hebrew text is missing at that point, so translators had to guess.',
        'The verse was deliberately changed by copyists who opposed David’s rule.',
        'The Ammonites recorded their own account, which the translators followed.',
        'A difference of one letter in the Hebrew allows “he put them into the saw” or “he cut them in pieces.”'
      ],
      answer: 0,
      why: 'The February 15, 2005 Questions From Readers explains that by a difference of one letter the Hebrew text can read “he put them into the saw” or “he cut (sawed) them in pieces.” Moreover, the word for “brick kiln” can also mean “brick mold,” and such a mold would be too narrow for anyone to pass through. That is why modern translations such as the New English Translation render 2 Samuel 12:31 to make it clear that David made the captives do hard labour.',
      scriptures: ['2 Samuel 12:31']
    },
    {
      id: 'spirit-lff24-angels', topic: 'spirit', src: 'lff-24',
      stem: 'Who are the angels, according to lesson 24 of Enjoy Life Forever!?',
      options: [
        'A single class of beings who all look alike and act together without variety.',
        'Powerful creatures made after the earth, who rule over the nations of mankind.',
        'Invisible spirits whom Jehovah created before he made the earth, millions in number and each one unique, who obey his voice.',
        'Invisible spirits created before the earth, millions of them, each one unique and obedient.',
        'Departed humans who now live in heaven and watch over the living people.'
      ],
      answer: 3,
      why: 'Lesson 24 of Enjoy Life Forever! says Jehovah created angels before he made the earth, and like him they are invisible spirits who live in heaven (Hebrews 1:14). There are millions of angels and each one is unique (Revelation 5:11), and they “carry out [Jehovah’s] word, obeying his voice” (Psalm 103:20). In ancient times God sometimes sent them to deliver messages and to rescue his people; today they guide Christians to people who want to learn about God.',
      scriptures: ['Hebrews 1:14', 'Revelation 5:11', 'Psalm 103:20']
    },
    {
      id: 'spirit-lff24-satan-demons', topic: 'spirit', src: 'lff-24',
      stem: 'Who are Satan and his demons, according to lesson 24 of Enjoy Life Forever!?',
      options: [
        'Servants of God who test humans but remain loyal to Jehovah in every way.',
        'Rebellious angels who joined Satan, were expelled from heaven to the earth, and will be destroyed, as Revelation 12 foretells.',
        'Rebellious angels who were expelled from heaven to the earth and will be destroyed.',
        'Departed wicked humans who return to trouble the living as ghosts and spirits.',
        'Angels who were created evil from the beginning and never served God at all.'
      ],
      answer: 2,
      why: 'Lesson 24 of Enjoy Life Forever! says some angels did not remain faithful. The first to rebel is “the one called Devil and Satan, who is misleading the entire inhabited earth” (Revelation 12:9). Satan wanted to rule over others, so he influenced the first humans and later other angels to join his rebellion; those rebellious angels are called demons, and Jehovah had them expelled from heaven to the earth, where they await destruction (Revelation 12:9 and Revelation 12:12).',
      scriptures: ['Revelation 12:9', 'Revelation 12:12']
    },
    {
      id: 'worship-lff24-spiritism', topic: 'worship', src: 'lff-24',
      stem: 'How do Satan and the demons try to mislead people, according to lesson 24 of Enjoy Life Forever!?',
      options: [
        'Through astronomy, which studies the stars and planets to understand the universe.',
        'Through traditional medicine, which uses herbs gathered from the forest nearby.',
        'Through learning foreign languages, which some believed the demons invented.',
        'Through spiritism, which includes astrologers, fortune-tellers, psychics and witch doctors, and which Jehovah forbids.',
        'Through spiritism, which includes consulting mediums, fortune-tellers and astrologers.'
      ],
      answer: 4,
      why: 'Lesson 24 of Enjoy Life Forever! says Satan and the demons mislead many through demonism, or spiritism, the bad practice of trying to communicate with spirits. Some consult astrologers, fortune-tellers, psychics and witch doctors, or seek treatment that involves spiritism, and people are tricked into believing they can speak to the dead. Jehovah warns, “Do not turn to the spirit mediums, and do not consult fortune-tellers” (Leviticus 19:31), to protect us from God’s enemies.',
      scriptures: ['Leviticus 19:31']
    },
    {
      id: 'spirit-lff24-michael', topic: 'spirit', src: 'lff-24',
      stem: 'Who is Michael, according to lesson 24 of Enjoy Life Forever!?',
      options: [
        'The first angel created, who leads the faithful angels loyally in every battle.',
        'The name of the angel who spoke to Moses at the burning bush in the wilderness.',
        'Michael, which is another name for Jesus, directs the faithful angels and is more powerful than Satan and his demons.',
        'Another name for Jesus, whose faithful angels are more powerful than the demons.',
        'An angel who rules in heaven instead of Jesus during the last days of this system.'
      ],
      answer: 3,
      why: 'Lesson 24 of Enjoy Life Forever! says the demons are ruled by Satan, but the faithful angels are directed by the archangel Michael, which is another name for Jesus. Revelation 12:7-9 shows Michael and his angels waging war on the dragon and his angels, so the faithful angels are stronger. Lesson 24 of Enjoy Life Forever! adds that we can win the fight against Satan and his demons, for James 4:7 says, “Oppose the Devil, and he will flee from you.”',
      scriptures: ['Revelation 12:7-9', 'James 4:7']
    },
    {
      id: 'kingdom-lff25-original-purpose', topic: 'kingdom', src: 'lff-25',
      stem: 'What was Jehovah’s original purpose for humans, according to lesson 25 of Enjoy Life Forever!?',
      options: [
        'For obedient humans to have children, make the whole earth a paradise, care for the animals and live forever.',
        'For people to fill the earth, make it a paradise and live forever in perfect health.',
        'For people to build cities and rule over one another in peace and good order.',
        'For Adam and Eve to live in Eden for a time and then go to heaven above.',
        'For humans to multiply and spread out, without any real hope of living forever.'
      ],
      answer: 1,
      why: 'Lesson 25 of Enjoy Life Forever! says Jehovah placed the first humans in the garden of Eden and told them, “Be fruitful and become many, fill the earth and subdue it” (Genesis 1:28). He wanted them to have children, to make the whole earth a paradise and to take care of the animals, and his purpose was for all people to enjoy perfect health and live forever.',
      scriptures: ['Genesis 1:28']
    },
    {
      id: 'kingdom-lff25-purpose-unchanged', topic: 'kingdom', src: 'lff-25',
      stem: 'How do we know that Jehovah’s purpose for humans has not changed, according to lesson 25?',
      options: [
        'Because the prophets said that Eden would be rebuilt in the same place.',
        'Because his purpose changed after the Flood, when he made a new covenant.',
        'Because he declares the end from the beginning, and his word will not return to him without accomplishing what he pleases.',
        'Because his word will not return to him without accomplishing what he pleases.',
        'Because he has promised to restore the earth only for those now living.'
      ],
      answer: 3,
      why: 'Lesson 25 of Enjoy Life Forever! says that although things did not work out as first intended, God’s purpose has not changed (Isaiah 46:10, 11). He still wants obedient humans to live forever in perfect conditions (Revelation 21:3, 4), and it has the student read Psalm 37:11, 29 and Isaiah 55:11, where Jehovah says his word “will not return to me without results, but it will certainly accomplish whatever is my delight.”',
      scriptures: ['Isaiah 46:10, 11', 'Psalm 37:11, 29', 'Isaiah 55:11']
    },
    {
      id: 'worship-lff25-spiritual-need', topic: 'worship', src: 'lff-25',
      stem: 'How can we enjoy a meaningful life now, according to lesson 25 of Enjoy Life Forever!?',
      options: [
        'By satisfying our spiritual need through a close friendship with Jehovah.',
        'By meeting our need for food, shelter and security before anything else.',
        'By becoming independent, so that we do not need to rely on anyone at all.',
        'By building strong friendships with people who share our interests and goals.',
        'By satisfying the “spiritual need” Jehovah gave us, so that we enjoy a close friendship with him and our life has real meaning.'
      ],
      answer: 0,
      why: 'Lesson 25 of Enjoy Life Forever! says Jehovah created us with a “spiritual need,” a desire to know and worship him (Matthew 5:3-6). He wants us to have a close friendship with him, “to walk in all his ways, to love him,” and to serve him “with all [our] heart” (Deuteronomy 10:12; Psalm 25:14). When we do so we can be truly happy even though we have problems, for worshipping Jehovah gives life real meaning and purpose.',
      scriptures: ['Matthew 5:3-6', 'Deuteronomy 10:12', 'Psalm 25:14']
    },
    {
      id: 'worship-lff25-whole-duty', topic: 'worship', src: 'lff-25',
      stem: 'Because Jehovah has done so much for us, what are we obligated to do, according to lesson 25?',
      options: [
        'To fear God and keep his commandments, which is the whole obligation of man, as the wise writer said.',
        'To fear God and keep his commandments, which is the whole obligation of man.',
        'To enjoy as many pleasures as possible while a person is still young and strong.',
        'To leave a name behind by building monuments that will outlast us all.',
        'To gain as much knowledge as possible, since knowledge alone satisfies us.'
      ],
      answer: 1,
      why: 'Lesson 25 of Enjoy Life Forever! has the student read Ecclesiastes 12:13 and ask what we are obligated to do because Jehovah has done so much for us. That verse answers: “Fear the true God and keep his commandments, for this is the whole obligation of man,” and Lesson 25 of Enjoy Life Forever! also uses Ecclesiastes 3:11 to show that God put eternity in the human heart.',
      scriptures: ['Ecclesiastes 12:13', 'Ecclesiastes 3:11']
    },
    {
      id: 'living-lff26-satan-lie', topic: 'living', src: 'lff-26',
      stem: 'How did Satan introduce evil into the world, according to lesson 26 of Enjoy Life Forever!?',
      options: [
        'He told Eve that God had created her to live forever in heaven above with him.',
        'He told Eve that the tree was poisonous and would kill her husband Adam quickly.',
        'He made Eve think Jehovah was withholding something good and told her she would not die at all, so the Bible calls him a liar.',
        'He told Eve that she would not die and implied that God was holding back good.',
        'He told Eve that she would die that very day if she ate the forbidden fruit.'
      ],
      answer: 3,
      why: 'Lesson 26 of Enjoy Life Forever! says Satan rebelled against God and wanted to rule over others, so he influenced the first humans to join him by telling Eve a lie (Genesis 3:1-5). He made her think Jehovah was wrongly withholding something good, and he implied that humans would be happier without obeying God. He told the first lie by saying that she would not die, so the Bible calls him “a liar and the father of the lie” (John 8:44).',
      scriptures: ['Genesis 3:1-5', 'John 8:44']
    },
    {
      id: 'bible-lff26-sin-spread', topic: 'bible', src: 'lff-26',
      stem: 'How has Adam and Eve’s decision affected us, according to lesson 26 of Enjoy Life Forever!?',
      options: [
        'Through one man sin entered into the world and death through sin, and so death spread to all men, as Romans 5:12 says.',
        'Through one man sin entered into the world and death spread to all men.',
        'Through many generations of disobedience the human race gradually weakened.',
        'Through the Flood, which destroyed all wicked people and left a curse.',
        'Through the rebellion of the angels, who corrupted the human bloodline.'
      ],
      answer: 1,
      why: 'Lesson 26 of Enjoy Life Forever! says that when Adam and Eve sinned they became imperfect and passed imperfection on to all their descendants. It quotes Romans 5:12: “Through one man sin entered into the world and death through sin, and so death spread to all men.” Lesson 26 of Enjoy Life Forever! adds that we suffer for various reasons: sometimes because of our own bad decisions, sometimes because of other people’s, and sometimes because we are in the wrong place at the wrong time (Ecclesiastes 9:11).',
      scriptures: ['Romans 5:12', 'Ecclesiastes 9:11']
    },
    {
      id: 'bible-lff26-responsibility', topic: 'bible', src: 'lff-26',
      stem: 'Is God responsible for the evil and suffering in the world, according to lesson 26?',
      options: [
        'No, since suffering is simply an accident of nature with no cause at all.',
        'No, for God is never the source of evil and the whole world lies in the power of the wicked one.',
        'No, for God is not the source of evil, and the whole world lies in the power of the wicked one.',
        'Yes, since God controls everything that happens on the earth today without exception.',
        'Yes, since he allows suffering and could stop it at any moment he chooses.'
      ],
      answer: 2,
      why: 'Lesson 26 of Enjoy Life Forever! asks whether God controls the whole world and has the student read James 1:13 and 1 John 5:19. James says that God is not trying anyone with evil and is never the source of evil, and John says that “the whole world is lying in the power of the wicked one.” So Satan and the first humans are mainly responsible for the evil in the world, and Ecclesiastes 8:9 shows what human rule without Jehovah has produced.',
      scriptures: ['James 1:13', '1 John 5:19', 'Ecclesiastes 8:9']
    },
    {
      id: 'bible-lff26-cares', topic: 'bible', src: 'lff-26',
      stem: 'How does Jehovah feel about our suffering, according to lesson 26 of Enjoy Life Forever!?',
      options: [
        'He notices our suffering and cares deeply about it, and he will soon undo it completely.',
        'He is indifferent to it, since he has a higher purpose to fulfil first.',
        'He feels it but cannot end it until humans have tried every form of rule.',
        'He sends angels to comfort the faithful, but he himself takes no notice.',
        'He notices our suffering and cares about it, and he will soon undo its effects, which will also vindicate his name.'
      ],
      answer: 0,
      why: 'Lesson 26 of Enjoy Life Forever! has the student read Psalm 31:7 and 1 Peter 5:7 on how Jehovah notices and cares about our suffering, and Isaiah 65:17 and Revelation 21:3, 4 on how he will end it. It also notes that when Satan told the first lie he slandered Jehovah, damaging his reputation as a fair and loving Ruler, so when Jehovah undoes human suffering he will vindicate himself and prove that his rulership is best (Matthew 6:9, 10).',
      scriptures: ['Psalm 31:7', '1 Peter 5:7', 'Revelation 21:3, 4', 'Matthew 6:9, 10']
    },
    {
      id: 'bible-qfr-samson-nazirite', topic: 'bible', src: 'q-samson-nazirite',
      stem: 'How could Samson touch dead bodies and still remain a Nazirite, according to the January 15, 2005 Questions From Readers?',
      options: [
        'He took the usual Nazirite vow for thirty days, which he later renewed.',
        'He was not really a Nazirite, since the account uses the word loosely.',
        'He broke his vow when he touched a corpse and had to begin the period again.',
        'He was a Nazirite by divine appointment for life, not by a vow, so the rule about dead bodies did not apply to him.',
        'He was a Nazirite by divine appointment for life, not by any voluntary vow.'
      ],
      answer: 4,
      why: 'The January 15, 2005 Questions From Readers explains that a voluntary Nazirite was told, “All the days of his keeping separate to Jehovah he may not come toward any dead soul,” and if defiled accidentally he had to purify himself and start the period over (Numbers 6:6-12). Samson was different: Jehovah’s angel told his mother that “a Nazirite of God is what the child will become on leaving the belly” (Judges 13:5). He took no vow; he was a Nazirite by divine appointment for life, so the restriction about a corpse could not apply to him.',
      scriptures: ['Numbers 6:6-12', 'Judges 13:5']
    },
    {
      id: 'bible-qfr-three-nazirites', topic: 'bible', src: 'q-samson-nazirite',
      stem: 'Which three lifelong Nazirites does the January 15, 2005 Questions From Readers mention, and what was each told?',
      options: [
        'Samson, Samuel and John the Baptizer, each with a lifelong restriction from God.',
        'Samson, Samuel and Elijah, who were all Nazirites from the day of their birth.',
        'Samson, Saul and David, who were set apart by God to lead Israel in its wars.',
        'Samson, John the Baptizer and Jesus, who were all lifelong Nazirites of God.',
        'Samson, Samuel and John the Baptizer, each with a lifelong restriction such as uncut hair, no razor, or no wine and strong drink.'
      ],
      answer: 0,
      why: 'The January 15, 2005 Questions From Readers names Samson, Samuel and John the Baptizer as the three lifelong Nazirites. Samson was required not to cut the hair of his head; Hannah vowed that “no razor will come upon his head” for Samuel (1 Samuel 1:11); and of John the angel said, “He must drink no wine and strong drink at all” (Luke 1:15). None of the three was commanded not to come near a dead soul.',
      scriptures: ['1 Samuel 1:11', 'Luke 1:15']
    },
    {
      id: 'bible-qfr-lion-simile', topic: 'bible', src: 'q-samson-nazirite',
      stem: 'What does the comparison at Judges 14:6 mean, according to the January 15, 2005 Questions From Readers?',
      options: [
        'It shows that tearing young goats apart was a common practice in his day.',
        'It indicates that Samson actually killed a goat before he killed the lion.',
        'It proves that Samson had unusual strength even before God’s spirit came.',
        'It is a simile showing that with Jehovah’s help a powerful lion was no more ferocious to Samson than a kid would be to others.',
        'It is a comparison showing that a lion was no match for Samson with God’s help.'
      ],
      answer: 4,
      why: 'The January 15, 2005 Questions From Readers says there is no evidence that tearing young goats apart was common in the days of the Judges. Judges 14:6 says Samson tore the lion in two “just as someone tears a male kid in two, and there was nothing at all in his hand,” and this is likely an illustration. Whether he tore apart the lion’s jaws or tore it limb from limb, the point of the simile is that Jehovah’s spirit empowered him for a task requiring extraordinary strength.',
      scriptures: ['Judges 14:6']
    },
    {
      id: 'bible-qfr-saul-question', topic: 'bible', src: 'q-saul-david',
      stem: 'Why did Saul ask David, “Whose son are you, boy?” according to the August 1, 2007 Questions From Readers?',
      options: [
        'Saul was testing David’s memory, since he suspected him of being a spy.',
        'Having seen David in a new light, Saul wanted to know what kind of man had raised such a boy.',
        'Saul wanted to know David’s background, not who he was, since he knew him.',
        'Saul had forgotten David entirely, since their first meeting was very brief.',
        'Saul doubted that David was an Israelite and wanted proof of his tribe.'
      ],
      answer: 2,
      why: 'The August 1, 2007 Questions From Readers rejects the idea that Saul forgot David, since 1 Samuel 16:18-23 shows that Saul had specifically sent for him, came to love him and made him his armour-bearer. Having seen David in a completely new light as a man of great faith and courage, Saul wanted to know what kind of man had raised such a boy, and he may have had in mind adding David’s father Jesse or other family members to the army.',
      scriptures: ['1 Samuel 16:18-23']
    },
    {
      id: 'bible-qfr-septuagint', topic: 'bible', src: 'q-saul-david',
      stem: 'What does the August 1, 2007 Questions From Readers say about the verses some Septuagint copies omit?',
      options: [
        'The verses are missing from every ancient manuscript of the Hebrew text.',
        'The verses were added by a later writer who wanted to praise David greatly.',
        'The Septuagint is the only reliable witness to the Hebrew text available today.',
        'Some copies of the Septuagint lack these verses, but the passages appear in other authoritative Hebrew manuscripts.',
        'Some Septuagint copies lack them, but other Hebrew manuscripts contain them.'
      ],
      answer: 4,
      why: 'The August 1, 2007 Questions From Readers notes that some scholars treat 1 Samuel 17:12-31 and 17:55–18:5 as later additions because those verses are not found in certain copies of the Greek Septuagint. It says it is unwise to draw such a conclusion from those copies alone, since the passages appear in other authoritative manuscripts of the Hebrew Scriptures, and it refers the reader to Insight on the Scriptures for the authenticity of the omitted passages.',
      scriptures: ['1 Samuel 17:12-31']
    },
    {
      id: 'jesus-lff27-ransom', topic: 'jesus', src: 'lff-27',
      stem: 'What is a ransom, as lesson 27 of Enjoy Life Forever! explains it?',
      options: [
        'The value of the perfect life that Adam lost in Eden, which is now restored to all people without any requirement.',
        'A gift that God gives to everyone who attends a Christian meeting faithfully.',
        'The price paid to release someone, which Jesus paid with his perfect human life.',
        'A payment that a person makes to God in order to earn forgiveness for his sins.',
        'A sacrifice that covers only the sins that a person commits before his baptism.'
      ],
      answer: 2,
      why: 'Lesson 27 of Enjoy Life Forever! says that a ransom is the price paid to release someone, and that the price Jesus paid was the value of his perfect human life (Matthew 20:28). Because we sin, suffer, and die through the disobedience of the first human couple, Jehovah provided a way for us to be delivered from the curse of sin and death by means of his Son.',
      scriptures: ['Matthew 20:28']
    },
    {
      id: 'jesus-lff27-corresponding', topic: 'jesus', src: 'lff-27',
      stem: 'Why is Jesus’ sacrifice called “a corresponding ransom”?',
      options: [
        'He gave up his life gradually over three years of preaching rather than at once.',
        'He was a perfect man who obeyed God, matching the perfect man Adam who had sinned.',
        'He paid the ransom with the value of the temple treasures rather than his life.',
        'He was an angel who took human form temporarily in order to suffer and to die.',
        'Adam, a perfect man, put humans on a path to sin and death; Jesus, also perfect, put them on a path to life.'
      ],
      answer: 1,
      why: 'Lesson 27 of Enjoy Life Forever! draws the comparison: Adam was a perfect man who disobeyed God and put humans on a path to sin and death, while Jesus was a perfect man who obeyed God and put humans on a path to perfection and eternal life. That is why the Bible speaks of his perfect human life as a corresponding ransom (Romans 5:12).',
      scriptures: ['Romans 5:12']
    },
    {
      id: 'jesus-lff27-faith-everlasting', topic: 'jesus', src: 'lff-27',
      stem: 'According to John 3:16, what does faith in Jesus make possible?',
      options: [
        'Being freed from all sickness immediately after a person is baptized as a disciple.',
        'Receiving a perfect human body at the moment of death and waking up in Eden.',
        'Having one’s sins forgiven only until the next serious mistake, after which the gift is withdrawn permanently.',
        'Living forever in heaven as a spirit creature alongside the angels of God.',
        'Not being destroyed but having everlasting life, thanks to what Jesus did for us.'
      ],
      answer: 4,
      why: 'Lesson 27 of Enjoy Life Forever! quotes John 3:16, where Jehovah sent Jesus so that everyone exercising faith in him “might not be destroyed but have everlasting life.” Because of what Jesus did, Jehovah will soon undo all the bad things caused by Adam’s disobedience, and those who exercise faith will have the opportunity to enjoy life forever on a paradise earth (Isaiah 65:21-23).',
      scriptures: ['John 3:16', 'Isaiah 65:21-23']
    },
    {
      id: 'worship-lff27-benefit-now', topic: 'worship', src: 'lff-27',
      stem: 'How can we benefit from Jesus’ death right now, today?',
      options: [
        'By being forgiven of our sins and enjoying a close friendship with God when we repent.',
        'By earning a place among the 144,000 through our diligent preaching activity.',
        'By being spared from all trials and hardships during the last days of this system.',
        'By being released from every obligation to keep God’s commandments from the day of our baptism onward.',
        'By receiving health and wealth as a reward for our faithfulness in his service.'
      ],
      answer: 0,
      why: 'Lesson 27 of Enjoy Life Forever! explains that because we are sinners we do many things that displease Jehovah, but if we are truly sorry, ask forgiveness through Jesus Christ, and do our best not to repeat those mistakes, we can enjoy a close bond of friendship with God (1 John 2:1). It also quotes 1 Peter 3:18: Christ died once for all time for sins, a righteous person for unrighteous ones, in order to lead us to God.',
      scriptures: ['1 John 2:1', '1 Peter 3:18']
    },
    {
      id: 'bible-lff27-adam-lost', topic: 'bible', src: 'lff-27',
      stem: 'What did Adam lose that Jesus’ sacrifice opens the way for us to regain?',
      options: [
        'Everlasting life on earth, along with all that Adam and Eve lost by their disobedience.',
        'A perfect marriage arrangement that will be restored only during the Thousand Year Reign.',
        'The right to rule over the earth as God’s representative, which was transferred to the angels after the Flood.',
        'A position as a spirit son of God, seated beside Jesus in the heavenly kingdom.',
        'The privilege of naming the animals and of tending the garden that God had planted.'
      ],
      answer: 0,
      why: 'Lesson 27 of Enjoy Life Forever! says that when Jesus willingly surrendered his right to everlasting life on earth, he opened the way for us to regain all that Adam and Eve had lost. Because of Adam’s disobedience we sin, suffer, and die (Romans 5:12), but Jehovah has provided a way for us to be delivered from the curse of sin and death by means of his Son.',
      scriptures: ['Romans 5:12']
    },
    {
      id: 'worship-lff28-memorial-name', topic: 'worship', src: 'lff-28',
      stem: 'What name does the Bible give the observance that Jesus instituted the night before he died?',
      options: [
        'The Love Feast, also known as the Supper of the Lamb and of his bride, the congregation.',
        'The Lord’s Evening Meal, also known as the Memorial of Christ’s death, which he instituted.',
        'The Festival of Unleavened Bread, also known as the Passover of Christians.',
        'The Covenant Meal, also known as the Marriage Supper of the Lamb of God.',
        'The Great Assembly, also known as the annual Feast of Tabernacles that Christians keep together.'
      ],
      answer: 1,
      why: 'Lesson 28 of Enjoy Life Forever! notes that the evening before he died, Jesus told his followers about a special observance that the Bible calls “the Lord’s Evening Meal,” also known as the Memorial of Christ’s death (1 Corinthians 11:20). He instituted it so that his apostles, and all true Christians after them, would remember that he gave his life for us, and he commanded: “Keep doing this in remembrance of me” (Luke 22:19).',
      scriptures: ['1 Corinthians 11:20', 'Luke 22:19']
    },
    {
      id: 'worship-lff28-once-year', topic: 'worship', src: 'lff-28',
      stem: 'How often do Jehovah’s Witnesses observe the Memorial of Christ’s death?',
      options: [
        'Three times a year, at the festivals that Israel kept in Jerusalem each year.',
        'Every day, since each meal that a Christian eats is said to be a remembrance of Jesus and his sacrifice.',
        'Every week, usually on the first day of the week, as the early disciples did.',
        'Once a year, on the anniversary of his death, in the way that he commanded his disciples.',
        'Once a month, at the time of the new moon, following the pattern of Israel.'
      ],
      answer: 3,
      why: 'Lesson 28 of Enjoy Life Forever! states that Jesus intended for his disciples to observe the Lord’s Evening Meal once a year on the anniversary of his death, and that Jehovah’s Witnesses meet together yearly to remember Christ’s death in the way that he commanded (Luke 22:19).',
      scriptures: ['Luke 22:19']
    },
    {
      id: 'worship-lff28-emblems', topic: 'worship', src: 'lff-28',
      stem: 'What do the bread and the wine at the Memorial represent?',
      options: [
        'The two greatest commandments, which sum up the Law and the Prophets for Christians.',
        'His teachings, which nourish his disciples, and the new covenant that he made.',
        'His perfect human body that he sacrificed, and his blood that was poured out.',
        'The manna that Israel ate in the wilderness and the water from the rock.',
        'The unity of the congregation and the love that its members show one another.'
      ],
      answer: 2,
      why: 'Lesson 28 of Enjoy Life Forever! explains that the bread and the wine are emblems: the bread represents Jesus’ perfect human body that he sacrificed for us, and the wine represents his blood. Lesson 28 of Enjoy Life Forever! directs readers to the account of the first observance of the Lord’s Evening Meal (see Luke 22:19, 20).',
      scriptures: ['Luke 22:19']
    },
    {
      id: 'jesus-lff28-exercise-faith', topic: 'jesus', src: 'lff-28',
      stem: 'What does it mean to exercise faith in Jesus?',
      options: [
        'Teaching others about Jesus while leaving one’s own habits and speech unchanged.',
        'Trusting that God will forgive every sin automatically, so that no repentance or change of conduct is ever needed.',
        'Attending the Memorial each year and otherwise living as one chooses to live.',
        'More than simply believing: showing faith by the choices we make and the things we do.',
        'Agreeing that Jesus lived and died, without any need to change one’s conduct.'
      ],
      answer: 3,
      why: 'Lesson 28 of Enjoy Life Forever! says that exercising faith means more than just believing in Jesus; we also need to show our faith by the choices we make and the things we do (James 2:17). When we show our faith by what we do and what we say, we strengthen our friendship with Jesus and his Father, Jehovah (John 14:21).',
      scriptures: ['James 2:17', 'John 14:21']
    },
    {
      id: 'living-lff28-imitate', topic: 'living', src: 'lff-28',
      stem: 'How can we imitate Jesus as a way of showing gratitude for his sacrifice?',
      options: [
        'By keeping to ourselves and focusing on our own spiritual needs above all else.',
        'By following the traditions that our family has kept for many generations.',
        'By traveling to distant lands to see the places where Jesus lived, taught his disciples, and performed miracles.',
        'By living a quiet life and avoiding contact with people who do not share our faith.',
        'By loving God’s Word, preaching the good news, and helping other people wherever we can.'
      ],
      answer: 4,
      why: 'Lesson 28 of Enjoy Life Forever! says that another way to show our appreciation is by imitating Jesus. It highlights three examples from the Gospels: Jesus loved God’s Word, he preached the good news, and he helped others. Lesson 28 of Enjoy Life Forever! directs readers to 1 Peter 2:21, which says that Christ left us a model so that we should follow his steps closely.',
      scriptures: ['1 Peter 2:21']
    },
    {
      id: 'bible-lff29-dead-know-nothing', topic: 'bible', src: 'lff-29',
      stem: 'What does the Bible teach about the condition of the dead?',
      options: [
        'They live on in an immortal soul that leaves the body at the moment of death and never ceases to exist.',
        'They remain conscious in an invisible realm where they watch over the living.',
        'They know nothing at all; death is like a sleep in which no one feels anything.',
        'They are conscious of reward or punishment immediately after they die.',
        'They sleep until the Judgment Day, when they are awakened to be judged.'
      ],
      answer: 2,
      why: 'Lesson 29 of Enjoy Life Forever! says that Jesus compared death to a deep sleep, since a person in a deep sleep is not aware of what is happening around him. After someone dies, he does not feel pain or loneliness, for “the dead know nothing at all” (Ecclesiastes 9:5). Lesson 29 of Enjoy Life Forever! also points to Ecclesiastes 3:20 and to Jesus’ words about Lazarus in John 11:11-14.',
      scriptures: ['Ecclesiastes 9:5', 'Ecclesiastes 3:20', 'John 11:11-14']
    },
    {
      id: 'living-lff29-no-immortal-soul', topic: 'living', src: 'lff-29',
      stem: 'Does the Bible teach that an immortal soul lives on after death?',
      options: [
        'Yes; only the souls of the wicked remain conscious after death, and they suffer.',
        'No; the dead are unconscious, so no one suffers after death and they cannot harm us.',
        'Yes; every soul goes either to heaven or to a place of fiery torment at death.',
        'No; but the souls of the faithful are kept awake in heaven until the resurrection.',
        'Yes; the soul survives the body, though it must be helped by prayers and offerings made by the living on its behalf.'
      ],
      answer: 1,
      why: 'Lesson 29 of Enjoy Life Forever! says that, contrary to what some religions claim, the Bible does not teach that a person has an immortal soul that lives on after death. Thus no one suffers after death, and since the dead are not aware of anything they cannot harm us. Lesson 29 of Enjoy Life Forever! supports this with Romans 6:7, which says that the one who has died has been acquitted from his sin, and with Deuteronomy 32:4 and 1 John 4:8, which show that Jehovah would never torment the dead.',
      scriptures: ['Romans 6:7', 'Deuteronomy 32:4']
    },
    {
      id: 'spirit-lff29-demons-pretend', topic: 'spirit', src: 'lff-29',
      stem: 'According to the Bible, who may be behind the claim that someone is speaking with the dead?',
      options: [
        'Demons who pretend to be people who have died, which is why God warns us.',
        'Angels who are permitted to carry messages between heaven and the earth.',
        'Departed ancestors, who watch over the family and can be asked to help it.',
        'A person’s own immortal soul, which continues to speak through another medium.',
        'The dead themselves, who are eager to pass on messages to their loved ones.'
      ],
      answer: 0,
      why: 'Lesson 29 of Enjoy Life Forever! says that some people claim they can communicate with the dead, but this is impossible because the dead “know nothing at all.” Those who think they are communicating with dead loved ones may actually be communicating with demons who pretend to be people who have died. Jehovah warns us about trying to communicate with the dead because contact with the demons will harm us (Deuteronomy 18:10-12).',
      scriptures: ['Deuteronomy 18:10-12']
    },
    {
      id: 'living-lff29-free-from-fear', topic: 'living', src: 'lff-29',
      stem: 'From what does the Bible’s truth about death set us free?',
      options: [
        'From any obligation to attend congregation meetings or to preach the good news.',
        'From grief, since a Christian is expected never to mourn for a loved one who died.',
        'From the hope of a resurrection, because the dead are said to be already aware of their reward in heaven.',
        'From the need to care for our health, since sickness will soon be removed forever.',
        'It frees us from fear of the dead and from customs that seek their help or worship them.'
      ],
      answer: 4,
      why: 'Lesson 29 of Enjoy Life Forever! says that knowing the truth about death frees us from fear of the dead, and that Bible truth also protects us from the belief that the dead must be appeased or even worshipped. It directs readers to Ecclesiastes 9:10 and to Isaiah 8:19 and Revelation 4:11, which show how Jehovah feels about a person who worships or seeks the help of someone who has died.',
      scriptures: ['Ecclesiastes 9:10', 'Isaiah 8:19', 'Revelation 4:11']
    },
    {
      id: 'bible-lff29-lazarus-sleep', topic: 'bible', src: 'lff-29',
      stem: 'How did Jesus describe the condition of his friend Lazarus?',
      options: [
        'He said Lazarus had been reborn as another person in a distant part of Israel.',
        'He said Lazarus had become an angel who could no longer be seen by his sisters.',
        'He said Lazarus was already in heaven, enjoying the reward that faithful men receive from God.',
        'He said Lazarus had fallen asleep, meaning that he would awaken him from death.',
        'He said Lazarus was suffering for his sins in a place of fiery torment.'
      ],
      answer: 3,
      why: 'Lesson 29 of Enjoy Life Forever! tells about the death of Lazarus, a close friend of Jesus, and asks readers to notice how Jesus referred to his condition in John 11:11-14. Jesus spoke of Lazarus as having fallen asleep, and Lesson 29 of Enjoy Life Forever! explains that this comparison shows death to be a sleep in which the dead are unaware of anything.',
      scriptures: ['John 11:11-14']
    },
    {
      id: 'life-lff30-job-hope', topic: 'life', src: 'lff-30',
      stem: 'What confidence did the faithful man Job express about dying?',
      options: [
        'That he would be reborn as one of his own children in a later generation.',
        'That the Grave would hold him forever, since a man who dies can never rise again at any time.',
        'That he would go straight to heaven and live there with the angels of God.',
        'That God would one day call him, and that he would answer him from the Grave.',
        'That his memory would fade away and no one would ever speak of him again.'
      ],
      answer: 3,
      why: 'Lesson 30 of Enjoy Life Forever! says that Jehovah longs to bring people who have died back to life, and that Job was confident God would not forget him when he died. Job said to God: “You will call, and I will answer you” (Job 14:13-15).',
      scriptures: ['Job 14:13-15']
    },
    {
      id: 'life-lff30-two-raised', topic: 'life', src: 'lff-30',
      stem: 'Which resurrections did Jesus perform besides raising Lazarus?',
      options: [
        'Two brothers from Bethany and a Roman army officer’s servant in Capernaum.',
        'A twelve-year-old girl and the only son of a widow in the town of Nain, both restored.',
        'A blind beggar and a man who had been unable to walk for thirty-eight years.',
        'A leper from Galilee and the young daughter of a Canaanite woman in Tyre.',
        'Three of the prophets of old, whom Jesus called out of their tombs during his ministry in Galilee.'
      ],
      answer: 1,
      why: 'Lesson 30 of Enjoy Life Forever! says that when Jesus was on earth, God gave him the power to resurrect people. Jesus raised a twelve-year-old girl and a widow’s son back to life (Mark 5:41, 42), and later he brought his friend Lazarus back after four days in the tomb (Luke 7:12-15).',
      scriptures: ['Luke 7:12-15']
    },
    {
      id: 'life-lff30-lazarus-four-days', topic: 'life', src: 'lff-30',
      stem: 'Why was the resurrection of Lazarus such strong proof that the dead can live again?',
      options: [
        'He had been dead only a few hours, so his family had not yet buried him.',
        'He was a priest in Jerusalem, and his resurrection was seen by the temple rulers.',
        'He had appeared to his sisters in a dream and told them that he would return.',
        'He was the first person in the Scriptures ever to be raised, which made the miracle unique.',
        'He had been dead and buried for four days, yet Jesus called him out alive.'
      ],
      answer: 4,
      why: 'Lesson 30 of Enjoy Life Forever! says that Lazarus had been dead and buried for four days, yet Jesus prayed to God and cried out toward the tomb: “Lazarus, come out!” and “the man who had been dead came out” alive (John 11:43). Lesson 30 of Enjoy Life Forever! adds that those whom Jesus resurrected had not gone to heaven (John 3:13).',
      scriptures: ['John 11:43', 'John 3:13']
    },
    {
      id: 'bible-lff30-acts-resurrection', topic: 'bible', src: 'lff-30',
      stem: 'What does the Bible promise at Acts 24:15?',
      options: [
        'That the dead will be raised in the same body and at the same age as before.',
        'That everyone who has died will be restored to life immediately after his funeral is over.',
        'That there is going to be a resurrection of both the righteous and the unrighteous.',
        'That only those who died faithful to God will be brought back to life.',
        'That the resurrection will take place at the end of the Thousand Year Reign.'
      ],
      answer: 2,
      why: 'Lesson 30 of Enjoy Life Forever! quotes the promise: “There is going to be a resurrection” (Acts 24:15). It explains that those whom Jesus resurrected in the past had not gone to heaven, and that Jesus will soon resurrect billions to enjoy life forever on a paradise earth (John 5:28).',
      scriptures: ['Acts 24:15', 'John 5:28']
    },
    {
      id: 'life-lff30-where-resurrected', topic: 'life', src: 'lff-30',
      stem: 'Where will the billions who are resurrected live?',
      options: [
        'On the earth, which will become a paradise where they can live forever in peace.',
        'In a renewed garden of Eden that only the faithful of ancient times may enter.',
        'On a new planet that God will create after the earth has passed away forever.',
        'In the graves where they now rest, which will be turned into pleasant dwelling places.',
        'In heaven, as spirit creatures who serve alongside the 144,000 kings and priests.'
      ],
      answer: 0,
      why: 'Lesson 30 of Enjoy Life Forever! points to Psalm 37:29 and asks where the billions who will be resurrected will live. The answer is the earth: those whom Jesus resurrected in the past were brought back to life right here on earth, and the Bible says that “all those in the memorial tombs” will be resurrected (John 5:28).',
      scriptures: ['Psalm 37:29', 'John 5:28']
    },
    {
      id: 'bible-lff30-memorial-tombs', topic: 'bible', src: 'lff-30',
      stem: 'What did Jesus mean by “all those in the memorial tombs”?',
      options: [
        'Only the people whose graves are marked with a stone bearing their name.',
        'Only those who died after Jesus opened the way to everlasting life for humans.',
        'Everyone whose body was buried in the land that God promised to Abraham.',
        'Those who were given a proper funeral and were mourned by their families and friends.',
        'Everyone in God’s memory, including those who may seem to be completely forgotten.'
      ],
      answer: 4,
      why: 'Lesson 30 of Enjoy Life Forever! quotes Jesus’ words in John 5:28 about “all those in the memorial tombs” hearing his voice and coming out. It explains that this includes even those who may seem to be forgotten but who are in God’s memory, and it pairs that promise with Acts 24:15.',
      scriptures: ['John 5:28', 'Acts 24:15']
    },
    {
      id: 'kingdom-lff31-what-is', topic: 'kingdom', src: 'lff-31',
      stem: 'What is God’s Kingdom, according to lesson 31 of Enjoy Life Forever!?',
      options: [
        'A feeling of peace in a person’s heart that comes from believing in God.',
        'The congregation of believers on earth, which chooses its own leaders by vote.',
        'A kingdom that Jesus will set up on the earth after he returns to Jerusalem.',
        'An arrangement of angels who carry out God’s will but have no real government or king.',
        'A government set up by Jehovah, whose King, Jesus Christ, rules from heaven.'
      ],
      answer: 4,
      why: 'Lesson 31 of Enjoy Life Forever! says that the Kingdom is a government set up by Jehovah God, and that its King, Jesus Christ, rules from heaven (Matthew 4:17; John 18:36). The Bible says of Jesus: “He will rule as King . . . forever” (Luke 1:32).',
      scriptures: ['Matthew 4:17', 'John 18:36', 'Luke 1:32']
    },
    {
      id: 'kingdom-lff31-144000', topic: 'kingdom', src: 'lff-31',
      stem: 'How many anointed Christians go to heaven to rule with Jesus?',
      options: [
        'A great crowd that no man can number, taken from all the nations of mankind.',
        'All faithful Christians who have ever lived, since every one of them goes to heaven.',
        '12,000, one from each tribe of Israel, chosen at the time of the end of the system.',
        '144,000, taken from every tribe, tongue, people, and nation all over the earth.',
        '144,000, all of them from the nation of Israel and from the city of Jerusalem.'
      ],
      answer: 3,
      why: 'Lesson 31 of Enjoy Life Forever! says that Jesus does not rule alone: persons from “every tribe and tongue and people and nation . . . are to rule as kings over the earth” (Revelation 5:9). It explains that although millions of Christians have become his followers, only 144,000 of them go to heaven to rule with Jesus (Revelation 14:1-4), while all other Christians become citizens of the Kingdom.',
      scriptures: ['Revelation 5:9', 'Revelation 14:1-4']
    },
    {
      id: 'kingdom-lff31-never-destroyed', topic: 'kingdom', src: 'lff-31',
      stem: 'Why is God’s Kingdom superior to human governments?',
      options: [
        'It allows each citizen to decide for himself which laws he will obey and which he will not.',
        'It will last for a thousand years and then hand its authority back to human rulers.',
        'It is made up of the wisest rulers that men have chosen out of every nation on earth.',
        'Its Ruler will never be replaced, and it will never be destroyed by any other power.',
        'It rules over a portion of the earth, as other governments do, but with better laws.'
      ],
      answer: 3,
      why: 'Lesson 31 of Enjoy Life Forever! explains that human rulers do not have the power to do everything they want and are eventually replaced, but the Ruler of God’s Kingdom will never be replaced. God has “set up a kingdom that will never be destroyed” (Daniel 2:44), and Jesus will rule over the whole earth without favoritism, teaching people to treat one another with love, kindness, and justice (Isaiah 11:9).',
      scriptures: ['Daniel 2:44', 'Isaiah 11:9']
    },
    {
      id: 'kingdom-lff31-citizens', topic: 'kingdom', src: 'lff-31',
      stem: 'What will the rest of Christ’s followers on earth become?',
      options: [
        'Citizens of the Kingdom, who will live forever on the earth as its subjects.',
        'Angels who will serve in heaven after the Kingdom has finished its work.',
        'Members of the great crowd, who will rule from heaven during the last days.',
        'Servants of the 144,000, who will live in heaven but will not sit on thrones.',
        'Rulers over the nations, who will judge the earth alongside the 144,000.'
      ],
      answer: 0,
      why: 'Lesson 31 of Enjoy Life Forever! says that only 144,000 Christians go to heaven to rule with Jesus, and that all other Christians on earth will become citizens of the Kingdom (Psalm 37:29).',
      scriptures: ['Psalm 37:29']
    },
    {
      id: 'kingdom-lff31-sympathize', topic: 'jesus', src: 'lff-31',
      stem: 'Why can Jesus sympathize with our weaknesses?',
      options: [
        'Because he lived as a human and knows what it is like to face trials and weaknesses.',
        'Because he was an angel who watched humans suffer from heaven for many centuries.',
        'Because he was given the power to read the hearts of everyone who prays to him.',
        'Because he suffered more than any other person who has ever lived on the earth.',
        'Because he created humans and therefore understands exactly how their minds and bodies were formed.'
      ],
      answer: 0,
      why: 'Lesson 31 of Enjoy Life Forever! says that because our King, Jesus, lived as a human, he can “sympathize with our weaknesses” (Hebrews 4:15). The 144,000 who rule with him were also chosen by Jehovah “out of every tribe and tongue and people and nation” (Revelation 5:9).',
      scriptures: ['Hebrews 4:15', 'Revelation 5:9']
    },
    {
      id: 'living-lff31-laws', topic: 'living', src: 'lff-31',
      stem: 'What does the example of the Corinthians show about people who break God’s laws?',
      options: [
        'That God’s laws apply only to the congregation and not to a person’s private life.',
        'That the rulers of the Kingdom will decide each case without any need for repentance.',
        'That people who once disobeyed can change and be cleansed, as some of them were.',
        'That those who sin seriously can never be forgiven, no matter how sorry they are.',
        'That a person must first obey the laws perfectly before he may be baptized.'
      ],
      answer: 2,
      why: 'Lesson 31 of Enjoy Life Forever! says that God’s Kingdom has laws that its citizens must follow, and it directs readers to 1 Corinthians 6:9-11. After listing wrongdoers who will not inherit the Kingdom, that passage reminds the Corinthians that some of them had been such people but had been washed clean.',
      scriptures: ['1 Corinthians 6:9-11']
    },
    {
      id: 'kingdom-lff32-seven-times', topic: 'kingdom', src: 'lff-32',
      stem: 'What did the “seven times” of Daniel’s prophecy point to?',
      options: [
        'The final period of a thousand years during which Christ will rule over the earth.',
        'The period that ended in 1914, when God’s Kingdom began ruling in heaven.',
        'The seven years that Nebuchadnezzar spent building the city of Babylon.',
        'The seven days of creation, after which God rested from all of his work.',
        'The seventy weeks that were foretold to the prophet Daniel by the angel.'
      ],
      answer: 1,
      why: 'Lesson 32 of Enjoy Life Forever! says that the book of Daniel indicated that God’s Kingdom would begin ruling at the end of a period called “seven times” (Daniel 4:16). Centuries later, Jesus referred to that same period as “the appointed times of the nations” and taught that it had not yet ended (Luke 21:24). Lesson 32 of Enjoy Life Forever! shows that the seven times ended in the year 1914.',
      scriptures: ['Daniel 4:16', 'Luke 21:24']
    },
    {
      id: 'kingdom-lff32-war-in-heaven', topic: 'kingdom', src: 'lff-32',
      stem: 'Why have world conditions become so bad since God’s Kingdom began ruling?',
      options: [
        'Because human rulers have refused to recognize the Kingdom and have joined together against it.',
        'Because the seven times have not yet ended, so the Kingdom is not able to act in human affairs.',
        'Because Jesus hurled Satan and the demons down to the earth, and Satan is very angry.',
        'Because Jehovah has withdrawn his care from the earth until the Kingdom comes.',
        'Because the angels who remained faithful have been given less power to protect people.'
      ],
      answer: 2,
      why: 'Lesson 32 of Enjoy Life Forever! explains that shortly after Jesus became King, he went to war in heaven against Satan and the demons, and Satan lost. The Bible says that “he was hurled down to the earth, and his angels were hurled down with him” (Revelation 12:9). Satan is very angry because he knows he will be destroyed, so he causes pain and suffering all over the earth.',
      scriptures: ['Revelation 12:9']
    },
    {
      id: 'kingdom-lff32-sign', topic: 'kingdom', src: 'lff-32',
      stem: 'What did Jesus foretell as part of the sign of his presence?',
      options: [
        'A worldwide famine that would last for seven years, followed by a time of plenty.',
        'Wars, food shortages, and earthquakes, along with attitudes that are hard to deal with.',
        'A single great war that would end all wars and bring lasting peace to the earth.',
        'A long period of peace and prosperity during which the good news would spread.',
        'The rebuilding of the temple in Jerusalem and the return of the exiles to the land of Israel.'
      ],
      answer: 1,
      why: 'Lesson 32 of Enjoy Life Forever! says that after Jesus began ruling in heaven as King, the things he foretold would become evident: war, food shortages, and earthquakes (Matthew 24:7). The Bible also foretold that people’s attitudes in “the last days” would make life “hard to deal with” (2 Timothy 3:1-5).',
      scriptures: ['Matthew 24:7', '2 Timothy 3:1-5']
    },
    {
      id: 'kingdom-lff33-armageddon', topic: 'kingdom', src: 'lff-33',
      stem: 'What will Jesus do at the war of Armageddon?',
      options: [
        'He will use natural disasters to warn the nations, and then wait another thousand years.',
        'He will destroy wicked people and governments so that peace and justice fill the earth.',
        'He will give human rulers a final chance to prove that they can govern fairly.',
        'He will remove only the demons, leaving human governments to rule under his direction.',
        'He will bring all faithful humans to heaven before the earth is cleansed of wickedness.'
      ],
      answer: 1,
      why: 'Lesson 33 of Enjoy Life Forever! says that Jesus, the King of God’s Kingdom, will destroy wicked people and governments at the war of Armageddon (Revelation 16:14). Then the promise will be completely fulfilled: “Just a little while longer, and the wicked will be no more” (Psalm 37:10), and through the Kingdom Jesus will make sure that peace and justice fill the earth (Isaiah 11:4).',
      scriptures: ['Revelation 16:14', 'Psalm 37:10', 'Isaiah 11:4']
    },
    {
      id: 'kingdom-lff33-thousand-years', topic: 'kingdom', src: 'lff-33',
      stem: 'What will happen during the 1,000 years after the wicked are destroyed?',
      options: [
        'The earth will rest while the 144,000 are judged in heaven for their faithfulness.',
        'Humans will be tested by Satan, who will be released for a short time at the start.',
        'The resurrection will take place at the beginning of that period, after which each person will be judged immediately.',
        'Jesus will rule alone, since his corulers will have finished their work in heaven.',
        'Jesus and his 144,000 corulers will help humans on earth to become perfect and sinless.'
      ],
      answer: 4,
      why: 'Lesson 33 of Enjoy Life Forever! says that after the wicked are destroyed, Jesus will rule as King for 1,000 years, and during that time he and his 144,000 corulers will help humans on earth to become perfect and sinless. By the end of that period, the earth will be turned into a beautiful paradise filled with happy people who benefit from obeying Jehovah’s laws (Matthew 6:9, 10).',
      scriptures: ['Matthew 6:9']
    },
    {
      id: 'kingdom-lff33-handover', topic: 'kingdom', src: 'lff-33',
      stem: 'What will Jesus do at the end of the Thousand Year Reign?',
      options: [
        'He will destroy the earth and create a new one where only the faithful will live.',
        'He will take his faithful earthly subjects to heaven to live with him there forever.',
        'He will hand the rulership back to his Father, Jehovah, who will from then on be the direct Ruler.',
        'He will continue to rule as King forever, with all of his 144,000 corulers ruling beside him over a peaceful earth.',
        'He will step down so that the earth can be governed by perfect human rulers.'
      ],
      answer: 2,
      why: 'Lesson 33 of Enjoy Life Forever! says that when the earth has been turned into a paradise, Jesus will hand the rulership back to his Father, Jehovah, and Jehovah’s “name [will] be sanctified” (Matthew 6:9). It will have been proved that Jehovah is a good Ruler who cares about his subjects, and the perfect conditions brought about by the Kingdom will last forever.',
      scriptures: ['Matthew 6:9']
    },
    {
      id: 'kingdom-lff33-paradise', topic: 'kingdom', src: 'lff-33',
      stem: 'What will the earth be like by the end of the Thousand Year Reign?',
      options: [
        'A place where everyone lives forever, though each person must still work to earn his food.',
        'A beautiful paradise filled with happy people who benefit from obeying Jehovah’s laws.',
        'A restored garden of Eden that only the 144,000 and the ancient faithful will enjoy.',
        'A peaceful earth where people still grow old and die but without any sickness or pain.',
        'A world divided among the nations, each governed by one of the 144,000 corulers.'
      ],
      answer: 1,
      why: 'Lesson 33 of Enjoy Life Forever! says that by the end of the Thousand Year Reign the earth will be turned into a beautiful paradise, filled with happy people who benefit from obeying Jehovah’s laws. It adds that no one will get sick and everyone will live forever, for “the righteous will possess the earth, and they will live forever on it” (Psalm 37:29).',
      scriptures: ['Psalm 37:29']
    },
    {
      id: 'kingdom-lff33-jesus-preview', topic: 'kingdom', src: 'lff-33',
      stem: 'What did Jesus’ miracles while on earth preview?',
      options: [
        'The way that angels will care for the earth after wicked people are destroyed.',
        'The miracles that the demons can imitate in order to mislead people today.',
        'What the Kingdom will accomplish for its earthly subjects when he rules from heaven.',
        'The powers that the 144,000 will receive when they begin ruling with him.',
        'The blessings that faithful humans would enjoy only after the Thousand Year Reign has ended.'
      ],
      answer: 2,
      why: 'Lesson 33 of Enjoy Life Forever! says that while on earth Jesus gave a preview of what the Kingdom would accomplish. He controlled earth’s natural forces, fed thousands, healed the sicknesses of many, and brought people back to life (Mark 4:36-41); from heaven he will solve the earth’s environmental problems, eliminate hunger, ensure perfect health, and reverse the effects of death.',
      scriptures: ['Mark 4:36-41']
    },
    {
      id: 'bible-lff33-blessings', topic: 'bible', src: 'lff-33',
      stem: 'Which blessings does the Bible promise under Kingdom rule?',
      options: [
        'Better schools, fairer taxes, and honest courts in every nation of the world.',
        'Longer life spans and improved medicine, so that most people live past a hundred.',
        'A worldwide government that shares wealth equally among all of its citizens.',
        'Peace between nations through treaties that the United Nations will help to enforce.',
        'Environmental problems solved, hunger gone, perfect health, and death undone.'
      ],
      answer: 4,
      why: 'Lesson 33 of Enjoy Life Forever! promises that the Kingdom will solve the earth’s environmental problems, eliminate world hunger, ensure perfect health for all, and reverse the effects of death (Isaiah 33:24). Those blessings match what Jesus did on a small scale while he was on earth, and the Bible says that God “will wipe out every tear” from the eyes of his people (Revelation 21:3).',
      scriptures: ['Isaiah 33:24', 'Revelation 21:3']
    },
    {
      id: 'kingdom-lff33-name-sanctified', topic: 'kingdom', src: 'lff-33',
      stem: 'How will Jehovah’s name be sanctified?',
      options: [
        'It will be cleansed of all reproach when the 144,000 are raised to heaven.',
        'It will be praised by the angels in a new song that only the faithful will learn.',
        'It will be proved that Jehovah is a good Ruler who cares about his subjects.',
        'It will be declared holy by a decree that all the nations must obey or die.',
        'It will be honored because humans will finally pronounce it in the correct way.'
      ],
      answer: 2,
      why: 'Lesson 33 of Enjoy Life Forever! says that after the Thousand Year Reign, Jesus will hand the rulership back to his Father, and then Jehovah’s “name [will] be sanctified” (Matthew 6:9). It will have been proved that Jehovah is a good Ruler who cares about his subjects, and he will then destroy Satan, the demons, and any others who choose to rebel against his rulership (Revelation 20:7-10).',
      scriptures: ['Matthew 6:9', 'Revelation 20:7-10']
    },
    {
      id: 'worship-lff34-obey', topic: 'worship', src: 'lff-34',
      stem: 'How do we show Jehovah that we love him?',
      options: [
        'By obeying him because we love him, rather than because we are forced to.',
        'By telling others about him even on the days when we do not feel like it.',
        'By studying the Bible daily and keeping a careful record of the good things we do.',
        'By obeying every command perfectly, since one mistake would prove that we do not love him.',
        'By attending meetings regularly and by giving generously of our means.'
      ],
      answer: 0,
      why: 'Lesson 34 of Enjoy Life Forever! says that we show our love for Jehovah by obeying him (1 John 5:3). He does not force anyone to obey him; instead, he gives each of us the opportunity to choose, because he wants us to be “obedient from the heart” (Romans 6:17).',
      scriptures: ['1 John 5:3', 'Romans 6:17']
    },
    {
      id: 'worship-lff34-heart', topic: 'worship', src: 'lff-34',
      stem: 'What does it mean to be “obedient from the heart”?',
      options: [
        'Obeying God because we fear the punishment that disobedience would bring.',
        'Obeying God in private while keeping our conduct secret from other people.',
        'Obeying God after studying a matter carefully and then deciding which of his laws actually apply to us.',
        'Obeying God willingly because we love him, rather than because we are required to obey.',
        'Obeying God only on the occasions when our emotions move us to do what he asks.'
      ],
      answer: 3,
      why: 'Lesson 34 of Enjoy Life Forever! explains that Jehovah wants us to be “obedient from the heart” (Romans 6:17): he wants us to obey him, not because we have to, but because we love him. It adds that the later sections of the course are designed to help a student show love for Jehovah by doing what pleases him and avoiding what displeases him.',
      scriptures: ['Romans 6:17']
    },
    {
      id: 'living-lff34-job-satan', topic: 'living', src: 'lff-34',
      stem: 'What did Satan claim about Job?',
      options: [
        'That Job would remain loyal only if Jehovah protected his children from all harm.',
        'That Job served Jehovah only for what he could get and would curse God if harmed.',
        'That Job was secretly a wicked man who hid his sins from his three companions.',
        'That Job obeyed Jehovah out of fear, because he was afraid of losing his riches.',
        'That Job was the most faithful man on earth and could not be turned away from God.'
      ],
      answer: 1,
      why: 'Lesson 34 of Enjoy Life Forever! points to Job 1:9-11, where Satan asks whether Job serves God without any selfish reason, and to Job 2:4, where he claims that a man will give everything he has for his own life. Job proved that he truly loved Jehovah by remaining loyal to him even when he lost everything (Job 27:5).',
      scriptures: ['Job 1:9-11', 'Job 2:4', 'Job 27:5']
    },
    {
      id: 'living-lff34-proverbs2711', topic: 'living', src: 'lff-34',
      stem: 'How does Jehovah feel when we are wise and obey him?',
      options: [
        'He is satisfied, because his own wisdom is proved right by our obedience.',
        'He is glorified, since every act of obedience adds something to his greatness.',
        'He waits to see whether we will remain faithful before he allows himself to feel joy.',
        'His heart rejoices, since he invites us to make his heart glad by our wisdom.',
        'He is pleased, though our conduct makes little difference to him personally.'
      ],
      answer: 3,
      why: 'Lesson 34 of Enjoy Life Forever! directs readers to Proverbs 27:11, where Jehovah says: “Be wise, my son, and make my heart rejoice, so that I can make a reply to him who taunts me.” Our obedience matters to him personally, because it gives him an answer to Satan’s accusation.',
      scriptures: ['Proverbs 27:11']
    },
    {
      id: 'worship-lff34-love-hate', topic: 'worship', src: 'lff-34',
      stem: 'What makes it easier to remain loyal to Jehovah?',
      options: [
        'Loving what Jehovah loves and hating what he hates, as Psalm 97:10 urges.',
        'Remembering that loyalty will be rewarded with privileges in the congregation.',
        'Relying on our own strength of character when we face opposition to the truth.',
        'Keeping busy in good works so that we have no time to think about our doubts.',
        'Spending time with people who share our beliefs and avoiding all others.'
      ],
      answer: 0,
      why: 'Lesson 34 of Enjoy Life Forever! says that it is easier to be loyal to Jehovah when we love what he loves and hate what he hates, and it directs readers to Psalm 97:10. It also notes that our love for Jehovah moves us to tell others about him, and our loyalty moves us to do so even when it is not easy.',
      scriptures: ['Psalm 97:10']
    },
    {
      id: 'living-lff34-benefit', topic: 'living', src: 'lff-34',
      stem: 'Why is obeying Jehovah always best for us?',
      options: [
        'Because he knows what is best for us, and he teaches us the way that benefits us.',
        'Because obedience earns us a place in heaven if we remain faithful to the end.',
        'Because his laws protect us from the consequences of other people’s mistakes.',
        'Because obeying him guarantees that we will not face hardship or opposition.',
        'Because his commandments are few, so obeying them leaves room for personal freedom.'
      ],
      answer: 0,
      why: 'Lesson 34 of Enjoy Life Forever! says that obeying Jehovah is always best, and it directs readers to Isaiah 48:17, 18, where Jehovah describes himself as the One who teaches his people “the way you should walk.” We can trust that he always knows what is best for us, even when the wrong path looks easier.',
      scriptures: ['Isaiah 48:17']
    },
    {
      id: 'living-lff35-steps', topic: 'living', src: 'lff-35',
      stem: 'What is the first step the Bible suggests for making a good decision?',
      options: [
        'List the advantages and disadvantages, and then choose the option that costs less.',
        'Wait until the matter becomes urgent, so that the right choice becomes obvious.',
        'Follow the advice of the majority, since wise counsel is found in many voices.',
        'Pray for Jehovah’s help, then research the Bible to see how he views the matter.',
        'Ask several experienced Christians to tell you what they would decide in your place.'
      ],
      answer: 3,
      why: 'Lesson 35 of Enjoy Life Forever! says that before making a decision we should pray for Jehovah’s help and examine the Bible to see how he views the matter (Proverbs 2:3-6). It lists asking Jehovah to help us decide as the first step (James 1:5), followed by doing research in the Bible and Bible-based publications, which may include consulting experienced Christians.',
      scriptures: ['Proverbs 2:3-6', 'James 1:5']
    },
    {
      id: 'bible-lff35-principles', topic: 'bible', src: 'lff-35',
      stem: 'What are Bible principles?',
      options: [
        'Commands that tell us exactly what to do in every situation we may face.',
        'Rules that applied only in Bible times and no longer guide Christians today.',
        'Suggestions that each person may accept or reject according to his own taste.',
        'Teachings that the congregation elders apply to each member’s private decisions.',
        'Basic truths that reveal God’s thoughts and feelings about matters of conduct.'
      ],
      answer: 4,
      why: 'Lesson 35 of Enjoy Life Forever! explains that Bible principles are basic truths that reveal God’s thoughts and feelings, and that we often learn how God feels about a matter when we read an account in the Bible. When we discern how Jehovah feels, we can make decisions that please him (Isaiah 48:17).',
      scriptures: ['Isaiah 48:17']
    },
    {
      id: 'living-lff35-ponder', topic: 'living', src: 'lff-35',
      stem: 'What does it mean that “the shrewd one ponders each step”?',
      options: [
        'That a prudent man lets others test his decisions before he acts on any of them at all.',
        'That a wise person takes the time to think about each choice before he decides.',
        'That a shrewd person keeps his plans secret until he has carried them out.',
        'That wise people make decisions quickly, before doubts can weaken their resolve.',
        'That a careful person thinks only about the money that each choice will cost him.'
      ],
      answer: 1,
      why: 'Lesson 35 of Enjoy Life Forever! quotes Proverbs 14:15, “The shrewd one ponders each step,” and explains that before we make a decision we should take the time to think about our choices. It suggests asking: What Bible principles apply? Which option will give me peace of mind? How will my decision affect others? And most important, will it make Jehovah happy?',
      scriptures: ['Proverbs 14:15']
    },
    {
      id: 'worship-lff35-jehovah-happy', topic: 'worship', src: 'lff-35',
      stem: 'Which question matters most when you weigh your options?',
      options: [
        'Which choice will make Jehovah happy, since that is the most important question?',
        'Which choice will cost the least money and take the least amount of my time?',
        'Which choice would my family and my closest friends expect me to make in this case?',
        'Which choice will bring the greatest benefit to the largest number of people involved?',
        'Which choice will give me the most peace of mind for the longest time?'
      ],
      answer: 0,
      why: 'Lesson 35 of Enjoy Life Forever! says that as we evaluate each option we should ask what Bible principles apply, which option will give us peace of mind, how our decision will affect others, and, most important, whether it will make Jehovah happy (Deuteronomy 32:29).',
      scriptures: ['Deuteronomy 32:29']
    },
    {
      id: 'living-lff35-conscience', topic: 'living', src: 'lff-35',
      stem: 'What is the conscience?',
      options: [
        'A set of rules that the congregation gives to each member at his baptism.',
        'The feeling of guilt that we have when other people criticize our conduct.',
        'Our memory of the mistakes we have made and the punishments that followed.',
        'A gift that only mature Christians receive after many years of faithful service to God.',
        'Our inner sense of right and wrong, which can be trained to help us make decisions.'
      ],
      answer: 4,
      why: 'Lesson 35 of Enjoy Life Forever! explains that the conscience is our inner sense of right and wrong (Romans 2:14, 15), and that when we get acquainted with Jehovah’s laws and principles and are determined to follow them, we are developing a good conscience. A trained conscience will help us make good decisions.',
      scriptures: ['Romans 2:14']
    },
    {
      id: 'bible-lff35-discernment', topic: 'bible', src: 'lff-35',
      stem: 'Why should we not ask others to make decisions that we should make ourselves?',
      options: [
        'Because our powers of discernment should be trained to distinguish right from wrong.',
        'Because elders are too busy to answer the many questions that members ask.',
        'Because each Christian is free to decide for himself what the Bible commands.',
        'Because asking for advice shows a lack of faith in Jehovah’s guidance.',
        'Because decisions that other people make for us are never accepted by Jehovah as our own.'
      ],
      answer: 0,
      why: 'Lesson 35 of Enjoy Life Forever! directs readers to Hebrews 5:14 and asks what we should be able to distinguish for ourselves, since it may seem easier to let others decide. It explains that our perceptive powers need to be trained by use so that we can distinguish both right and wrong, and that Bible-based research and counsel help us develop our conscience.',
      scriptures: ['Hebrews 5:14']
    },
    {
      id: 'worship-lff35-respect-conscience', topic: 'worship', src: 'lff-35',
      stem: 'How can you respect the conscience of a brother whose conscience forbids what yours allows?',
      options: [
        'By doing as you please, since each person answers for his own conscience to God.',
        'By avoiding him entirely so that neither of you is ever troubled by the matter.',
        'By asking the elders to decide which of the two consciences is the one that Jehovah approves.',
        'By holding back from that practice when we are together, so as not to stumble him.',
        'By explaining to him that his conscience is overly sensitive and should be ignored.'
      ],
      answer: 3,
      why: 'Lesson 35 of Enjoy Life Forever! uses two situations: a sister who likes to wear makeup moves to a congregation where many are bothered by it, and a brother who abstains from alcohol sees others drinking. It directs readers to Romans 15:1 and 1 Corinthians 10:23, 24, which show that we should not please ourselves but should seek the good of others.',
      scriptures: ['Romans 15:1', '1 Corinthians 10:23']
    },
    {
      id: 'worship-lff36-why-honest', topic: 'worship', src: 'lff-36',
      stem: 'What is the most important reason to be honest?',
      options: [
        'Because honest people avoid the guilt that makes life unhappy and friendships difficult.',
        'Because honesty shows Jehovah that we love and respect him, and he notices it.',
        'Because dishonest people are eventually caught and punished by the authorities.',
        'Because honesty earns the trust of employers and leads to better wages.',
        'Because the congregation requires honesty from everyone who wants to be baptized.'
      ],
      answer: 1,
      why: 'Lesson 36 of Enjoy Life Forever! says that when we are honest with others, we show Jehovah that we love and respect him. Jehovah knows everything we think and do (Hebrews 4:13), he notices when we choose to be honest, and he appreciates it.',
      scriptures: ['Hebrews 4:13']
    },
    {
      id: 'bible-lff36-proverbs332', topic: 'bible', src: 'lff-36',
      stem: 'What does Jehovah do for the person who is upright?',
      options: [
        'He ignores the devious, and he remembers the upright in the resurrection only.',
        'He warns the devious, and he waits for the upright to prove themselves over time.',
        'He detests the devious, but he makes his close friendship with the upright.',
        'He forgives the devious, and he gives the upright a place beside the angels.',
        'He tests the devious, and he rewards the upright with riches in this life.'
      ],
      answer: 2,
      why: 'Lesson 36 of Enjoy Life Forever! quotes Proverbs 3:32: “Jehovah detests a devious person, but His close friendship is with the upright.” It adds that Jehovah knows everything we think and do, so we cannot hide the truth from him (Psalm 44:21).',
      scriptures: ['Proverbs 3:32', 'Psalm 44:21']
    },
    {
      id: 'living-lff36-ways', topic: 'living', src: 'lff-36',
      stem: 'Which of these are ways to be honest in daily life?',
      options: [
        'Keeping promises, working hard, and respecting the authorities in the land.',
        'Telling the truth at work only, since private matters are our own business.',
        'Refusing to lie, while keeping quiet about mistakes that no one else would ever discover.',
        'Speaking the truth, not stealing or defrauding anyone, and paying all the taxes owed.',
        'Speaking kindly, avoiding gossip, and giving to the poor when we can afford it.'
      ],
      answer: 3,
      why: 'Lesson 36 of Enjoy Life Forever! says that Jehovah wants us to “speak the truth with one another” (Zechariah 8:16), whether we are speaking to family, workmates, brothers and sisters, or government officials. Honest people do not steal or defraud, and they pay all the taxes they owe (Romans 13:5-7), conducting themselves honestly in all things.',
      scriptures: ['Zechariah 8:16', 'Romans 13:5-7']
    },
    {
      id: 'worship-lff36-benefits', topic: 'worship', src: 'lff-36',
      stem: 'What are some benefits of being known as an honest person?',
      options: [
        'We gain wealth, we avoid criticism, and our family enjoys a better reputation.',
        'We are spared from trials, and we receive more privileges in the congregation.',
        'We earn the respect of the world, and we find it easier to make business deals and win contracts.',
        'We feel better about ourselves, and we are less likely to be accused of any crime.',
        'Others trust us, we keep a clean conscience, and our honesty adorns God’s teaching.'
      ],
      answer: 4,
      why: 'Lesson 36 of Enjoy Life Forever! says that when we have a reputation for being honest, others trust us, we contribute to the warm familylike atmosphere in the congregation, and we enjoy a clean conscience. Our honesty can also “adorn the teaching of our Savior, God” and attract those outside the congregation to true worship (Titus 2:10).',
      scriptures: ['Titus 2:10']
    },
    {
      id: 'god-lff36-small-lies', topic: 'god', src: 'lff-36',
      stem: 'Why does even a “small” lie matter to Jehovah?',
      options: [
        'Because a person who lies even once cannot be forgiven unless he confesses the matter to the elders.',
        'Because he sees everything, so no lie is hidden from him and none escapes his notice.',
        'Because a small lie usually grows into a habit that ruins a person’s reputation.',
        'Because the Bible says that every lie, however small, deserves the death penalty.',
        'Because lies damage the trust that the congregation puts in its members and elders.'
      ],
      answer: 1,
      why: 'Lesson 36 of Enjoy Life Forever! asks why we believe that Jehovah hates all lies, and it points to Psalm 44:21 and Malachi 3:16, which show that nothing is hidden from him. It says that it is unwise to believe we can hide the truth, and that when we tell the truth we make Jehovah happy.',
      scriptures: ['Psalm 44:21', 'Malachi 3:16']
    },
    {
      id: 'living-lff36-taxes', topic: 'living', src: 'lff-36',
      stem: 'What does the Bible say about paying taxes?',
      options: [
        'We should pay taxes only if the officials who collect them are honest men.',
        'We are free to pay less than we owe if our income is barely enough for our needs.',
        'We should pay all the taxes we owe, as part of conducting ourselves honestly.',
        'We may withhold taxes from a government that uses the money for warfare.',
        'We should pay only the taxes that we agree with, and refuse the rest quietly.'
      ],
      answer: 2,
      why: 'Lesson 36 of Enjoy Life Forever! says that honest people pay all the taxes that they owe (Romans 13:5-7), and that in these and other ways we “conduct ourselves honestly in all things” (Hebrews 13:18).',
      scriptures: ['Romans 13:5-7', 'Hebrews 13:18']
    },
    {
      id: 'living-lff36-marriage-work', topic: 'living', src: 'lff-36',
      stem: 'How does honesty make life better, according to lesson 36?',
      options: [
        'Honest mates strengthen their marriage, and honest workers earn the trust of their employers.',
        'Honest people avoid all conflict, since others learn not to question their word.',
        'Honest workers are promoted quickly, and honest businessmen attract more customers and greater profits.',
        'Honest citizens receive favors from officials, and their taxes are sometimes reduced.',
        'Honest people have fewer friends, but those friendships last much longer than others.'
      ],
      answer: 0,
      why: 'Lesson 36 of Enjoy Life Forever! says that in the long run honesty is always the best policy, and it illustrates this with three pictures: honest husbands and wives strengthen their marriage, honest workers earn the trust of their employers, and honest citizens gain a good reputation with government officials (Psalm 34:12-16).',
      scriptures: ['Psalm 34:12-16']
    },
    {
      id: 'living-lff37-enjoy-work', topic: 'living', src: 'lff-37',
      stem: 'What does the Bible say about our work?',
      options: [
        'Every Christian should choose the same kind of work that his own parents did before him, if possible.',
        'God wants us to enjoy our work, just as he himself finds pleasure in working.',
        'Work is a curse that we must endure until the Kingdom brings relief from it.',
        'The only work that really matters to God is the preaching of the good news.',
        'Work is worthwhile only if it brings enough money to support our family.'
      ],
      answer: 1,
      why: 'Lesson 37 of Enjoy Life Forever! says that God wants us to enjoy our work, quoting the words that “there is nothing better for a man than to . . . find enjoyment in his hard work” (Ecclesiastes 2:24). Jehovah himself works hard, and when we imitate him by working diligently, we please him and feel a sense of satisfaction.',
      scriptures: ['Ecclesiastes 2:24']
    },
    {
      id: 'worship-lff37-work-not-first', topic: 'worship', src: 'lff-37',
      stem: 'Work is important, but what should it never become?',
      options: [
        'A reason to spend less time with our families than with our workmates.',
        'A means of escaping the responsibilities that we have in our own homes.',
        'More important than our worship of Jehovah, who promises to care for us.',
        'A way to earn the approval of the elders and of the whole congregation.',
        'A substitute for the rest that our bodies and minds need each day and week.'
      ],
      answer: 2,
      why: 'Lesson 37 of Enjoy Life Forever! says that work is important but that we should never allow it to become more important than our worship of Jehovah (John 6:27). It adds that Jehovah promises that when we put him first, he will care for our physical needs (Matthew 6:25-34).',
      scriptures: ['John 6:27', 'Matthew 6:25-34']
    },
    {
      id: 'living-lff37-money-protection', topic: 'living', src: 'lff-37',
      stem: 'What balanced view of money does the Bible give?',
      options: [
        'Money is the root of all evil, so Christians should refuse to handle it at all.',
        'Money is a measure of God’s blessing, so wealth shows that he is pleased.',
        'Money matters only to the extent that it can buy comfort and enjoyment.',
        'Money should be saved in large amounts, since the future is completely uncertain.',
        'Money is a protection, but money alone cannot make a person truly happy.'
      ],
      answer: 4,
      why: 'Lesson 37 of Enjoy Life Forever! says that while the Bible acknowledges that “money is a protection,” it also warns that money alone cannot make us happy (Ecclesiastes 7:12). It therefore encourages us not to love money but to be “content with the present things” (Hebrews 13:5).',
      scriptures: ['Ecclesiastes 7:12', 'Hebrews 13:5']
    },
    {
      id: 'living-lff37-content', topic: 'living', src: 'lff-37',
      stem: 'What does it mean to be “content with the present things”?',
      options: [
        'Avoiding any planning for the future, since the end of this system is very near at hand.',
        'Being satisfied with what we have and free from always wanting something more.',
        'Being pleased with our possessions and never giving anything away to others.',
        'Accepting our circumstances without ever trying to improve our situation.',
        'Trusting that God will give us whatever we ask for when we pray to him daily.'
      ],
      answer: 1,
      why: 'Lesson 37 of Enjoy Life Forever! says that when we remain content with what we have, we free ourselves from the frustration of always wanting more. Contentment helps us avoid unnecessary debt (Proverbs 22:7) and escape the dangers of gambling and pursuing get-rich-quick schemes (1 Timothy 6:6-8).',
      scriptures: ['Proverbs 22:7', '1 Timothy 6:6-8']
    },
    {
      id: 'living-lff37-debt', topic: 'living', src: 'lff-37',
      stem: 'What warning does Proverbs 22:7 give about borrowing?',
      options: [
        'That lending money to a friend is the surest way to lose both the money and the friend.',
        'That borrowing is acceptable whenever the loan is used to buy a family home.',
        'That a Christian may borrow freely, since the Bible gives no advice about debt.',
        'That lenders must charge no interest, no matter how large the sum might be.',
        'That the borrower becomes a slave to the lender, so unnecessary debt is unwise.'
      ],
      answer: 4,
      why: 'Lesson 37 of Enjoy Life Forever! says that when we remain content, we avoid unnecessary debt, and it directs readers to Proverbs 22:7. It also warns against gambling and pursuing get-rich-quick schemes, since the love of money brings trouble rather than happiness.',
      scriptures: ['Proverbs 22:7']
    },
    {
      id: 'living-lff37-generous', topic: 'living', src: 'lff-37',
      stem: 'How can we use our money unselfishly?',
      options: [
        'By loaning it to neighbors at a fair rate of interest when they ask us.',
        'By giving it only to causes that can provide a public record of our gifts.',
        'By spending it on modest luxuries that make our homes pleasant for guests and family.',
        'By supporting the congregation and helping others, especially fellow worshippers.',
        'By saving it so that our children will inherit a comfortable life later on.'
      ],
      answer: 3,
      why: 'Lesson 37 of Enjoy Life Forever! says that Jehovah is a generous God, and we imitate him when we are “generous, ready to share” (1 Timothy 6:18). We can use our money unselfishly by supporting the congregation and by helping others in need, especially fellow worshippers.',
      scriptures: ['1 Timothy 6:18']
    },
    {
      id: 'worship-lff37-motive', topic: 'worship', src: 'lff-37',
      stem: 'What matters most to Jehovah about our giving?',
      options: [
        'The amount we give, since larger gifts build up the congregation much faster.',
        'The regularity of our gifts, since a steady amount shows real loyalty.',
        'The way our gifts are announced, since this encourages other brothers.',
        'The proportion we give, since each Christian must give exactly a tenth.',
        'Our motive for giving, more than the amount that we are able to give him.'
      ],
      answer: 4,
      why: 'Lesson 37 of Enjoy Life Forever! says that Jehovah is most interested in, not the amount we give, but our motive for giving. When we give generously from the heart, we will be happy and we will please Jehovah, for Jesus said that there is more happiness in giving than in receiving (Acts 20:35).',
      scriptures: ['Acts 20:35']
    },
    {
      id: 'living-lff37-attitude-work', topic: 'living', src: 'lff-37',
      stem: 'Why does our attitude toward work matter?',
      options: [
        'Because diligence is the surest way to be promoted and to earn more money.',
        'Because a good reputation at work opens the way to more privileges in the truth.',
        'Because the amount of work we do shows how much faith we actually have.',
        'Because we can work whole-souled as for Jehovah, honoring him through it.',
        'Because our employers judge the congregation by the way its members work.'
      ],
      answer: 3,
      why: 'Lesson 37 of Enjoy Life Forever! says that our friendship with Jehovah should influence our attitude toward work, and it directs readers to Colossians 3:23, 24, which says that whatever we do, we should work at it whole-souled as for Jehovah. Working diligently pleases him and gives us a sense of satisfaction.',
      scriptures: ['Colossians 3:23']
    },
    {
      id: 'living-lff37-rich-fool', topic: 'living', src: 'lff-37',
      stem: 'What lesson did Jesus teach with the illustration of a rich man who built bigger storehouses?',
      options: [
        'That life does not result from the things we possess, so we must guard against greed.',
        'That wise planning for the future is the clearest mark of a responsible and loving Christian man.',
        'That a man who works hard deserves to enjoy the fruit of his labors in peace.',
        'That wealth is a reward from God for those who manage their affairs carefully.',
        'That the poor should be helped by men whose barns are full of surplus grain.'
      ],
      answer: 0,
      why: 'Lesson 37 of Enjoy Life Forever! says that Jesus illustrated the danger of having much and still wanting more, and it directs readers to Luke 12:15-21. Jesus warned: “Keep your eyes open and guard against every sort of covetousness, because even when a person has an abundance his life does not result from the things he possesses.”',
      scriptures: ['Luke 12:15']
    },
    {
      id: 'god-lff38-source-of-life', topic: 'god', src: 'lff-38',
      stem: 'Why should we appreciate the gift of life?',
      options: [
        'Because life is a gift that we earn by good conduct and religious devotion.',
        'Because life is the one possession that no one else can ever take away from us, no matter what.',
        'Because it comes from Jehovah, the source of life, who gives us all things freely.',
        'Because life is short, so we should enjoy as much of it as we possibly can.',
        'Because life is our own, to use in whatever way that seems best to us.'
      ],
      answer: 2,
      why: 'Lesson 38 of Enjoy Life Forever! says that we should appreciate life because it is a gift from our loving Father, Jehovah, who is “the source of life” (Psalm 36:9). It adds that “he himself gives to all people life and breath and all things” (Acts 17:25), and that he sustains our life in a way that allows us to enjoy it (Acts 14:17).',
      scriptures: ['Psalm 36:9', 'Acts 17:25', 'Acts 14:17']
    },
    {
      id: 'bible-lff38-embryo', topic: 'bible', src: 'lff-38',
      stem: 'What does Psalm 139:16 show about Jehovah’s view of an unborn child?',
      options: [
        'He leaves the development of an unborn child entirely to the laws of nature.',
        'He values the unborn child only if its parents are faithful worshippers of his.',
        'His eyes saw the psalmist even as an embryo, so he values life from conception.',
        'He pays no attention to a baby until it is born and takes its first breath.',
        'He counts the months of pregnancy but forms the child only at the moment of birth.'
      ],
      answer: 2,
      why: 'Lesson 38 of Enjoy Life Forever! says that from the moment we were conceived, Jehovah cared about us. David said to him: “Your eyes even saw me as an embryo” (Psalm 139:16), and Lesson 38 of Enjoy Life Forever! adds that Jehovah greatly values our life (Matthew 10:29-31).',
      scriptures: ['Psalm 139:16', 'Matthew 10:29-31']
    },
    {
      id: 'living-lff38-precautions', topic: 'living', src: 'lff-38',
      stem: 'What does Proverbs 22:3 encourage us to do?',
      options: [
        'Warn others about danger but leave the choice of precautions to them alone.',
        'See the danger ahead and take precautions so that we and others stay safe.',
        'Avoid all forms of travel, since the world is filled with unseen dangers.',
        'Trust that Jehovah will protect us, no matter what risks we choose to take.',
        'Leave safety decisions to the authorities, since they are responsible for us.'
      ],
      answer: 1,
      why: 'Lesson 38 of Enjoy Life Forever! says that the Bible encourages us to avoid practices that are dangerous, and it directs readers to Proverbs 22:3. It suggests thinking about how to be safe at home, at work, when playing sports, and when operating or riding in a vehicle.',
      scriptures: ['Proverbs 22:3']
    },
    {
      id: 'worship-lff38-value-life', topic: 'worship', src: 'lff-38',
      stem: 'How does Jehovah feel when someone deliberately puts an end to a human life?',
      options: [
        'It hurts him deeply, since he commands that human life must never be taken.',
        'He accepts it if the person was suffering from an incurable and painful disease.',
        'He allows it when the family agrees that the burden has become too great.',
        'He leaves the matter to the courts, since he takes no interest in such cases.',
        'He views it as a private matter between the person and his own conscience.'
      ],
      answer: 0,
      why: 'Lesson 38 of Enjoy Life Forever! says that Jehovah greatly values our life, and that it would hurt him deeply if anyone deliberately put an end to someone’s life, even his or her own (Exodus 20:13). It adds that it would also hurt him if we needlessly put our life in danger or failed to protect the lives of others.',
      scriptures: ['Exodus 20:13']
    },
    {
      id: 'bible-lff38-unborn-law', topic: 'bible', src: 'lff-38',
      stem: 'What did Jehovah’s Law require when a struggle caused the loss of an unborn child?',
      options: [
        'Only a warning was given, because the loss of an unborn child was not serious.',
        'The full death penalty was demanded, whether the harm had been accidental or not.',
        'The matter was left to the husband, who alone could decide what penalty applied.',
        'A penalty was imposed even for an accident, showing that the unborn life was valued.',
        'Nothing was required, since the unborn child was not counted as a living person at all.'
      ],
      answer: 3,
      why: 'Lesson 38 of Enjoy Life Forever! says that Jehovah’s laws for ancient Israel protected mothers and their unborn children, and it directs readers to Exodus 21:22, 23. The Law imposed a penalty even when a struggle caused the loss of an unborn child by accident, which shows that Jehovah viewed that life as valuable.',
      scriptures: ['Exodus 21:22']
    },
    {
      id: 'living-lff38-abortion-help', topic: 'living', src: 'lff-38',
      stem: 'Where can a woman turn if she feels pressure to have an abortion?',
      options: [
        'To Jehovah, who says “Do not be afraid, for I am with you,” and to his people.',
        'To her doctor alone, since medical advice settles the question of what is right.',
        'To the courts, which are able to protect her from the pressure of her family.',
        'To her own judgment alone, since the decision belongs to the mother by law.',
        'To her employer, who may be able to provide the money and the time that she needs.'
      ],
      answer: 0,
      why: 'Lesson 38 of Enjoy Life Forever! acknowledges that even a woman who appreciates the value of life may feel that an abortion is her only option. It directs readers to Isaiah 41:10, where Jehovah says: “Do not be afraid, for I am with you,” and it encourages such a woman to turn to him for help rather than face the pressure alone.',
      scriptures: ['Isaiah 41:10']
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
