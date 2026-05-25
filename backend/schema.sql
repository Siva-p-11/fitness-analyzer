DROP DATABASE IF EXISTS fitness_analyzer;
CREATE DATABASE IF NOT EXISTS fitness_analyzer;
USE fitness_analyzer;

CREATE TABLE IF NOT EXISTS TRAINER (
  trainer_id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  specialization VARCHAR(100),
  experience_years INT,
  contact_info VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS USERS (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(100) NOT NULL,
  age INT,
  gender VARCHAR(10),
  trainer_id INT,
  FOREIGN KEY (trainer_id) REFERENCES TRAINER(trainer_id)
);

CREATE TABLE IF NOT EXISTS WORKOUT (
  workout_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  workout_date DATE NOT NULL,
  workout_type VARCHAR(50) NOT NULL,
  duration_minutes INT NOT NULL,
  calories_burned DECIMAL(10,2),
  FOREIGN KEY (user_id) REFERENCES USERS(user_id)
);

CREATE TABLE IF NOT EXISTS DIET_LOG (
  diet_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  date DATE NOT NULL,
  meal_type VARCHAR(50) NOT NULL,
  food_item VARCHAR(100),
  calories DECIMAL(10,2),
  FOREIGN KEY (user_id) REFERENCES USERS(user_id)
);

CREATE TABLE IF NOT EXISTS GOAL (
  goal_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  goal_type VARCHAR(50) NOT NULL,
  target_value DECIMAL(10,2) NOT NULL,
  start_date DATE,
  end_date DATE,
  status VARCHAR(30),
  FOREIGN KEY (user_id) REFERENCES USERS(user_id)
);

CREATE TABLE IF NOT EXISTS BMI_RECORD (
  bmi_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  date DATE NOT NULL,
  height DECIMAL(5,2) NOT NULL,
  weight DECIMAL(5,2) NOT NULL,
  bmi_value DECIMAL(5,2),
  FOREIGN KEY (user_id) REFERENCES USERS(user_id)
);

CREATE TABLE IF NOT EXISTS FEEDBACK (
  feedback_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  trainer_id INT NOT NULL,
  feedback_date DATE NOT NULL,
  rating INT CHECK (rating >= 0),
  feedback_text VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES USERS(user_id),
  FOREIGN KEY (trainer_id) REFERENCES TRAINER(trainer_id)
);

CREATE TABLE IF NOT EXISTS MEDICAL_RECORD (
  record_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  condition_name VARCHAR(100) NOT NULL,
  diagnosis_date DATE,
  doctor_name VARCHAR(100),
  treatment_details VARCHAR(255),
  contact_info VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES USERS(user_id)
);
