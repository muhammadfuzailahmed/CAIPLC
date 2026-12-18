import { keywords, tokenType } from "./tokens.js";

const integerPattern = /^[0-9]+$/;
const floatPattern = /^[0-9]+\.[0-9]+$/;
const identifierPattern = /^[a-zA-Z_][a-zA-Z0-9_]*$/;
const stringPattern = /^"[^"\r\n]*"$/;

function generateTokens(sourceCode) {
  let tokens = [];
  let str = "";
  let tokenObj = {};

  for (let i = 0; i < sourceCode.length; i++) {
    if (
      sourceCode[i] === " " ||
      sourceCode[i] === "\t" ||
      sourceCode[i] === "\r"
    ) {
      if (str.length > 0) {
        tokenObj = {
          lexeme: str,
          type: classifyLexemeType(str),
        };
        tokens.push(tokenObj);
        str = "";
      }
    }
    // reading complete strings
    else if (sourceCode[i] === `"`) {
      str += sourceCode[i];
      i++;
      while (
        sourceCode[i] !== `"` &&
        i < sourceCode.length &&
        sourceCode[i] !== "\r" &&
        sourceCode[i] !== "\n"
      ) {
        str += sourceCode[i];
        i++;
      }
      if (sourceCode[i] === `"`) {
        str += sourceCode[i];
      } else {
        tokenObj = {
          lexeme: str,
          type: "UNCLASSIFIED",
        };
        tokens.push(tokenObj);
        str = "";
        i--; // optional but safer
      }
    }
    // left parentheses
    else if (sourceCode[i] === "(") {
      if (str.length > 0) {
        tokenObj = {
          lexeme: str,
          type: classifyLexemeType(str),
        };
        tokens.push(tokenObj);
        str = "";
      }
      str = sourceCode[i];
      tokenObj = {
        lexeme: str,
        type: classifyLexemeType(str),
      };
      tokens.push(tokenObj);
      str = "";
    }
    // right parentheses
    else if (sourceCode[i] === ")") {
      if (str.length > 0) {
        tokenObj = {
          lexeme: str,
          type: classifyLexemeType(str),
        };
        tokens.push(tokenObj);
        str = "";
      }
      str = sourceCode[i];
      tokenObj = {
        lexeme: str,
        type: classifyLexemeType(str),
      };
      tokens.push(tokenObj);
      str = "";
    }
    // reading comments
    else if (sourceCode[i] === "#") {
      if (str.length > 0) {
        tokenObj = {
          lexeme: str,
          type: classifyLexemeType(str),
        };
        tokens.push(tokenObj);
        str = "";
      }
      while (
        i < sourceCode.length &&
        sourceCode[i] !== "\n" &&
        sourceCode[i] !== "\r"
      ) {
        i++;
      }
      i--;
    }
    //newline
    else if (sourceCode[i] === "\n") {
      if (str.length > 0) {
        tokenObj = {
          lexeme: str,
          type: classifyLexemeType(str),
        };
        tokens.push(tokenObj);
        str = "";
      }
      tokenObj = {
        lexeme: sourceCode[i],
        type: tokenType.NEWLINE,
      };
      tokens.push(tokenObj);
      str = "";
    } else {
      str += sourceCode[i];
    }
  }

  if (str.length > 0) {
    tokenObj = {
      lexeme: str,
      type: classifyLexemeType(str),
    };
    tokens.push(tokenObj);
    str = "";
  }

  tokenObj = {
    lexeme: "",
    type: tokenType.EOF,
  };
  tokens.push(tokenObj);
  str = "";

  console.log(tokens);
}

function classifyLexemeType(str) {
  const lowerCaseStr = str.toLowerCase();

  if (Object.hasOwn(keywords, lowerCaseStr)) {
    return keywords[lowerCaseStr];
  } else if (integerPattern.test(str)) {
    return tokenType.INTEGER;
  } else if (floatPattern.test(str)) {
    return tokenType.FLOAT;
  } else if (identifierPattern.test(str)) {
    return tokenType.IDENTIFIER;
  } else if (stringPattern.test(str)) {
    return tokenType.STRING;
  } else {
    return "UNCLASSIFIED";
  }
}

export { generateTokens };
