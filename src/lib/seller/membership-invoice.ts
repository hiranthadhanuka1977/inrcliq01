import { addMembershipPeriod, parseMembershipInterval } from "@/lib/seller/constants";

export type MembershipInvoiceInput = {
  chargeId: string;
  paidAt: Date;
  amountCents: number;
  interval: string;
  label: string;
  status: string;
  billedToName: string;
  billedToEmail: string;
};

function formatInvoiceDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatMoney(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function membershipInvoiceNumber(chargeId: string, paidAt: Date) {
  const year = paidAt.getUTCFullYear();
  const month = String(paidAt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(paidAt.getUTCDate()).padStart(2, "0");
  const tail = chargeId.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase();
  return `INV-${year}${month}${day}-${tail}`;
}

export function membershipInvoiceFileName(chargeId: string, paidAt: Date) {
  const year = paidAt.getUTCFullYear();
  const month = String(paidAt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(paidAt.getUTCDate()).padStart(2, "0");
  const tail = chargeId.replace(/[^a-z0-9]/gi, "").slice(-6).toLowerCase();
  return `inrcliq-seller-tools-${year}-${month}-${day}-${tail}.pdf`;
}

function pdfEscape(value: string) {
  return value
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function buildPdf(lines: { text: string; size: number; bold?: boolean; y: number }[]) {
  const commands = ["BT"];
  for (const line of lines) {
    commands.push(`/${line.bold ? "F2" : "F1"} ${line.size} Tf`);
    commands.push(`1 0 0 1 56 ${line.y} Tm`);
    commands.push(`(${pdfEscape(line.text)}) Tj`);
  }
  commands.push("ET");
  const stream = commands.join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ];

  let body = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(body));
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(body);
  body += `xref\n0 ${objects.length + 1}\n`;
  body += "0000000000 65535 f \n";
  for (let index = 1; index < offsets.length; index += 1) {
    body += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(body);
}

/** One-page demonstration invoice for a recorded Seller Tools charge. */
export function buildMembershipInvoicePdf(input: MembershipInvoiceInput) {
  const interval = parseMembershipInterval(input.interval);
  const periodEnd = addMembershipPeriod(input.paidAt, interval);
  const number = membershipInvoiceNumber(input.chargeId, input.paidAt);
  const status = input.status === "paid" ? "Paid" : input.status;
  const lines = [
    { text: "INRCLIQ", size: 12, bold: true, y: 790 },
    { text: "Invoice", size: 22, bold: true, y: 756 },
    { text: number, size: 11, y: 732 },
    { text: `Date ${formatInvoiceDate(input.paidAt)}`, size: 11, y: 714 },
    { text: "Billed to", size: 11, bold: true, y: 678 },
    { text: input.billedToName, size: 11, y: 660 },
    { text: input.billedToEmail, size: 11, y: 644 },
    { text: "Seller Tools subscription", size: 11, bold: true, y: 608 },
    { text: input.label, size: 11, y: 590 },
    { text: `Period ${formatInvoiceDate(input.paidAt)} to ${formatInvoiceDate(periodEnd)}`, size: 11, y: 572 },
    { text: `Amount ${formatMoney(input.amountCents)} USD`, size: 12, bold: true, y: 546 },
    { text: `Status ${status}`, size: 11, y: 528 },
    {
      text: "Demonstration invoice. No card was charged.",
      size: 10,
      y: 96,
    },
    {
      text: "This invoice is for Verified Seller Tools only.",
      size: 10,
      y: 80,
    },
  ];
  return buildPdf(lines);
}
