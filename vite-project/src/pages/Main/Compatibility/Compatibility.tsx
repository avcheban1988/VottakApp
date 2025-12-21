import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './Compatibility.module.css';
import CommonText from '../../../components/CommonText/CommonText';
import Button from '../../../components/Button/Button';
import Input from '../../../components/Input/Input';
import Modal from '../../ModalWindow/Modal';
import Loader from '../../Loader/Loader';
import { useUser } from '../../../components/Context/APIContext/UserContext';
import { useNotification } from '../../../components/Notification/NotificationContext';
import { API_CONFIG } from '../../../config/api';
import birdsCompatibility from '../../../assets/img/MainPage/Compatibility/birds.gif';

const Compatibility = () => {
    const { isAuthenticated, userData } = useUser();
    const { showNotification } = useNotification();
    const navigate = useNavigate();
    const formRef = useRef<HTMLFormElement>(null);
    
    const [showForm, setShowForm] = useState(true);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [showStarsModal, setShowStarsModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [resultText, setResultText] = useState('');
    const [isResultFadingOut, setIsResultFadingOut] = useState(false);
    const [shareModal, setShareModal] = useState({ isOpen: false, url: '' });
    
    const [formData, setFormData] = useState({
        userBirthTime: '',
        partnerName: '',
        partnerBirthDate: '',
        partnerBirthTime: '',
        partnerZodiacSign: ''
    });

    const zodiacSigns = [
        { value: 'aries', label: 'Овен' },
        { value: 'taurus', label: 'Телец' },
        { value: 'gemini', label: 'Близнецы' },
        { value: 'cancer', label: 'Рак' },
        { value: 'leo', label: 'Лев' },
        { value: 'virgo', label: 'Дева' },
        { value: 'libra', label: 'Весы' },
        { value: 'scorpio', label: 'Скорпион' },
        { value: 'sagittarius', label: 'Стрелец' },
        { value: 'capricorn', label: 'Козерог' },
        { value: 'aquarius', label: 'Водолей' },
        { value: 'pisces', label: 'Рыбы' }
    ];

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const showUserTimeTooltip = () => {
        showNotification('Желательно указать время рождения для более точного анализа совместимости.');
    };

    const showPartnerTimeTooltip = () => {
        showNotification('Желательно указать время рождения партнера для более точного анализа совместимости.');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!isAuthenticated) {
            setShowAuthModal(true);
            return;
        }

        if (!formData.partnerBirthDate) {
            showNotification('Укажите дату рождения партнера');
            return;
        }

        if (!formData.partnerName.trim()) {
            showNotification('Укажите имя партнера');
            return;
        }

        if (!formData.partnerZodiacSign) {
            showNotification('Выберите знак зодиака партнера');
            return;
        }

        // Валидация возраста партнера
        const birthDate = new Date(formData.partnerBirthDate);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        if (birthDate > today) {
            showNotification('Дата рождения не может быть в будущем');
            return;
        }
        
        if (age < 10 || age > 120) {
            showNotification('Возраст партнера должен быть от 10 до 120 лет');
            return;
        }

        if (!userData?.premium || (typeof userData.premium === 'number' && userData.premium < 1)) {
            setShowStarsModal(true);
            return;
        }

        setIsLoading(true);
        setShowForm(false);

        try {
            const response = await fetch(`${API_CONFIG.baseURL}/api/compatibility`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    userBirthTime: formData.userBirthTime,
                    partnerName: formData.partnerName,
                    partnerBirthDate: formData.partnerBirthDate,
                    partnerBirthTime: formData.partnerBirthTime,
                    partnerZodiacSign: formData.partnerZodiacSign
                })
            });

            const data = await response.json();

            if (response.ok) {
                setResultText(data.analysis);
            } else {
                throw new Error(data.error || 'Ошибка анализа совместимости');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showNotification('Произошла ошибка при анализе совместимости');
            setShowForm(true);
        } finally {
            setIsLoading(false);
        }
    };

    const formatUserBirthDate = () => {
        if (!(userData as any)?.birthdate) return '';
        return new Date((userData as any).birthdate).toLocaleDateString('ru-RU');
    };

    return (
        <div className={styles.compatibility}>
            <div className="container">
                <div className={styles.content}>
                    {!isAuthenticated ? (
                        <div className={styles.authRequired}>
                            <div className={styles.authImagePlaceholder}>
                                <img src={birdsCompatibility} alt="Birds" className={styles.authGif} />
                            </div>
                            <CommonText className={styles.authTitle}>
                                Для использования этой функции необходимо авторизоваться
                            </CommonText>
                            <button
                                className={styles.authButton}
                                onClick={() => navigate('/Auth')}
                            >
                                Авторизоваться
                            </button>
                        </div>
                    ) : (
                        <>
                            <CommonText className={styles.description}>
                                Мы проанализируем данные второго человека и звёзды подскажут вашу совместимость.
                            </CommonText>

                    {isLoading && (
                        <Loader />
                    )}

                    {showForm && !isLoading && (
                        <div className={styles.formContainer}>
                            <form ref={formRef} onSubmit={handleSubmit}>
                                <div className={styles.section}>
                                    <CommonText className={styles.sectionTitle}>
                                        Ваши данные
                                    </CommonText>
                                    
                                    <div className={styles.inputGroup}>
                                        <Input
                                            id="userName"
                                            type="text"
                                            placeholder="Ваше имя"
                                            value={userData?.name || ''}
                                            disabled
                                            required
                                        />
                                    </div>
                                    
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label} htmlFor="userBirthDate">Дата рождения</label>
                                        <Input
                                            id="userBirthDate"
                                            type="text"
                                            placeholder="Дата рождения"
                                            value={formatUserBirthDate()}
                                            disabled
                                            required
                                        />
                                    </div>
                                    
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label} htmlFor="userBirthTime">Время рождения</label>
                                        <Input
                                            id="userBirthTime"
                                            type="time"
                                            placeholder="Время рождения (необязательно)"
                                            value={formData.userBirthTime}
                                            onChange={(e) => handleInputChange('userBirthTime', e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            className={styles.tooltipButton}
                                            onClick={showUserTimeTooltip}
                                        >
                                            ?
                                        </button>
                                    </div>
                                </div>

                                <div className={styles.section}>
                                    <CommonText className={styles.sectionTitle}>
                                        Данные партнера
                                    </CommonText>
                                    
                                    <div className={styles.inputGroup}>
                                        <Input
                                            id="partnerName"
                                            type="text"
                                            placeholder="Имя партнера"
                                            value={formData.partnerName}
                                            onChange={(e) => handleInputChange('partnerName', e.target.value)}
                                            required
                                        />
                                    </div>
                                    
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label} htmlFor="partnerBirthDate">Дата рождения</label>
                                        <Input
                                            id="partnerBirthDate"
                                            type="date"
                                            placeholder="Дата рождения"
                                            value={formData.partnerBirthDate}
                                            onChange={(e) => handleInputChange('partnerBirthDate', e.target.value)}
                                            min={new Date(new Date().getFullYear() - 120, 0, 1).toISOString().split('T')[0]}
                                            max={new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>
                                    
                                    <div className={styles.inputGroup}>
                                        <label className={styles.label} htmlFor="partnerBirthTime">Время рождения</label>
                                        <Input
                                            id="partnerBirthTime"
                                            type="time"
                                            placeholder="Время рождения (необязательно)"
                                            value={formData.partnerBirthTime}
                                            onChange={(e) => handleInputChange('partnerBirthTime', e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            className={styles.tooltipButton}
                                            onClick={showPartnerTimeTooltip}
                                        >
                                            ?
                                        </button>
                                    </div>
                                    
                                    <div className={styles.inputGroup}>
                                        <select
                                            className={styles.select}
                                            value={formData.partnerZodiacSign}
                                            onChange={(e) => handleInputChange('partnerZodiacSign', e.target.value)}
                                            required
                                        >
                                            <option value="">Знак</option>
                                            {zodiacSigns.map(sign => (
                                                <option key={sign.value} value={sign.value}>
                                                    {sign.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <Button type="submit" className={styles.submitButton}>
                                    ОТПРАВИТЬ
                                </Button>
                            </form>
                        </div>
                    )}

                    {resultText && (
                        <div className={`${styles.answer} ${isResultFadingOut ? styles.fadeOut : ''}`}>
                            <div className={styles.prediction}>
                                {resultText.split('\n').map((paragraph, index) => (
                                    <p key={index} className={styles.paragraph}>
                                        {paragraph}
                                    </p>
                                ))}
                            </div>
                            <div className={styles.actionsRow}>
                                <Button className={styles.againButton} onClick={() => {
                                    setIsResultFadingOut(true);
                                    setTimeout(() => {
                                        setShowForm(true);
                                        setResultText('');
                                        setIsResultFadingOut(false);
                                        setFormData({
                                            userBirthTime: '',
                                            partnerName: '',
                                            partnerBirthDate: '',
                                            partnerBirthTime: '',
                                            partnerZodiacSign: ''
                                        });
                                    }, 300);
                                }}>
                                    попробовать еще раз
                                </Button>
                                
                                <Button className={styles.copyButton} onClick={async () => {
                                    try {
                                        if (navigator.clipboard) {
                                            await navigator.clipboard.writeText(resultText);
                                        } else {
                                            const textArea = document.createElement('textarea');
                                            textArea.value = resultText;
                                            document.body.appendChild(textArea);
                                            textArea.select();
                                            document.execCommand('copy');
                                            document.body.removeChild(textArea);
                                        }
                                        showNotification('Результат скопирован!');
                                    } catch (error) {
                                        console.error('Ошибка копирования:', error);
                                        showNotification('Ошибка копирования');
                                    }
                                }}>
                                    скопировать результат
                                </Button>
                                
                                <Button className={styles.shareButton} onClick={async () => {
                                    try {
                                        const token = localStorage.getItem('token');
                                        const headers: HeadersInit = { 'Content-Type': 'application/json' };
                                        if (token) {
                                            headers['Authorization'] = `Bearer ${token}`;
                                        }
                                        
                                        const response = await fetch(`${API_CONFIG.baseURL}/auth/saveResult`, {
                                            method: 'POST',
                                            headers,
                                            body: JSON.stringify({
                                                type: 'compatibility',
                                                content: { text: resultText }
                                            })
                                        });
                                        
                                        if (response.ok) {
                                            const data = await response.json();
                                            setShareModal({ isOpen: true, url: data.shareUrl });
                                        } else {
                                            showNotification('Ошибка создания ссылки');
                                        }
                                    } catch (error) {
                                        showNotification('Ошибка создания ссылки');
                                    }
                                }}>
                                    поделиться результатом
                                </Button>
                            </div>
                        </div>
                    )}

                    <Modal
                        text={
                            <>
                                Для использования этой функции необходимо 
                                <a
                                    href="#auth"
                                    className={styles.fakeLink}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowAuthModal(false);
                                        navigate('/Auth');
                                    }}
                                >
                                    авторизоваться
                                </a>
                            </>
                        }
                        isOpen={showAuthModal}
                        onClose={() => setShowAuthModal(false)}
                    />

                    <Modal
                        text={
                            <>
                                У вас недостаточно звезд для анализа совместимости.<br />
                                <strong>Купите звезды</strong>, чтобы продолжить.<br /><br />
                                <a
                                    href="#buy-stars"
                                    className={styles.fakeLink}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowStarsModal(false);
                                        navigate('/buy-stars');
                                    }}
                                >
                                    Купить звезды
                                </a>
                            </>
                        }
                        isOpen={showStarsModal}
                        onClose={() => setShowStarsModal(false)}
                    />

                    <Modal
                        text={
                            <>
                                Этой ссыкой можно поделиться!<br /><br />
                                <div className={styles.shareUrl}>
                                    {shareModal.url}
                                </div>
                                <br />
                                <button
                                    className={styles.copyUrlButton}
                                    onClick={async () => {
                                        try {
                                            if (navigator.clipboard) {
                                                await navigator.clipboard.writeText(shareModal.url);
                                            } else {
                                                const textArea = document.createElement('textarea');
                                                textArea.value = shareModal.url;
                                                document.body.appendChild(textArea);
                                                textArea.select();
                                                document.execCommand('copy');
                                                document.body.removeChild(textArea);
                                            }
                                            showNotification('Ссылка скопирована!');
                                        } catch (error) {
                                            showNotification('Ошибка копирования');
                                        }
                                    }}
                                >
                                    Скопировать ссылку
                                </button>
                            </>
                        }
                        isOpen={shareModal.isOpen}
                        onClose={() => setShareModal({ isOpen: false, url: '' })}
                    />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Compatibility;