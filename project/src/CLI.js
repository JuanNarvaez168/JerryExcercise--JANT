const readline = require('readline');

class CLI {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
  }

  question(prompt) {
    return new Promise((resolve) => {
      this.rl.question(prompt, (answer) => {
        resolve(answer.trim());
      });
    });
  }

  close() {
    this.rl.close();
  }

  clearScreen() {
    console.clear();
  }

  displayHeader(title) {
    console.log('\n' + '='.repeat(50));
    console.log(title.toUpperCase().padStart((50 + title.length) / 2));
    console.log('='.repeat(50) + '\n');
  }

  displayMessage(message) {
    console.log(message);
  }

  displayError(error) {
    console.log(`\n❌ ERROR: ${error}\n`);
  }

  displaySuccess(message) {
    console.log(`\n✓ ${message}\n`);
  }

  async pressEnterToContinue() {
    await this.question('\nPress Enter to continue...');
  }

  async getYesNo(prompt) {
    while (true) {
      const answer = await this.question(`${prompt} (y/n): `);
      const lower = answer.toLowerCase();
      if (lower === 'y' || lower === 'yes') return true;
      if (lower === 'n' || lower === 'no') return false;
      console.log('Please enter y or n');
    }
  }

  async getNumber(prompt, min = null, max = null) {
    while (true) {
      const answer = await this.question(prompt);
      const num = parseFloat(answer);

      if (isNaN(num)) {
        console.log('Please enter a valid number');
        continue;
      }

      if (min !== null && num < min) {
        console.log(`Number must be at least ${min}`);
        continue;
      }

      if (max !== null && num > max) {
        console.log(`Number must be at most ${max}`);
        continue;
      }

      return num;
    }
  }

  async getInteger(prompt, min = null, max = null) {
    while (true) {
      const answer = await this.question(prompt);
      const num = parseInt(answer);

      if (isNaN(num) || !Number.isInteger(num)) {
        console.log('Please enter a valid whole number');
        continue;
      }

      if (min !== null && num < min) {
        console.log(`Number must be at least ${min}`);
        continue;
      }

      if (max !== null && num > max) {
        console.log(`Number must be at most ${max}`);
        continue;
      }

      return num;
    }
  }

  async getMenuChoice(options) {
    console.log();
    options.forEach((option, index) => {
      console.log(`${index + 1}. ${option}`);
    });
    console.log();

    const choice = await this.getInteger(
      'Enter your choice: ',
      1,
      options.length
    );

    return choice - 1;
  }
}

module.exports = CLI;
