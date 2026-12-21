--liquibase formatted sql
--changeset quickchaat:004-lowercase-quantity-units
ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_quantity_unit_check;
UPDATE menu_items SET quantity_unit = LOWER(quantity_unit);
ALTER TABLE menu_items ALTER COLUMN quantity_unit SET DEFAULT 'serving';
ALTER TABLE menu_items
  ADD CONSTRAINT menu_items_quantity_unit_check
  CHECK (quantity_unit IN ('serving', 'piece', 'g', 'kg', 'ml', 'l'));
