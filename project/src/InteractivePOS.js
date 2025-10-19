const POSSystem = require('./POSSystem');
const CLI = require('./CLI');

class InteractivePOS {
  constructor() {
    this.pos = new POSSystem('inventory.txt', 0.065);
    this.cli = new CLI();
    this.running = true;
  }

  async start() {
    this.cli.clearScreen();
    this.cli.displayHeader("Jerry's Quick Mart - POS System");
    console.log('Welcome to the Point of Sale System!\n');

    while (this.running) {
      await this.mainMenu();
    }

    this.cli.close();
  }

  async mainMenu() {
    this.cli.displayHeader('Main Menu');

    const options = [
      'Start New Transaction',
      'View Inventory',
      'Exit'
    ];

    const choice = await this.cli.getMenuChoice(options);

    switch (choice) {
      case 0:
        await this.startTransaction();
        break;
      case 1:
        await this.viewInventory();
        break;
      case 2:
        this.cli.displayMessage('\nThank you for using Jerry\'s Quick Mart POS!\n');
        this.running = false;
        break;
    }
  }

  async viewInventory() {
    this.cli.clearScreen();
    this.cli.displayHeader('Current Inventory');
    console.log(this.pos.viewInventory());
    await this.cli.pressEnterToContinue();
    this.cli.clearScreen();
  }

  async startTransaction() {
    this.cli.clearScreen();
    this.cli.displayHeader('New Transaction');

    const isMember = await this.cli.getYesNo('Is the customer a Rewards Member?');

    this.pos.startTransaction(isMember);
    this.cli.displaySuccess(
      `Transaction started for ${isMember ? 'Rewards Member' : 'Regular Customer'}`
    );

    await this.transactionMenu();
  }

  async transactionMenu() {
    let continueTransaction = true;

    while (continueTransaction) {
      this.cli.clearScreen();
      this.cli.displayHeader('Transaction Menu');

      console.log(this.pos.viewCart());

      const options = [
        'Add Item to Cart',
        'Remove Item from Cart',
        'Clear Cart',
        'Checkout',
        'Cancel Transaction'
      ];

      const choice = await this.cli.getMenuChoice(options);

      switch (choice) {
        case 0:
          await this.addItemToCart();
          break;
        case 1:
          await this.removeItemFromCart();
          break;
        case 2:
          await this.clearCart();
          break;
        case 3:
          continueTransaction = !(await this.checkout());
          break;
        case 4:
          continueTransaction = !(await this.cancelTransaction());
          break;
      }
    }
  }

  async addItemToCart() {
    this.cli.clearScreen();
    this.cli.displayHeader('Add Item to Cart');

    const availableProducts = this.pos.getAvailableProducts();

    if (availableProducts.length === 0) {
      this.cli.displayError('No products available in inventory');
      await this.cli.pressEnterToContinue();
      return;
    }

    console.log('Available Products:\n');
    availableProducts.forEach((product, index) => {
      const memberInfo = this.pos.currentCart?.isMemberCustomer
        ? ` (Member: $${product.memberPrice.toFixed(2)})`
        : '';
      console.log(
        `${index + 1}. ${product.name.padEnd(15)} - Stock: ${product.quantity} - $${product.regularPrice.toFixed(2)}${memberInfo}`
      );
    });

    console.log(`${availableProducts.length + 1}. Cancel\n`);

    const productChoice = await this.cli.getInteger(
      'Select product number: ',
      1,
      availableProducts.length + 1
    );

    if (productChoice === availableProducts.length + 1) {
      return;
    }

    const selectedProduct = availableProducts[productChoice - 1];

    const quantity = await this.cli.getInteger(
      `Enter quantity (Available: ${selectedProduct.quantity}): `,
      1,
      selectedProduct.quantity
    );

    try {
      this.pos.addItemToCart(selectedProduct.name, quantity);
      this.cli.displaySuccess(
        `Added ${quantity}x ${selectedProduct.name} to cart`
      );
    } catch (error) {
      this.cli.displayError(error.message);
    }

    await this.cli.pressEnterToContinue();
  }

