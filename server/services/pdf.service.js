const PDFDocument = require('pdfkit');

exports.generateInvoicePdf = async (invoice) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      resolve(pdfData);
    });

    doc.fontSize(20).text(`Invoice #${invoice.invoiceNumber || invoice._id}`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Total: ${invoice.total}`);
    doc.end();
  });
};

exports.generatePayslipPdf = async (payroll) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      resolve(pdfData);
    });

    doc.fontSize(20).text(`Payslip for ${payroll.month}/${payroll.year}`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Net Pay: ${payroll.netPay || 'TBD'}`);
    doc.end();
  });
};

exports.generateProposalPdf = async (proposal) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    let buffers = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      resolve(pdfData);
    });

    doc.fontSize(20).text(`Proposal: ${proposal.title}`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Value: ${proposal.totalValue}`);
    doc.end();
  });
};
