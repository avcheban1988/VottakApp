import { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './BuyStars.module.css';
import CommonText from '../../components/CommonText/CommonText';
import Button from '../../components/Button/Button';
import { useNotification } from '../../components/Notification/NotificationContext';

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
    const [selectedPackage, setSelectedPackage] = useState<number | null>(null);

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
            price: 200,
            originalPrice: 250,
            discount: 20
        },
        {
            id: 3,
            stars: 50,
            price: 350,
            originalPrice: 500,
            discount: 30,
            popular: true
        },
        {
            id: 4,
            stars: 100,
            price: 600,
            originalPrice: 1000,
            discount: 40
        }
    ];

    const handlePackageSelect = (packageId: number) => {
        setSelectedPackage(packageId);
    };

    const handlePurchase = () => {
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
                </div>
            </div>
        </div>
    );
};

export default BuyStars;