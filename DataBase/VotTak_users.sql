
-- MySQL dump 10.13  Distrib 8.0.36, for Linux (x86_64)
--
-- Host: localhost    Database: VotTak
-- ------------------------------------------------------
-- Server version	8.0.43-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `email` varchar(100) NOT NULL,
  `birthdate` date NOT NULL,
  `premium` tinyint(1) DEFAULT '0',
  `result` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `is_activated` tinyint(1) NOT NULL DEFAULT '0',
  `gender` enum('male','female') DEFAULT NULL,
  `stopPremium` date DEFAULT NULL COMMENT 'Дата окончания премиум-подписки',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (34,'Александр','$2b$04$r9AbD9H.vg2NhPJSzzD1hesz/n2OhGdbTg64RKZ9qct8VsVv/pUby','webneo@list.ru','1988-07-19',1,NULL,'2025-04-17 12:41:11',0,'male',NULL),(35,'Марина','$2b$04$h/4se0sIGjA2rkaI9f/j/ujGQSA1PJNKTWxRYraJwREPD7Rrye1zy','m.mamarykova@gmail.com','1990-08-03',0,NULL,'2025-04-28 17:51:50',0,'female',NULL),(36,'санек','$2b$04$oVmW08EVq.3gDnEcfl6eb.8B58xcc/tHl2BCDZmn7XUGlEK5AGvcu','sdfds@wr.ru','1985-01-01',0,NULL,'2025-04-29 11:10:35',0,'female',NULL),(37,'санек','$2b$04$qzht.4vCGGid9K70iEDCDuA5lVLh7g1xzYrEMNrt5UDieVKqS.28.','sdf1ds@wr.ru','1985-01-01',0,NULL,'2025-05-05 12:51:14',0,'female',NULL),(38,'санек','$2b$04$y0VlrT9wc7WwlEtfqPihU.DKNVSgAP4d6rqbaRCl5RxbUSWnCHp6q','sdf11ds@wr.ru','1985-01-01',0,NULL,'2025-05-05 12:51:41',0,'female',NULL),(39,'Виктор','$2b$04$VXnb8yG4VGxrnQI5g.OkPOXB2.OZOnF.SfbUzr11gnn2uEFO6crtO','vchb@mail.ru','1948-01-01',0,NULL,'2025-05-16 10:38:13',0,'male',NULL),(40,'Виктор','$2b$04$kmDSAtMHwi7NQCGGYzXptuerTJzAFl8bnKnBruouGjdRzI2LmLEiy','vchb@bk.ru','1948-01-01',0,NULL,'2025-05-31 16:55:27',0,'male',NULL),(41,'Лариса','$2b$04$yzaphDzvM6OrHqhhE8k0F.3NU38OegVK07Cm79FotKkn3hzl8/P1m','larmcheban@gmail.com','1952-01-01',0,NULL,'2025-06-24 15:47:11',0,'female',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-08-24 11:14:32
