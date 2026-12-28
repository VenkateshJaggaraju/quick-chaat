--liquibase formatted sql
--changeset quickchaat:002-delivery-reviews
CREATE TABLE IF NOT EXISTS delivery_reviews (
  id BIGSERIAL PRIMARY KEY,
  delivery_id BIGINT NOT NULL UNIQUE REFERENCES deliveries(id),
  restaurant_id BIGINT NOT NULL,
  partner_id BIGINT NOT NULL,
  customer_id BIGINT NOT NULL,
  partner_rating INTEGER NOT NULL,
  restaurant_rating INTEGER NOT NULL,
  comment VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL
);
