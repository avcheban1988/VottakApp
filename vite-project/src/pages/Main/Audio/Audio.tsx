import { useState, useRef, useEffect } from 'react';
import styles from './Audio.module.css';
import meditationAudio from '../../../assets/audio/Music/Meditation.mp3';
import musicForDeepDreams from '../../../assets/audio/Music/music for deep dreams.mp3';
import musicForDreams from '../../../assets/audio/Music/music for dreams.mp3';
import rainInForest from '../../../assets/audio/Music/rain in forest.mp3';
import seaBank from '../../../assets/audio/Music/sea bank.mp3';
import soundOfNature from '../../../assets/audio/Music/sound of nature.mp3';
import rainWithThunder from '../../../assets/audio/Music/SHum_dozhdya_i_grozy.mp3';

interface Track {
    id: number;
    title: string;
    duration: string;
    // ПУТЬ К АУДИОФАЙЛУ - ЗАМЕНИТЕ НА РЕАЛЬНЫЕ ПУТИ
    src: string; // Например: '/audio/rain.mp3'
}

const Audio = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.7);
    const [showPlaylist, setShowPlaylist] = useState(false);
    const [modalClosing, setModalClosing] = useState(false);
    const [sleepTimer, setSleepTimer] = useState<number | null>(null);
    const [timeLeft, setTimeLeft] = useState<number | null>(null);
    
    const audioRef = useRef<HTMLAudioElement>(null);
    const timerRef = useRef<number | null>(null);

    // ПЛЕЙЛИСТ
    const tracks: Track[] = [
        { id: 1, title: 'Для медитации', duration: '36:29', src: meditationAudio },
        { id: 2, title: 'Музыка для глубокого сна', duration: '87:00', src: musicForDeepDreams },
        { id: 3, title: 'Музыка в Лесу', duration: '20:35', src: musicForDreams },
        { id: 4, title: 'Дождь в Лесу', duration: '9:15', src: rainInForest },
        { id: 5, title: 'Морской берег', duration: '9:36', src: seaBank },
        { id: 6, title: 'Ночной океан', duration: '72:34', src: soundOfNature },
        { id: 7, title: 'Дождь с грозой', duration: '60:00', src: rainWithThunder }
    ];

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => setCurrentTime(audio.currentTime);
        const updateDuration = () => setDuration(audio.duration);

        audio.addEventListener('timeupdate', updateTime);
        audio.addEventListener('loadedmetadata', updateDuration);
        audio.addEventListener('ended', handleTrackEnd);
        
        // Зацикливание музыки
        audio.loop = true;

        return () => {
            audio.removeEventListener('timeupdate', updateTime);
            audio.removeEventListener('loadedmetadata', updateDuration);
            audio.removeEventListener('ended', handleTrackEnd);
        };
    }, [currentTrack]);

    useEffect(() => {
        if (sleepTimer && timeLeft !== null) {
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev === null || prev <= 1) {
                        handleStop();
                        setSleepTimer(null);
                        return null;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [sleepTimer, timeLeft]);

    const handlePlay = () => {
        if (!currentTrack) {
            setCurrentTrack(tracks[0]);
            return;
        }
        
        const audio = audioRef.current;
        if (audio) {
            audio.play();
            setIsPlaying(true);
        }
    };

    const handlePause = () => {
        const audio = audioRef.current;
        if (audio) {
            audio.pause();
            setIsPlaying(false);
        }
    };

    const handleStop = () => {
        const audio = audioRef.current;
        if (audio) {
            audio.pause();
            audio.currentTime = 0;
            setIsPlaying(false);
            setCurrentTime(0);
        }
    };

    const handleTrackEnd = () => {
        // Трек зациклен, поэтому это событие не должно срабатывать
        // Оставляем для совместимости
        setIsPlaying(false);
        setCurrentTime(0);
    };

    const closeModal = () => {
        setModalClosing(true);
        setTimeout(() => {
            setShowPlaylist(false);
            setModalClosing(false);
        }, 300);
    };

    const handleTrackSelect = (track: Track) => {
        if (currentTrack?.id !== track.id) {
            handleStop();
            setCurrentTrack(track);
            // Автоматически запускаем воспроизведение нового трека
            setTimeout(() => {
                const audio = audioRef.current;
                if (audio) {
                    audio.play();
                    setIsPlaying(true);
                }
            }, 100);
        }
        closeModal();
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVolume = parseFloat(e.target.value);
        setVolume(newVolume);
        if (audioRef.current) {
            audioRef.current.volume = newVolume;
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTime = parseFloat(e.target.value);
        setCurrentTime(newTime);
        if (audioRef.current) {
            audioRef.current.currentTime = newTime;
        }
    };

    const setSleepTimerMinutes = (minutes: number) => {
        setSleepTimer(minutes);
        setTimeLeft(minutes * 60);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatTimerTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={styles.audioPlayer}>
            <div className={styles.playerCard}>
                <h2 className={styles.title}>Аудио для сна</h2>
                
                {currentTrack && (
                    <audio
                        ref={audioRef}
                        src={currentTrack.src}
                        loop
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                    />
                )}

                <div className={styles.trackInfo}>
                    <h3 className={styles.trackTitle}>
                        {currentTrack ? currentTrack.title : 'Выберите трек'}
                    </h3>
                </div>

                {currentTrack && (
                    <div className={styles.progressContainer}>
                        <span className={styles.time}>{formatTime(currentTime)}</span>
                        <input
                            type="range"
                            min="0"
                            max={duration || 0}
                            value={currentTime}
                            onChange={handleSeek}
                            className={styles.progressBar}
                        />
                        <span className={styles.time}>{formatTime(duration)}</span>
                    </div>
                )}

                <div className={styles.controls}>
                    <button 
                        className={styles.controlBtn}
                        onClick={handleStop}
                        disabled={!currentTrack}
                    >
                        <img src="/src/assets/icons/MainPage/Music/stop.png" alt="Стоп" className={styles.controlIcon} />
                    </button>
                    <button 
                        className={`${styles.controlBtn} ${styles.playBtn}`}
                        onClick={isPlaying ? handlePause : handlePlay}
                    >
                        <img 
                            src={isPlaying ? "/src/assets/icons/MainPage/Music/pause.png" : "/src/assets/icons/MainPage/Music/play.png"} 
                            alt={isPlaying ? "Пауза" : "Воспроизвести"} 
                            className={styles.controlIcon} 
                        />
                    </button>
                    <button 
                        className={styles.controlBtn}
                        onClick={() => setShowPlaylist(true)}
                    >
                        <img src="/src/assets/icons/MainPage/Music/playlist.png" alt="Плейлист" className={styles.controlIcon} />
                    </button>
                </div>

                <div className={styles.volumeContainer}>
                    <img src="/src/assets/icons/MainPage/Music/volume.png" alt="Громкость" className={styles.volumeIcon} />
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={volume}
                        onChange={handleVolumeChange}
                        className={styles.volumeSlider}
                    />
                </div>

                <div className={styles.sleepTimer}>
                    <h4>Таймер сна</h4>
                    <div className={styles.timerButtons}>
                        <button 
                            className={styles.timerBtn}
                            onClick={() => setSleepTimerMinutes(10)}
                        >
                            10 мин
                        </button>
                        <button 
                            className={styles.timerBtn}
                            onClick={() => setSleepTimerMinutes(20)}
                        >
                            20 мин
                        </button>
                        <button 
                            className={styles.timerBtn}
                            onClick={() => setSleepTimerMinutes(30)}
                        >
                            30 мин
                        </button>
                        {timeLeft !== null && (
                            <button 
                                className={styles.timerBtn}
                                onClick={() => {
                                    setSleepTimer(null);
                                    setTimeLeft(null);
                                }}
                            >
                                Отменить
                            </button>
                        )}
                    </div>
                    {timeLeft !== null && (
                        <div className={styles.timerDisplay}>
                            Осталось: {formatTimerTime(timeLeft)}
                        </div>
                    )}
                </div>

                {/* Модальное окно плейлиста */}
                {(showPlaylist || modalClosing) && (
                    <div className={`${styles.modal} ${modalClosing ? styles.modalClosing : ''}`} onClick={closeModal}>
                        <div className={`${styles.modalContent} ${modalClosing ? styles.modalContentClosing : ''}`} onClick={(e) => e.stopPropagation()}>
                            <h4>Плейлист</h4>
                            {tracks.map(track => (
                                <div 
                                    key={track.id}
                                    className={`${styles.trackItem} ${currentTrack?.id === track.id ? styles.active : ''}`}
                                    onClick={() => handleTrackSelect(track)}
                                >
                                    <span className={styles.trackName}>{track.title}</span>
                                    <span className={styles.trackDuration}>{track.duration}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Audio;