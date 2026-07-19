import React from "react";
import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";

// Register fonts
Font.register({
  family: "Inter",
  src: "https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp5GP3JT.woff2",
});

const styles = StyleSheet.create({
  page: {
    fontFamily: "Inter",
    fontSize: 10,
    padding: 30,
    backgroundColor: "#ffffff",
    color: "#333333",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
    paddingBottom: 15,
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF6B35",
  },
  subtitle: {
    fontSize: 10,
    color: "#666666",
    marginTop: 3,
  },
  meta: {
    textAlign: "right",
  },
  metaText: {
    fontSize: 9,
    color: "#666666",
    marginBottom: 2,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "bold",
    textTransform: "uppercase",
    color: "#111111",
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
    paddingBottom: 3,
    marginBottom: 8,
  },
  grid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  col: {
    flex: 1,
  },
  label: {
    fontSize: 8,
    color: "#999999",
    textTransform: "uppercase",
  },
  value: {
    fontSize: 10,
    color: "#111111",
    marginTop: 2,
  },
  table: {
    marginTop: 15,
    marginBottom: 20,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#111111",
    paddingBottom: 5,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eeeeee",
    paddingVertical: 8,
  },
  descCol: {
    flex: 3,
  },
  qtyCol: {
    flex: 1,
    textAlign: "center",
  },
  priceCol: {
    flex: 1.5,
    textAlign: "right",
  },
  totalCol: {
    flex: 1.5,
    textAlign: "right",
  },
  summary: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
  },
  summaryGrid: {
    width: 200,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 3,
  },
  grandTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
    borderTopWidth: 1,
    borderTopColor: "#111111",
    fontWeight: "bold",
    fontSize: 12,
  },
  footer: {
    position: "absolute",
    bottom: 30,
    left: 30,
    right: 30,
    borderTopWidth: 1,
    borderTopColor: "#eeeeee",
    paddingTop: 10,
    textAlign: "center",
    fontSize: 8,
    color: "#999999",
  },
});

interface InvoiceProps {
  job: {
    jobNumber: string;
    scheduledAt: string | Date;
    price: number;
    description: string;
    address: string;
    phone: string;
    customer?: { user: { name: string; email: string } } | null;
    service?: { name: string; category: string } | null;
    company: { name: string; supportPhone: string | null; gstin: string | null };
  };
}

export function InvoiceDocument({ job }: InvoiceProps) {
  const dateStr = new Date(job.scheduledAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const rupees = (paise: number) => `INR ${(paise / 100).toFixed(2)}`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{job.company.name}</Text>
            {job.company.supportPhone && (
              <Text style={styles.subtitle}>Phone: {job.company.supportPhone}</Text>
            )}
            {job.company.gstin && (
              <Text style={styles.subtitle}>GSTIN: {job.company.gstin}</Text>
            )}
          </View>
          <View style={styles.meta}>
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "#111111" }}>INVOICE</Text>
            <Text style={[styles.metaText, { marginTop: 5 }]}>Invoice #: {job.jobNumber}</Text>
            <Text style={styles.metaText}>Date: {dateStr}</Text>
          </View>
        </View>

        {/* Customer & Details Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bill To</Text>
          <View style={styles.grid}>
            <View style={styles.col}>
              <Text style={styles.label}>Customer Name</Text>
              <Text style={styles.value}>{job.customer?.user.name ?? "Valued Customer"}</Text>
              <Text style={[styles.label, { marginTop: 8 }]}>Service Address</Text>
              <Text style={styles.value}>{job.address}</Text>
            </View>
            <View style={[styles.col, { paddingLeft: 30 }]}>
              <Text style={styles.label}>Contact Phone</Text>
              <Text style={styles.value}>{job.phone}</Text>
              <Text style={[styles.label, { marginTop: 8 }]}>Category</Text>
              <Text style={styles.value}>{job.service?.category ?? "General Service"}</Text>
            </View>
          </View>
        </View>

        {/* Line Items Table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.descCol}>Description</Text>
            <Text style={styles.qtyCol}>Qty</Text>
            <Text style={styles.priceCol}>Unit Price</Text>
            <Text style={styles.totalCol}>Total</Text>
          </View>

          <View style={styles.tableRow}>
            <Text style={styles.descCol}>{job.service?.name ?? "General Field Service"}</Text>
            <Text style={styles.qtyCol}>1</Text>
            <Text style={styles.priceCol}>{rupees(job.price)}</Text>
            <Text style={styles.totalCol}>{rupees(job.price)}</Text>
          </View>
        </View>

        {/* Totals Summary */}
        <View style={styles.summary}>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryRow}>
              <Text style={{ color: "#666666" }}>Subtotal</Text>
              <Text style={{ fontWeight: "bold" }}>{rupees(job.price)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={{ color: "#666666" }}>Tax (0%)</Text>
              <Text style={{ fontWeight: "bold" }}>{rupees(0)}</Text>
            </View>
            <View style={styles.grandTotalRow}>
              <Text>Grand Total</Text>
              <Text style={{ color: "#FF6B35" }}>{rupees(job.price)}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Thank you for your business! Powered by FieldSync AI.</Text>
        </View>
      </Page>
    </Document>
  );
}
