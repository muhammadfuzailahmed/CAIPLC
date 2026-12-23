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

    if (check(tokenType.LPAREN)) {
      consumeCurrentToken();
      ASTObject = parseExpression();
      consume(tokenType.RPAREN);
      return ASTObject;
    }

    throw new Error(
      `Syntax Error at line ${currentToken.line}, column ${currentToken.column}: Expected expression but found ${currentToken.type}.`,
    );
  }

  function parseUnary() {
    let ASTObject = {};

    if (check(tokenType.MINUS) || check(tokenType.NOT)) {
      const operator = consumeCurrentToken();
      const operand = parseUnary();
      ASTObject = {
        type: "UnaryExpression",
        operator: operator.type,
        operand: operand,
      };
      return ASTObject;
    }

    return parsePrimary();
  }

  function parseMultiplicative() {
    let left = parseUnary();

    while (
      check(tokenType.MULTIPLY) ||
      check(tokenType.DIVIDE) ||
      check(tokenType.MODULUS)
    ) {
      const operator = consumeCurrentToken();
      let right = parseUnary();

      left = {
        type: "BinaryExpression",
        operator: operator.type,
        left: left,
        right: right,
      };
    }

    return left;
  }

  function parseAdditive() {
    let left = parseMultiplicative();

    while (check(tokenType.PLUS) || check(tokenType.MINUS)) {
      const operator = consumeCurrentToken();
      const right = parseMultiplicative();

      left = {
        type: "BinaryExpression",
        operator: operator.type,
        left: left,
        right: right,
      };
    }

    return left;
  }

  function parseComparison() {
    let left = parseAdditive();

    while (
      check(tokenType.GREATER_THAN) ||
      check(tokenType.LESS_THAN) ||
      check(tokenType.GREATER_EQUAL) ||
      check(tokenType.LESS_EQUAL)
    ) {
      const operator = consumeCurrentToken();
      const right = parseAdditive();

      left = {
        type: "BinaryExpression",
        operator: operator.type,
        left: left,
        right: right,
      };
    }

    return left;
  }

  function parseEquality() {
    let left = parseComparison();

    while (check(tokenType.EQUALS) || check(tokenType.NOT_EQUALS)) {
      const operator = consumeCurrentToken();
      const right = parseComparison();

      left = {
        type: "BinaryExpression",
        operator: operator.type,
        left: left,
        right: right,
      };
    }

    return left;
  }

  function parseLogicalAnd() {
    let left = parseEquality();

    while (check(tokenType.AND)) {
      const operator = consumeCurrentToken();
      const right = parseEquality();

      left = {
        type: "BinaryExpression",
        operator: operator.type,
        left: left,
        right: right,
      };
    }

    return left;
  }

  function parseLogicalOr() {
    let left = parseLogicalAnd();

    while (check(tokenType.OR)) {
      const operator = consumeCurrentToken();
      const right = parseLogicalAnd();

      left = {
        type: "BinaryExpression",
        operator: operator.type,
        left: left,
        right: right,
      };
    }

    return left;
  }

  function parseExpression() {
    return parseLogicalOr();
  }

  function parseDeclaration() {
    consume(tokenType.DECLARE);
    const Identifier = consume(tokenType.IDENTIFIER);
    consume(tokenType.ASSIGN);
    const AST = parseExpression();
    return {
      type: "VariableDeclaration",
      identifier: Identifier.lexeme,
      value: AST,
    };
  }

  function parseAssignment() {
    consume(tokenType.REASSIGN);
    const Identifier = consume(tokenType.IDENTIFIER);
    consume(tokenType.ASSIGN);
    const AST = parseExpression();
    return {
      type: "AssignmentStatement",
      identifier: Identifier.lexeme,
      value: AST,
    };
  }

  function parseOutput() {
    consume(tokenType.OUTPUT);
    const AST = parseExpression();
    return {
      type: "OutputStatement",
      value: AST,
    };
  }

  function parseIfStatement() {
    consume(tokenType.IF);
    const expression = parseExpression();
    consume(tokenType.THEN);
    const body = parseBlock();

    const elseIfBranches = [];

    while (check(tokenType.ELSE_IF)) {
      consume(tokenType.ELSE_IF);
      const elseIfExpression = parseExpression();
      consume(tokenType.THEN);
      const elseIfBody = parseBlock();
      elseIfBranches.push({
        condition: elseIfExpression,
        body: elseIfBody,
      });
    }

    let elseBody = null;

    if (check(tokenType.ELSE)) {
      consume(tokenType.ELSE);
      elseBody = parseBlock();
    }
    consume(tokenType.DONE);

    return {
      type: "IfStatement",
      condition: expression,
      body: body,
      elseIfBranches: elseIfBranches,
      elseBody: elseBody,
    };
  }

  function parseWhileStatement() {
    consume(tokenType.WHILE);
    const condition = parseExpression();
    consume(tokenType.DO);
    const body = parseBlock();
    consume(tokenType.DONE);
    return {
      type: "WhileStatement",
      condition: condition,
      body: body,
    };
  }

  function parseStatement() {
    if (check(tokenType.DECLARE)) {
      return parseDeclaration();
    }

    if (check(tokenType.REASSIGN)) {
      return parseAssignment();
    }

    if (check(tokenType.OUTPUT)) {
      return parseOutput();
    }

    if (check(tokenType.IF)) {
      return parseIfStatement();
    }

    if (check(tokenType.WHILE)) {
      return parseWhileStatement();
    }

    const currentToken = peek();

    throw new Error(
      `Syntax Error at line ${currentToken.line}, column ${currentToken.column}: Expected a statement but found ${currentToken.type}.`,
    );
  }

  function parseBlock() {
    const statements = [];

    while (check(tokenType.NEWLINE)) {
      consume(tokenType.NEWLINE);
    }

    while (
      !check(tokenType.ELSE_IF) &&
      !check(tokenType.ELSE) &&
      !check(tokenType.DONE) &&
      !check(tokenType.EOF)
    ) {
      const statement = parseStatement();
      statements.push(statement);
      if (
        check(tokenType.ELSE_IF) ||
        check(tokenType.ELSE) ||
        check(tokenType.DONE) ||
        check(tokenType.EOF)
      ) {
        break;
      }
      consume(tokenType.NEWLINE);
      while (check(tokenType.NEWLINE)) {
        consume(tokenType.NEWLINE);
      }
    }

    return statements;
  }

  function parseProgram() {
    const body = parseBlock();
    consume(tokenType.EOF);
    return {
      type: "Program",
      body: body,
    };

  }
  
  return parseProgram();
}

export { generateAST };
