import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useIsPresent, useMotionValue, useSpring } from 'framer-motion';
import StoreAbstractBackdrop from './StoreAbstractBackdrop';
import StoreLogoVisual from './StoreLogoVisual';
import StoreOrbit from './StoreOrbit';
import StorePlant from './StorePlant';
import useMotionPreference from '../hooks/useMotionPreference';
import { createStoreCountdown } from '../utils/storeCountdown';
import { STORE_UNDER_MAINTENANCE } from '../data/storeStatus';
import sunShirt from '../assets/sunShirtFront.png';
import blackShirt from '../assets/blackShirtFront.png';
import hoodie from '../assets/hoodie_front.png';
import styles from './StoreExperience.module.css';

const AUTOPLAY_INTERVAL = 6000;
const ease = [.22, 1, .36, 1];
const TRANSITION_DURATION = .8;
const slideVariants = {
  enter: { opacity: 0, zIndex: 2 },
  visible: { opacity: 1, zIndex: 2 },
  exit: { opacity: 0, zIndex: 1 },
};
const scenes = [
  {
    name: 'Wear the mission',
    theme: 'forest',
    lines: ['Wear the', 'mission.'],
    description: 'Everyday clothing that gives back. Each purchase supports our work to make education more accessible in Illinois.',
  },
  {
    name: 'Style with a purpose',
    theme: 'paper',
    lines: ['Style with', 'a purpose.'],
    description: 'Find your next favorite tee or hoodie, and support a cause that matters every time you wear it.',
  },
  {
    name: 'Be a part of something good',
    theme: 'emerald',
    lines: ['Be a part of', 'something good.'],
    description: 'Help put learning within reach. Your purchase supports school supplies, technology, and community classes for local students.',
  },
];

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4v16m-7-7 7 7 7-7" />
    </svg>
  );
}

function ProductBoard({ image, className = '' }) {
  return (
    <div className={`${styles.productEntrance} ${className}`}>
      <div className={styles.productBoard}>
        <div className={styles.boardImage}><img src={image} alt="" draggable="false" decoding="async" /></div>
      </div>
    </div>
  );
}

