package com.quickchaat.menu.model;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.Locale;

/** Unit used to describe the menu item's available stock quantity. */
public enum QuantityUnit {
    serving,
    piece,
    g,
    kg,
    ml,
    l;

    @JsonCreator
    public static QuantityUnit fromJson(String value) {
        return value == null ? null : valueOf(value.trim().toLowerCase(Locale.ROOT));
    }
}
