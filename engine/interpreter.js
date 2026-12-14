import { LanguageError } from "./errors.js";

export function execute(ast) {
  const env=new Map(), output=[], ir=[];
  let steps=0, loopDepth=0, switchDepth=0;
  const MAX_STEPS=10000;
  const runtimeError=(message,t)=>{throw new LanguageError("RUNTIME",message,t);};
  const emit=(op,...args)=>ir.push({op,args});
  const truth=value=>Boolean(value);
  const tick=token=>{
    if (++steps>MAX_STEPS) runtimeError(`Execution limit of ${MAX_STEPS} steps exceeded; possible infinite loop.`,token);
  };

  function evalExpr(n) {
    if (n.type==="Literal") return {value:n.value,type:n.valueType};
    if (n.type==="Identifier") {
      if (!env.has(n.name)) runtimeError(`Undefined variable '${n.name}'.`,n.token);
      const v=env.get(n.name); return {value:v.value,type:v.type};
    }
    if (n.type==="Unary") {
      const a=evalExpr(n.argument);
      if (n.operator==="!") return {value:!truth(a.value),type:"bool"};
      return {value:n.operator==="-"?-Number(a.value):Number(a.value),type:a.type};
    }
    if (n.type==="Binary") {
      const a=evalExpr(n.left);
      if (n.operator==="&&" && !truth(a.value)) return {value:false,type:"bool"};
      if (n.operator==="||" && truth(a.value)) return {value:true,type:"bool"};
      const b=evalExpr(n.right),x=a.value,y=b.value; let v;
      switch(n.operator) {
        case "+": v=typeof x==="string"||typeof y==="string"?String(x)+String(y):Number(x)+Number(y); break;
        case "-": v=Number(x)-Number(y); break;
        case "*": v=Number(x)*Number(y); break;
        case "/": if(Number(y)===0)runtimeError("Division by zero.",n.token); v=Number(x)/Number(y); break;
        case "%": if(Number(y)===0)runtimeError("Modulo by zero.",n.token); v=Number(x)%Number(y); break;
        case "==": v=x===y; break;
        case "!=": v=x!==y; break;
        case ">": v=x>y; break;
        case "<": v=x<y; break;
        case ">=": v=x>=y; break;
        case "<=": v=x<=y; break;
        case "&&": v=truth(x)&&truth(y); break;
        case "||": v=truth(x)||truth(y); break;
        default: runtimeError(`Unsupported operator '${n.operator}'.`,n.token);
      }
      emit("BINARY",n.operator);
      return {value:v,type:typeof v==="boolean"?"bool":typeof v==="string"?"string":Number.isInteger(v)?"int":"double"};
    }
  }

  function validateType(expected,v,t) {
    if (expected==="char" && v.type!=="char") runtimeError("Type mismatch: char requires a character literal.",t);
    if (expected==="int" && (!Number.isInteger(Number(v.value))||typeof v.value==="boolean")) runtimeError("Type mismatch: int requires an integer value.",t);
    if ((expected==="float"||expected==="double") && (typeof v.value!=="number"||!Number.isFinite(v.value))) runtimeError(`Type mismatch: ${expected} requires a numeric value.`,t);
  }

  function runStatements(stmts) {
    for (const s of stmts) {
      tick(s.token);
      const signal=run(s);
      if (signal) return signal;
    }
    return null;
  }

  function run(s) {
    switch(s.type) {
      case "Declaration": {
        if(env.has(s.name)) runtimeError(`Variable '${s.name}' is already declared.`,s.token);
        const value=s.init?evalExpr(s.init):{value:s.varType==="char"?"\0":0,type:s.varType};
        validateType(s.varType,value,s.token);
        env.set(s.name,{...value,type:s.varType,constant:s.constant});
        emit("DECLARE",s.varType,s.name);
        if(s.init)emit("STORE",s.name);
        return null;
      }
      case "Assignment": {
        if(!env.has(s.name))runtimeError(`Undefined variable '${s.name}'.`,s.token);
        const old=env.get(s.name);
        if(old.constant)runtimeError(`Cannot reassign constant '${s.name}'.`,s.token);
        const rhs=evalExpr(s.value); let value=rhs.value;
        if(s.operator!=="=") {
          const op=s.operator[0],a=old.value,b=rhs.value;
          if(op==="/"&&Number(b)===0)runtimeError("Division by zero.",s.token);
          value=op==="+"?Number(a)+Number(b):op==="-"?Number(a)-Number(b):op==="*"?Number(a)*Number(b):Number(a)/Number(b);
        }
        validateType(old.type,{value,type:rhs.type},s.token);
        env.set(s.name,{...old,value});
        emit("STORE",s.name);
        return null;
      }
      case "Output": {
        const vals=s.args.map(evalExpr).map(x=>String(x.value));
        output.push(vals.join(" "));
        emit("PRINT",s.args.length);
        return null;
      }
      case "If": {
        const result=evalExpr(s.test);
        emit("JUMP_IF_FALSE","if");
        return truth(result.value)?runStatements(s.consequent):(s.alternate?runStatements(s.alternate):null);
      }
      case "While": {
        loopDepth++;
        try {
          while(truth(evalExpr(s.test).value)) {
            tick(s.token);
            const signal=runStatements(s.body);
            if(signal==="break")break;
            // A continue signal naturally proceeds to the next condition check.
          }
        } finally { loopDepth--; }
        emit("LOOP","WHILE");
        return null;
      }
      case "For": {
        if(s.init) { tick(s.init.token); run(s.init); }
        loopDepth++;
        try {
          while(!s.test||truth(evalExpr(s.test).value)) {
            tick(s.token);
            const signal=runStatements(s.body);
            if(signal==="break")break;
            if(s.update) { tick(s.update.token); run(s.update); }
          }
        } finally { loopDepth--; }
        emit("LOOP","FOR");
        return null;
      }
      case "DoWhile": {
        loopDepth++;
        try {
          do {
            tick(s.token);
            const signal=runStatements(s.body);
            if(signal==="break")break;
          } while(truth(evalExpr(s.test).value));
        } finally { loopDepth--; }
        emit("LOOP","DO_WHILE");
        return null;
      }
      case "Switch": {
        const selected=evalExpr(s.discriminant).value;
        let start=-1;
        for(let i=0;i<s.cases.length;i++) {
          if(evalExpr(s.cases[i].test).value===selected){start=i;break;}
        }
        if(start<0)return null;
        switchDepth++;
        try {
          for(let i=start;i<s.cases.length;i++) {
            const signal=runStatements(s.cases[i].consequent);
            if(signal==="break")break;
            if(signal==="continue")return "continue";
          }
        } finally { switchDepth--; }
        emit("SWITCH","MATCH");
        return null;
      }
      case "Break":
        if(loopDepth===0&&switchDepth===0)runtimeError("putulin can only be used inside a loop or piliin block.",s.token);
        return "break";
      case "Continue":
        if(loopDepth===0)runtimeError("ituloy can only be used inside a loop.",s.token);
        return "continue";
      default:
        runtimeError(`Unknown statement '${s.type}'.`,s.token);
    }
  }

  runStatements(ast.body);
  return {output,ir,variables:env.size,steps};
}
