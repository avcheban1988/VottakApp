-- Переводим поле premium из tinyint(1) в INT UNSIGNED,
-- чтобы корректно хранить баланс звезд >127
ALTER TABLE `users`
    MODIFY `premium` INT UNSIGNED NOT NULL DEFAULT 0;







