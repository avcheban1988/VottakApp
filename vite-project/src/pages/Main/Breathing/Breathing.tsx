import { useState, useEffect, useRef } from 'react';
import styles from './Breathing.module.css';
import breathAudio from '../../../assets/audio/breath.mp3';

const Breathing = () => {
    const [isActive, setIsActive] = useState(false);
    const [phase, setPhase] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isSoundEnabled, setIsSoundEnabled] = useState(true);
    const isSoundEnabledRef = useRef(true);
    const audioRef = useRef<HTMLAudioElement>(null);
    const intervalRef = useRef<number | null>(null);
    const currentPhaseRef = useRef(0);
    const currentProgressRef = useRef(0);

    const phases = ['ВДОХ', 'ДЕРЖАТЬ', 'ВЫДОХ', 'ДЕРЖАТЬ'];
    const phaseDuration = 4000;

    useEffect(() => {
        // Держим актуальное значение звука для интервала и гасим звук сразу при выключении
        isSoundEnabledRef.current = isSoundEnabled;
        if (!isSoundEnabled && audioRef.current) {
            audioRef.current.pause();
        }
    }, [isSoundEnabled]);

    useEffect(() => {
        if (isActive) {
            intervalRef.current = setInterval(() => {
                currentProgressRef.current += 100 / (phaseDuration / 100);
                
                if (currentProgressRef.current >= 100) {
                    currentProgressRef.current = 0;
                    currentPhaseRef.current = (currentPhaseRef.current + 1) % 4;
                    
                    if (currentPhaseRef.current === 0 && audioRef.current && isSoundEnabledRef.current) {
                        audioRef.current.volume = 0.3;
                        audioRef.current.currentTime = 0;
                        audioRef.current.play().catch(e => console.log('Аудио не воспроизведено:', e));
                    }
                    
                    setPhase(currentPhaseRef.current);
                }
                
                setProgress(currentProgressRef.current);
            }, 100);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isActive]);

    const restartPractice = async () => {
        currentPhaseRef.current = 0;
        currentProgressRef.current = 0;
        setPhase(0);
        setProgress(0);
        setIsActive(true);
        if (audioRef.current && isSoundEnabledRef.current) {
            audioRef.current.volume = 0.3;
            audioRef.current.currentTime = 0;
            try {
                await audioRef.current.play();
            } catch (error) {
                console.log('Не удалось воспроизвести аудио:', error);
            }
        }
    };

    const handleStart = async () => {
        await restartPractice();
    };

    const handleStop = () => {
        setIsActive(false);
        currentPhaseRef.current = 0;
        currentProgressRef.current = 0;
        setProgress(0);
        setPhase(0);
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
    };

    return (
        <div className={styles.breathing}>
            <div className={styles.card}>
                <button 
                    className={styles.soundToggle}
                    onClick={() => {
                        const next = !isSoundEnabled;
                        setIsSoundEnabled(next);
                        isSoundEnabledRef.current = next;

                        // Всегда перезапускаем практику с начала при смене звука
                        if (audioRef.current) {
                            audioRef.current.pause();
                            audioRef.current.currentTime = 0;
                        }
                        restartPractice();
                    }}
                    title={isSoundEnabled ? 'Отключить звук' : 'Включить звук'}
                >
                    {isSoundEnabled ? '🔊' : '🔇'}
                </button>
                <h2>Дыхание по квадрату</h2>
                <p className={styles.description}>
                    Техника Navy SEALs для быстрого снятия стресса
                </p>
                
                <div className={styles.squareContainer}>
                    <div 
                        className={styles.square}
                        style={{
                            '--progress': `${progress}`,
                            '--phase': phase
                        } as React.CSSProperties}
                    >
                        <div className={styles.slider} />
                        <div className={styles.phaseText}>
                            {phases[phase]}
                        </div>
                    </div>
                </div>

                <div className={styles.controls}>
                    {!isActive ? (
                        <button className={styles.startBtn} onClick={handleStart}>
                            НАЧАТЬ
                        </button>
                    ) : (
                        <button className={styles.stopBtn} onClick={handleStop}>
                            СТОП
                        </button>
                    )}

                </div>

                <audio ref={audioRef} preload="auto">
                    <source src={breathAudio} type="audio/mpeg" />
                </audio>
            </div>
        </div>
    );
};

export default Breathing;