import jsPDF from "jspdf";

export interface BillDetails {
  planName: string;
  amountInr: number;
  holder: string;
  email?: string;
  dateLabel: string;
  orderNumber: string;
  utr?: string;
  upiId: string;
}

/** Downloadable IdeaProbe bill, styled like the on-screen receipt. */
export function downloadBillPdf(bill: BillDetails) {
  const doc = new jsPDF({ unit: "mm", format: [80, 165] });
  const W = 80;
  const cx = W / 2;
  const amount = bill.amountInr.toFixed(2);

  // paper
  doc.setFillColor(250, 247, 238);
  doc.rect(0, 0, W, 165, "F");

  // logo mark: silver disc, dark crescent, rays (main logo)
  const lx = cx;
  const ly = 16;
  doc.setFillColor(200, 203, 206);
  doc.circle(lx, ly, 7.5, "F");
  doc.setFillColor(43, 46, 49);
  doc.ellipse(lx - 4.6, ly, 3.4, 7.1, "F");
  doc.setDrawColor(70, 74, 78);
  doc.setLineWidth(0.28);
  for (let i = 0; i < 18; i++) {
    const a = (i * 20 * Math.PI) / 180;
    doc.line(
      lx - 0.8 + Math.cos(a) * 2.4,
      ly + Math.sin(a) * 2.4,
      lx + Math.cos(a + 0.22) * 6.9,
      ly + Math.sin(a + 0.22) * 6.9
    );
  }
  doc.setFillColor(238, 239, 236);
  doc.circle(lx - 0.8, ly, 2.5, "F");
  doc.setFillColor(244, 244, 241);
  doc.circle(lx - 0.8, ly, 1.05, "F");

  doc.setTextColor(17, 17, 17);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("IdeaProbe", cx, 31, { align: "center" });
  doc.setFont("courier", "normal");
  doc.setFontSize(8.5);
  doc.text(`UPI - ${bill.upiId}`, cx, 36.5, { align: "center" });

  const dashed = (y: number) => {
    doc.setDrawColor(150, 150, 145);
    doc.setLineWidth(0.25);
    doc.setLineDashPattern([1.4, 1.4], 0);
    doc.line(7, y, W - 7, y);
    doc.setLineDashPattern([], 0);
  };
  const row = (left: string, right: string, y: number, bold = false, size = 9) => {
    doc.setFont("courier", bold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.text(left, 7, y);
    doc.text(right, W - 7, y, { align: "right" });
  };

  dashed(41);
  row("Order", bill.orderNumber, 47);
  row("Plan", `${bill.planName} Lifetime`, 52);
  row("Date", bill.dateLabel, 57);
  if (bill.holder) row("Holder", bill.holder.slice(0, 22), 62);
  if (bill.utr) row("UTR", bill.utr.slice(-12), 67);

  dashed(72);
  row(`1  ${bill.planName} Lifetime Access`, amount, 78);
  row("One-time payment", "", 83);
  dashed(88);
  row("Subtotal", amount, 94);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Total", 7, 102);
  doc.text(`INR ${amount}`, W - 7, 102, { align: "right" });

  // barcode from order number
  let bx = 12;
  doc.setFillColor(17, 17, 17);
  const seed = (bill.orderNumber + bill.planName).split("").map((c) => c.charCodeAt(0));
  for (let i = 0; bx < W - 12; i++) {
    const w = 0.35 + ((seed[i % seed.length] * (i + 3)) % 5) * 0.22;
    if (i % 2 === 0) doc.rect(bx, 108, w, 13, "F");
    bx += w + 0.45;
  }

  doc.setFont("courier", "normal");
  doc.setFontSize(8.5);
  doc.text("Thank you for building", cx, 128, { align: "center" });
  doc.text("with IdeaProbe", cx, 132.5, { align: "center" });
  doc.setFontSize(7.5);
  doc.setTextColor(105, 108, 112);
  doc.text("Lifetime plan - no recurring fees", cx, 139, { align: "center" });
  if (bill.email) doc.text(bill.email, cx, 143.5, { align: "center" });

  doc.save(`IdeaProbe-${bill.planName}-Lifetime-Bill.pdf`);
}
