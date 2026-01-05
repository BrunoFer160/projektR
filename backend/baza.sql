-- =====================================================
-- Django auth_user (POSTOJI – NE KREIRA SE RUČNO)
-- Django ga napravi s: python manage.py migrate
-- =====================================================
-- auth_user(id, username, password, email, ...)


-- =====================================================
-- DEVICE
-- =====================================================
CREATE TABLE device (
  id        SERIAL PRIMARY KEY,
  device_id VARCHAR(50) UNIQUE,   -- npr. "pi-1"
  name      VARCHAR(100)
);


-- =====================================================
-- ROOM
-- =====================================================
CREATE TABLE room (
  id              SERIAL PRIMARY KEY,
  name            VARCHAR(100),
  room_device_id  INTEGER
);


-- =====================================================
-- SENSOR
-- =====================================================
CREATE TABLE sensor (
  id         SERIAL PRIMARY KEY,
  sensor_id  VARCHAR(50),          -- npr. "28-0117c0b146ff"
  name       VARCHAR(100),
  device_id  INTEGER,
  room_id    INTEGER,

  CONSTRAINT uq_sensor_sensor_device UNIQUE (sensor_id, device_id),
  CONSTRAINT fk_sensor_device FOREIGN KEY (device_id)
    REFERENCES device(id),
  CONSTRAINT fk_sensor_room FOREIGN KEY (room_id)
    REFERENCES room(id)
);


-- =====================================================
-- MEASUREMENT
-- =====================================================
CREATE TABLE measurement (
  id             SERIAL PRIMARY KEY,
  sensor_id      INTEGER,
  timestamp      TIMESTAMP,
  temperature_c  FLOAT,

  CONSTRAINT fk_measurement_sensor FOREIGN KEY (sensor_id)
    REFERENCES sensor(id)
);


-- =====================================================
-- CSV_UPLOAD
-- =====================================================
CREATE TYPE csv_upload_status AS ENUM ('ok', 'error');

CREATE TABLE csv_upload (
  id          SERIAL PRIMARY KEY,
  device_id   INTEGER,
  filename    VARCHAR(255),
  uploaded_at TIMESTAMP,
  rows_count  INTEGER,
  status      csv_upload_status,

  CONSTRAINT fk_csv_upload_device FOREIGN KEY (device_id)
    REFERENCES device(id)
);


-- =====================================================
-- RELACIJE KOJE SI DEFINIRAO
-- =====================================================

-- auth_user.id < room.id
ALTER TABLE room
ADD CONSTRAINT fk_room_auth_user
FOREIGN KEY (id)
REFERENCES auth_user(id);

-- room.room_device_id < device.id
ALTER TABLE room
ADD CONSTRAINT fk_room_device
FOREIGN KEY (room_device_id)
REFERENCES device(id);
