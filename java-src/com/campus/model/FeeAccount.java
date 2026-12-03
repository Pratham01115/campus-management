package com.campus.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Encapsulates a student's fee structure, payments, and generated receipts.
 */
public class FeeAccount {
    public static class PaymentReceipt {
        private final String receiptId;
        private final String date;
        private final double amount;
        private final String method;
        private final String note;

        public PaymentReceipt(String receiptId, String date, double amount, String method, String note) {
            this.receiptId = receiptId;
            this.date = date;
            this.amount = amount;
            this.method = method;
            this.note = note;
        }

        public String getReceiptId() {
            return receiptId;
        }

        public String getDate() {
            return date;
        }

        public double getAmount() {
            return amount;
        }

        public String getMethod() {
            return method;
        }

        public String getNote() {
            return note;
        }
    }

    private double tuitionFee;
    private double labFee;
    private double examFee;
    private double busFee;
    private double paidAmount;
    private final List<PaymentReceipt> receipts = new ArrayList<>();

    public FeeAccount(double tuitionFee, double labFee, double examFee, double busFee, double paidAmount) {
        this.tuitionFee = tuitionFee;
        this.labFee = labFee;
        this.examFee = examFee;
        this.busFee = busFee;
        this.paidAmount = Math.max(0.0, paidAmount);
    }

    public double getTotalFee() {
        return tuitionFee + labFee + examFee + busFee;
    }

    public double getPaidAmount() {
        return paidAmount;
    }

    public double getPendingAmount() {
        return Math.max(0.0, getTotalFee() - paidAmount);
    }

    public String getStatus() {
        double pending = getPendingAmount();
        if (pending <= 0.01) {
            return "Paid";
        }
        if (paidAmount > 0) {
            return "Partial";
        }
        return "Pending";
    }

    public PaymentReceipt recordPayment(double amount, String method, String date, String note) {
        if (amount <= 0) {
            throw new IllegalArgumentException("Payment amount must be positive.");
        }
        double applied = Math.min(amount, getPendingAmount());
        if (applied <= 0) {
            throw new IllegalStateException("No pending fee balance remaining.");
        }
        paidAmount += applied;
        String receiptId = "RCPT-" + System.currentTimeMillis();
        PaymentReceipt receipt = new PaymentReceipt(receiptId, date, applied, method, note);
        receipts.add(0, receipt);
        return receipt;
    }

    public double getTuitionFee() { return tuitionFee; }
    public double getLabFee() { return labFee; }
    public double getExamFee() { return examFee; }
    public double getBusFee() { return busFee; }
    public void setBusFee(double busFee) { this.busFee = Math.max(0.0, busFee); }
    public List<PaymentReceipt> getReceipts() { return Collections.unmodifiableList(receipts); }
}
