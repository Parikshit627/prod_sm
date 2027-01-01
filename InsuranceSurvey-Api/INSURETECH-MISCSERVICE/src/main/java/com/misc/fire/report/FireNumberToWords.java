package com.misc.fire.report;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Indian numbering system amount in words (lakh / crore).
 */
public final class FireNumberToWords {

    private static final String[] ONES = {"", "One", "Two", "Three", "Four", "Five", "Six", "Seven",
            "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
            "Sixteen", "Seventeen", "Eighteen", "Nineteen"};
    private static final String[] TENS = {"", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty",
            "Seventy", "Eighty", "Ninety"};

    private FireNumberToWords() {
    }

    public static String toWords(BigDecimal amount) {
        if (amount == null) {
            return "";
        }
        BigDecimal value = amount.setScale(2, RoundingMode.HALF_UP);
        if (value.signum() < 0) {
            return "Minus " + toWords(value.negate());
        }
        long rupees = value.longValue();
        int paise = value.subtract(BigDecimal.valueOf(rupees)).movePointRight(2).intValue();

        StringBuilder words = new StringBuilder();
        if (rupees == 0) {
            words.append("Zero");
        } else {
            words.append(convert(rupees)).append(" Rupees");
        }
        if (paise > 0) {
            words.append(" and ").append(convert(paise)).append(" Paise");
        }
        return words.append(" Only").toString().replaceAll("\\s+", " ").trim();
    }

    private static String convert(long number) {
        if (number < 20) {
            return ONES[(int) number];
        }
        if (number < 100) {
            return TENS[(int) (number / 10)] + (number % 10 > 0 ? " " + ONES[(int) (number % 10)] : "");
        }
        if (number < 1_000) {
            return ONES[(int) (number / 100)] + " Hundred"
                    + (number % 100 > 0 ? " " + convert(number % 100) : "");
        }
        if (number < 100_000) {
            return convert(number / 1_000) + " Thousand"
                    + (number % 1_000 > 0 ? " " + convert(number % 1_000) : "");
        }
        if (number < 10_000_000) {
            return convert(number / 100_000) + " Lakh"
                    + (number % 100_000 > 0 ? " " + convert(number % 100_000) : "");
        }
        return convert(number / 10_000_000) + " Crore"
                + (number % 10_000_000 > 0 ? " " + convert(number % 10_000_000) : "");
    }
}

