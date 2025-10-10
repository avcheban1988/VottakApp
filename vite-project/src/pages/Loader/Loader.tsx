import { useEffect, useState } from 'react';
import styles from './Loader.module.css';
interface LoaderProps {
    backgroundImage?: string;
    visible?: boolean; // if provided, controls fade in/out while mounted
}

const Loader: React.FC<LoaderProps> = ({ backgroundImage, visible = true }) => {
    const containerStyle = backgroundImage
        ? { backgroundImage: `url(${backgroundImage})` }
        : {};

    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // trigger fade-in on mount
        setIsVisible(true);
    }, []);

    useEffect(() => {
        // allow external control when parent keeps component mounted
        setIsVisible(visible);
    }, [visible]);

    return (
        <div className={`${styles.loaderContainer} ${isVisible ? styles.visible : ''}`} style={containerStyle}>
            <div className={styles.plWrap}>
                <div className={styles.pl}>
                <div className={styles.bubble}>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                </div>
                <div className={styles.bubble}>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                </div>
                <div className={styles.bubble}>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                    <div className={styles.bubbleDrop}></div>
                </div>
                </div>
            </div>
        </div>
    );
};

export default Loader;
