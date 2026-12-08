ALTER TABLE `candidates`
    ADD COLUMN `last_reminder_at` DATETIME(3) NULL,
    ADD COLUMN `reminder_count` INTEGER NOT NULL DEFAULT 0;
