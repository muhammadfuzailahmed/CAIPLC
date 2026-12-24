import fs from "fs"
import { generateTokens } from "./lexer.js"
import { generateAST } from "./parser.js"


const sourceCode = fs.readFileSync("examples/program.txt", "utf8")

// console.log(sourceCode)
// console.log(typeof sourceCode)

// const vars = ["say", "yo", "be", "make", "above", "disp", "marks"]

// for(let i = 0; i < vars.length; i++) {
    
//     if(Object.hasOwn(keywords, vars[i])) {
//         console.log(keywords[vars[i]]);
//     }else {
//         console.log(tokenType.IDENTIFIER)
//     }

// }


const result = generateTokens(sourceCode)

if(result.errors?.length > 0) {
    process.exit(1)
}

try {
    const parseResult = generateAST(result.tokens);
    console.log(JSON.stringify(parseResult, null, 2));
} catch (error) {
    console.error(error.message);
    process.exit(1);
}