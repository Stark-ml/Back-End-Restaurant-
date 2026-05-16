const QRCode = require('qrcode');

const generateQrDataUri = async (text) => {
  try {
    return await QRCode.toDataURL(text, { errorCorrectionLevel: 'H', width: 300 });
  } catch (err) {
    throw new Error(`QR generation failed: ${err.message}`);
  }
};

const generateQrSvg = async (text) => {
  try {
    return await QRCode.toString(text, { type: 'svg', errorCorrectionLevel: 'H' });
  } catch (err) {
    throw new Error(`QR generation failed: ${err.message}`);
  }
};

module.exports = { generateQrDataUri, generateQrSvg };
