-- Thushara Enterprises Sales Lead Management System
-- MySQL 8.x

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- Create tables

CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NULL,
  phone VARCHAR(20) NULL,
  role ENUM('admin','manager','salesperson') NOT NULL DEFAULT 'salesperson',
  password_hash VARCHAR(255) NOT NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  nic VARCHAR(20) NULL,
  phone VARCHAR(20) NULL,
  address TEXT NULL,
  city VARCHAR(100) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_customers_nic (nic),
  INDEX idx_customers_phone (phone)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bike_models (
  bike_model_id INT AUTO_INCREMENT PRIMARY KEY,
  model_name VARCHAR(100) NOT NULL,
  brand VARCHAR(50) NOT NULL DEFAULT 'Honda',
  category VARCHAR(50) NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_bike_models_name (model_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS leads (
  lead_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  bike_model_id INT NOT NULL,
  color_preference VARCHAR(50) NULL,
  inquiry_source ENUM('walk_in','phone','whatsapp','facebook','referral','other') NOT NULL,
  payment_type ENUM('cash','lease','personal_loan','bike_exchange') NOT NULL,
  loan_amount DECIMAL(12,2) NULL,
  down_payment DECIMAL(12,2) NULL,
  status ENUM('new_inquiry','contacted','follow_up','negotiation','booked','sold','lost')
         NOT NULL DEFAULT 'new_inquiry',
  assigned_salesperson INT NOT NULL,
  next_followup_date DATE NULL,
  notes TEXT NULL,
  created_by INT NOT NULL,
  updated_by INT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_leads_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  CONSTRAINT fk_leads_bike_model FOREIGN KEY (bike_model_id) REFERENCES bike_models(bike_model_id),
  CONSTRAINT fk_leads_assigned_salesperson FOREIGN KEY (assigned_salesperson) REFERENCES users(user_id),
  CONSTRAINT fk_leads_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
  CONSTRAINT fk_leads_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),

  INDEX idx_leads_status (status),
  INDEX idx_leads_source (inquiry_source),
  INDEX idx_leads_payment (payment_type),
  INDEX idx_leads_salesperson (assigned_salesperson),
  INDEX idx_leads_created_at (created_at),
  INDEX idx_leads_next_followup (next_followup_date)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS followups (
  followup_id INT AUTO_INCREMENT PRIMARY KEY,
  lead_id INT NOT NULL,
  followup_date DATE NOT NULL,
  notes TEXT NULL,
  status ENUM('pending','completed','cancelled') NOT NULL DEFAULT 'pending',
  created_by INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_followups_lead FOREIGN KEY (lead_id) REFERENCES leads(lead_id),
  CONSTRAINT fk_followups_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),

  INDEX idx_followups_date (followup_date),
  INDEX idx_followups_lead (lead_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS exchange_bikes (
  exchange_id INT AUTO_INCREMENT PRIMARY KEY,
  lead_id INT NOT NULL,
  bike_number VARCHAR(50) NULL,
  used_bike_model VARCHAR(100) NULL,
  manufactured_year INT NULL,
  registered_year INT NULL,
  color VARCHAR(50) NULL,
  license_expired TINYINT(1) NOT NULL DEFAULT 0,
  `condition` VARCHAR(100) NULL,
  expected_price DECIMAL(12,2) NULL,
  estimated_price DECIMAL(12,2) NULL,
  document_details TEXT NULL,
  special_notes TEXT NULL,

  CONSTRAINT fk_exchange_lead FOREIGN KEY (lead_id) REFERENCES leads(lead_id),
  UNIQUE KEY uniq_exchange_lead (lead_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sales (
  sale_id INT AUTO_INCREMENT PRIMARY KEY,
  lead_id INT NOT NULL,
  customer_id INT NOT NULL,
  bike_model_id INT NOT NULL,
  color VARCHAR(50) NULL,
  payment_type ENUM('cash','lease','personal_loan','bike_exchange') NOT NULL,
  delivery_date DATE NULL,
  sold_by INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_sales_lead FOREIGN KEY (lead_id) REFERENCES leads(lead_id),
  CONSTRAINT fk_sales_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  CONSTRAINT fk_sales_bike_model FOREIGN KEY (bike_model_id) REFERENCES bike_models(bike_model_id),
  CONSTRAINT fk_sales_sold_by FOREIGN KEY (sold_by) REFERENCES users(user_id),

  UNIQUE KEY uniq_sales_lead (lead_id),
  INDEX idx_sales_created_at (created_at)
) ENGINE=InnoDB;

-- Seed bike models
INSERT INTO bike_models (bike_model_id, model_name, brand, category)
VALUES
  (1, 'Dio 110 STD', 'Honda', 'Scooter'),
  (2, 'Dio 110 DLX', 'Honda', 'Scooter'),
  (3, 'Dio 125 STD', 'Honda', 'Scooter'),
  (4, 'Dio 125 DLX', 'Honda', 'Scooter'),
  (5, 'Shine 125', 'Honda', 'Motorcycle'),
  (6, 'SP125', 'Honda', 'Motorcycle')
ON DUPLICATE KEY UPDATE
  model_name = VALUES(model_name),
  brand = VALUES(brand),
  category = VALUES(category);

