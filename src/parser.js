import { tokenType } from "./tokens.js";

function generateAST(tokens) {
  let current = 0;

  function peek() {
    return tokens[current];
  }

  function consumeCurrentToken() {
    const currentToken = peek();
    if (currentToken.type !== tokenType.EOF) {
      current++;
    }
    return currentToken;
  }

  function check(type) {
    const currentTokenType = peek();
    if (currentTokenType.type === type) {
      return true;
    } else {
      return false;
    }
  }

  function consume(type) {
    if (check(type)) {
      const currentToken = consumeCurrentToken();
      return currentToken;
    } else {
      const currentToken = peek();
      throw new Error(
        `Syntax Error at line ${currentToken.line}, column ${currentToken.column}: Expected ${type} but found ${currentToken.type}.`,
      );
    }
  }

  function parsePrimary() {
    let ASTObject = {};
    const currentToken = peek();
    if (check(tokenType.INTEGER)) {
      ASTObject = {
        type: "IntegerLiteral",
        value: Number(currentToken.lexeme),
      };
      consumeCurrentToken();
      return ASTObject;
    }

    if (check(tokenType.FLOAT)) {
      ASTObject = {
        type: "FloatLiteral",
        value: Number(currentToken.lexeme),
      };
      consumeCurrentToken();
      return ASTObject;
    }

    if (check(tokenType.BOOLEAN)) {
      if (currentToken.lexeme.toLowerCase() === "true") {
        ASTObject = {
          type: "BooleanLiteral",
          value: true,
        };
        consumeCurrentToken();
        return ASTObject;
      } else {
        ASTObject = {
          type: "BooleanLiteral",
          value: false,
        };
        consumeCurrentToken();
        return ASTObject;
      }
    }

    if (check(tokenType.STRING)) {
      ASTObject = {
        type: "StringLiteral",
        value: currentToken.lexeme.slice(1, -1),
      };
      consumeCurrentToken();
      return ASTObject;
    }

    if (check(tokenType.IDENTIFIER)) {
      ASTObject = {
        type: "Identifier",
        name: currentToken.lexeme,
      };
      consumeCurrentToken();
      return ASTObject;
    }

    if (check(tokenType.INPUT)) {
      ASTObject = {
        type: "InputExpression",
      };
      consumeCurrentToken();
      return ASTObject;
    }

    if(check(tokenType.LPAREN)) {
      consumeCurrentToken();
      ASTObject = parseExpression();
      consume(tokenType.RPAREN)
      return ASTObject
    }

    throw new Error(`Syntax Error at line ${currentToken.line}, column ${currentToken.column}: Expected expression but found ${currentToken.type}.`)

  }

  function parseUnary() {
    let ASTObject = {}

    if(check(tokenType.MINUS) || check(tokenType.NOT)) {
      const operator = consumeCurrentToken()
      const operand = parseUnary();
      ASTObject = {
        type: "UnaryExpression",
        operator: operator.type,
        operand: operand
      }
      return ASTObject;
    }

    return parsePrimary();

  }
  
  function parseMultiplicative() {
    let left = parseUnary();

    while(check(tokenType.MULTIPLY) || check(tokenType.DIVIDE) || check(tokenType.MODULUS)) {
      const operator = consumeCurrentToken();
      let right = parseUnary();

      left = {
        type: "BinaryExpression",
        operator: operator.type,
        left: left,
        right: right
      }
    }

    return left;

  }

}

export { generateAST };
