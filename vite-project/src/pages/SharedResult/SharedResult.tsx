import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { API_CONFIG } from '../../config/api';
import styles from './SharedResult.module.css';
import CommonText from '../../components/CommonText/CommonText';
import Button from '../../components/Button/Button';

interface SharedContent {
    text?: string;
    card?: string;
    interpretation?: string;
}

const SharedResult = () => {
    const { shareId } = useParams<{ shareId: string }>();
    const [content, setContent] = useState<SharedContent | null>(null);
    const [type, setType] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchSharedResult = async () => {
            try {
                const response = await fetch(`${API_CONFIG.baseURL}/auth/share/${shareId}`);
                
                if (response.ok) {
                    const data = await response.json();
                    setType(data.type);
                    setContent(data.content);
                } else {
                    setError(true);
                }
            } catch (err) {
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        if (shareId) {
            fetchSharedResult();
        }
    }, [shareId]);

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.content}>
                    <CommonText>Загрузка...</CommonText>
                </div>
            </div>
        );
    }

    if (error || !content) {
        return (
            <div className={styles.container}>
                <div className={styles.content}>
                    <CommonText>Результат не найден или ссылка устарела</CommonText>
                    <Link to="/">
                        <Button>Перейти к приложению</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.content}>
                <CommonText>
                    {type === 'dream' ? 'Анализ сна' : 
                     type === 'compatibility' ? 'Анализ совместимости' : 
                     'Гадание на картах Таро'}
                </CommonText>
                
                <div className={styles.result}>
                    {(type === 'dream' || type === 'compatibility') && content.text && (
                        <div className={styles.dreamResult}>
                            {content.text.split('\n').map((paragraph, index) => (
                                <p key={index} className={styles.paragraph}>
                                    {paragraph}
                                </p>
                            ))}
                        </div>
                    )}
                    
                    {type === 'tarot' && (
                        <div className={styles.tarotResult}>
                            <div className={styles.cardName}>
                                Карта: {content.card}
                            </div>
                            <div className={styles.interpretation}>
                                {content.interpretation?.split('\n').map((paragraph, index) => (
                                    <p key={index} className={styles.paragraph}>
                                        {paragraph}
                                    </p>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
                
                <div className={styles.actions}>
                    <CommonText className={styles.tryText}>
                        Хотите получить свой анализ?
                    </CommonText>
                    <a href="https://t.me/vottakappbot" target="_blank" rel="noopener noreferrer">
                        <Button className={styles.botButton}>ПОПРОБОВАТЬ В БОТЕ</Button>
                    </a>
                      <a href="https://vittakapp.ru" target="_blank" rel="noopener noreferrer">
                        <Button className={styles.botButton}>или на сайте</Button>
                    </a>
                    <Link to="/">
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default SharedResult;