function LookbookScene({ scene, index, direction, reducedMotion, onTransitionComplete }) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      id={`store-lookbook-scene-${index}`}
      className={`${styles.scene} ${styles[scene.theme]}`}
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${scenes.length}: ${scene.name}`}
      aria-hidden={!isPresent}
      inert={!isPresent ? true : undefined}
      custom={direction}
      style={{ '--scene-direction': direction }}
      variants={slideVariants}
      initial={reducedMotion ? false : 'enter'}
      animate="visible"
      exit="exit"
      transition={{ duration: reducedMotion ? 0 : TRANSITION_DURATION, ease }}
      onAnimationComplete={(phase) => { if (phase === 'visible' && isPresent) onTransitionComplete(); }}
    >
      <h2 className={styles.headline}>
        {scene.lines.map((line, lineIndex) => (
          <span className={styles.headlineLine} key={lineIndex}>
            <span style={{ '--reveal-delay': `${lineIndex * .1}s` }}>{line}</span>
          </span>
        ))}
      </h2>
      <p className={styles.description}>{scene.description}</p>
      <a className={styles.collectionLink} href="#collection">
        <span>{STORE_UNDER_MAINTENANCE ? 'View store update' : 'Explore the collection'}</span>
        <span className={styles.linkArrow}><Arrow /></span>
      </a>
    </motion.div>
  );
}

const tiltSpring = { stiffness: 68, damping: 18 };

export default function StoreExperience({ opening = false, onReady }) {
  const ref = useRef(null);
  const reducedMotion = useMotionPreference();
  const inView = useInView(ref, { amount: .1 });
  const [activeIndex, setActiveIndex] = useState(0);
  const timeRemaining = useMotionValue(1);
  const countdown = useRef(null);
  const [direction, setDirection] = useState(1);
  const [transitioning, setTransitioning] = useState(false);
  const transitionLock = useRef(false);
  const rotateX = useSpring(0, tiltSpring);
  const rotateY = useSpring(0, tiltSpring);
  const [focused, setFocused] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [logoReady, setLogoReady] = useState(false);
  const [abstractReady, setAbstractReady] = useState(false);
  const [outgoingIndex, setOutgoingIndex] = useState(null);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const visible = inView && tabVisible;
  const playing = visible && !opening && !reducedMotion;
  const autoAdvance = playing && !transitioning && !focused && (activeIndex === 0 ? logoReady : activeIndex === 2 ? abstractReady : true);
  const sceneDuration = activeIndex === 0 ? 9000 : activeIndex === 2 ? 8000 : AUTOPLAY_INTERVAL;
  const scene = scenes[activeIndex];
  const handleLogoReady = useCallback(() => {
    setLogoReady(true);
    onReady?.();
  }, [onReady]);
  const handleAbstractReady = useCallback(() => setAbstractReady(true), []);
  const finishTransition = useCallback(() => {
    transitionLock.current = false;
    setTransitioning(false);
    setOutgoingIndex(null);
  }, []);

  useEffect(() => {
    // Decode the large product photos before the second scene animates in.
    [hoodie, sunShirt, blackShirt].forEach((src) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = src;
      image.decode?.().catch(() => {});
    });
  }, []);

  useEffect(() => {
    const updateVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  const stepScene = useCallback((step, announce = true) => {
    if (transitionLock.current) return;
    transitionLock.current = !reducedMotion;
    setTransitioning(!reducedMotion);
    const nextIndex = (activeIndex + step + scenes.length) % scenes.length;
    setDirection(Math.sign(step));
    setOutgoingIndex(reducedMotion ? null : activeIndex);
    setActiveIndex(nextIndex);
    if (announce) setAnnouncement(`Scene ${nextIndex + 1} of ${scenes.length}: ${scenes[nextIndex].name}.`);
  }, [activeIndex, reducedMotion]);

  useEffect(() => {
    const timer = createStoreCountdown({
      onProgress: (value) => timeRemaining.set(value),
      onComplete: () => stepScene(1, false),
    });
    timer.reset(sceneDuration);
    countdown.current = timer;
    return () => timer.pause();
  }, [stepScene, sceneDuration, timeRemaining]);

  useEffect(() => {
    const timer = countdown.current;
    if (autoAdvance) timer.resume();
    return () => timer.pause();
  }, [autoAdvance, stepScene]);

  const moveVisual = (event) => {
    if (!playing || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    rotateX.set((.5 - (event.clientY - bounds.top) / bounds.height) * 12);
    rotateY.set(((event.clientX - bounds.left) / bounds.width - .5) * 18);
  };

  const resetVisual = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const fade = { duration: reducedMotion ? 0 : TRANSITION_DURATION, ease };
  const logoActive = visible && (activeIndex === 0 || outgoingIndex === 0);
  const plantActive = visible && (activeIndex === 2 || outgoingIndex === 2);

  return (
    <section
      ref={ref}
      className={`${styles.experience} ${styles[scene.theme]}`}
      aria-labelledby="store-lookbook-title"
      aria-roledescription="carousel"
      inert={opening}
      data-store-scene={activeIndex}
      data-playing={playing}
      data-opening={opening}
      data-in-view={inView}
      data-auto-advance={autoAdvance}
      onPointerMove={moveVisual}
      onPointerLeave={resetVisual}
      onPointerDown={() => setFocused(false)}
      onFocusCapture={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <StoreAbstractBackdrop scene={activeIndex} moving={playing} />

      <div className={styles.copy}>
        <h1 id="store-lookbook-title" className={styles.storeName}>
          Ascend-Ed · Store
        </h1>
        <p className={styles.srOnly} role="status" aria-atomic="true">{announcement}</p>
        <div id="store-lookbook-screens" className={styles.screens} aria-live="off">
          <AnimatePresence custom={direction}>
            <LookbookScene key={activeIndex} scene={scene} index={activeIndex} direction={direction}
              reducedMotion={reducedMotion} onTransitionComplete={finishTransition} />
          </AnimatePresence>
        </div>
      </div>

      <motion.div className={styles.visual} aria-hidden="true"
        style={reducedMotion ? undefined : { rotateX, rotateY, transformPerspective: 1200 }}>
        <StoreOrbit />
        <div className={styles.projection} />
        <motion.div className={styles.logoPosition} initial={false}
          animate={{ opacity: activeIndex === 0 ? 1 : 0 }} transition={fade}>
          <StoreLogoVisual active={logoActive} onReady={handleLogoReady} />
        </motion.div>
        <AnimatePresence>
          {activeIndex === 1 && (
            <motion.div className={styles.productFan}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
              <ProductBoard image={hoodie} className={styles.hoodieBoard} />
              <ProductBoard image={sunShirt} className={styles.creamBoard} />
              <ProductBoard image={blackShirt} className={styles.blackBoard} />
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div className={styles.plantPosition} initial={false}
          animate={{ opacity: activeIndex === 2 ? 1 : 0 }} transition={fade}>
          <StorePlant preload={logoReady && !opening} active={plantActive} onReady={handleAbstractReady} />
        </motion.div>
      </motion.div>

      <div className={styles.controls}>
        <div className={styles.slideTimer} role="group" aria-label="Choose a store scene">
          {scenes.map((item, index) => (
            <button type="button" className={styles.segment} key={item.theme}
              aria-label={item.name} aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => index !== activeIndex && stepScene(index - activeIndex)}>
              {index === activeIndex && <motion.span className={styles.slideTimerLine} style={{ scaleX: timeRemaining }} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
