import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './BuyStars.module.css';
import CommonText from '../../components/CommonText/CommonText';
import Button from '../../components/Button/Button';
import { useNotification } from '../../components/Notification/NotificationContext';
import { useUser } from '../../components/Context/APIContext/UserContext';
import Modal from '../ModalWindow/Modal';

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

    const packages: StarPackage[] = [
        {
            id: 1,
            stars: 5,
            price: 50,
            originalPrice: 50
        },
        {
            id: 2,
            stars: 25,
            price: 220,
            originalPrice: 250,
            discount: 12
        },
        {
            id: 3,
            stars: 50,
            price: 400,
            originalPrice: 500,
            discount: 20,
            popular: true
        },
        {
            id: 4,
            stars: 100,
            price: 700,
            originalPrice: 1000,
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

    const handlePurchase = () => {
        if (!isAuthenticated) {
            setShowAuthModal(true);
            return;
        }
        
        if (!selectedPackage) {
            showNotification('Выберите пакет звезд');
            return;
        }
        
        const pkg = packages.find(p => p.id === selectedPackage);
        showNotification(`Скоро будет доступна покупка ${pkg?.stars} звезд за ${pkg?.price}₽`);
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
                            Выберите подходящий пакет звезд для анализа снов и гадания на картах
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
                </div>
            </div>
        </div>
    );
};

export default BuyStars;