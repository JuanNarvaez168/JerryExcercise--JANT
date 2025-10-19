class Product {
  constructor(name, quantity, regularPrice, memberPrice, taxable) {
    this.name = name;
    this.quantity = quantity;
    this.regularPrice = regularPrice;
    this.memberPrice = memberPrice;
    this.taxable = taxable;
  }

  getPrice(isMember) {
    return isMember ? this.memberPrice : this.regularPrice;
  }

  isAvailable(requestedQuantity) {
    return this.quantity >= requestedQuantity;
  }

  reduceQuantity(amount) {
    if (this.quantity >= amount) {
      this.quantity -= amount;
      return true;
    }
    return false;
  }

  toString() {
    const taxStatus = this.taxable ? 'Taxable' : 'Tax-Exempt';
    return `${this.name}: ${this.quantity}, $${this.regularPrice.toFixed(2)}, $${this.memberPrice.toFixed(2)}, ${taxStatus}`;
  }
}

module.exports = Product;
