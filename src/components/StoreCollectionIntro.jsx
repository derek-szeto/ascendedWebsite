import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import StoreNatureJourney from './StoreNatureJourney';
import creamShirt from '../assets/sunShirtFront.png';
import creamPrint from '../assets/sunShirtBack.png';
import blackShirt from '../assets/blackShirtFront.png';
import blackPrint from '../assets/blackShirtBack.png';
import hoodie from '../assets/hoodie_front.png';
import hoodiePrint from '../assets/hoodie_back.png';
import styles from './StoreCollectionIntro.module.css';

const merchandise = [
  { front: hoodie, back: hoodiePrint, alt: 'Steady Rise hoodie with a turtle climbing stairs' },
  { front: creamShirt, back: creamPrint, alt: 'Ascend Together shirt with a sun and a plant growing from a book' },
  { front: blackShirt, back: blackPrint, alt: 'Bridge the Gap shirt with a turtle and green steps' },
];

function MerchCard({ item, index, reducedMotion, progress }) {
  const card = useRef(null);
  const inView = useInView(card, { once: true, amount: .5 });
  const travel = index === 1 ? -28 : 28;
  const y = useTransform(progress, [0, 1], [travel, -travel]);
  const [loaded, setLoaded] = useState(false);

  return (
    <motion.div ref={card} className={styles.card} style={{ y: reducedMotion ? 0 : y }}>
      <motion.div className={styles.cardSurface} data-reveal={loaded && (inView || reducedMotion)}
        style={{ '--delay': `${index * .16}s` }}
        initial={reducedMotion ? false : { opacity: 0, scale: .93 }}
        whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: .18 }}
        transition={{ duration: reducedMotion ? 0 : .7, ease: [.22, 1, .36, 1] }}>
        <img src={item.front} alt="" loading="lazy" decoding="async" />
        <div className={styles.print}>
          <img src={item.back} alt={item.alt} loading="lazy" decoding="async" onLoad={() => setLoaded(true)} />
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function StoreCollectionIntro() {
  const ref = useRef(null);
  const reducedMotion = useMotionPreference();
  const inView = useInView(ref, { amount: .08 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // Motion values update transforms directly, without rendering React on scroll.
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: .5, restDelta: .0005 });
  const copyY = useTransform(scrollProgress, [0, 1], [28, -28]);
  const [tabVisible, setTabVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const moving = inView && tabVisible && !reducedMotion;
  useEffect(() => {
    const updateVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  return (
    <section ref={ref} className={styles.intro} data-collection-motion={moving} aria-labelledby="collection-story-title">
      <StoreNatureJourney animated active={moving} theme="paper" ambient />
      <div className={styles.stage}>
        <motion.div className={styles.copy} style={{ y: reducedMotion ? 0 : copyY }}>
          <motion.h2 id="collection-story-title" className={styles.title}
            initial={reducedMotion ? false : 'hidden'} whileInView="visible"
            viewport={{ once: true, amount: .3 }}
            variants={{ hidden: {}, visible: { transition: { staggerChildren: reducedMotion ? 0 : .1 } } }}>
            <span className={styles.titleLine}>
              <motion.span variants={{ hidden: { y: '110%', opacity: 0 }, visible: { y: '0%', opacity: 1 } }}
                transition={{ duration: reducedMotion ? 0 : .65, ease: [.22,1,.36,1] }}>Our everyday</motion.span>
            </span>{' '}
            <em className={styles.titleLine}>
              <motion.span variants={{ hidden: { y: '110%', opacity: 0 }, visible: { y: '0%', opacity: 1 } }}
                transition={{ duration: reducedMotion ? 0 : .65, ease: [.22,1,.36,1] }}>essentials.</motion.span>
            </em>
          </motion.h2>
          <motion.p initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .3 }}
            transition={{ duration: reducedMotion ? 0 : .55, delay: reducedMotion ? 0 : .15 }}>
            A purpose you carry with you
          </motion.p>
        </motion.div>

        <div className={styles.products}>
          {merchandise.map((item, index) => <MerchCard key={item.back} item={item} index={index} reducedMotion={reducedMotion} progress={scrollProgress} />)}
        </div>
      </div>

    </section>
  );
}
