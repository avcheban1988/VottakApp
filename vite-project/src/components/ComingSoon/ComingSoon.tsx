import styles from './ComingSoon.module.css';


const ComingSoon = () => {
  return (
    <div className={styles['coming-soon']}>
      <div className={styles.styles}>
        <h2>Этот раздел еще находится в разработке</h2>
        <p>Мы активно работаем над ним — скоро он будет доступен!</p>
        <div className={styles.icon}>🛠️</div>
      </div>
    </div>
  );
};

export default ComingSoon;
