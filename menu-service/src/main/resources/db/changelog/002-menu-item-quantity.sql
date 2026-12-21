--liquibase formatted sql
--changeset quickchaat:002-menu-item-quantity
ALTER TABLE menu_items
  ADD COLUMN quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0);
