import fs from "fs"
import { generateTokens } from "./lexer.js"
import { keywords } from "./tokens.js"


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

console.log("Lexical analysis completed successfully.");