const { pool } = require('./db');

const cleanupOldShares = () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    
    const deleteQuery = 'DELETE FROM users WHERE username LIKE "share_%" AND created_at < ?';
    pool.query(deleteQuery, [threeDaysAgo], (error, results) => {
        if (error) {
            console.error('Ошибка очистки старых ссылок:', error);
        } else if (results.affectedRows > 0) {
            console.log(`Удалено ${results.affectedRows} старых ссылок`);
        }
    });
};

const startCleanupScheduler = () => {
    // Очистка каждые 24 часа
    setInterval(cleanupOldShares, 24 * 60 * 60 * 1000);
};

module.exports = { cleanupOldShares, startCleanupScheduler };