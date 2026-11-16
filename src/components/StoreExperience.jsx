import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useIsPresent, useMotionValue } from 'framer-motion';
import StoreAbstractBackdrop from './StoreAbstractBackdrop';
import StoreLogoVisual from './StoreLogoVisual';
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
    lines: ['Wear the', <em key="mission">mission.</em>],
    description: 'Everyday clothing that gives back. Each purchase supports our work to make education more accessible in Illinois.',
    backdrop: 'ASCEND',
  },
  {
    name: 'Style with a purpose',
    theme: 'paper',
    lines: ['Style with', <em key="purpose">a purpose.</em>],
    description: 'Find your next favorite tee or hoodie, and support a cause that matters every time you wear it.',
    backdrop: 'TOGETHER',
  },
  {
    name: 'Grow something good',
    theme: 'emerald',
    lines: ['Grow something', <em key="good">good.</em>],
    description: 'Help put learning within reach. Your purchase supports school supplies, technology, and community classes for local students.',
    backdrop: 'GROW',
  },
];

function Arrow({ previous = false, diagonal = false }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {diagonal
        ? <path d="M6 6h12v12M6 18 18 6" />
        : <path d={previous ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} />}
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

function LookbookScene({ scene, index, direction, reducedMotion, playing, onTransitionComplete }) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      id={`store-lookbook-scene-${index}`}
      className={`${styles.scene} ${styles[scene.theme]}`}
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${scenes.length}: ${scene.name}`}
      data-scene-motion={playing && isPresent}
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
      <div className={styles.atmosphere} aria-hidden="true">
        <div className={styles.backdropWord}>{scene.backdrop}</div>
      </div>


      <div className={styles.sceneInner}>
        <div className={styles.copy}>
          <h2 className={styles.headline}>
            {scene.lines.map((line, lineIndex) => (
              <span className={styles.headlineLine} key={lineIndex}>
                <span style={{ '--reveal-delay': `${lineIndex * .11}s` }}>{line}</span>
              </span>
            ))}
          </h2>
          <div className={styles.copyDetails}>
            <p className={styles.description}>{scene.description}</p>
            <a className={styles.collectionLink} href="#collection">
              <span>{STORE_UNDER_MAINTENANCE ? 'View store update' : 'Explore the collection'}</span><span className={styles.linkArrow}><Arrow diagonal /></span>
            </a>
          </div>
        </div>

        <div className={styles.visual} aria-hidden="true">
          {index === 1 && (
            <div className={styles.productFan}>
              <ProductBoard image={hoodie} className={styles.hoodieBoard} />
              <ProductBoard image={sunShirt} className={styles.creamBoard} />
              <ProductBoard image={blackShirt} className={styles.blackBoard} />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function StoreExperience() {
  const ref = useRef(null);
  const reducedMotion = useMotionPreference();
  const inView = useInView(ref, { amount: .1 });
  const [activeIndex, setActiveIndex] = useState(0);
  const timeRemaining = useMotionValue(1);
  const timerScene = useRef(-1);
  const [direction, setDirection] = useState(1);
  const [transitioning, setTransitioning] = useState(false);
  const transitionLock = useRef(false);
  const [focused, setFocused] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [logoReady, setLogoReady] = useState(false);
  const [abstractReady, setAbstractReady] = useState(false);
  const [outgoingIndex, setOutgoingIndex] = useState(null);
  const currentIndex = useRef(0);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const playing = inView && tabVisible && !reducedMotion;
  const autoAdvance = playing && !transitioning && !focused && (activeIndex === 0 ? logoReady : activeIndex === 2 ? abstractReady : true);
  const sceneDuration = activeIndex === 0 ? 9000 : AUTOPLAY_INTERVAL;
  const scene = scenes[activeIndex];
  const handleLogoReady = useCallback(() => setLogoReady(true), []);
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

  const countdown = useMemo(() => createStoreCountdown({
    onProgress: (value) => timeRemaining.set(value),
    onComplete: () => {
      transitionLock.current = true;
      setTransitioning(true);
      setDirection(1);
      setOutgoingIndex(currentIndex.current);
      currentIndex.current = (currentIndex.current + 1) % scenes.length;
      setActiveIndex(currentIndex.current);
    },
  }), [timeRemaining]);

  useEffect(() => {
    if (timerScene.current !== activeIndex) {
      timerScene.current = activeIndex;
      countdown.reset(sceneDuration);
    }
    if (autoAdvance) countdown.resume();
    else countdown.pause();
    return () => countdown.pause();
  }, [activeIndex, autoAdvance, sceneDuration, countdown]);

  const stepScene = (step) => {
    if (transitionLock.current) return;
    transitionLock.current = !reducedMotion;
    setTransitioning(!reducedMotion);
    const nextIndex = (activeIndex + step + scenes.length) % scenes.length;
    setDirection(step);
    setOutgoingIndex(activeIndex);
    currentIndex.current = nextIndex;
    setActiveIndex(nextIndex);
    setAnnouncement(`Scene ${nextIndex + 1} of ${scenes.length}: ${scenes[nextIndex].name}.`);
  };

  return (
    <section
      ref={ref}
      className={`${styles.experience} ${styles[scene.theme]}`}
      aria-labelledby="store-lookbook-title"
      aria-roledescription="carousel"
      data-store-scene={activeIndex}
      data-playing={playing}
      data-in-view={inView}
      data-auto-advance={autoAdvance}
      onPointerDown={() => setFocused(false)}
      onFocusCapture={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <h1 id="store-lookbook-title" className={styles.srOnly}>Ascend-Ed Store</h1>
      <p className={styles.srOnly} role="status" aria-atomic="true">{announcement}</p>
      <div className={styles.topBar}>
        <span className={styles.storeName}>Ascend-Ed <span>Store</span></span>
      </div>

      <StoreAbstractBackdrop scene={activeIndex} moving={playing} />

      <div id="store-lookbook-screens" className={styles.screens} aria-live="off">
        <AnimatePresence custom={direction}>
          <LookbookScene key={activeIndex} scene={scene} index={activeIndex} direction={direction} reducedMotion={reducedMotion} playing={playing} onTransitionComplete={finishTransition} />
        </AnimatePresence>
      </div>

      <motion.div
        className={`${styles.plantPosition} ${styles.logoPosition}`}
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: activeIndex === 0 && logoReady ? 1 : 0,
          x: '0%',
          y: '-50%',
          scale: 1,
          rotate: 0,
        }}
        transition={{ duration: reducedMotion ? 0 : TRANSITION_DURATION, ease }}
      >
        <div className={styles.plantDepth}>
          <StoreLogoVisual active={inView && tabVisible && (activeIndex === 0 || outgoingIndex === 0)} onReady={handleLogoReady} />
        </div>
      </motion.div>

      <motion.div
        className={styles.abstractPosition}
        aria-hidden="true"
        initial={false}
        animate={{ opacity: activeIndex === 2 && abstractReady ? 1 : 0 }}
        transition={{ duration: reducedMotion ? 0 : TRANSITION_DURATION, ease }}
      >
        <StorePlant preload={logoReady} active={inView && tabVisible && (activeIndex === 2 || outgoingIndex === 2)} onReady={handleAbstractReady} />
      </motion.div>

      <div
        className={styles.controls}
      >
        <div className={styles.arrowControls}>
          <button type="button" className={styles.arrowButton} aria-label="Previous store scene" aria-controls="store-lookbook-screens" onClick={() => stepScene(-1)}><Arrow previous /></button>
          <button type="button" className={styles.arrowButton} aria-label="Next store scene" aria-controls="store-lookbook-screens" onClick={() => stepScene(1)}><Arrow /></button>
        </div>
        <div
          className={styles.slideTimer}
          role="img"
          aria-label={reducedMotion ? 'Automatic slide advance is off' : 'Time remaining on this slide'}
        >
          <motion.span className={styles.slideTimerLine} style={{ scaleX: timeRemaining }} />
        </div>
      </div>
    </section>
  );
}
