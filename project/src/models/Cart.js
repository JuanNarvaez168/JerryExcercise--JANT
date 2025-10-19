const CartItem = require('./CartItem');

class Cart {
  constructor(isMemberCustomer = false) {
    this.items = [];
    this.isMemberCustomer = isMemberCustomer;
  }

  addItem(product, quantity = 1) {
    if (!product.isAvailable(quantity)) {
      throw new Error(`Insufficient stock for ${product.name}. Available: ${product.quantity}`);
    }

    const existingItem = this.items.find(item => item.product.name === product.name);
    const price = product.getPrice(this.isMemberCustomer);

    if (existingItem) {
      existingItem.increaseQuantity(quantity);
    } else {
      this.items.push(new CartItem(product, quantity, price));
    }
  }

  removeItem(productName, quantity = null) {
    const itemIndex = this.items.findIndex(item => item.product.name === productName);

    if (itemIndex === -1) {
      throw new Error(`Item ${productName} not found in cart`);
    }

    if (quantity === null) {
      this.items.splice(itemIndex, 1);
    } else {
      const shouldRemove = this.items[itemIndex].decreaseQuantity(quantity);
      if (shouldRemove) {
        this.items.splice(itemIndex, 1);
      }
    }
  }

  clearCart() {
    this.items = [];
  }

  getSubtotal() {
    return this.items.reduce((sum, item) => sum + item.getTotal(), 0);
  }

  getTaxAmount(taxRate) {
    const taxableAmount = this.items
      .filter(item => item.product.taxable)
      .reduce((sum, item) => sum + item.getTotal(), 0);
    return taxableAmount * taxRate;
  }

  getTotal(taxRate) {
    return this.getSubtotal() + this.getTaxAmount(taxRate);
  }

  getTotalItems() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  isEmpty() {
    return this.items.length === 0;
  }

  getItems() {
    return [...this.items];
  }
}

module.exports = Cart;
