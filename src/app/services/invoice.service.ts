import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';

@Injectable({ providedIn: 'root' })
export class InvoiceService {

  generateInvoice(order: any, items: any[]): void {
    const doc = new jsPDF();
    const green: [number, number, number] = [44, 95, 45];
    const gold: [number, number, number] = [201, 168, 76];
    const gray: [number, number, number] = [120, 120, 120];
    const lightGreen: [number, number, number] = [232, 245, 233];

    // ── HEADER ──
    doc.setFillColor(...green);
    doc.rect(0, 0, 210, 40, 'F');

    // Logo text
    doc.setTextColor(201, 168, 76);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('AgriHub', 14, 18);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Fresh from Tunisian Farms', 14, 25);
    doc.text('agrihub.tn', 14, 31);

    // Badge INVOICE
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(148, 10, 48, 16, 3, 3, 'F');
    doc.setTextColor(...green);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('INVOICE', 172, 21, { align: 'center' });

    // ── ORDER META ──
    doc.setTextColor(0, 0, 0);

    // Boîte info gauche
    doc.setFillColor(248, 248, 248);
    doc.roundedRect(14, 48, 88, 38, 2, 2, 'F');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...gray);
    doc.text('ORDER NUMBER', 18, 56);
    doc.text('DATE', 18, 66);
    doc.text('PAYMENT', 18, 76);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(order.orderNumber || '—', 18, 61);
    doc.text(new Date(order.createdAt).toLocaleDateString('fr-TN'), 18, 71);
    doc.text(
      order.payment?.method === 'CASH_ON_DELIVERY' ? 'Cash on Delivery' : 'Card (Stripe)',
      18, 81
    );

    // Boîte adresse droite
    doc.setFillColor(248, 248, 248);
    doc.roundedRect(108, 48, 88, 38, 2, 2, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...gray);
    doc.setFontSize(8);
    doc.text('DELIVERY ADDRESS', 112, 56);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    const addressLines = doc.splitTextToSize(order.deliveryAddress || '—', 80);
    doc.text(addressLines, 112, 61);

    // ── ITEMS TABLE ──
    let y = 96;

    // Header
    doc.setFillColor(...green);
    doc.rect(14, y, 182, 9, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('PRODUCT', 18, y + 6);
    doc.text('QTY', 128, y + 6, { align: 'center' });
    doc.text('UNIT PRICE', 158, y + 6, { align: 'center' });
    doc.text('SUBTOTAL', 192, y + 6, { align: 'right' });

    y += 12;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);

    items.forEach((item, i) => {
      if (i % 2 === 0) {
        doc.setFillColor(...lightGreen);
        doc.rect(14, y - 5, 182, 9, 'F');
      }
      const name = item.productName || item.product?.name || '—';
      const qty = item.quantity ?? item.qty;
      const unitPrice = item.unitPrice ?? item.product?.price;
      const subtotal = item.subtotal ?? (unitPrice * qty);

      doc.text(name, 18, y);
      doc.text(String(qty), 128, y, { align: 'center' });
      doc.text(unitPrice + ' DT', 158, y, { align: 'center' });
      doc.text(subtotal + ' DT', 192, y, { align: 'right' });
      y += 10;
    });

    // ── TOTALS ──
    y += 5;
    const deliveryFee = order.totalAmount >= 50 ? 0 : 3;
    const grandTotal = parseFloat((order.totalAmount + deliveryFee).toFixed(2));

    doc.setDrawColor(...gold);
    doc.setLineWidth(0.5);
    doc.line(120, y, 196, y);
    y += 7;

    doc.setFontSize(9);
    doc.setTextColor(...gray);
    doc.text('Subtotal', 122, y);
    doc.setTextColor(0, 0, 0);
    doc.text(order.totalAmount + ' DT', 192, y, { align: 'right' });
    y += 7;

    doc.setTextColor(...gray);
    doc.text('Delivery', 122, y);
    doc.setTextColor(...green);
    doc.text(deliveryFee === 0 ? 'Free' : deliveryFee + ' DT', 192, y, { align: 'right' });
    y += 5;

    doc.setFillColor(...green);
    doc.roundedRect(120, y, 76, 12, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('TOTAL', 124, y + 8);
    doc.text(grandTotal + ' DT', 192, y + 8, { align: 'right' });

    // ── FOOTER ──
    doc.setDrawColor(...gold);
    doc.setLineWidth(0.3);
    doc.line(14, 272, 196, 272);
    doc.setTextColor(...gray);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Thank you for supporting Tunisian farmers', 105, 278, { align: 'center' });
    doc.text('AgriHub — agrihub.tn | support@agrihub.tn', 105, 283, { align: 'center' });

    doc.save(`AgriHub-Invoice-${order.orderNumber}.pdf`);
  }

  generateDeliveredSummary(orders: any[]): void {
    const doc = new jsPDF();
    const green: [number, number, number] = [44, 95, 45];
    const gold: [number, number, number] = [201, 168, 76];
    const gray: [number, number, number] = [120, 120, 120];
    const lightGreen: [number, number, number] = [232, 245, 233];

    // ── HEADER ──
    doc.setFillColor(...green);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(201, 168, 76);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('AgriHub', 14, 16);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Delivered Orders Summary', 14, 23);
    doc.text('Generated: ' + new Date().toLocaleDateString('fr-TN'), 14, 29);

    // ── TABLE ──
    let y = 48;

    doc.setFillColor(...green);
    doc.rect(14, y, 182, 9, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('ORDER NUMBER', 18, y + 6);
    doc.text('DATE', 78, y + 6);
    doc.text('ITEMS', 118, y + 6, { align: 'center' });
    doc.text('TOTAL', 192, y + 6, { align: 'right' });

    y += 12;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);

    let grandTotal = 0;

    orders.forEach((order, i) => {
      if (i % 2 === 0) {
        doc.setFillColor(...lightGreen);
        doc.rect(14, y - 5, 182, 9, 'F');
      }
      const orderTotal = parseFloat(order.totalAmount) + (order.totalAmount >= 50 ? 0 : 3);
      grandTotal += orderTotal;

      doc.text(order.orderNumber || '—', 18, y);
      doc.text(new Date(order.createdAt).toLocaleDateString('fr-TN'), 78, y);
      doc.text(String(order.items?.length || 0), 118, y, { align: 'center' });
      doc.text(orderTotal.toFixed(2) + ' DT', 192, y, { align: 'right' });
      y += 10;

      // Nouvelle page si nécessaire
      if (y > 260) {
        doc.addPage();
        y = 20;
      }
    });

    // ── TOTAL GENERAL ──
    y += 5;
    doc.setDrawColor(...gold);
    doc.line(120, y, 196, y);
    y += 7;
    doc.setFillColor(...green);
    doc.roundedRect(120, y, 76, 12, 2, 2, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('GRAND TOTAL', 124, y + 8);
    doc.text(grandTotal.toFixed(2) + ' DT', 192, y + 8, { align: 'right' });

    // ── FOOTER ──
    doc.setTextColor(...gray);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('AgriHub — agrihub.tn', 105, 283, { align: 'center' });

    doc.save(`AgriHub-Summary-${new Date().toISOString().split('T')[0]}.pdf`);
  }
}