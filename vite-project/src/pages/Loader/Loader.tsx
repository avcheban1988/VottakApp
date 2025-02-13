import styles from './Loader.module.css';

interface LoaderProps {
    backgroundImage?: string;
}

const Loader: React.FC<LoaderProps> = ({ backgroundImage }) => {
    const containerStyle = backgroundImage
        ? { backgroundImage: `url(${backgroundImage})` }
        : {};

    return (
        <div className={styles.loaderContainer} style={containerStyle}>
            <div className={styles.loader}></div>
        </div>
    );
};

export default Loader;
