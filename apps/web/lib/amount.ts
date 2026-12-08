export const evaluateAmount = (
  value: string
): number | null => {
  const expression = value.replace(/\s+/g, '');
  if (!expression) return null;

  let index = 0;

  function parseNumber(): number | null {
    const match = /^\d{1,10}(\.\d{1,2})?/.exec(
      expression.slice(index)
    );
    if (!match) return null;
    index += match[0].length;
    return Number(match[0]);
  }

  function parseFactor(): number | null {
    if (
      expression[index] === '+' ||
      expression[index] === '-'
    ) {
      const sign = expression[index] === '-' ? -1 : 1;
      index++;
      const value = parseFactor();
      return value === null ? null : sign * value;
    }

    if (expression[index] === '(') {
      index++;
      const value = parseExpression();
      if (value === null || expression[index] !== ')') {
        return null;
      }
      index++;
      return value;
    }

    return parseNumber();
  }

  function parseTerm(): number | null {
    let value = parseFactor();
    if (value === null) return null;

    while (
      expression[index] === '*' ||
      expression[index] === '/'
    ) {
      const operator = expression[index++];
      const right = parseFactor();
      if (right === null) return null;
      if (operator === '/' && right === 0) return null;
      value =
        operator === '*' ? value * right : value / right;
    }

    return value;
  }

  function parseExpression(): number | null {
    let value = parseTerm();
    if (value === null) return null;

    while (
      expression[index] === '+' ||
      expression[index] === '-'
    ) {
      const operator = expression[index++];
      const right = parseTerm();
      if (right === null) return null;
      value =
        operator === '+' ? value + right : value - right;
    }

    return value;
  }

  const result = parseExpression();
  if (
    result === null ||
    index !== expression.length ||
    !Number.isFinite(result)
  ) {
    return null;
  }

  return Math.round(result * 100) / 100;
};

export const formatAmount = (
  amount: string | number,
  isShorten = true
) => {
  const numberAmount =
    typeof amount === 'string'
      ? Number.parseFloat(amount)
      : amount;

  // Guard against NaN / non-finite values
  if (!Number.isFinite(numberAmount)) {
    return '0.00';
  }

  // When shortening is disabled, always show the full localized number
  if (!isShorten) {
    return numberAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  if (numberAmount >= 1e9) {
    return `${(numberAmount / 1e9).toFixed(2)}B`;
  } else if (numberAmount >= 1e6) {
    return `${(numberAmount / 1e6).toFixed(2)}M`;
  } else if (numberAmount >= 1e5) {
    return `${(numberAmount / 1e3).toFixed(3)}K`;
  } else {
    return numberAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
};
