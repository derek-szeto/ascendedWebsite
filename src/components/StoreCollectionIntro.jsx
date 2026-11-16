import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import useMotionPreference from '../hooks/useMotionPreference';
import StoreNatureJourney from './StoreNatureJourney';
import creamShirt from '../assets/sunShirtFront.png';
import blackShirt from '../assets/blackShirtFront.png';
import hoodie from '../assets/hoodie_front.png';
import styles from './StoreCollectionIntro.module.css';

const merchandise = [
  { image: hoodie, className: 'hoodie', travelX: -12, travelY: 65, angle: -14, turn: -2 },
  { image: creamShirt, className: 'cream', travelX: 12, travelY: 38, angle: 12, turn: 2 },
  { image: blackShirt, className: 'black', travelX: 5, travelY: 85, angle: -3, turn: -2.5 },
];

function MerchCard({ item, index, reducedMotion, progress }) {
  const x = useTransform(progress, [0, 1], [item.travelX, -item.travelX]);
  const y = useTransform(progress, [0, 1], [item.travelY, -item.travelY]);
  const rotate = useTransform(progress, [0, 1], [item.angle + item.turn, item.angle - item.turn]);

  return (
    <motion.div
      className={`${styles.card} ${styles[item.className]}`}
      style={{ x: reducedMotion ? 0 : x, y: reducedMotion ? 0 : y, rotate: reducedMotion ? item.angle : rotate }}
    >
      <motion.div className={styles.cardSurface}
        initial={reducedMotion ? false : { opacity: 0, y: 22, scale: .97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: .1 }}
        transition={{ duration: reducedMotion ? 0 : .75, delay: reducedMotion ? 0 : index * .1, ease: [.22, 1, .36, 1] }}>
        <img src={item.image} alt="" loading="lazy" decoding="async" draggable="false" />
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
            Pieces you reach for. A purpose you carry with you.
          </motion.p>
        </motion.div>

        <div className={styles.products} aria-hidden="true">
          {merchandise.map((item, index) => <MerchCard key={item.className} item={item} index={index} reducedMotion={reducedMotion} progress={scrollProgress} />)}
        </div>
      </div>

      <div className={styles.typographicBand} aria-hidden="true">
        <div className={styles.bandTrack}>
          {[0, 1, 2, 3].map((copy) => <span key={copy}>Wear the mission <i>&#10035;</i> Ascend together <i>&#10035;</i></span>)}
        </div>
      </div>
    </section>
  );
}
