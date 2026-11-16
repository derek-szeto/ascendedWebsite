import LearningGraphic from '../components/LearningGraphic';
import { DONATE_URL, INSTAGRAM_URL } from '../data/siteLinks';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import Marquee from '../components/Marquee';
import TypewriterText from '../components/TypewriterText';
import Counter from '../components/Counter';
import HomePrograms from '../components/HomePrograms';
import HomeAbout from '../components/HomeAbout';
import CommunityClasses from './CommunityClasses';
import MotionText from '../components/MotionText';
import MotionSurface from '../components/MotionSurface';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './Home.module.css';


/*
const heroStats = [
  { n: '$12K+', l: 'Per-student spending gap between Cook County’s wealthiest districts and its lowest-funded districts', counter: { to: 12, prefix: '$', suffix: 'K+', duration: 1.8 } },
  { n: '1 in 3', l: 'Students read at grade level in Illinois’ most under-resourced districts' },
  { n: '2034', l: 'Projected year Illinois reaches fair school funding if progress stays at the current pace', counter: { to: 2034, prefix: '', suffix: '', duration: 2.2, useGrouping: false } },
];
*/

const issueStats = [
  { n: '$12K', counter: { to: 12, prefix: '$', suffix: 'K' }, d: 'Per-student spending gap between the wealthiest and lowest-funded districts in Cook County' },
  { n: '63%', counter: { to: 63, suffix: '%' }, d: 'Illinois districts funded below 90% of what the state says they need' },
  { n: '49.7%', counter: { to: 49.7, suffix: '%', decimals: 1 }, d: 'Illinois public school students classified as low-income' },
  { n: '<33%', counter: { to: 33, prefix: '<', suffix: '%' }, d: 'Students reading at grade level in the most underfunded Illinois districts' },
  { n: '40.8%', counter: { to: 40.8, suffix: '%', decimals: 1 }, d: 'Chronic absenteeism rate in the most underfunded Illinois schools' },
  { n: '2034', counter: { to: 2034, useGrouping: false }, d: 'Projected year for full equitable state funding if current legislative increases hold' },
];

const classSubjects = [
  { label: 'Math', icon: 'math', summary: 'Confidence, foundations, and problem solving' },
  { label: 'Computer Science', icon: 'code', summary: 'Coding fundamentals and creative projects' },
  { label: 'Test Prep', icon: 'test', summary: 'SAT/ACT prep recommended for eighth graders and high school students' },
];

const botanicalPaths = [
  'M22 210C34 136 69 72 137 18',
  'M58 115C25 111 14 84 13 62c30 4 49 20 45 53Z',
  'M84 78C71 47 89 22 110 9c12 28 4 53-26 69Z',
  'M108 50c20-25 49-21 67-8-18 25-42 31-67 8Z',
];

const classFaqs = [
  { question: 'What do I need to bring?', answer: 'Bring basic school supplies like pencils or pens, an eraser, and a notebook or paper. If you have a school-issued device, you can bring it, especially for Computer Science. We can provide computers for students to use during class, so bringing your own device is optional.' },
  { question: 'Who are the classes for?', answer: 'Our community classes support K–12 students in math and computer science. SAT/ACT Test Prep is recommended for eighth graders and high school students.' },
  { question: 'How much do classes cost?', answer: 'Classes are free. Ascend-Ed is focused on making academic support easier for families to reach.' },
  { question: 'Where do sessions take place?', answer: 'Our current class sites are National India Hub at 930 National Pkwy in Schaumburg, Kenneth Young Center at 650 E. Algonquin Rd., Suite 104, in Schaumburg, and Alive Center in Hanover Park. Alive Center is not currently enrolling.' },
  { question: 'When will I receive the schedule?', answer: 'Session dates and times are shared through registration as they are confirmed, so completing the intake form is the best way to receive updates.' },
];


