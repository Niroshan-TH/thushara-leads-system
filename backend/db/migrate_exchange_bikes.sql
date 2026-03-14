-- Run this on existing databases to add used-bike fields for bike exchange.
-- New installs use schema.sql which already has these columns.
-- Run each statement; ignore "Duplicate column" if the column already exists.

ALTER TABLE exchange_bikes ADD COLUMN bike_number VARCHAR(50) NULL AFTER lead_id;
ALTER TABLE exchange_bikes ADD COLUMN manufactured_year INT NULL AFTER used_bike_model;
ALTER TABLE exchange_bikes ADD COLUMN registered_year INT NULL AFTER manufactured_year;
ALTER TABLE exchange_bikes ADD COLUMN license_expired TINYINT(1) NOT NULL DEFAULT 0 AFTER color;
ALTER TABLE exchange_bikes ADD COLUMN document_details TEXT NULL AFTER estimated_price;
ALTER TABLE exchange_bikes ADD COLUMN special_notes TEXT NULL AFTER document_details;

-- If your table still has old "year" column you can keep it or drop it:
-- ALTER TABLE exchange_bikes DROP COLUMN year;
