import { useId } from 'react';
import Counter from './Counter';
import styles from './AboutImpact.module.css';

const stats = [
  { label: 'Raised for education access', value: 5, prefix: '$', suffix: 'K+', accessibleValue: 'Over 5,000 dollars' },
  { label: 'Local fundraisers hosted', value: 3, accessibleValue: '3' },
  { label: 'Students tutored across 3 community sites', value: 100, suffix: '+', accessibleValue: '100+' },
];

export default function AboutImpact({ className = '' }) {
  const titleId = useId();

  return (
    <section className={`${styles.impact} ${className}`} aria-labelledby={titleId} data-about-impact>
      <h3 id={titleId}>Our impact so far.</h3>
      <dl className={styles.stats}>
        {stats.map((stat) => (
          <div className={styles.stat} key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>
              <span aria-hidden="true"><Counter to={stat.value} prefix={stat.prefix} suffix={stat.suffix} /></span>
              <span className={styles.srOnly}>{stat.accessibleValue}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
