--liquibase formatted sql
--changeset quickchaat:003-menu-item-quantity-unit
ALTER TABLE menu_items
  ADD COLUMN quantity_unit VARCHAR(20) NOT NULL DEFAULT 'SERVING'
  CHECK (quantity_unit IN ('SERVING', 'PIECE', 'G', 'KG', 'ML', 'L'));
