const Cart = require('./models/Cart');
const Transaction = require('./models/Transaction');
const InventoryManager = require('./services/InventoryManager');
const FileManager = require('./services/FileManager');

class POSSystem {
  constructor(inventoryFilePath = 'inventory.txt', taxRate = 0.065) {
    this.fileManager = new FileManager(inventoryFilePath);
    this.taxRate = taxRate;
    this.transactionCounter = 1;
    this.currentCart = null;
    this.inventoryManager = null;

    this.initialize();
  }

  initialize() {
    const products = this.fileManager.loadInventory();
    this.inventoryManager = new InventoryManager(products);
  }

  startTransaction(isMemberCustomer = false) {
    this.currentCart = new Cart(isMemberCustomer);
    return this.currentCart;
  }

  addItemToCart(productName, quantity = 1) {
    if (!this.currentCart) {
      throw new Error('No active transaction. Please start a transaction first.');
    }

    const product = this.inventoryManager.getProduct(productName);
    if (!product) {
      throw new Error(`Product "${productName}" not found in inventory.`);
    }

    this.currentCart.addItem(product, quantity);
  }

  removeItemFromCart(productName, quantity = null) {
    if (!this.currentCart) {
      throw new Error('No active transaction. Please start a transaction first.');
    }

    this.currentCart.removeItem(productName, quantity);
  }

  clearCart() {
    if (!this.currentCart) {
      throw new Error('No active transaction. Please start a transaction first.');
    }

    this.currentCart.clearCart();
  }

  viewCart() {
    if (!this.currentCart) {
      return 'No active transaction.';
    }

    if (this.currentCart.isEmpty()) {
      return 'Cart is empty.';
    }

    let output = '\n=== CURRENT CART ===\n';
    output += 'ITEM'.padEnd(15) + 'QTY'.padEnd(8) + 'PRICE'.padEnd(12) + 'TOTAL\n';
    output += '-'.repeat(50) + '\n';

    for (const item of this.currentCart.items) {
      const itemName = item.product.name.padEnd(15);
      const quantity = String(item.quantity).padEnd(8);
      const price = `$${item.price.toFixed(2)}`.padEnd(12);
      const total = `$${item.getTotal().toFixed(2)}`;
      output += `${itemName}${quantity}${price}${total}\n`;
    }

    output += '-'.repeat(50) + '\n';
    output += `Items: ${this.currentCart.getTotalItems()}\n`;
    output += `Subtotal: $${this.currentCart.getSubtotal().toFixed(2)}\n`;
    output += `Tax (${(this.taxRate * 100).toFixed(1)}%): $${this.currentCart.getTaxAmount(this.taxRate).toFixed(2)}\n`;
    output += `Total: $${this.currentCart.getTotal(this.taxRate).toFixed(2)}\n`;

    return output;
  }

  checkout(cashTendered) {
    if (!this.currentCart) {
      throw new Error('No active transaction. Please start a transaction first.');
    }

    if (this.currentCart.isEmpty()) {
      throw new Error('Cannot checkout with an empty cart.');
    }

    const transaction = new Transaction(
      this.transactionCounter,
      this.currentCart,
      this.taxRate,
      cashTendered
    );

    if (!transaction.isValidPayment()) {
      throw new Error(
        `Insufficient payment. Total: $${transaction.total.toFixed(2)}, Tendered: $${cashTendered.toFixed(2)}`
      );
    }

    this.inventoryManager.updateInventoryAfterPurchase(this.currentCart);

    this.fileManager.saveInventory(this.inventoryManager.getAllProducts());

    const receiptPath = this.fileManager.saveReceipt(transaction);

    this.transactionCounter++;
    this.currentCart = null;

    return {
      transaction,
      receiptPath
    };
  }

  cancelTransaction() {
    if (!this.currentCart) {
      throw new Error('No active transaction to cancel.');
    }

    this.currentCart = null;
    return 'Transaction cancelled.';
  }

  getAvailableProducts() {
    return this.inventoryManager.getAvailableProducts();
  }

  viewInventory() {
    const products = this.inventoryManager.getAllProducts();
    let output = '\n=== INVENTORY ===\n';
    output += 'ITEM'.padEnd(20) + 'QTY'.padEnd(8) + 'REG PRICE'.padEnd(14) + 'MEM PRICE\n';
    output += '-'.repeat(60) + '\n';

    for (const product of products) {
      const name = product.name.padEnd(20);
      const qty = String(product.quantity).padEnd(8);
      const regPrice = `$${product.regularPrice.toFixed(2)}`.padEnd(14);
      const memPrice = `$${product.memberPrice.toFixed(2)}`;
      output += `${name}${qty}${regPrice}${memPrice}\n`;
    }

    return output;
  }
}

module.exports = POSSystem;
