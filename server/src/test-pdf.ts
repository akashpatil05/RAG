import pdfParse = require('pdf-parse');

async function test() {
  try {
    const dummyBuffer = Buffer.from('%PDF-1.4 dummy content');
    const uint8Array = new Uint8Array(dummyBuffer);
    console.log('Instantiating PDFParse with Uint8Array...');
    const parser = new (pdfParse.PDFParse as any)(uint8Array);
    console.log('Calling getText...');
    const text = await parser.getText();
    console.log('Text extracted successfully. Length:', text?.length);
  } catch (err: any) {
    console.log('Error caught:', err.message);
  }
}

test();