function SubjectIcon({ type }) {
  const props = {
    className: `${styles.subjectIcon} ${styles[`${type}Symbol`]}`,
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    'aria-hidden': true,
  };

  if (type === 'code') {
    return (
      <svg {...props}>
        <path d="M4 5.5h16v10.2H4V5.5Z" />
        <path d="M9 19h6" />
        <path d="M12 15.7V19" />
        <path d="m9.2 9.2-2 2 2 2" />
        <path d="m14.8 9.2 2 2-2 2" />
        <path d="m12.9 8.7-1.8 5" />
      </svg>
    );
  }

  if (type === 'test') {
    return (
      <svg {...props}>
        <path d="M7 4.8h10c.9 0 1.6.7 1.6 1.6v12.3c0 .9-.7 1.6-1.6 1.6H7c-.9 0-1.6-.7-1.6-1.6V6.4c0-.9.7-1.6 1.6-1.6Z" />
        <path d="M9.2 3.7h5.6v2.6H9.2V3.7Z" />
        <path d="M8.7 10.4h6.6" />
        <path d="M8.7 14h6.6" />
        <path d="M8.7 17.4h3.8" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <g className={styles.homeMathPlus}><path d="M7 4.5v6M4 7.5h6" /></g>
      <g className={styles.homeMathMinus}><path d="M14 7.5h6" /></g>
      <g className={styles.homeMathMultiply}><path d="m4.9 14.2 4.2 4.2m0-4.2-4.2 4.2" /></g>
      <g className={styles.homeMathDivide}><path d="M14 16.3h6" /><circle cx="17" cy="13.5" r=".65" fill="currentColor" stroke="none" /><circle cx="17" cy="19.1" r=".65" fill="currentColor" stroke="none" /></g>
    </svg>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);
  const reduceMotion = useMotionPreference();
  const issueRef = useRef(null);
  const { scrollYProgress: issueScrollProgress } = useScroll({ target: issueRef, offset: ['start end', 'end start'] });
  const issueTrailX = useTransform(issueScrollProgress, [0, 1], ['14%', '-12%']);

  return (
    <div className={styles.root} id="top">

      <div className={styles.combinedHero}>
      <section className={styles.communityHero}>
        <div className={styles.heroPattern} aria-hidden />
        <div className={styles.heroLearningPath} aria-hidden="true" />
        {[styles.heroLeaf, styles.heroLeafAlt].map((className, branchIndex) => (
          <svg key={className} className={className} viewBox="0 0 180 220" fill="none" aria-hidden="true">
            {botanicalPaths.map((path, index) => (
              <motion.path key={path} d={path} initial={reduceMotion ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduceMotion ? 0 : 1.5, delay: reduceMotion ? 0 : .2 + branchIndex * .15 + index * .1, ease: [.22, 1, .36, 1] }} />
            ))}
          </svg>
        ))}
        <div className={styles.heroOrbit} aria-hidden="true" />

        <div className={styles.communityHeroInner}>
          <div className={styles.communityHeroCopy}>
            <motion.span className={styles.communityEyebrow} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>Our programs · Community Classes</motion.span>
            <MotionText as="h1" delay={.08} lines={[
              <span className={styles.communityTitleLine}>Free tutoring</span>,
              <span className={`${styles.communityTitleLine} ${styles.titleSecond}`}>for <em>K–12</em></span>,
              <span className={`${styles.communityTitleLine} ${styles.titleThird}`}><em>students.</em></span>,
            ]} />
            <motion.p initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, delay: .32 }}>A welcoming place to learn, ask questions, and build confidence—led by student volunteers and made easier for families to reach.</motion.p>
            <motion.div className={styles.heroActions} initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, delay: .44 }}>
              <Link to="/#register" className={`${styles.heroEnroll} cta-glow`}>Register for classes <span aria-hidden>&rarr;</span></Link>
              <button className={styles.heroDetails} onClick={() => navigate('/#classes')}>See Community Classes</button>
            </motion.div>
          </div>

          <MotionSurface className={styles.learningSurface} strength={2.5} initial={reduceMotion ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .8, delay: .2 }}>
            <LearningGraphic subjects={classSubjects} Icon={SubjectIcon} />
          </MotionSurface>
        </div>
        <div className={styles.communityHeroCut} aria-hidden />
      </section>

      <section className={styles.missionBridge}>
        <div className={styles.missionBridgeGlow} aria-hidden />
        <motion.div
          className={styles.missionBridgeInner}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className={styles.missionBridgeEyebrow}>
            <TypewriterText text="Illinois & Greater Chicago Area" delay={0.35} speed={52} />
          </span>
          <MotionText as="h2" inView lines={[
            <span className={styles.missionHeadlineLine}>Where you grow up</span>,
            <span className={styles.missionHeadlineLine}>shouldn&rsquo;t decide</span>,
            <span className={styles.missionHeadlineLine}>what you <em>learn.</em></span>,
          ]} />
          <p>
            Ascend-Ed is a student-led initiative helping to close Illinois' education gap through community classes, student-led fundraising, and support for under-resourced communities.
          </p>
          <div className={styles.missionBridgeActions}>
            <a className={`${styles.donateLink} cta-glow`} href={DONATE_URL} target="_blank" rel="noopener noreferrer">
              Donate Now <span aria-hidden>&rarr;</span>
            </a>
            <a href="#issue">Learn the Issue</a>
          </div>
          <p className={styles.donationHint}>On the donation page, enter <strong>Ascend</strong> in the Comment field.</p>
        </motion.div>
        <div className={styles.topDivider} aria-hidden />
        <div
          className={styles.missionBridgeWord}
          aria-hidden
        >
          <span>ASCEND TOGETHER</span>
          <span>ASCEND TOGETHER</span>

        </div>
        <div className={styles.missionYellowBar} aria-hidden />
      </section>
      </div>


      {/* ── LEGACY HERO (kept out of layout while the new class campaign is active) ── */}
      <section className={styles.legacyHero}>
        <div className={styles.heroLeft}>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className={styles.tag}
          >
            Illinois &amp; Greater Chicago Area
          </motion.div>

          <h1 className={styles.heroH1}>
            {[
              { text: 'Where you grow up', delay: 0.1 },
              { text: "shouldn’t decide", delay: 0.22 },
            ].map(({ text, delay }) => (
              <span key={text} className={styles.lineWrap}>
                <motion.span
                  className={styles.lineText}
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
                >
                  {text}
                </motion.span>
              </span>
            ))}
            <span className={styles.lineWrap}>
              <motion.span
                className={styles.lineText}
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.75, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              >
                what you <em>learn.</em>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className={styles.sub}
          >
            Ascend-Ed is a student-led initiative helping to close Illinois' education gap through community classes, student-led fundraising, and support for under-resourced communities.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className={styles.btnGroup}
          >
            <a className={`${styles.btnPrimary} cta-glow`} href={DONATE_URL} target="_blank" rel="noopener noreferrer">
              Donate Now
            </a>
            <button className={styles.btnGhost} onClick={() => navigate('/#issue')}>
              Learn the Issue
            </button>
          </motion.div>
        </div>

        <div className={styles.heroRight}>
          <svg className={styles.heroBg} viewBox="0 0 480 580" fill="none" aria-hidden>
            <circle cx="380" cy="100" r="220" fill="rgba(92,203,138,0.07)" />
            <circle cx="80" cy="460" r="160" fill="rgba(232,180,79,0.06)" />
            <rect x="60" y="80" width="2" height="380" fill="rgba(232,180,79,0.2)" />
            <rect x="120" y="140" width="2" height="260" fill="rgba(92,203,138,0.15)" />
          </svg>
          <div className={styles.heroTexture} aria-hidden />
          <div className={styles.classRibbon} aria-hidden>
            <span>Class-site sessions</span>
            <span>Student tutors</span>
            <span>Practice-first</span>
          </div>

          <div className={styles.rightLabel}>Community classes</div>
          <motion.div
            className={styles.classCard}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.classChrome} aria-hidden>
              <span />
              <span />
              <span />
              <strong>Ascend-Ed class hub</strong>
              <em>Open</em>
            </div>
            <span className={styles.classKicker}>Starting mid-June 2026</span>
            <h2 className={styles.classTitle}>Community classes built for useful practice.</h2>
            <p className={styles.classText}>
              Math, computer science, and SAT/ACT prep led by academically accomplished student tutors who are comfortable with advanced topics and know how to explain them clearly.
            </p>
            <div className={styles.classVisual} aria-hidden>
              <div className={styles.classVisualMain}>
                <span>Weekly focus</span>
                <strong>3 subjects</strong>
                <div>
                  <i style={{ '--w': '86%' }} />
                  <i style={{ '--w': '68%' }} />
                  <i style={{ '--w': '74%' }} />
                </div>
              </div>
              <div className={styles.classVisualSide}>
                <span>Access</span>
                <strong>Free + low cost</strong>
              </div>
            </div>
            <div className={styles.classMeta}>
              {classSubjects.map((subject) => (
                <span key={subject.label}>
                  <SubjectIcon type={subject.icon} />
                  <span>{subject.label}</span>
                </span>
              ))}
            </div>
            <button className={`${styles.classBtn} cta-glow`} onClick={() => navigate('/#register')}>
              Register <span aria-hidden>&rarr;</span>
            </button>
          </motion.div>
          <div className={styles.classNote}>
            Any money raised from classes goes back toward education access work in Illinois.
          </div>
        </div>

        <div className={styles.diagonalCut} aria-hidden />
      </section>

      {/* ── IMPACT NUMBERS BAND ── */}
      <HomeAbout />
      <HomePrograms />

      <div id="classes">
        <CommunityClasses />
      </div>

      <section className={styles.homeFaq} id="faq">
        <div className={styles.homeFaqInner}>
          <motion.div className={styles.homeFaqHeader} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span>Community class FAQ</span>
            <h2>What <em>families</em><b>should know.</b></h2>
            <p>Quick answers about eligibility, cost, location, and scheduling.</p>
          </motion.div>
          <div className={styles.homeFaqList}>
            {classFaqs.map((item, i) => (
              <motion.div
                className={styles.faqItem}
                key={item.question}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
              >
                <button
                  className={styles.faqQuestion}
                  type="button"
                  aria-expanded={openFaq === i}
                  aria-controls={`faq-answer-${i}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span>{item.question}</span>
                  <motion.i aria-hidden animate={{ rotate: openFaq === i ? 45 : 0 }}>+</motion.i>
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === i && (
                    <motion.div
                      id={`faq-answer-${i}`}
                      className={styles.faqAnswer}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={reduceMotion ? { duration: 0 } : { height: { duration: 0.38, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.22 } }}
                    >
                      <p>{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>


      <section ref={issueRef} className={styles.issueFeature} id="issue" aria-labelledby="issue-heading">
        <div className={styles.issueOneView}>
          <motion.div className={styles.issueBgWord} style={{ x: reduceMotion ? 0 : issueTrailX }} aria-hidden="true">ILLINOIS</motion.div>
          <motion.div
            className={styles.issueStory}
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: .65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className={styles.issueEyebrow}>The Issue</span>
            <MotionText as="h2" className={styles.issueOneTitle} id="issue-heading" inView lines={[
              'Education inequality in Illinois is not just a Chicago problem.',
              <em>It affects students across the state.</em>,
            ]} />
            <div className={styles.issueExplanation}>
              <p className={styles.issueLead}>
                In Illinois, school funding is closely tied to local property taxes. That means the resources a student receives can depend more on where they live instead of what they need.
              </p>
              <p className={styles.issueOneOrigin}>That&apos;s why we started <span>Ascend-Ed.</span></p>
            </div>
          </motion.div>

          <div className={styles.issueData}>
            <div className={styles.issueDataHeader}>Illinois education gap · key statistics</div>
            <div className={styles.issueStatGrid}>
              {issueStats.map((stat, index) => (
                <motion.div
                  key={stat.n}
                  className={styles.issueStatCard}
                  initial={reduceMotion ? false : { opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: .5, delay: index * .05, ease: [0.22, 1, 0.36, 1] }}
                >
                  <strong className={styles.issueStatNumber}><Counter {...stat.counter} /></strong>
                  <p className={styles.issueStatDescription}>{stat.d}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
        <motion.div
          className={styles.pullQuote}
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: .7, ease: [0.22, 1, 0.36, 1] }}
        >
          <svg className={styles.pqShape} viewBox="0 0 400 400" fill="none" aria-hidden="true">
            <circle cx="200" cy="200" r="196" stroke="rgba(7,26,18,0.1)" strokeWidth="1.5" />
            <circle cx="200" cy="200" r="140" stroke="rgba(7,26,18,0.07)" strokeWidth="1" />
          </svg>
          <div className={styles.pqInner}>
            <span className={styles.issueQuoteLabel}>Why this matters</span>
            <div className={styles.pqMark} aria-hidden="true">&ldquo;</div>
            <p className={styles.pqText}>Where you live should not decide <span>how far you go.</span></p>
            <div className={styles.pqSource}>Ascend-Ed</div>
          </div>
        </motion.div>
      </section>
      <section className={styles.getInvolvedSection} id="get-involved">
        <div className={styles.getInvolvedInner}>
          <motion.div
            className={styles.getInvolvedHeader}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <span className={styles.getInvolvedEyebrow}>Get Involved</span>
            <motion.h2
              className={styles.getInvolvedTitle}
              initial={reduceMotion ? false : 'hidden'}
              whileInView="show"
              viewport={{ once: true, amount: .7 }}
              variants={{ hidden: {}, show: { transition: { staggerChildren: .16, delayChildren: .08 } } }}
            >
              <motion.span className={styles.involvedWhite} variants={{ hidden: { opacity: 0, y: 24, filter: 'blur(7px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: .58, ease: [0.22, 1, 0.36, 1] } } }}>This is</motion.span>{' '}
              <motion.span className={styles.involvedAccentLine} variants={{ hidden: { opacity: 0, y: 24, filter: 'blur(7px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: .62, ease: [0.22, 1, 0.36, 1] } } }}>
                <span className={styles.involvedGold}>your state,</span>{' '}<em className={styles.involvedLime}>too.</em>
              </motion.span>
            </motion.h2>
            <p className={styles.getInvolvedSub}>You do not have to be a student to care about this. Whether you can teach, fundraise, donate, or share the mission, there is a way to help.</p>
          </motion.div>
        </div>
      </section>

      <section className={styles.donateSection} aria-labelledby="donate-title">
        <div className={styles.donateContent} id="donate">
          <span className={styles.donateEyebrow}>Most direct way to help</span>
          <h3 className={styles.donateTitle} id="donate-title">
            <span>The funding gap is real.</span>
            <span>Change starts <em>here.</em></span>
          </h3>
          <p className={styles.donateSub}>Your donation supports trusted education groups in Illinois. We track every contribution and post where it goes.</p>
          <div className={styles.donateAction}>
            <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className={styles.donateBtn}>Donate Now</a>
            <p className={styles.donateInstruction}>On the donation page, enter <strong>Ascend</strong> in the Comment field.</p>
          </div>
        </div>
      </section>

      <section className={styles.getInvolvedMore} id="more-ways-to-help">
        <div className={styles.getInvolvedInner}>
          <div className={styles.waysSection}>
            <motion.div
              className={styles.waysHeader}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className={styles.waysEyebrow}>More ways to help</span>
              <h3 className={styles.waysTitle}>Choose the role that fits you.</h3>
            </motion.div>

            {[
              { icon: 'teach', title: 'Teach', body: 'Lead a free tutoring session at one of our class-site grounds. We need help in math, computer science, and SAT/ACT prep.' },
              { id: 'fundraise', icon: 'fundraise', title: 'Fundraise', body: 'If you have event ideas, connections, or time to help coordinate, reach out. Every event is student-led.' },
              { icon: 'spread', title: 'Share', body: 'Post about it. Talk about it. Send this link to someone who should know.', href: INSTAGRAM_URL },
            ].map((w, i) => (
              <motion.div
                key={w.title}
                id={w.id}
                className={styles.wayRow}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
              >
                <div className={styles.wayBody}>
                  <div className={styles.wayTitle}>{w.title}</div>
                  <p className={styles.wayDesc}>{w.body}</p>
                  {w.href && <a className={styles.wayLink} href={w.href} target="_blank" rel="noopener noreferrer">Visit our Instagram</a>}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            className={styles.contactBand}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <p className={styles.bandKicker}>You do not need to do everything.</p>
            <p className={styles.bandText}>Pick one way to start.</p>
            <a href="mailto:future.ascended@gmail.com" className={styles.bandEmail}>
              future.ascended@gmail.com <span aria-hidden>↗</span>
            </a>
            <p className={styles.bandSub}>Tell us what you can offer, and we&apos;ll point you toward a useful next step.</p>
          </motion.div>
        </div>
      </section>

      <Marquee variant="light" />


      {/* ── PILLARS ── */}
      {/* ── BOTTOM CTA BAND ── */}
      <section className={styles.ctaBand}>
        <svg className={styles.ctaBg} viewBox="0 0 1200 300" fill="none" aria-hidden>
          <circle cx="1100" cy="150" r="200" stroke="rgba(92,203,138,0.1)" strokeWidth="1" />
          <circle cx="1100" cy="150" r="130" stroke="rgba(92,203,138,0.06)" strokeWidth="1" />
          <circle cx="80" cy="150" r="150" fill="rgba(92,203,138,0.04)" />
          <rect x="160" y="149" width="700" height="1" stroke="rgba(255,255,255,0.05)" />
        </svg>
        <div className={styles.ctaInner}>
          <motion.p
            className={styles.ctaEyebrow}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Illinois students can&apos;t wait until 2034
          </motion.p>
          <motion.h2
            className={styles.ctaHeadline}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className={styles.ctaJoin}>Join us</span> in closing the gap.
          </motion.h2>
          <motion.div
            className={styles.ctaBtns}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className={`${styles.ctaBtnPrimary} cta-glow`}>
              Donate Now
            </a>
            <button className={styles.ctaBtnSecondary} onClick={() => navigate('/#get-involved')}>
              Get Involved
            </button>
            <Link to="/store" className={styles.ctaBtnSecondary}>Shop the Store</Link>
          </motion.div>
          <p className={styles.ctaDonationHint}>On the donation page, enter <strong>Ascend</strong> in the Comment field.</p>
        </div>
      </section>

    </div>
  );
}
