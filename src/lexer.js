import { keywords, tokenType } from "./tokens.js";

const integerPattern = /^[0-9]+$/;
const floatPattern = /^[0-9]+\.[0-9]+$/;
const identifierPattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const stringPattern = /^"[^"\r\n]*"$/;

function generateTokens(sourceCode) {
  let tokens = [];
  let errors = [];
  let str = "";
  let tokenObj = {};
  let line = 1;
  let column = 1;
  let startColumn = 1;

  function flushLexeme() {
    if (str.length === 0) {
      return;
    }

    tokenObj = {
      lexeme: str,
      type: classifyLexemeType(str, tokens),
      line: line,
      column: startColumn,
    };

    tokens.push(tokenObj);
    str = "";
  }

  for (let i = 0; i < sourceCode?.length; i++) {
    if (
      sourceCode[i] === " " ||
      sourceCode[i] === "\t" ||
      sourceCode[i] === "\r"
    ) {
      if (sourceCode[i] === "\t" || sourceCode[i] === " ") {
        column++;
      }
      if (str.length > 0) {
        flushLexeme();
        str = "";
      }
    }
    // reading complete strings ✅
    else if (sourceCode[i] === `"`) {
      if (str.length > 0) {
        flushLexeme();
      }
      startColumn = column;
      str += sourceCode[i];
      i++;
      column++;
      while (
        sourceCode[i] !== `"` &&
        i < sourceCode.length &&
        sourceCode[i] !== "\r" &&
        sourceCode[i] !== "\n"
      ) {
        str += sourceCode[i];
        column++;
        i++;
      }
      if (sourceCode[i] === `"`) {
        str += sourceCode[i];
        column++;
        flushLexeme();
      } else {
        flushLexeme();
        i--; // optional but safer
      }
    }
    // left parentheses
    else if (sourceCode[i] === "(") {
      flushLexeme();

      startColumn = column;
      str = sourceCode[i];

      flushLexeme();

      column++;
      startColumn = column;
    }
    // right parentheses
    else if (sourceCode[i] === ")") {
      flushLexeme();

      startColumn = column;
      str = sourceCode[i];

      flushLexeme();

      column++;
      startColumn = column;
    }
    // reading comments
    else if (sourceCode[i] === "#") {
      if (str.length > 0) {
        flushLexeme();
      }
      while (
        i < sourceCode.length &&
        sourceCode[i] !== "\n" &&
        sourceCode[i] !== "\r"
      ) {
        i++;
        column++;
      }
      i--;
    }
    //newline
    else if (sourceCode[i] === "\n") {
      if (str.length > 0) {
        flushLexeme();
      }
      tokenObj = {
        lexeme: sourceCode[i],
        type: tokenType.NEWLINE,
        line: line,
        column: column,
      };

      tokens.push(tokenObj);
      line++;
      column = 1;
    } else {
      if (str.length === 0) {
        startColumn = column;
      }
      str += sourceCode[i];
      column++;
    }
  }

  if (str.length > 0) {
    flushLexeme();
  }

  tokenObj = {
    lexeme: "",
    type: tokenType.EOF,
    line: line,
    column: column,
  };
  tokens.push(tokenObj);
  str = "";

  // error handling messages

  for (const token of tokens) {
    if (
      token.type === "UNCLASSIFIED" ||
      token.type === tokenType.UNKNOWN_KEYWORD
    ) {
      let errorObj = {
        lexeme: token.lexeme,
        message:
          token.type === tokenType.UNKNOWN_KEYWORD
            ? "unknown keyword"
            : classifyLexemeError(token.lexeme),
        line: token.line,
        column: token.column,
      };
      errors.push(errorObj);
    }
  }

  if (errors.length > 0) {
    for (const error of errors) {
      console.error(
        `Lexical Error at line ${error.line}, column ${error.column}: ${error.message} '${error.lexeme}'`,
      );
    }
    console.error(`Compilation failed: ${errors.length} lexical error(s).`);
  } else {
    console.table(tokens);
  }

  return { tokens, errors };
}

function classifyLexemeType(str, tokens) {
  const lowerCaseStr = str.toLowerCase();

  if (Object.hasOwn(keywords, lowerCaseStr)) {
    return keywords[lowerCaseStr];
  } else if (integerPattern.test(str)) {
    return tokenType.INTEGER;
  } else if (floatPattern.test(str)) {
    return tokenType.FLOAT;
  } else if (identifierPattern.test(str)) {
    let lastToken = tokens[tokens.length - 1];
    if (tokens.length === 0 || lastToken.type === tokenType.NEWLINE) {
      return tokenType.UNKNOWN_KEYWORD;
    }
    return tokenType.IDENTIFIER;
  } else if (stringPattern.test(str)) {
    return tokenType.STRING;
  } else {
    return "UNCLASSIFIED";
  }
}

function classifyLexemeError(lexeme) {
  if (lexeme.startsWith('"')) {
    return "Unterminated string literal";
  } else if (/^[0-9.]+$/.test(lexeme) && /[0-9]/.test(lexeme)) {
    return "Invalid numeric literal";
  } else if (/^[0-9]+[a-zA-Z_][a-zA-Z0-9_]*$/.test(lexeme)) {
    return "Invalid identifier";
  } else {
    return "Invalid lexeme";
  }
}

export { generateTokens };
