import { LanguageError } from "./errors.js";

const keywords = new Set(["Simulant_na","tapos_na","int","float","double","char","palagian","kung","kung_hindi","isulat","habang","para","gawin","putulin","ituloy","piliin","kaso"]);
const twoChar = ["==","!=","<=",">=","&&","||","+=","-=","*=","/="];
const oneChar = "{}(),:;";
const oneCharOps = "+-*/%!=<>";
export function tokenize(source) {
  const tokens=[]; let i=0,line=1,col=1;
  const advance=()=>{const c=source[i++]; if(c==="\n"){line++;col=1}else col++; return c};
  const add=(type,value,l=line,c=col)=>tokens.push({type,value,line:l,column:c});
  while(i<source.length){
    const ch=source[i];
    if(/\s/.test(ch)){advance();continue}
    const l=line,c=col;
    if(source.startsWith("///",i)){while(i<source.length&&source[i]!=="\n")advance();continue}
    if(source.startsWith("/=",i)){
      advance();advance();let closed=false;
      while(i<source.length){if(source.startsWith("=/",i)){advance();advance();closed=true;break}advance()}
      if(!closed)throw new LanguageError("LEXICAL","Unterminated multi-line comment. Close it with =/.",{line:l,column:c});
      continue;
    }
    if(ch==='"'||ch==="'"){
      const quote=advance();let value="",closed=false;
      while(i<source.length){const x=advance();if(x===quote){closed=true;break}if(x==="\\"){if(i>=source.length)break;const e=advance();value+=({"n":"\n","t":"\t","r":"\r"}[e]??e)}else{if(x==="\n")throw new LanguageError("LEXICAL","String or character literal cannot cross a line.",{line:l,column:c});value+=x}}
      if(!closed)throw new LanguageError("LEXICAL","Unterminated string or character literal.",{line:l,column:c});
      if(quote==="'"&&[...value].length!==1)throw new LanguageError("LEXICAL","A char literal must contain exactly one character.",{line:l,column:c});
      add(quote==="'"?"CHAR_LITERAL":"STRING",value,l,c);continue;
    }
    if(/[0-9]/.test(ch)){
      let raw="";while(i<source.length&&/[0-9]/.test(source[i]))raw+=advance();
      if(source[i]==="."&&/[0-9]/.test(source[i+1]??"")){raw+=advance();while(i<source.length&&/[0-9]/.test(source[i]))raw+=advance()}
      add("NUMBER",Number(raw),l,c);continue;
    }
    if(/[A-Za-z_]/.test(ch)){
      let raw="";while(i<source.length&&/[A-Za-z0-9_]/.test(source[i]))raw+=advance();
      add(keywords.has(raw)?"KEYWORD":"IDENTIFIER",raw,l,c);continue;
    }
    const pair=source.slice(i,i+2);
    if(twoChar.includes(pair)){advance();advance();add("OP",pair,l,c);continue}
    if(oneCharOps.includes(ch)){advance();add("OP",ch,l,c);continue}
    if(oneChar.includes(ch)){advance();add("PUNCT",ch,l,c);continue}
    throw new LanguageError("LEXICAL",`Unexpected character '${ch}'.`,{line:l,column:c});
  }
  tokens.push({type:"EOF",value:"EOF",line,column:col});
  return tokens;
}
