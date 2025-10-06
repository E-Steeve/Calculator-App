import React, { useState, useCallback, useEffect } from 'react';

interface CalculatorState {
  display: string;
  previousValue: number | null;
  operation: string | null;
  waitingForNewValue: boolean;
}

export function GhibliCalculator() {
  const [state, setState] = useState<CalculatorState>({
    display: '0',
    previousValue: null,
    operation: null,
    waitingForNewValue: false
  });

  const inputNumber = useCallback((num: string) => {
    setState(prev => {
      if (prev.waitingForNewValue) {
        return {
          ...prev,
          display: num,
          waitingForNewValue: false
        };
      }
      
      if (prev.display === '0') {
        return { ...prev, display: num };
      }
      
      return { ...prev, display: prev.display + num };
    });
  }, []);

  const inputDecimal = useCallback(() => {
    setState(prev => {
      if (prev.waitingForNewValue) {
        return {
          ...prev,
          display: '0.',
          waitingForNewValue: false
        };
      }
      
      if (prev.display.indexOf('.') === -1) {
        return { ...prev, display: prev.display + '.' };
      }
      
      return prev;
    });
  }, []);

  const clear = useCallback(() => {
    setState({
      display: '0',
      previousValue: null,
      operation: null,
      waitingForNewValue: false
    });
  }, []);

  const toggleSign = useCallback(() => {
    setState(prev => {
      const value = parseFloat(prev.display);
      if (value === 0) return prev;
      
      return {
        ...prev,
        display: (value * -1).toString()
      };
    });
  }, []);

  const percentage = useCallback(() => {
    setState(prev => {
      const value = parseFloat(prev.display);
      return {
        ...prev,
        display: (value / 100).toString()
      };
    });
  }, []);

  const performOperation = useCallback((nextOperation: string) => {
    setState(prev => {
      const inputValue = parseFloat(prev.display);
      
      if (prev.previousValue === null) {
        return {
          ...prev,
          previousValue: inputValue,
          operation: nextOperation,
          waitingForNewValue: true
        };
      }
      
      if (prev.operation && !prev.waitingForNewValue) {
        const currentValue = prev.previousValue || 0;
        let result: number;
        
        switch (prev.operation) {
          case '+':
            result = currentValue + inputValue;
            break;
          case '-':
            result = currentValue - inputValue;
            break;
          case '×':
            result = currentValue * inputValue;
            break;
          case '÷':
            result = inputValue !== 0 ? currentValue / inputValue : 0;
            break;
          default:
            return prev;
        }
        
        return {
          display: result.toString(),
          previousValue: result,
          operation: nextOperation,
          waitingForNewValue: true
        };
      }
      
      return {
        ...prev,
        operation: nextOperation,
        waitingForNewValue: true
      };
    });
  }, []);

  const calculate = useCallback(() => {
    performOperation('=');
    setState(prev => ({
      ...prev,
      operation: null,
      previousValue: null,
      waitingForNewValue: true
    }));
  }, [performOperation]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      event.preventDefault(); // Prevent default browser behavior
      
      const { key } = event;
      
      // Numbers
      if (key >= '0' && key <= '9') {
        inputNumber(key);
      }
      // Operations
      else if (key === '+') {
        performOperation('+');
      }
      else if (key === '-') {
        performOperation('-');
      }
      else if (key === '*' || key === 'x' || key === 'X') {
        performOperation('×');
      }
      else if (key === '/' || key === '÷') {
        performOperation('÷');
      }
      // Equals
      else if (key === 'Enter' || key === '=') {
        calculate();
      }
      // Decimal
      else if (key === '.' || key === ',') {
        inputDecimal();
      }
      // Clear
      else if (key === 'Escape' || key === 'c' || key === 'C' || key === 'Backspace') {
        clear();
      }
      // Percentage
      else if (key === '%') {
        percentage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputNumber, performOperation, calculate, inputDecimal, clear, percentage]);

  const formatDisplay = (value: string) => {
    const num = parseFloat(value);
    if (isNaN(num)) return '0';
    
    // Handle very large or very small numbers
    if (Math.abs(num) >= 1e9 || (Math.abs(num) < 1e-6 && num !== 0)) {
      return num.toExponential(6);
    }
    
    // Remove unnecessary decimal places
    if (num % 1 === 0) {
      return num.toLocaleString();
    }
    
    return parseFloat(num.toPrecision(9)).toString();
  };

  return (
    <div className="mx-auto max-w-sm">
      {/* Calculator Body */}
      <div className="bg-gradient-to-br from-stone-200 to-slate-300 p-6 rounded-3xl shadow-2xl border-4 border-stone-300">
        {/* Display */}
        <div className="bg-gradient-to-br from-stone-50 to-slate-100 rounded-2xl p-6 mb-6 shadow-inner border-2 border-stone-200">
          <div className="text-right">
            <div className="text-4xl text-slate-800 min-h-[3rem] flex items-center justify-end overflow-hidden">
              {formatDisplay(state.display)}
            </div>
          </div>
        </div>

        {/* Button Grid */}
        <div className="grid grid-cols-4 gap-3">
          {/* Row 1 */}
          <CalculatorButton
            onClick={clear}
            className="bg-gradient-to-br from-red-100 to-rose-200 hover:from-red-200 hover:to-rose-300 text-red-700 border-rose-200"
            wide={false}
          >
            AC
          </CalculatorButton>
          <CalculatorButton
            onClick={toggleSign}
            className="bg-gradient-to-br from-amber-100 to-yellow-200 hover:from-amber-200 hover:to-yellow-300 text-amber-700 border-yellow-200"
            wide={false}
          >
            +/-
          </CalculatorButton>
          <CalculatorButton
            onClick={percentage}
            className="bg-gradient-to-br from-amber-100 to-yellow-200 hover:from-amber-200 hover:to-yellow-300 text-amber-700 border-yellow-200"
            wide={false}
          >
            %
          </CalculatorButton>
          <CalculatorButton
            onClick={() => performOperation('÷')}
            className="bg-gradient-to-br from-indigo-100 to-blue-200 hover:from-indigo-200 hover:to-blue-300 text-indigo-700 border-blue-200"
            wide={false}
          >
            ÷
          </CalculatorButton>

          {/* Row 2 */}
          <CalculatorButton onClick={() => inputNumber('7')} wide={false}>7</CalculatorButton>
          <CalculatorButton onClick={() => inputNumber('8')} wide={false}>8</CalculatorButton>
          <CalculatorButton onClick={() => inputNumber('9')} wide={false}>9</CalculatorButton>
          <CalculatorButton
            onClick={() => performOperation('×')}
            className="bg-gradient-to-br from-indigo-100 to-blue-200 hover:from-indigo-200 hover:to-blue-300 text-indigo-700 border-blue-200"
            wide={false}
          >
            ×
          </CalculatorButton>

          {/* Row 3 */}
          <CalculatorButton onClick={() => inputNumber('4')} wide={false}>4</CalculatorButton>
          <CalculatorButton onClick={() => inputNumber('5')} wide={false}>5</CalculatorButton>
          <CalculatorButton onClick={() => inputNumber('6')} wide={false}>6</CalculatorButton>
          <CalculatorButton
            onClick={() => performOperation('-')}
            className="bg-gradient-to-br from-indigo-100 to-blue-200 hover:from-indigo-200 hover:to-blue-300 text-indigo-700 border-blue-200"
            wide={false}
          >
            -
          </CalculatorButton>

          {/* Row 4 */}
          <CalculatorButton onClick={() => inputNumber('1')} wide={false}>1</CalculatorButton>
          <CalculatorButton onClick={() => inputNumber('2')} wide={false}>2</CalculatorButton>
          <CalculatorButton onClick={() => inputNumber('3')} wide={false}>3</CalculatorButton>
          <CalculatorButton
            onClick={() => performOperation('+')}
            className="bg-gradient-to-br from-indigo-100 to-blue-200 hover:from-indigo-200 hover:to-blue-300 text-indigo-700 border-blue-200"
            wide={false}
          >
            +
          </CalculatorButton>

          {/* Row 5 */}
          <CalculatorButton onClick={() => inputNumber('0')} wide={true}>0</CalculatorButton>
          <CalculatorButton onClick={inputDecimal} wide={false}>.</CalculatorButton>
          <CalculatorButton
            onClick={calculate}
            className="bg-gradient-to-br from-emerald-100 to-teal-200 hover:from-emerald-200 hover:to-teal-300 text-emerald-700 border-teal-200"
            wide={false}
          >
            =
          </CalculatorButton>
        </div>
      </div>
    </div>
  );
}

interface CalculatorButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  wide?: boolean;
}

function CalculatorButton({ children, onClick, className = '', wide = false }: CalculatorButtonProps) {
  const baseClasses = `
    ${wide ? 'col-span-2' : ''}
    bg-gradient-to-br from-stone-100 to-slate-200 
    hover:from-stone-200 hover:to-slate-300 
    active:from-stone-300 active:to-slate-400
    text-slate-700 
    border-2 border-slate-200
    rounded-2xl 
    py-4 px-4
    transition-all duration-200 
    shadow-lg hover:shadow-xl 
    transform hover:scale-105 active:scale-95
    select-none
    cursor-pointer
  `;
  
  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${className}`}
    >
      <span className="block">{children}</span>
    </button>
  );
}