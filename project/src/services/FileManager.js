const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');

class FileManager {
  constructor(inventoryFilePath = 'inventory.txt') {
    this.inventoryFilePath = inventoryFilePath;
  }

  loadInventory() {
    try {
      const data = fs.readFileSync(this.inventoryFilePath, 'utf8');
      const lines = data.split('\n').filter(line => line.trim() !== '');
      const products = [];

      for (const line of lines) {
        const product = this.parseInventoryLine(line);
        if (product) {
          products.push(product);
        }
      }

      return products;
    } catch (error) {
      throw new Error(`Failed to load inventory: ${error.message}`);
    }
  }

  parseInventoryLine(line) {
    const parts = line.split(':');
    if (parts.length !== 2) return null;

    const name = parts[0].trim();
    const details = parts[1].split(',').map(item => item.trim());

    if (details.length !== 4) return null;

    const quantity = parseInt(details[0]);
    const regularPrice = parseFloat(details[1].replace('$', ''));
    const memberPrice = parseFloat(details[2].replace('$', ''));
    const taxable = details[3].toLowerCase() === 'taxable';

    return new Product(name, quantity, regularPrice, memberPrice, taxable);
  }

  saveInventory(products) {
    try {
      const lines = products.map(product => product.toString());
      fs.writeFileSync(this.inventoryFilePath, lines.join('\n') + '\n', 'utf8');
    } catch (error) {
      throw new Error(`Failed to save inventory: ${error.message}`);
    }
  }

  saveReceipt(transaction, outputDir = 'receipts') {
    try {
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const fileName = transaction.formatFileName();
      const filePath = path.join(outputDir, fileName);
      const receiptContent = this.generateReceiptContent(transaction);

      fs.writeFileSync(filePath, receiptContent, 'utf8');
      return filePath;
    } catch (error) {
      throw new Error(`Failed to save receipt: ${error.message}`);
    }
  }

  generateReceiptContent(transaction) {
    let content = '';

    content += `${transaction.formatDate()}\n`;
    content += `TRANSACTION: ${transaction.formatTransactionNumber()}\n\n`;

    content += 'ITEM'.padEnd(12) + 'QUANTITY'.padEnd(12) + 'UNIT PRICE'.padEnd(14) + 'TOTAL\n';

    for (const item of transaction.cart.items) {
      const itemName = item.product.name.padEnd(12);
      const quantity = String(item.quantity).padEnd(12);
      const unitPrice = `$${item.price.toFixed(2)}`.padEnd(14);
      const total = `$${item.getTotal().toFixed(2)}`;
      content += `${itemName}${quantity}${unitPrice}${total}\n`;
    }

    content += '\n************************************\n';
    content += `TOTAL NUMBER OF ITEMS SOLD: ${transaction.cart.getTotalItems()}\n`;
    content += `SUB-TOTAL: $${transaction.subtotal.toFixed(2)}\n`;
    content += `TAX (${(transaction.taxRate * 100).toFixed(1)}%): $${transaction.tax.toFixed(2)}\n`;
    content += `TOTAL: $${transaction.total.toFixed(2)}\n`;
    content += `CASH: $${transaction.cashTendered.toFixed(2)}\n`;
    content += `CHANGE: $${transaction.change.toFixed(2)}\n`;
    content += '*************************************\n';

    const saved = transaction.getAmountSaved();
    if (saved > 0) {
      content += `YOU SAVED: $${saved.toFixed(2)}!\n`;
    }

    return content;
  }
}

module.exports = FileManager;
