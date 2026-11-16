import { Children, Fragment, isValidElement } from 'react';
import { motion } from 'framer-motion';
import PageTrail from './PageTrail';
import MotionText from './MotionText';
import useMotionPreference from '../hooks/useMotionPreference';
import styles from './EditorialHero.module.css';

export default function EditorialHero({ chapter, eyebrow, title, description, items, variant }) {
  const reducedMotion = useMotionPreference();
  const titleLines = isValidElement(title) && title.type === Fragment ? Children.toArray(title.props.children) : [title];

  return (
    <section className={`${styles.hero} ${variant ? styles[variant] : ''}`}>
      <div className={styles.grid} aria-hidden />
      <div className={styles.orbit} aria-hidden />

      <div className={styles.copy}>
        <svg className={styles.growthDrawing} viewBox="0 0 360 480" fill="none" aria-hidden="true">
          <motion.path d="M48 468C63 349 147 281 230 91M97 326C25 304 24 241 37 194c68 29 91 71 60 132ZM154 238C108 176 131 109 174 72c38 60 32 115-20 166ZM206 142C226 72 285 48 338 56c-18 67-61 97-132 86Z" initial={reducedMotion ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: .2 }} transition={{ duration: reducedMotion ? 0 : 2.1, delay: reducedMotion ? 0 : .3, ease: [.22, 1, .36, 1] }} />
        </svg>
        <motion.div className={styles.chapter} initial={reducedMotion ? false : { opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: reducedMotion ? 0 : .55 }}>
          {chapter && <span>{chapter}</span>}<strong>{eyebrow}</strong>
        </motion.div>
        <MotionText as="h1" lines={titleLines} delay={.08} inView />
        <motion.p initial={reducedMotion ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: reducedMotion ? 0 : .65, delay: reducedMotion ? 0 : .3, ease: [.22, 1, .36, 1] }}>{description}</motion.p>
      </div>

      <div className={styles.mapPanel}>
        <motion.div
          className={styles.mapInner}
          initial={reducedMotion ? false : { opacity: 0, x: 22 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: .2 }}
          transition={{ duration: reducedMotion ? 0 : .75, delay: reducedMotion ? 0 : .16, ease: [.22, 1, .36, 1] }}
        >
          {variant === 'community' ? <PageTrail items={items} /> : <>
          <span className={styles.mapLabel}>Explore this page</span>
          <div className={styles.mapList}>
            {items.map((item, i) => {
              const Item = item.href ? motion.a : motion.div;
              return (
              <Item
                key={item.label}
                className={styles.mapItem}
                href={item.href}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: .2 }}
                transition={{ delay: reducedMotion ? 0 : .15 + i * .08, duration: reducedMotion ? 0 : .55, ease: [.22, 1, .36, 1] }}
              >
                <span>0{i + 1}</span>
                <div><strong>{item.label}</strong><small>{item.detail}</small></div>
                <i aria-hidden />
                <motion.span className={styles.mapRule} aria-hidden="true" initial={reducedMotion ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: reducedMotion ? 0 : .85, delay: reducedMotion ? 0 : .25 + i * .08, ease: [.22, 1, .36, 1] }} />
              </Item>
              );
            })}
          </div>
          </>}
        </motion.div>
      </div>
      <div className={styles.goldSweep} aria-hidden />
    </section>
  );
}
