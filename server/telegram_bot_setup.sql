-- Добавляем поля для Telegram интеграции в таблицу users
ALTER TABLE users 
ADD COLUMN telegram_id BIGINT UNIQUE,
ADD COLUMN telegram_username VARCHAR(255),
ADD INDEX idx_telegram_id (telegram_id);

-- Создаем таблицу для транзакций покупки звезд
CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_telegram_id BIGINT NOT NULL,
    stars_amount INT NOT NULL,
    payment_amount INT NOT NULL, -- в копейках
    payment_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_telegram_id (user_telegram_id),
    INDEX idx_created_at (created_at)
);

-- Обновляем существующих пользователей, добавляя им звезды если их нет
UPDATE users SET stars = 3 WHERE stars IS NULL OR stars = 0;