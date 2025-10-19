class InventoryManager {
  constructor(products = []) {
    this.products = new Map();
    products.forEach(product => {
      this.products.set(product.name, product);
    });
  }

  getProduct(name) {
    return this.products.get(name);
  }

  getAllProducts() {
    return Array.from(this.products.values());
  }

  updateInventoryAfterPurchase(cart) {
    for (const item of cart.items) {
      const product = this.products.get(item.product.name);
      if (product) {
        product.reduceQuantity(item.quantity);
      }
    }
  }

  isProductAvailable(name, quantity = 1) {
    const product = this.products.get(name);
    return product && product.isAvailable(quantity);
  }

  getAvailableProducts() {
    return this.getAllProducts().filter(product => product.quantity > 0);
  }
}

module.exports = InventoryManager;
