import { keywords, tokenType } from "./tokens.js";
import fs from "fs";

function generateTokens(sourceCode) {
  let tokens = [];
  let str = "";
  let tokenObj = {};
  console.log(JSON.stringify(sourceCode));
  for (let i = 0; i < sourceCode.length; i++) {
    if (
      sourceCode[i] === " " ||
      sourceCode[i] === "\t" ||
      sourceCode[i] === "\r" ||
      sourceCode[i] === "\n" ||
      !sourceCode[i]
    ) {
      if (str.length > 0) {
        if(Object.hasOwn(keywords, str)) {
            tokenObj = {
                lexeme: str,
                type:  keywords[str]
            }
        }else {
            tokenObj = {
                lexeme: str,
                type:  tokenType.IDENTIFIER
            }
        }

        tokens.push(tokenObj);
        str = "";
      }
    } else {
      str += sourceCode[i];
      continue;
    }
  }

  console.log(tokens)

}

export { generateTokens };
