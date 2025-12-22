import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './BuyStars.module.css';
import CommonText from '../../components/CommonText/CommonText';
import Button from '../../components/Button/Button';
import { useNotification } from '../../components/Notification/NotificationContext';
import { useUser } from '../../components/Context/APIContext/UserContext';
import Modal from '../ModalWindow/Modal';
import { API_CONFIG } from '../../config/api';

interface StarPackage {
    id: number;
    stars: number;
    price: number;
    originalPrice: number;
    discount?: number;
    popular?: boolean;
}

const BuyStars = () => {
    const { showNotification } = useNotification();
    const { isAuthenticated, userData } = useUser();
    const navigate = useNavigate();
    const [selectedPackage, setSelectedPackage] = useState<number | null>(null);
    const [showAuthModal, setShowAuthModal] = useState(!isAuthenticated);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);

    const packages: StarPackage[] = [
        {
            id: 1,
            stars: 5,
            price: 100,
            originalPrice: 100
        },
        {
            id: 2,
            stars: 25,
            price: 440,
            originalPrice: 500,
            discount: 12
        },
        {
            id: 3,
            stars: 50,
            price: 800,
            originalPrice: 1000,
            discount: 20,
            popular: true
        },
        {
            id: 4,
            stars: 100,
            price: 1400,
            originalPrice: 2000,
            discount: 30
        }
    ];

    const handlePackageSelect = (packageId: number) => {
        setSelectedPackage(packageId);
    };

    const handleCopyPromoCode = async () => {
        if (!userData?.promoCode) return;
        try {
            await navigator.clipboard.writeText(userData.promoCode);
            showNotification('Промокод скопирован');
        } catch (error) {
            console.error('Ошибка копирования промокода:', error);
            showNotification('Не удалось скопировать промокод');
        }
    };

    const handlePurchase = async () => {
        if (!isAuthenticated) {
            setShowAuthModal(true);
            return;
        }
        
        if (!selectedPackage) {
            showNotification('Выберите пакет звезд');
            return;
        }
        
        const pkg = packages.find(p => p.id === selectedPackage);
        if (!pkg) return;
        
        try {
            const response = await fetch(`${API_CONFIG.baseURL}/api/create-payment`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    amount: pkg.price,
                    description: `Покупка ${pkg.stars} звезд`,
                    userId: userData?.id,
                    userEmail: userData?.email
                })
            });
            
            const payment = await response.json();
            
            if (response.ok && payment.confirmation?.confirmation_url) {
                window.location.href = payment.confirmation.confirmation_url;
            } else {
                throw new Error(payment.error || 'Ошибка создания платежа');
            }
        } catch (error) {
            console.error('Ошибка платежа:', error);
            const errorMessage = error instanceof Error ? error.message : 'Ошибка при создании платежа';
            showNotification(errorMessage);
        }
    };

    return (
        <div className={styles.buyStars}>
            <div className="container">
                <div className={styles.content}>
                    <div className={styles.header}>
                        <Link to="/MainPage" className={styles.backButton}>
                            ← Назад
                        </Link>
                        <CommonText className={styles.title}>
                            Купить звезды
                        </CommonText>
                        <CommonText className={styles.subtitle}>
                            Выберите подходящий пакет звезд
                        </CommonText>
                    </div>

                    <div className={styles.packages}>
                        {packages.map((pkg) => (
                            <div
                                key={pkg.id}
                                className={`${styles.package} ${
                                    selectedPackage === pkg.id ? styles.selected : ''
                                } ${pkg.popular ? styles.popular : ''}`}
                                onClick={() => handlePackageSelect(pkg.id)}
                            >
                                {pkg.popular && (
                                    <div className={styles.popularBadge}>
                                        Популярный
                                    </div>
                                )}
                                
                                <div className={styles.starsCount}>
                                    <span className={styles.starIcon}>⭐</span>
                                    <span className={styles.count}>{pkg.stars}</span>
                                </div>
                                
                                <div className={styles.pricing}>
                                    <div className={styles.currentPrice}>
                                        {pkg.price}₽
                                    </div>
                                    {pkg.discount && (
                                        <div className={styles.originalPrice}>
                                            {pkg.originalPrice}₽
                                        </div>
                                    )}
                                </div>
                                
                                {pkg.discount && (
                                    <div className={styles.discount}>
                                        Скидка {pkg.discount}%
                                    </div>
                                )}
                                
                                <div className={styles.perStar}>
                                    {(pkg.price / pkg.stars).toFixed(1)}₽ за звезду
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className={styles.actions}>
                        <Button 
                            className={styles.purchaseButton}
                            onClick={handlePurchase}
                            disabled={!selectedPackage}
                        >
                            Купить выбранный пакет
                        </Button>
                        
                        <div className={styles.info}>
                            <p>• Звезды зачисляются мгновенно</p>
                            <p>• Безопасная оплата</p>
                            <p>• Звезды не сгорают</p>
                        </div>
                    </div>

                    <div className={styles.referralSection}>
                        <CommonText className={styles.referralTitle}>
                            Реферальная программа
                        </CommonText>
                        <p className={styles.referralText}>
                            Делись своим промокодом — ты и новый пользователь получите по <strong>5 звезд</strong>.
                            Приглашать друзей можно без ограничений.
                        </p>

                        {userData ? (
                            <>
                                <div className={styles.promoCodeBox}>
                                    <span className={styles.promoCodeValue}>
                                        {userData.promoCode || '— — — — — — — —'}
                                    </span>
                                    <Button
                                        type="button"
                                        className={styles.copyPromoButton}
                                        onClick={handleCopyPromoCode}
                                        disabled={!userData.promoCode}
                                    >
                                        Скопировать
                                    </Button>
                                </div>
                                <ul className={styles.referralList}>
                                    <li>Скопируй код и отправь другу</li>
                                    <li>Пусть он введёт его при регистрации</li>
                                    <li>Оба получаете бонусные звезды</li>
                                </ul>
                            </>
                        ) : (
                            <div className={styles.referralCta}>
                                <p>Войди или зарегистрируйся, чтобы получить персональный промокод.</p>
                                <Link to="/Auth" className={styles.authLinkButton}>
                                    Перейти к регистрации
                                </Link>
                            </div>
                        )}
                    </div>
                    
                    <div className={styles.footer}>
                        <div className={styles.ownerInfo}>
                            <p>Чебан Александр Викторович</p>
                            <p>ИНН: 772158218541</p>
                        </div>
                        <div className={styles.legalLinks}>
                            <button 
                                className={styles.legalLink}
                                onClick={() => setShowOfferModal(true)}
                            >
                                Договор оферты
                            </button>
                            <span className={styles.separator}>•</span>
                            <button 
                                className={styles.legalLink}
                                onClick={() => setShowPrivacyModal(true)}
                            >
                                Политика конфиденциальности
                            </button>
                        </div>
                    </div>
                    
                    {/* Модалка авторизации */}
                    <Modal
                        text={
                            <>
                                Для покупки звезд необходимо войти в аккаунт.<br /><br />
                                <a
                                    href="#auth"
                                    className={styles.authLink}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setShowAuthModal(false);
                                        navigate('/Auth');
                                    }}
                                >
                                    Перейти к авторизации
                                </a>
                            </>
                        }
                        isOpen={showAuthModal}
                        onClose={() => setShowAuthModal(false)}
                    />
                    
                    {/* Модалка договора оферты */}
                    <Modal
                        text={
                            <div className={styles.modalContent}>
                                <h3>ПУБЛИЧНАЯ ОФЕРТА НА ПРЕДОСТАВЛЕНИЕ ЦИФРОВЫХ УСЛУГ</h3>
                                    <p><strong>1. ОБЩИЕ ПОЛОЖЕНИЯ</strong></p>
                                    <p>1.1. Настоящая оферта является публичной и регулирует отношения между Чебан Александр Викторович (ИНН: 772158218541) и Пользователем в рамках предоставления цифровых услуг приложения "ВотТак".</p>
                                    <p>1.2. Пользователь соглашается с условиями настоящей оферты в момент начала использования приложения или при покупке звезд.</p>
                                    
                                    <p><strong>2. УСЛУГИ</strong></p>
                                    <p>2.1. Приложение "ВотТак" предоставляет Пользователю возможность:</p>
                                    <p>• Анализа снов с помощью искусственного интеллекта</p>
                                    <p>• Гадания на картах Таро</p>
                                    <p>• Получения персонального гороскопа</p>
                                    <p>• Использования медитаций и дыхательных практик</p>
                                    <p>• Анализа совместимости "Я и ты"</p>
                                    <p>2.2. Для использования платных функций необходимо приобрести звезды. Информация о текущих тарифах публикуется в интерфейсе приложения.</p>
                                    
                                    <p><strong>3. ПОКУПКА ЗВЕЗД И ВОЗВРАТ СРЕДСТВ</strong></p>
                                    <p>3.1. Покупка звезд осуществляется Пользователем добровольно и означает согласие с условиями настоящей оферты.</p>
                                    <p>3.2. После покупки звезд возврат денежных средств не осуществляется, за исключением случаев технических сбоев.</p>
                                    <p>3.3. В случае технического сбоя, повлекшего некорректное списание средств, Пользователь может обратиться в службу поддержки.</p>
                                    
                                    <p><strong>4. ОТВЕТСТВЕННОСТЬ СТОРОН</strong></p>
                                    <p>4.1. Исполнитель не несет ответственности за субъективные ожидания Пользователя по качеству предоставляемых услуг.</p>
                                    <p>4.2. Исполнитель не несет ответственности за сбои в работе сервиса, вызванные техническими неполадками третьих лиц.</p>
                                    <p>4.3. Пользователь самостоятельно оценивает применимость полученной информации и несет полную ответственность за ее использование.</p>
                                    
                                    <p><strong>5. ЗАКЛЮЧИТЕЛЬНЫЕ ПОЛОЖЕНИЯ</strong></p>
                                    <p>5.1. Исполнитель оставляет за собой право вносить изменения в настоящую оферту без предварительного уведомления.</p>
                                    <p>5.2. Все споры подлежат урегулированию в соответствии с законодательством Российской Федерации.</p>
                                    
                                    <p><strong>6. КОНТАКТНАЯ ИНФОРМАЦИЯ</strong></p>
                                    <p>Чебан Александр Викторович</p>
                                    <p>ИНН: 772158218541</p>
                                    <p>Email: webneo@list.ru</p>
                            </div>
                        }
                        isOpen={showOfferModal}
                        onClose={() => setShowOfferModal(false)}
                    />
                    
                    {/* Модалка политики конфиденциальности */}
                    <Modal
                        text={
                            <div className={styles.modalContent}>
                                <h3>ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ</h3>
                                    <p><strong>Сервис ВотТак</strong></p>
                                    <p>Дата последнего обновления: 1 декабря 2025 г.</p>
                                    
                                    <p><strong>1. ОБЩИЕ ПОЛОЖЕНИЯ</strong></p>
                                    <p>1.1. Настоящая Политика конфиденциальности определяет порядок обработки персональных данных пользователей сервиса ВотТак.</p>
                                    <p>1.2. Оператором персональных данных является Чебан Александр Викторович, ИНН: 772158218541, Email: webneo@list.ru</p>
                                    <p>1.3. Использование Сервиса означает согласие пользователя с настоящей Политикой.</p>
                                    
                                    <p><strong>2. СОБИРАЕМЫЕ ПЕРСОНАЛЬНЫЕ ДАННЫЕ</strong></p>
                                    <p>2.1. Данные регистрации: имя, email, пароль</p>
                                    <p>2.2. Данные использования сервиса: запросы на анализ снов, вопросы к картам Таро</p>
                                    <p>2.3. Финансовые данные: история покупок звезд, текущий баланс</p>
                                    <p>2.4. Техническая информация: IP-адреса, данные об ошибках</p>
                                    
                                    <p><strong>3. ЦЕЛИ ОБРАБОТКИ ПЕРСОНАЛЬНЫХ ДАННЫХ</strong></p>
                                    <p>3.1. Предоставление услуг анализа снов и гадания на картах</p>
                                    <p>3.2. Обработка платежей и ведение учета баланса</p>
                                    <p>3.3. Улучшение качества сервиса</p>
                                    <p>3.4. Исполнение правовых обязательств</p>
                                    
                                    <p><strong>4. СРОКИ ОБРАБОТКИ ПЕРСОНАЛЬНЫХ ДАННЫХ</strong></p>
                                    <p>4.1. Активные пользователи: данные обрабатываются в течение всего периода использования</p>
                                    <p>4.2. Неактивные пользователи: данные удаляются через 3 года</p>
                                    <p>4.3. Финансовые данные: хранятся 5 лет согласно налоговому законодательству</p>
                                    
                                    <p><strong>5. ОБЕСПЕЧЕНИЕ БЕЗОПАСНОСТИ</strong></p>
                                    <p>5.1. Шифрование персональных данных при хранении и передаче</p>
                                    <p>5.2. Контроль доступа к информационным системам</p>
                                    <p>5.3. Регулярное обновление систем безопасности</p>
                                    
                                    <p><strong>6. ПРАВА СУБЪЕКТОВ ПЕРСОНАЛЬНЫХ ДАННЫХ</strong></p>
                                    <p>6.1. Получать информацию о обработке персональных данных</p>
                                    <p>6.2. Требовать уточнения, блокирования или уничтожения данных</p>
                                    <p>6.3. Отзывать согласие на обработку персональных данных</p>
                                    
                                    <p><strong>7. КОНТАКТНАЯ ИНФОРМАЦИЯ</strong></p>
                                    <p>Чебан Александр Викторович</p>
                                    <p>ИНН: 772158218541</p>
                                    <p>Email: webneo@list.ru</p>
                            </div>
                        }
                        isOpen={showPrivacyModal}
                        onClose={() => setShowPrivacyModal(false)}
                    />
                </div>
            </div>
        </div>
    );
};

export default BuyStars;