  async removeItemFromCart() {
    if (this.pos.currentCart.isEmpty()) {
      this.cli.displayError('Cart is empty');
      await this.cli.pressEnterToContinue();
      return;
    }

    this.cli.clearScreen();
    this.cli.displayHeader('Remove Item from Cart');

    const cartItems = this.pos.currentCart.getItems();

    console.log('Items in Cart:\n');
    cartItems.forEach((item, index) => {
      console.log(
        `${index + 1}. ${item.product.name} - Quantity: ${item.quantity} - $${item.getTotal().toFixed(2)}`
      );
    });

    console.log(`${cartItems.length + 1}. Cancel\n`);

    const itemChoice = await this.cli.getInteger(
      'Select item to remove: ',
      1,
      cartItems.length + 1
    );

    if (itemChoice === cartItems.length + 1) {
      return;
    }

    const selectedItem = cartItems[itemChoice - 1];

    const removeAll = await this.cli.getYesNo(
      `Remove all ${selectedItem.product.name}?`
    );

    let quantityToRemove = null;

    if (!removeAll) {
      quantityToRemove = await this.cli.getInteger(
        `Enter quantity to remove (Available: ${selectedItem.quantity}): `,
        1,
        selectedItem.quantity
      );
    }

    try {
      this.pos.removeItemFromCart(selectedItem.product.name, quantityToRemove);
      this.cli.displaySuccess(
        `Removed ${quantityToRemove || selectedItem.quantity}x ${selectedItem.product.name} from cart`
      );
    } catch (error) {
      this.cli.displayError(error.message);
    }

    await this.cli.pressEnterToContinue();
  }

  async clearCart() {
    const confirm = await this.cli.getYesNo('Are you sure you want to clear the entire cart?');

    if (confirm) {
      this.pos.clearCart();
      this.cli.displaySuccess('Cart cleared');
      await this.cli.pressEnterToContinue();
    }
  }

  async checkout() {
    if (this.pos.currentCart.isEmpty()) {
      this.cli.displayError('Cannot checkout with an empty cart');
      await this.cli.pressEnterToContinue();
      return false;
    }

    this.cli.clearScreen();
    this.cli.displayHeader('Checkout');

    console.log(this.pos.viewCart());

    const total = this.pos.currentCart.getTotal(this.pos.taxRate);
    console.log(`\nTotal Due: $${total.toFixed(2)}\n`);

    const cash = await this.cli.getNumber(
      'Enter cash tendered: $',
      total
    );

    try {
      const result = this.pos.checkout(cash);

      this.cli.clearScreen();
      this.cli.displayHeader('Transaction Complete');

      console.log(`Receipt saved: ${result.receiptPath}`);
      console.log(`Total: $${result.transaction.total.toFixed(2)}`);
      console.log(`Cash: $${result.transaction.cashTendered.toFixed(2)}`);
      console.log(`Change: $${result.transaction.change.toFixed(2)}`);

      const saved = result.transaction.getAmountSaved();
      if (saved > 0) {
        console.log(`\n🎉 You saved: $${saved.toFixed(2)}!`);
      }

      console.log('\nThank you for shopping at Jerry\'s Quick Mart!\n');

      await this.cli.pressEnterToContinue();
      this.cli.clearScreen();

      return true;
    } catch (error) {
      this.cli.displayError(error.message);
      await this.cli.pressEnterToContinue();
      return false;
    }
  }

  async cancelTransaction() {
    const confirm = await this.cli.getYesNo('Are you sure you want to cancel this transaction?');

    if (confirm) {
      this.pos.cancelTransaction();
      this.cli.displaySuccess('Transaction cancelled');
      await this.cli.pressEnterToContinue();
      this.cli.clearScreen();
      return true;
    }

    return false;
  }
}

module.exports = InteractivePOS;
