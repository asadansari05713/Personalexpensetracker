// Neumorphic Calculator for Expense Tracker
class NeumorphicCalculator {
    constructor() {
        this.displayValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
    }
    
    initializeElements() {
        this.expressionElement = document.getElementById('calcExpression');
        this.resultElement = document.getElementById('calcResult');
        this.calculatorButtons = document.querySelectorAll('.calc-btn');
        this.modal = document.getElementById('calculatorModal');
    }
    
    // Modal scroll prevention utilities
    preventBodyScroll() {
        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.width = '100%';
        document.body.style.top = `-${window.scrollY}px`;
    }
    
    restoreBodyScroll() {
        const scrollY = document.body.style.top;
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
        document.body.style.top = '';
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
    }
    
    bindEvents() {
        // Calculator button events
        this.calculatorButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleButtonClick(button);
            });
        });
        
        // Modal trigger
        const calculatorTrigger = document.getElementById('calculator-trigger');
        if (calculatorTrigger) {
            calculatorTrigger.addEventListener('click', (e) => {
                e.preventDefault();
                this.openModal();
            });
        }
        
        // Modal close events
        if (this.modal) {
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal) {
                    this.closeModal();
                }
            });
        }
        
        // ESC key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal && this.modal.style.display !== 'none') {
                this.closeModal();
            }
        });
    }
    
    openModal() {
        if (this.modal) {
            // Prevent body scrolling
            this.preventBodyScroll();
            
            this.modal.style.display = 'flex';
            setTimeout(() => {
                this.modal.classList.add('show');
            }, 10);
        }
    }
    
    closeModal() {
        if (this.modal) {
            this.modal.classList.remove('show');
            setTimeout(() => {
                this.modal.style.display = 'none';
                // Restore body scrolling
                this.restoreBodyScroll();
            }, 300);
        }
    }
    
    handleButtonClick(button) {
        const action = button.dataset.action;
        const value = button.dataset.value;
        
        if (action === 'clear') {
            this.clear();
        } else if (action === 'delete') {
            this.deleteLastDigit();
        } else if (action === 'percent') {
            this.percentage();
        } else if (action === 'operator') {
            this.handleOperator(value);
        } else if (action === 'equals') {
            this.calculate();
        } else if (value) {
            this.inputDigit(value);
        }
        
        // No need to call updateDisplay here since each method handles its own display update
    }
    
    inputDigit(digit) {
        if (this.waitingForOperand) {
            // Starting a new number after operator
            this.displayValue = digit;
            this.waitingForOperand = false;
        } else {
            // Continuing to build current number
            if (digit === '.') {
                if (this.displayValue.indexOf('.') === -1) {
                    this.displayValue += digit;
                }
            } else {
                if (this.displayValue === '0') {
                    this.displayValue = digit;
                } else {
                    this.displayValue += digit;
                }
            }
        }
        
        // Update display immediately after input
        this.updateDisplay();
    }
    
    handleOperator(nextOperator) {
        const inputValue = parseFloat(this.displayValue);
        
        if (this.previousValue === null) {
            // First operator, store the current number
            this.previousValue = inputValue;
        } else if (this.operation) {
            // Chaining operations, calculate the previous result first
            const currentValue = this.previousValue || 0;
            const newValue = this.performCalculation(currentValue, inputValue, this.operation);
            
            this.displayValue = String(newValue);
            this.previousValue = newValue;
        }
        
        this.waitingForOperand = true;
        this.operation = nextOperator;
        
        // Update display immediately after setting operator
        this.updateDisplay();
    }
    
    performCalculation(firstValue, secondValue, operation) {
        switch (operation) {
            case '+':
                return firstValue + secondValue;
            case '−':
                return firstValue - secondValue;
            case '×':
                return firstValue * secondValue;
            case '÷':
                if (secondValue === 0) {
                    return 'Error';
                }
                return firstValue / secondValue;
            default:
                return secondValue;
        }
    }
    
    calculate() {
        if (this.previousValue === null || !this.operation) {
            return;
        }
        
        const inputValue = parseFloat(this.displayValue);
        const result = this.performCalculation(this.previousValue, inputValue, this.operation);
        
        if (result === 'Error') {
            this.displayValue = 'Error';
        } else {
            this.displayValue = this.formatNumber(result);
        }
        
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = true;
        
        this.updateDisplay();
    }
    
    clear() {
        this.displayValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.waitingForOperand = false;
        this.updateDisplay();
    }
    
    deleteLastDigit() {
        if (this.displayValue !== '0' && this.displayValue !== 'Error') {
            // Remove the last character
            this.displayValue = this.displayValue.slice(0, -1);
            
            // If we've deleted everything, set to '0'
            if (this.displayValue === '' || this.displayValue === '-') {
                this.displayValue = '0';
            }
            
            this.updateDisplay();
        }
    }
    
    percentage() {
        if (this.displayValue !== '0' && this.displayValue !== 'Error') {
            const value = parseFloat(this.displayValue);
            if (!isNaN(value)) {
                // If there's a previous value and operation, calculate percentage of the previous value
                if (this.previousValue !== null && this.operation) {
                    const percentageValue = this.previousValue * (value / 100);
                    
                    // Apply the operation with the percentage value
                    let result;
                    switch (this.operation) {
                        case '+':
                            result = this.previousValue + percentageValue;
                            break;
                        case '−':
                            result = this.previousValue - percentageValue;
                            break;
                        case '×':
                            result = this.previousValue * percentageValue;
                            break;
                        case '÷':
                            if (percentageValue === 0) {
                                result = 'Error';
                            } else {
                                result = this.previousValue / percentageValue;
                            }
                            break;
                        default:
                            result = percentageValue;
                    }
                    
                    if (result === 'Error') {
                        this.displayValue = 'Error';
                    } else {
                        this.displayValue = this.formatNumber(result);
                    }
                    
                    this.previousValue = null;
                    this.operation = null;
                    this.waitingForOperand = true;
                } else {
                    // No operation context, just convert to decimal
                    this.displayValue = this.formatNumber(value / 100);
                }
                this.updateDisplay();
            }
        }
    }
    
    formatNumber(number) {
        if (typeof number === 'string') return number;
        
        if (Number.isInteger(number)) {
            return number.toString();
        } else {
            return number.toFixed(8).replace(/\.?0+$/, '');
        }
    }
    
    updateDisplay() {
        if (this.expressionElement) {
            // Show the current expression being built
            let expression = '';
            if (this.previousValue !== null && this.operation) {
                // Only show expression when we have both numbers and operator
                if (this.waitingForOperand) {
                    // Waiting for second number, show: "7 - "
                    expression = this.previousValue + ' ' + this.operation;
                } else {
                    // Have both numbers, show: "7 - 7"
                    expression = this.previousValue + ' ' + this.operation + ' ' + this.displayValue;
                }
            } else {
                // No operation yet, just show current number
                expression = this.displayValue;
            }
            this.expressionElement.textContent = expression;
        }
        
        if (this.resultElement) {
            // Show the result (either current input or calculated result)
            this.resultElement.textContent = this.displayValue;
        }
    }
    
    resetCalculator() {
        this.clear();
        this.updateDisplay();
    }
}

// Initialize calculator when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.calculator = new NeumorphicCalculator();
});
