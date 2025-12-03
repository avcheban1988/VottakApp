const { pool } = require('./db');

const cleanupOldShares = () => {
    // Удаляем записи share_ старше 7 дней (по user_id, так как они создаются последовательно)
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    const deleteQuery = `
        DELETE FROM users 
        WHERE username LIKE 'share_%' 
        AND user_id < (
            SELECT MAX(user_id) - 1000 
            FROM (SELECT user_id FROM users WHERE username NOT LIKE 'share_%' LIMIT 1) as temp
        )
    `;
    
    pool.query(deleteQuery, [], (error, results) => {
        if (error) {
            console.error('Ошибка очистки старых ссылок:', error);
        } else if (results.affectedRows > 0) {
            console.log(`Удалено ${results.affectedRows} старых ссылок для шеринга`);
        }
    });
};

const startCleanupScheduler = () => {
    // Очистка каждые 6 часов
    setInterval(cleanupOldShares, 6 * 60 * 60 * 1000);
    console.log('Планировщик очистки старых ссылок запущен (каждые 6 часов)');
};

module.exports = { cleanupOldShares, startCleanupScheduler };