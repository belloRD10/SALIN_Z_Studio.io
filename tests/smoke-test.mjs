import assert from "node:assert/strict";
import {tokenize} from "../engine/lexer.js";
import {parse} from "../engine/parser.js";
import {execute} from "../engine/interpreter.js";
import {encodeInstructions} from "../engine/bytecode.js";
import {examples} from "../reference/examples.js";

function run(source) {
  const tokens=tokenize(source);
  const ast=parse(tokens);
  const result=execute(ast);
  result.encoded=encodeInstructions(result.ir);
  return result;
}

const expected={
  basic:["Maligayang pag-aaral ng SALIN-Z!","Edad: 20"],
  condition:["Maaari nang bumoto","Maligayang pag-aaral ng SALIN-Z!"],
  types:["Edad: 20","Grado: 95.5","Average: 96.789","Character: A","Limit: 100"],
  math:["Addition: 17","Subtraction: 7","Multiplication: 60","Division: 2.4","Modulo: 2"],
  while:["Bilang: 1","Bilang: 2","Bilang: 3","Bilang: 4","Bilang: 5"],
  for:["Iteration: 1","Iteration: 2","Iteration: 3","Iteration: 4","Iteration: 5"],
  doWhile:["Do-while: 1","Do-while: 2","Do-while: 3"],
  switch:["Pinili ang ikalawa"],
  breakContinue:["1","2","4","5"]
};
for(const [name,want] of Object.entries(expected)) {
  const got=run(examples[name]).output;
  assert.deepEqual(got,want,`Example '${name}' output mismatch`);
  console.log(`PASS ${name}`);
}

assert.throws(()=>run(`Simulant_na() { int x = 1 isulat(y) tapos_na() }`),/Undefined variable/);
assert.throws(()=>run(`Simulant_na() { palagian int x = 1 x = 2 tapos_na() }`),/Cannot reassign constant/);
assert.throws(()=>run(`Simulant_na() { int x = 1 / 0 tapos_na() }`),/Division by zero/);
assert.throws(()=>run(`Simulant_na() { putulin tapos_na() }`),/putulin can only be used/);
assert.throws(()=>run(`Simulant_na() { habang (1 == 1) { } tapos_na() }`),/Execution limit/);
console.log("PASS diagnostics and execution-limit checks");
