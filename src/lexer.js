import { keywords } from "./tokens.js";
import fs from "fs";

function generateTokens(sourceCode) {
  let tokens = [];
  let str = "";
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
        tokens.push(str);
        str = "";
      }
    } else {
      str += sourceCode[i];
      continue;
    }
  }

  console.log(tokens);
}

export { generateTokens };
