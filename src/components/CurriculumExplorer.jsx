import { forwardRef, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './CurriculumExplorer.module.css';

const ease = [.22, 1, .36, 1];
const panelVariants = {
  enter: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0 },
  leave: { opacity: 0, y: -4, transition: { duration: .13, ease } },
};
const topicVariants = {
  enter: { opacity: 0, y: 10 },
  visible: (index) => ({ opacity: 1, y: 0, transition: { duration: .42, delay: .035 * index, ease } }),
};

const SubjectContent = forwardRef(function SubjectContent({ subject, reduceMotion }, ref) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      ref={ref}
      className={styles.layout}
      aria-hidden={!isPresent}
      inert={!isPresent ? true : undefined}
      variants={reduceMotion ? undefined : panelVariants}
      initial={reduceMotion ? false : 'enter'}
      animate={reduceMotion ? { opacity: 1, y: 0 } : 'visible'}
      exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : 'leave'}
      transition={{ duration: reduceMotion ? 0 : .42, ease }}
    >
      <div className={styles.overview}>
        <span className={styles.kicker}>{subject.short}</span>
        <h3>{subject.title}</h3>
        <p>{subject.body}</p>
        {subject.audience && <p className={styles.audience}>{subject.audience}.</p>}
      </div>
      <div className={styles.topics}>
        <h4>What we can work on</h4>
        <ul>
          {subject.materials.map(([title, detail], index) => (
            <motion.li key={title} custom={index} variants={reduceMotion ? undefined : topicVariants} animate={reduceMotion ? { opacity: 1, y: 0 } : undefined} transition={reduceMotion ? { duration: 0 } : undefined}>
              <h5>{title}</h5>
              <p>{detail}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
});

function SubjectIcon({ type }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {type === 'math' && <><path d="M4 7h6M7 4v6M15 7h5M5 15l4 4m0-4-4 4M15 17h5" /><circle cx="17.5" cy="13.5" r=".8" fill="currentColor" stroke="none" /><circle cx="17.5" cy="20.5" r=".8" fill="currentColor" stroke="none" /></>}
      {type === 'code' && <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="m9 8-2 2 2 2m6-4 2 2-2 2M12 17v3m-4 0h8" /></>}
      {type === 'test' && <><rect x="5" y="4" width="14" height="17" rx="2" /><rect x="9" y="2" width="6" height="4" rx="1" /><path d="m8 11 1 1 2-2m2 1h3m-8 5 1 1 2-2m2 1h3" /></>}
    </svg>
  );
}

export default function CurriculumExplorer({ subjects, applicationUrl }) {
  const [active, setActive] = useState(0);
  const [panelHeight, setPanelHeight] = useState(null);
  const contentRef = useRef(null);
  const id = useId();
  const reduceMotion = useMotionPreference();
  const subject = subjects[active];

  useLayoutEffect(() => {
    const content = contentRef.current;
    const measure = () => setPanelHeight(content.getBoundingClientRect().height);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  const changeWithKeyboard = (event, index) => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % subjects.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + subjects.length) % subjects.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = subjects.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    event.currentTarget.parentElement.children[next].focus();
  };

  return (
    <div className={styles.explorer}>
      <p className={styles.intro}>Our student tutors bring advanced coursework and a patient, practical approach. Explore a subject to see what you can work on together.</p>
      <div className={styles.tabs} role="tablist" aria-label="Explore subjects">
        {subjects.map((item, index) => (
          <button key={item.type} type="button" role="tab" id={`${id}-tab-${index}`} aria-controls={`${id}-panel`} aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={(event) => changeWithKeyboard(event, index)}>
            <span className={styles.tabIcon}><SubjectIcon type={item.type} /></span>
            {item.title}
            {active === index && <motion.span className={styles.activeTab} layoutId={reduceMotion ? undefined : `${id}-active-tab`} transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38 }} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0} className={styles.panel}>
        <motion.div className={styles.panelStage} animate={{ height: panelHeight ?? 'auto' }} initial={false} transition={{ duration: reduceMotion ? 0 : .4, ease }}>
          <div ref={contentRef} className={styles.panelContent}>
            <AnimatePresence initial={false} mode="popLayout">
              <SubjectContent key={subject.type} subject={subject} reduceMotion={reduceMotion} />
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
      <div className={styles.apply}>
        <div><h4>Let’s find your starting point.</h4><p>National India Hub is enrolling now. Tell us what you’d like help with.</p></div>
        <a href={applicationUrl} target="_blank" rel="noopener noreferrer">Register Now</a>
      </div>
    </div>
  );
}
