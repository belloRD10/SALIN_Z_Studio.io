const OPCODES={DECLARE:1,STORE:2,PRINT:3,BINARY:4,JUMP_IF_FALSE:5,LOOP:6,SWITCH:7};
export function encodeInstructions(ir){
  return ir.map((ins,index)=>{
    const opcode=OPCODES[ins.op]??0;
    const operand=ins.args.map(x=>String(x)).join(":");
    const bytes=[opcode,...[...operand].map(c=>c.charCodeAt(0)&255)];
    return {
      index:index+1,
      assembly:`${ins.op} ${operand}`.trim(),
      binary:bytes.map(n=>n.toString(2).padStart(8,"0")).join(" "),
      hex:bytes.map(n=>n.toString(16).padStart(2,"0").toUpperCase()).join(" ")
    };
  });
}
