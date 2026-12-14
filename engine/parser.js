import { LanguageError } from "./errors.js";

export function parse(tokens) {
  let p = 0;
  const peek = () => tokens[p];
  const take = () => tokens[p++];
  const is = value => peek().value === value;
  const fail = (message, token = peek()) => { throw new LanguageError("SYNTAX", message, token); };
  const expect = value => {
    if (!is(value)) fail(`Expected '${value}' but found '${peek().value}'.`);
    return take();
  };
  const node = (type, props = {}) => ({ type, ...props });

  function primary() {
    const t = take();
    if (t.type === "NUMBER") return node("Literal", { value:t.value, valueType:Number.isInteger(t.value)?"int":"double", token:t });
    if (t.type === "STRING") return node("Literal", { value:t.value, valueType:"string", token:t });
    if (t.type === "CHAR_LITERAL") return node("Literal", { value:t.value, valueType:"char", token:t });
    if (t.type === "IDENTIFIER") return node("Identifier", { name:t.value, token:t });
    if (t.value === "(") { const e=expression(); expect(")"); return e; }
    fail("Expected a number, string, character, variable, or parenthesized expression.", t);
  }
  function unary() {
    if (["!","-","+"].includes(peek().value)) { const op=take(); return node("Unary",{operator:op.value,argument:unary(),token:op}); }
    return primary();
  }
  const precedence = {"||":1,"&&":2,"==":3,"!=":3,">":4,"<":4,">=":4,"<=":4,"+":5,"-":5,"*":6,"/":6,"%":6};
  function expression(min=1) {
    let left=unary();
    while (peek().type==="OP" && (precedence[peek().value]??0)>=min) {
      const op=take(), prec=precedence[op.value], right=expression(prec+1);
      left=node("Binary",{operator:op.value,left,right,token:op});
    }
    return left;
  }
  function block() {
    expect("{"); const body=[];
    while (!is("}") && peek().type!=="EOF") {
      if (is("tapos_na")) fail("tapos_na() is only allowed at the end of the main program.");
      body.push(statement());
    }
    expect("}"); return body;
  }
  function declaration() {
    let constant=false;
    if (is("palagian")) { take(); constant=true; }
    const type=take();
    if (!["int","float","double","char"].includes(type.value)) fail("Expected a data type after palagian.",type);
    const name=take();
    if (name.type!=="IDENTIFIER") fail("Expected a variable name.",name);
    let init=null;
    if (is("=")) { take(); init=expression(); }
    return node("Declaration",{varType:type.value,name:name.value,init,constant,token:name});
  }
  function assignment() {
    const name=take(), op=peek();
    if (!["=","+=","-=","*=","/="].includes(op.value)) fail("Expected an assignment operator.",op);
    take();
    return node("Assignment",{name:name.value,operator:op.value,value:expression(),token:name});
  }
  function output() {
    const start=take(); expect("("); const args=[];
    if (!is(")")) {
      do { args.push(expression()); if (!is(",")) break; take(); } while (true);
    }
    expect(")"); return node("Output",{args,token:start});
  }
  function conditional() {
    const start=take(); expect("("); const test=expression(); expect(")");
    const consequent=block(); let alternate=null;
    if (is("kung_hindi")) { take(); alternate=block(); }
    return node("If",{test,consequent,alternate,token:start});
  }
  function whileLoop() {
    const start=take(); expect("("); const test=expression(); expect(")");
    return node("While",{test,body:block(),token:start});
  }
  function forLoop() {
    const start=take(); expect("(");
    let init=null;
    if (!is(";")) init=["int","float","double","char","palagian"].includes(peek().value)?declaration():assignment();
    expect(";");
    let test=null;
    if (!is(";")) test=expression();
    expect(";");
    let update=null;
    if (!is(")")) update=assignment();
    expect(")");
    return node("For",{init,test,update,body:block(),token:start});
  }
  function doWhileLoop() {
    const start=take(); const body=block(); expect("habang"); expect("(");
    const test=expression(); expect(")");
    return node("DoWhile",{body,test,token:start});
  }
  function switchStatement() {
    const start=take(); expect("("); const discriminant=expression(); expect(")"); expect("{");
    const cases=[];
    while (!is("}") && peek().type!=="EOF") {
      const caseToken=expect("kaso");
      const test=expression(); expect(":");
      const consequent=[];
      while (!is("kaso") && !is("}") && peek().type!=="EOF") consequent.push(statement());
      cases.push({test,consequent,token:caseToken});
    }
    expect("}");
    if (!cases.length) fail("piliin must contain at least one kaso.",start);
    return node("Switch",{discriminant,cases,token:start});
  }
  function statement() {
    const t=peek();
    if (["int","float","double","char","palagian"].includes(t.value)) return declaration();
    if (is("isulat")) return output();
    if (is("kung")) return conditional();
    if (is("habang")) return whileLoop();
    if (is("para")) return forLoop();
    if (is("gawin")) return doWhileLoop();
    if (is("piliin")) return switchStatement();
    if (is("putulin")) { take(); return node("Break",{token:t}); }
    if (is("ituloy")) { take(); return node("Continue",{token:t}); }
    if (t.type==="IDENTIFIER") return assignment();
    fail(`Unexpected token '${t.value}' at the start of a statement.`,t);
  }

  if (!is("Simulant_na")) fail("Program must begin with Simulant_na().");
  take(); expect("("); expect(")"); expect("{");
  const body=[];
  while (!is("tapos_na") && peek().type!=="EOF") body.push(statement());
  if (!is("tapos_na")) fail("Missing required tapos_na() program terminator.");
  const end=take(); expect("("); expect(")"); expect("}");
  if (peek().type!=="EOF") fail("Unexpected content after the program's closing brace.");
  return node("Program",{body,token:end});
}
