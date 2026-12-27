CREATE DATABASE IF NOT EXISTS markethub CHARACTER SET utf8mb4;
CREATE DATABASE IF NOT EXISTS markethub_test CHARACTER SET utf8mb4;
CREATE USER IF NOT EXISTS 'markethub'@'localhost' IDENTIFIED BY 'change-me-db';
GRANT ALL PRIVILEGES ON markethub.* TO 'markethub'@'localhost';
GRANT ALL PRIVILEGES ON markethub_test.* TO 'markethub'@'localhost';
