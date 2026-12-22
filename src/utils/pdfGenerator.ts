import { DEFAULT_CURRENCY_SYMBOL, formatMoney, formatNumber } from './money';
import { todayKey } from './dates';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { SaleInvoice, FactorySettings, Purchase, DashboardMetrics } from '../types';

/**
 * BatchIQ - Professional Invoice & Bill PDF Generator
 * Built with Expo Print and Expo Sharing for pixel-perfect documents.
 */

/** Escape user-controlled strings before interpolating into HTML templates. */
const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const generateInvoicePDF = async (
  invoice: SaleInvoice,
  settings?: FactorySettings | null,
): Promise<string> => {
  const companyName = escapeHtml(settings?.factoryName?.trim() || 'Your Business');
  const tagline = escapeHtml(settings?.tagline?.trim() || '');
  const address = escapeHtml(settings?.address?.trim() || '');
  const phone = escapeHtml(settings?.phone?.trim() || '');
  const email = escapeHtml(settings?.email?.trim() || '');
  const gstin = escapeHtml(settings?.gstin?.trim() || '');
  const taxIdLabel = escapeHtml(settings?.taxIdLabel?.trim() || 'Tax ID');
  const bankName = escapeHtml(settings?.bankName?.trim() || '');
  const accountNumber = escapeHtml(settings?.accountNumber?.trim() || '');
  const ifscCode = escapeHtml(settings?.ifscCode?.trim() || '');
  const terms = escapeHtml(settings?.termsAndConditions?.trim() || '');
  const symbol = settings?.currencySymbol?.trim() || DEFAULT_CURRENCY_SYMBOL;
  const money = (value: number) => formatMoney(value, symbol);
  // Only print what the business actually entered; never invent contact or bank details.
  const contactLine = [phone && `Phone: ${phone}`, email && `Email: ${email}`]
    .filter(Boolean)
    .join(' | ');
  const hasBank = Boolean(bankName || accountNumber || ifscCode);

  const isPaid = invoice.paymentStatus === 'paid';
  const isPartial = invoice.paymentStatus === 'partial';
  const statusColor = isPaid ? '#15803d' : isPartial ? '#b45309' : '#b91c1c';
  const statusBg = isPaid ? '#dcfce7' : isPartial ? '#fef3c7' : '#fee2e2';

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #1e293b;
            background: #ffffff;
            padding: 36px;
            font-size: 13px;
            line-height: 1.5;
          }
          .header-table { width: 100%; margin-bottom: 24px; border-bottom: 2px solid #0f766e; padding-bottom: 16px; }
          .company-title { font-size: 24px; font-weight: 800; color: #0f766e; letter-spacing: -0.5px; }
          .company-tagline { font-size: 12px; color: #64748b; font-weight: 500; margin-bottom: 6px; }
          .company-meta { font-size: 11px; color: #475569; }
          .invoice-badge-box { text-align: right; }
          .invoice-title { font-size: 26px; font-weight: 800; color: #0f172a; }
          .invoice-num { font-size: 14px; font-weight: 700; color: #0f766e; }
          .status-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 9999px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            background-color: ${statusBg};
            color: ${statusColor};
            margin-top: 6px;
          }
          .bill-meta-table { width: 100%; margin-bottom: 24px; }
          .bill-to-box { width: 55%; vertical-align: top; }
          .dates-box { width: 45%; vertical-align: top; text-align: right; }
          .section-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; letter-spacing: 0.8px; margin-bottom: 4px; }
          .customer-name { font-size: 16px; font-weight: 700; color: #0f172a; margin-bottom: 4px; }
          .customer-details { font-size: 12px; color: #475569; line-height: 1.4; }
          
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
          .items-table th {
            background-color: #f1f5f9;
            color: #334155;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            padding: 10px 12px;
            border-top: 1px solid #cbd5e1;
            border-bottom: 1px solid #cbd5e1;
          }
          .items-table td {
            padding: 12px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 13px;
          }
          .text-right { text-align: right; }
          .text-center { text-align: center; }

          .summary-table { width: 100%; margin-bottom: 28px; }
          .terms-col { width: 55%; vertical-align: top; padding-right: 20px; }
          .totals-col { width: 45%; vertical-align: top; }
          .calc-table { width: 100%; border-collapse: collapse; }
          .calc-table td { padding: 6px 0; font-size: 13px; }
          .grand-total-row td {
            font-size: 16px;
            font-weight: 800;
            color: #0f766e;
            border-top: 2px solid #0f766e;
            border-bottom: 2px solid #0f766e;
            padding: 8px 0;
          }
          .balance-row td {
            font-weight: 800;
            color: #b91c1c;
            padding-top: 8px;
          }

          .bank-box {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 12px;
            margin-bottom: 16px;
            font-size: 11px;
            color: #334155;
          }
          .footer-table { width: 100%; border-top: 1px solid #e2e8f0; padding-top: 24px; margin-top: 36px; }
          .signatory-box { text-align: right; font-size: 12px; font-weight: 600; color: #475569; }
          .signatory-line { width: 180px; border-bottom: 1px solid #94a3b8; margin: 40px 0 6px auto; }
        </style>
      </head>
      <body>
        <!-- Header -->
        <table class="header-table">
          <tr>
            <td>
              <div class="company-title">${companyName}</div>
              ${tagline ? `<div class="company-tagline">${tagline}</div>` : ''}
              ${address ? `<div class="company-meta">${address}</div>` : ''}
              ${contactLine ? `<div class="company-meta">${contactLine}</div>` : ''}
              ${gstin ? `<div class="company-meta"><b>${taxIdLabel}:</b> ${gstin}</div>` : ''}
            </td>
            <td class="invoice-badge-box">
              <div class="invoice-title">TAX INVOICE</div>
              <div class="invoice-num">${invoice.invoiceNumber}</div>
              <div class="status-badge">${invoice.paymentStatus}</div>
            </td>
          </tr>
        </table>

        <!-- Bill To & Dates -->
        <table class="bill-meta-table">
          <tr>
            <td class="bill-to-box">
              <div class="section-label">Billed To (Customer):</div>
              <div class="customer-name">${invoice.customerName}</div>
              <div class="customer-details">${invoice.customerAddress || 'Customer Address on Record'}</div>
              <div class="customer-details">Phone: ${invoice.customerPhone || 'N/A'}</div>
              ${invoice.customerGstin ? `<div class="customer-details"><b>${taxIdLabel}:</b> ${invoice.customerGstin}</div>` : ''}
            </td>
            <td class="dates-box">
              <div class="section-label">Invoice Details:</div>
              <div><b>Invoice Date:</b> ${invoice.date}</div>
              <div><b>Payment Terms:</b> ${invoice.isCredit ? 'Credit (Net 15)' : 'Immediate Cash/UPI'}</div>
              <div><b>Dispatch Status:</b> Dispatched & Delivered</div>
            </td>
          </tr>
        </table>

        <!-- Line Items Table -->
        <table class="items-table">
          <thead>
            <tr>
              <th style="width: 8%;">#</th>
              <th style="width: 46%;">Item & Description</th>
              <th class="text-center" style="width: 14%;">Unit</th>
              <th class="text-right" style="width: 14%;">Quantity</th>
              <th class="text-right" style="width: 18%;">Rate (${symbol})</th>
              <th class="text-right" style="width: 20%;">Amount (${symbol})</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="text-center">1</td>
              <td>
                <b>${invoice.productName}</b>
              </td>
              <td class="text-center">${invoice.outputUnit || 'units'}</td>
              <td class="text-right">${formatNumber(invoice.quantity || invoice.bagQuantity || 1, symbol)}</td>
              <td class="text-right">${money(invoice.unitPrice)}</td>
              <td class="text-right"><b>${money(invoice.subtotal)}</b></td>
            </tr>
          </tbody>
        </table>

        <!-- Calculation & Terms -->
        <table class="summary-table">
          <tr>
            <td class="terms-col">
              ${
                hasBank
                  ? `<div class="bank-box">
                <b>BANK ACCOUNT DETAILS FOR REMITTANCE:</b><br />
                ${bankName ? `Bank Name: ${bankName}<br />` : ''}
                ${accountNumber ? `A/C No: ${accountNumber}<br />` : ''}
                ${ifscCode ? `IFSC Code: ${ifscCode}` : ''}
              </div>`
                  : ''
              }
              ${
                terms
                  ? `<div class="section-label">TERMS & CONDITIONS:</div>
              <div style="font-size: 11px; color: #64748b; white-space: pre-line;">${terms}</div>`
                  : ''
              }
            </td>
            <td class="totals-col">
              <table class="calc-table">
                <tr>
                  <td>Subtotal:</td>
                  <td class="text-right">${money(invoice.subtotal)}</td>
                </tr>
                ${
                  invoice.discount > 0
                    ? `<tr>
                        <td style="color: #059669;">Special Discount:</td>
                        <td class="text-right" style="color: #059669;">- ${money(invoice.discount)}</td>
                      </tr>`
                    : ''
                }
                <tr class="grand-total-row">
                  <td><b>Total Invoice Value:</b></td>
                  <td class="text-right"><b>${money(invoice.totalAmount)}</b></td>
                </tr>
                <tr>
                  <td>Amount Paid:</td>
                  <td class="text-right" style="color: #15803d; font-weight: 600;">${money(invoice.amountPaid)}</td>
                </tr>
                <tr class="balance-row">
                  <td><b>Balance Due:</b></td>
                  <td class="text-right"><b>${money(invoice.balanceDue)}</b></td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <!-- Footer Signatory -->
        <table class="footer-table">
          <tr>
            <td style="font-size: 11px; color: #94a3b8;">
              Computer generated invoice processed by BatchIQ. No physical signature required.
            </td>
            <td class="signatory-box">
              For ${companyName}
              <div class="signatory-line"></div>
              Authorized Signatory
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Tax Invoice ${invoice.invoiceNumber}`,
      UTI: 'com.adobe.pdf',
    });
  }

  return uri;
};

export const generatePurchaseBillPDF = async (
  purchase: Purchase,
  settings?: FactorySettings | null,
): Promise<string> => {
  const symbol = settings?.currencySymbol?.trim() || DEFAULT_CURRENCY_SYMBOL;
  const money = (value: number) => formatMoney(value, symbol);
  const companyName = settings?.factoryName?.trim() || 'Your Business';

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Purchase Voucher ${purchase.purchaseNumber}</title>
        <style>
          body { font-family: sans-serif; padding: 32px; color: #1e293b; font-size: 13px; }
          .header { border-bottom: 2px solid #0f766e; padding-bottom: 12px; margin-bottom: 20px; }
          .title { font-size: 22px; font-weight: bold; color: #0f766e; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th, td { padding: 10px; border-bottom: 1px solid #e2e8f0; }
          th { background: #f8fafc; text-align: left; }
          .text-right { text-align: right; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">${companyName}</div>
          <div>INWARD PURCHASE VOUCHER / BILL</div>
          <div style="margin-top: 6px;"><b>Voucher #:</b> ${purchase.purchaseNumber} | <b>Date:</b> ${purchase.date}</div>
        </div>
        <p><b>Supplier:</b> ${purchase.supplierName} (${purchase.supplierPhone || '-'})</p>
        <table>
          <thead>
            <tr>
              <th>Material / Item</th>
              <th>Quantity</th>
              <th class="text-right">Unit Rate (${symbol})</th>
              <th class="text-right">Total Amount (${symbol})</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${purchase.itemName}</td>
              <td>${purchase.quantity} ${purchase.unit}</td>
              <td class="text-right">${money(purchase.unitPrice)}</td>
              <td class="text-right">${money(purchase.totalAmount)}</td>
            </tr>
          </tbody>
        </table>
        <div style="margin-top: 24px; text-align: right;">
          <p><b>Paid:</b> ${money(purchase.amountPaid)}</p>
          <p style="color: #b91c1c;"><b>Balance Due:</b> ${money(purchase.balanceDue)}</p>
        </div>
      </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Purchase Voucher ${purchase.purchaseNumber}`,
      UTI: 'com.adobe.pdf',
    });
  }

  return uri;
};

/** One-page sales summary (e.g. a month) to share with an accountant. */
export const generateSalesSummaryPDF = async (
  invoices: SaleInvoice[],
  settings: FactorySettings | null | undefined,
  periodLabel: string,
): Promise<string> => {
  const companyName = settings?.factoryName?.trim() || 'Your Business';
  const symbol = settings?.currencySymbol?.trim() || DEFAULT_CURRENCY_SYMBOL;
  const money = (value: number) => formatMoney(value, symbol);
  const active = invoices.filter((i) => i.paymentStatus !== 'cancelled');
  const billed = active.reduce((sum, i) => sum + i.totalAmount, 0);
  const received = active.reduce((sum, i) => sum + i.amountPaid, 0);
  const due = active.reduce((sum, i) => sum + i.balanceDue, 0);

  const rows = active
    .map(
      (i) => `<tr>
        <td>${i.invoiceNumber}</td><td>${i.date}</td><td>${i.customerName}</td>
        <td style="text-align:right">${money(i.totalAmount)}</td>
        <td style="text-align:right">${money(i.amountPaid)}</td>
        <td style="text-align:right">${money(i.balanceDue)}</td>
      </tr>`,
    )
    .join('');

  const html = `
    <html><head><meta charset="utf-8" /><style>
      body { font-family: Helvetica, Arial, sans-serif; padding: 24px; color: #131b2e; }
      h1 { font-size: 20px; margin: 0 0 4px; } p { margin: 0 0 16px; color: #434655; font-size: 12px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border-bottom: 1px solid #c3c6d7; padding: 8px 6px; text-align: left; }
      th { background: #f2f3ff; } .totals { margin-top: 16px; font-size: 13px; }
    </style></head><body>
      <h1>${companyName}</h1>
      <p>Sales summary, ${periodLabel}</p>
      <table>
        <tr><th>Invoice</th><th>Date</th><th>Customer</th>
        <th style="text-align:right">Total</th><th style="text-align:right">Paid</th>
        <th style="text-align:right">Due</th></tr>
        ${rows}
      </table>
      <div class="totals">
        <b>Billed:</b> ${money(billed)} &nbsp; <b>Received:</b> ${money(received)} &nbsp;
        <b>Outstanding:</b> ${money(due)}
      </div>
    </body></html>`;

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Sales summary ${periodLabel}`,
      UTI: 'com.adobe.pdf',
    });
  }
  return uri;
};

const esc = (value: string) =>
  value.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export interface BusinessReportInput {
  metrics: DashboardMetrics;
  settings?: FactorySettings | null;
  periodLabel: string;
  /** Customers who owe money, largest first. */
  owing: { name: string; amount: number }[];
}

/** Profit and sales report for one period, shared as a PDF. Only real figures; nothing is estimated beyond the app's own profit estimate. */
export const generateBusinessReportPDF = async ({
  metrics,
  settings,
  periodLabel,
  owing,
}: BusinessReportInput): Promise<string> => {
  const companyName = esc(settings?.factoryName?.trim() || 'Your Business');
  const symbol = settings?.currencySymbol?.trim() || DEFAULT_CURRENCY_SYMBOL;
  const money = (value: number) => esc(formatMoney(value, symbol));
  const f = metrics.financial;
  const unit = esc(metrics.production.defaultUnitName || 'units');
  const base = esc(metrics.production.baseUnit || 'kg');
  const row = (label: string, value: string, bold = false) =>
    `<tr><td>${bold ? '<b>' : ''}${label}${bold ? '</b>' : ''}</td><td class="n">${bold ? '<b>' : ''}${value}${bold ? '</b>' : ''}</td></tr>`;
  const owingRows = owing
    .slice(0, 10)
    .map((c) => row(esc(c.name), money(c.amount)))
    .join('');

  const html = `
    <html><head><meta charset="utf-8" /><style>
      body { font-family: Helvetica, Arial, sans-serif; padding: 28px; color: #131b2e; font-size: 13px; }
      h1 { font-size: 22px; margin: 0 0 2px; } h2 { font-size: 14px; margin: 22px 0 6px; color: #0040a1; }
      p { margin: 0; color: #434655; font-size: 12px; }
      table { width: 100%; border-collapse: collapse; }
      td { border-bottom: 1px solid #e2e7ff; padding: 7px 4px; } td.n { text-align: right; }
      .profit { font-size: 20px; font-weight: 700; margin-top: 14px; }
      .note { margin-top: 18px; font-size: 11px; color: #737686; }
    </style></head><body>
      <h1>${companyName}</h1>
      <p>Profit and sales report, ${esc(periodLabel)}</p>
      <div class="profit">Estimated operating profit: ${money(f.estimatedOperatingProfit)}</div>

      <h2>Profit</h2>
      <table>
        ${row('Sales revenue', money(f.salesRevenue))}
        ${row('Cost of goods sold', `−${money(f.costOfGoodsSold)}`)}
        ${row('Operating expenses', `−${money(f.operatingExpenses)}`)}
        ${row('Estimated profit', money(f.estimatedOperatingProfit), true)}
      </table>

      <h2>Sales</h2>
      <table>
        ${row('Billed', money(metrics.sales.salesRevenue))}
        ${row('Cash collected', money(metrics.sales.cashCollected))}
        ${row('Outstanding dues', money(metrics.sales.outstandingDues))}
        ${row(`${unit} sold`, String(metrics.sales.totalUnitsSold))}
      </table>

      <h2>Production</h2>
      <table>
        ${row('Batches completed', String(metrics.production.totalBatches))}
        ${row(`${unit} produced`, `${metrics.production.totalUnitsProduced} (${metrics.production.totalBaseQuantity} ${base})`)}
        ${row('Production cost', money(metrics.production.productionCost))}
      </table>

      ${owing.length ? `<h2>Customers who owe you</h2><table>${owingRows}</table>` : ''}

      <p class="note">Revenue counts when goods are invoiced, not when cash arrives. Unsold finished stock is inventory, not cost of goods sold. Generated ${esc(todayKey())}.</p>
    </body></html>`;

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Report ${periodLabel}`,
      UTI: 'com.adobe.pdf',
    });
  }
  return uri;
};
