/*
  Warnings:

  - You are about to drop the `conversation_participants` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `conversations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `messages` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `conversation_participants` DROP FOREIGN KEY `fk_conversation_participants_conversations`;

-- DropForeignKey
ALTER TABLE `conversation_participants` DROP FOREIGN KEY `fk_conversation_participants_users`;

-- DropForeignKey
ALTER TABLE `messages` DROP FOREIGN KEY `fk_messages_conversations`;

-- DropForeignKey
ALTER TABLE `messages` DROP FOREIGN KEY `fk_messages_users`;

-- AlterTable
ALTER TABLE `users` ADD COLUMN `posts_count` INTEGER NOT NULL DEFAULT 0;

-- DropTable
DROP TABLE `conversation_participants`;

-- DropTable
DROP TABLE `conversations`;

-- DropTable
DROP TABLE `messages`;

-- CreateTable
CREATE TABLE `comments` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER UNSIGNED NOT NULL,
    `post_id` INTEGER UNSIGNED NOT NULL,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `comments` ADD CONSTRAINT `comments_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `comments` ADD CONSTRAINT `comments_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
