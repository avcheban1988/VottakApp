import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './PaymentSuccess.module.css';
import CommonText from '../../components/CommonText/CommonText';
import Button from '../../components/Button/Button';

const PaymentSuccess = () => {
    useEffect(() => {
        // Закрываем вкладку через 5 секунд
        const timer = setTimeout(() => {
            window.close();
        }, 5000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className={styles.paymentSuccess}>
            <div className="container">
                <div className={styles.content}>
                    <div className={styles.icon}>✅</div>
                    <CommonText className={styles.title}>
                        Платеж успешно выполнен!
                    </CommonText>
                    <CommonText className={styles.subtitle}>
                        Звезды зачислены на ваш счет
                    </CommonText>
                    <div className={styles.actions}>
                        <Button onClick={() => window.close()}>
                            Закрыть окно
                        </Button>
                        <Link to="/MainPage" className={styles.link}>
                            Перейти в приложение
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;