import { useState, useEffect, useRef } from 'react';
import styles from './Breathing.module.css';

const Breathing = () => {
    const [isActive, setIsActive] = useState(false);
    const [phase, setPhase] = useState(0);
    const [progress, setProgress] = useState(0);
    const audioRef = useRef<HTMLAudioElement>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const currentPhaseRef = useRef(0);
    const currentProgressRef = useRef(0);

    const phases = ['ВДОХ', 'ДЕРЖАТЬ', 'ВЫДОХ', 'ДЕРЖАТЬ'];
    const phaseDuration = 4000;

    useEffect(() => {
        if (isActive) {
            intervalRef.current = setInterval(() => {
                currentProgressRef.current += 100 / (phaseDuration / 50);
                
                if (currentProgressRef.current >= 100) {
                    currentProgressRef.current = 0;
                    currentPhaseRef.current = (currentPhaseRef.current + 1) % 4;
                    

                    if (currentPhaseRef.current === 0 && audioRef.current) {
                        audioRef.current.currentTime = 0;
                        audioRef.current.play();
                    }
                    
                    setPhase(currentPhaseRef.current);
                }
                
                setProgress(currentProgressRef.current);
            }, 50);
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

    const handleStart = () => {
        currentPhaseRef.current = 0;
        currentProgressRef.current = 0;
        setPhase(0);
        setProgress(0);
        setIsActive(true);
        if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play();
        }
    };

    const handleStop = () => {
        setIsActive(false);
        currentPhaseRef.current = 0;
        currentProgressRef.current = 0;
        setProgress(0);
        setPhase(0);
    };

    return (
        <div className={styles.breathing}>
            <div className={styles.card}>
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
                    <source src="/audio/breath.mp3" type="audio/mpeg" />
                </audio>
            </div>
        </div>
    );
};

export default Breathing;