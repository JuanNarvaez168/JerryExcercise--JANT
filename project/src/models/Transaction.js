class Transaction {
  constructor(transactionNumber, cart, taxRate, cashTendered) {
    this.transactionNumber = transactionNumber;
    this.date = new Date();
    this.cart = cart;
    this.taxRate = taxRate;
    this.cashTendered = cashTendered;
    this.subtotal = cart.getSubtotal();
    this.tax = cart.getTaxAmount(taxRate);
    this.total = cart.getTotal(taxRate);
    this.change = cashTendered - this.total;
  }

  getAmountSaved() {
    if (!this.cart.isMemberCustomer) {
      return 0;
    }

    return this.cart.items.reduce((saved, item) => {
      const regularPrice = item.product.regularPrice;
      const memberPrice = item.product.memberPrice;
      return saved + ((regularPrice - memberPrice) * item.quantity);
    }, 0);
  }

  isValidPayment() {
    return this.cashTendered >= this.total;
  }

  formatTransactionNumber() {
    return String(this.transactionNumber).padStart(6, '0');
  }

  formatDate() {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return this.date.toLocaleDateString('en-US', options);
  }

  formatFileName() {
    const month = String(this.date.getMonth() + 1).padStart(2, '0');
    const day = String(this.date.getDate()).padStart(2, '0');
    const year = this.date.getFullYear();
    return `transaction_${this.formatTransactionNumber()}_${month}${day}${year}.txt`;
  }
}

module.exports = Transaction;
