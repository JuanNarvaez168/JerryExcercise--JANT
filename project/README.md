# Jerry's Quick Mart - Point of Sale System

A clean, object-oriented Point of Sale (POS) system built in JavaScript for Jerry's Quick Mart grand opening.

## Solution Overview

This POS system is designed following Object-Oriented Design principles with clean architecture and separation of concerns. The solution is built using pure JavaScript without external dependencies (except for Node.js built-in modules).

### Architecture & Design Decisions

**Core Models:**
- `Product`: Represents inventory items with pricing and tax information
- `Cart`: Manages shopping cart with support for member/regular pricing
- `CartItem`: Represents individual items in the cart
- `Transaction`: Encapsulates complete transaction details including payment

**Services:**
- `InventoryManager`: Handles inventory operations and stock management
- `FileManager`: Manages file I/O for inventory and receipts

**Main Application:**
- `POSSystem`: Orchestrates all components and provides the main API
- `InteractivePOS`: Interactive command-line interface for user interaction
- `CLI`: Command-line interface utilities for user input and display

### Key Features Implemented

1. **Customer Type Selection**: Support for Rewards Members and Regular customers with different pricing
2. **Cart Management**: Add items, remove items (individual or complete), clear cart
3. **View Cart**: Display current cart with itemized prices and totals
4. **Checkout**: Process payment, generate receipt, update inventory
5. **Cancel Transaction**: Ability to cancel an ongoing transaction
6. **Inventory Management**:
   - Load from file
   - Real-time stock checking
   - Automatic updates after checkout
   - Prevent selling out-of-stock items
7. **Receipt Generation**: Formatted receipts saved as text files with transaction number and date

### Design Patterns Used

- **Singleton Pattern**: InventoryManager maintains a single source of truth for inventory
- **Factory Pattern**: Product creation from inventory file parsing
- **Command Pattern**: Transaction operations (add, remove, checkout, cancel)
- **Strategy Pattern**: Different pricing strategies for members vs regular customers

### Assumptions

1. **Tax Rate**: Default set to 6.5% (Florida sales tax), configurable
2. **Cash Only**: As per requirements, system only handles cash payments
3. **Transaction Numbering**: Starts at 1 and increments sequentially per session
4. **Date Format**: Uses system date for transactions
5. **File Paths**:
   - Inventory file: `inventory.txt` in project root
   - Receipts: Saved to `receipts/` directory (auto-created)
6. **Error Handling**: System prevents overselling and validates all operations
7. **Stock Management**: Inventory updated only after successful checkout

## Installation & Setup

No external dependencies required. Just ensure Node.js is installed.

```bash
# Verify Node.js installation
node --version
```

## How to Execute

### Run the Interactive POS System

Start the interactive command-line interface:

Make sure that you are in the correct directory ("...\JerryExcercise -JANT\project") then execute the command:

```bash
node index.js
```

This launches a fully interactive menu system where you:
1. Choose to start a transaction or view inventory
2. Select if customer is a Rewards Member or Regular customer
3. Manually add items by selecting from available products
4. Enter quantity for each item
5. View your cart at any time
6. Remove items or clear the cart
7. Process checkout by entering cash amount
8. Receive printed receipt with transaction details

**Full User Control:**
- All items and quantities are entered by the user
- Interactive menus guide you through each step
- Real-time validation prevents errors
- Easy navigation with numbered menu choices

### Use as a Module (Programmatic API)

```javascript
const POSSystem = require('./src/POSSystem');

// Initialize POS system
const pos = new POSSystem('inventory.txt', 0.065);

// Start transaction for Rewards Member
pos.startTransaction(true); // false for regular customer

// Add items to cart
pos.addItemToCart('Milk', 2);
pos.addItemToCart('Red Bull', 1);

// View current cart
console.log(pos.viewCart());

// Remove an item
pos.removeItemFromCart('Red Bull');

// Checkout
const result = pos.checkout(20.00);
console.log(`Receipt: ${result.receiptPath}`);
console.log(`Change: $${result.transaction.change.toFixed(2)}`);

// Or cancel transaction
// pos.cancelTransaction();
```

## File Format Specifications

### Input: inventory.txt

Format: `<item>: <quantity>, <regular price>, <member price>, <tax status>`

Example:
```
Milk: 5, $3.75, $3.50, Tax-Exempt
Red Bull: 10, $4.30, $4.00, Taxable
Flour: 1, $3.10, $2.75, Tax-Exempt
```

### Output: Receipt Files

Named as: `transaction_XXXXXX_MMDDYYYY.txt`

Contains:
- Date and transaction number
- Itemized list with quantities and prices
- Totals (subtotal, tax, total)
- Cash and change
- Savings for rewards members

## API Reference

### POSSystem Methods

| Method | Parameters | Description |
|--------|------------|-------------|
| `startTransaction(isMember)` | `isMember: boolean` | Start a new transaction |
| `addItemToCart(name, qty)` | `name: string, qty: number` | Add item to cart |
| `removeItemFromCart(name, qty)` | `name: string, qty?: number` | Remove item (or quantity) from cart |
| `clearCart()` | - | Empty the entire cart |
| `viewCart()` | - | Display current cart contents |
| `viewInventory()` | - | Display all inventory |
| `checkout(cash)` | `cash: number` | Process payment and complete transaction |
| `cancelTransaction()` | - | Cancel current transaction |

## Testing

The system includes comprehensive error handling:

```bash
# Test insufficient stock
node -e "const POS = require('./src/POSSystem'); const pos = new POS(); pos.startTransaction(true); pos.addItemToCart('Flour', 10);"

# Test insufficient payment
node -e "const POS = require('./src/POSSystem'); const pos = new POS(); pos.startTransaction(true); pos.addItemToCart('Milk', 1); pos.checkout(1.00);"

# Test invalid product
node -e "const POS = require('./src/POSSystem'); const pos = new POS(); pos.startTransaction(true); pos.addItemToCart('InvalidItem', 1);"
```

## Project Structure

```
project/
├── src/
│   ├── models/
│   │   ├── Product.js       # Product entity
│   │   ├── CartItem.js      # Cart item entity
│   │   ├── Cart.js          # Shopping cart
│   │   └── Transaction.js   # Transaction record
│   ├── services/
│   │   ├── FileManager.js       # File I/O operations
│   │   └── InventoryManager.js  # Inventory management
│   ├── POSSystem.js         # Main POS application
│   ├── InteractivePOS.js    # Interactive CLI application
│   └── CLI.js               # CLI utility functions
├── inventory.txt            # Inventory data file
├── receipts/               # Generated receipts (auto-created)
├── index.js                # Application entry point
└── README.md               # This file
```

## Code Quality

- **Clean Code**: Descriptive naming, single responsibility principle
- **Error Handling**: Comprehensive validation and error messages
- **Extensibility**: Easy to add features (e.g., payment methods, discounts, reports)
- **Maintainability**: Modular design with clear separation of concerns
- **Documentation**: Inline documentation and clear method signatures

## Future Enhancements

If this were a real-world project, potential enhancements could include:
- Multiple payment methods (credit/debit cards)
- Barcode scanning integration
- Database integration for persistence
- User authentication and multi-cashier support
- Sales reports and analytics
- Return/refund functionality
- Product categories and search
- Receipt printing to hardware
- Web-based UI

---

**Author**: Juan Andres Narvaez Tapia
**Date**: October 2025
**Technology**: Pure JavaScript (Node.js)
