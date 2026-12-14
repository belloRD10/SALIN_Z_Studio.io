import {tokenize} from "../engine/lexer.js";
import {parse} from "../engine/parser.js";
import {execute} from "../engine/interpreter.js";
import {encodeInstructions} from "../engine/bytecode.js";
import {examples,defaultProgram} from "../reference/examples.js";

const editor=document.querySelector("#codeEditor"),lineNumbers=document.querySelector("#lineNumbers");
const panel=document.querySelector("#panelContent");
let activePanel="output",lastResult=null,lastError=null,dirty=false;
editor.value=defaultProgram;
function lines(){lineNumbers.textContent=Array.from({length:editor.value.split("\n").length},(_,i)=>i+1).join("\n")}
function setStatus(state,message){const el=document.querySelector("#statusValue"),dot=el.querySelector(".status-dot");el.className="status-value "+state;dot.className="status-dot "+state;el.lastChild.textContent=" "+state.toUpperCase();document.querySelector("#statusMessage").textContent=message}
function setMetric(id,value){document.querySelector("#"+id).textContent=value}
function showEmpty(message){panel.innerHTML=`<div class="empty-state"><i class="fa-solid fa-terminal"></i><p>${message}</p></div>`}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showOutput(){
 if(!lastResult){showEmpty("Run your SALIN-Z program to see its output here.");return}
 panel.innerHTML=lastResult.output.length?lastResult.output.map(x=>`<div class="output-line">${escapeHtml(x)}</div>`).join(""):`<div class="output-meta">Program completed with no output.</div>`;
 panel.innerHTML+=`<div class="output-meta">Execution completed · ${lastResult.steps} interpreter steps</div>`;
}
function showProblems(){
 if(!lastError){showEmpty("No syntax, semantic, or runtime errors detected.");return}
 panel.innerHTML=`<div class="problem"><strong>${escapeHtml(lastError.category)} ERROR</strong><div>${escapeHtml(lastError.message)}</div><small>Line ${lastError.line}, column ${lastError.column}</small></div>`;
}
function showCode(kind){
 if(!lastResult){showEmpty("Run a valid program to generate this representation.");return}
 const rows=lastResult.encoded.map(x=>({assembly:x.assembly,binary:x.binary,hex:x.hex}));
 panel.innerHTML=rows.length?rows.map((r,i)=>`<div class="code-row"><span class="num">${String(i+1).padStart(2,"0")}</span><code>${escapeHtml(kind==="assembly"?r.assembly:kind==="binary"?r.binary:r.hex)}</code></div>`).join(""):`<div class="output-meta">No instructions generated.</div>`;
 panel.innerHTML+=`<div class="output-meta">Educational virtual instruction encoding · Not native machine code.</div>`;
}
function renderPanel(){if(activePanel==="output")showOutput();else if(activePanel==="problems")showProblems();else showCode(activePanel)}
function runProgram(){
 lastResult=null;lastError=null;setStatus("running","Tokenizing, parsing, validating, and interpreting source code…");
 const start=performance.now();
 try{
  const tokens=tokenize(editor.value);const ast=parse(tokens);const result=execute(ast);result.encoded=encodeInstructions(result.ir);lastResult=result;
  setMetric("tokenMetric",tokens.length-1);setMetric("instructionMetric",result.ir.length);setMetric("variableMetric",result.variables);setMetric("runtimeMetric",`${(performance.now()-start).toFixed(2)} ms`);
  document.querySelector("#problemCount").textContent="0";setStatus("success","Program executed successfully.");activePanel="output";activateTab("output");renderPanel();
 }catch(err){
  lastError={category:err.category??"INTERNAL",message:err.message,line:err.line??1,column:err.column??1};
  setMetric("tokenMetric","—");setMetric("instructionMetric","—");setMetric("variableMetric","—");setMetric("runtimeMetric",`${(performance.now()-start).toFixed(2)} ms`);
  document.querySelector("#problemCount").textContent="1";setStatus("error",`${lastError.category} error at line ${lastError.line}.`);activePanel="problems";activateTab("problems");renderPanel();
 }
}
function activateTab(name){document.querySelectorAll(".panel-tab").forEach(b=>b.classList.toggle("active",b.dataset.panel===name))}
document.querySelector("#runBtn").addEventListener("click",runProgram);
document.querySelectorAll(".panel-tab").forEach(b=>b.addEventListener("click",()=>{activePanel=b.dataset.panel;activateTab(activePanel);renderPanel()}));
document.querySelector("#examplesToggle").addEventListener("click",()=>document.querySelector("#examples").classList.toggle("hidden"));
document.querySelectorAll("[data-example]").forEach(b=>b.addEventListener("click",()=>{editor.value=examples[b.dataset.example];changed();}));
document.querySelector("#newBtn").addEventListener("click",()=>{editor.value="Simulant_na() {\\n    tapos_na()\\n}";changed()});
document.querySelector("#resetBtn").addEventListener("click",()=>{editor.value=defaultProgram;changed()});
document.querySelector("#clearBtn").addEventListener("click",()=>{if(confirm("Clear the editor?")){editor.value="";changed()}});
document.querySelector("#saveBtn").addEventListener("click",()=>{localStorage.setItem("salinz-main",editor.value);document.querySelector("#unsaved").textContent="";setStatus("success","Program saved in this browser.")});
document.querySelector("#loadBtn").addEventListener("click",()=>{const saved=localStorage.getItem("salinz-main");if(saved!==null){editor.value=saved;changed();setStatus("ready","Saved program loaded.")}else setStatus("ready","No saved program was found in this browser.")});
function changed(){dirty=true;document.querySelector("#unsaved").textContent="*";lines();setMetric("tokenMetric","—");setMetric("instructionMetric","—");setMetric("variableMetric","—");setMetric("runtimeMetric","—");setStatus("ready","Source changed. Run the program to update results.");}
editor.addEventListener("input",changed);
editor.addEventListener("scroll",()=>{lineNumbers.scrollTop=editor.scrollTop});
editor.addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();const a=editor.selectionStart,b=editor.selectionEnd;editor.setRangeText("    ",a,b,"end");changed()}if(e.key==="Enter"){const before=editor.value.slice(0,editor.selectionStart).split("\n").pop();const indent=before.match(/^\s*/)?.[0]??"";if(before.trim().endsWith("{")){e.preventDefault();editor.setRangeText("\n"+indent+"    \n"+indent,editor.selectionStart,editor.selectionEnd,"end");changed()}}});
editor.addEventListener("keyup",()=>{const before=editor.value.slice(0,editor.selectionStart);const ln=before.split("\n").length,col=before.length-before.lastIndexOf("\n");document.querySelector("#cursorPos").textContent=`Ln ${ln}, Col ${col}`});
lines();setStatus("ready","Waiting for a program to run.");
