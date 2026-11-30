"use strict";

class Fraction {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error("Penyebut pecahan tidak boleh nol.");
    if (d < 0n) { n = -n; d = -d; }
    const g = Fraction.gcd(n < 0n ? -n : n, d);
    this.n = n / g; this.d = d / g;
  }
  static gcd(a,b) { while (b) [a,b] = [b,a%b]; return a || 1n; }
  static parse(value) {
    const s = String(value).trim().replace(/\s+/g,"");
    if (!s) throw new Error("Semua elemen matriks harus diisi.");
    if (/^[+-]?\d+$/.test(s)) {
      return new Fraction(BigInt(s));
    }
    throw new Error(`"${value}" bukan bilangan bulat yang valid. Gunakan contoh: 2, -5, 0`);
  }
  add(x) { return new Fraction(this.n*x.d + x.n*this.d, this.d*x.d); }
  sub(x) { return new Fraction(this.n*x.d - x.n*this.d, this.d*x.d); }
  mul(x) { return new Fraction(this.n*x.n, this.d*x.d); }
  div(x) { if (x.n === 0n) throw new Error("Tidak dapat membagi dengan nol."); return new Fraction(this.n*x.d, this.d*x.n); }
  neg() { return new Fraction(-this.n,this.d); }
  isZero() { return this.n === 0n; }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
  toDecimal(places=4) {
    const scale=10n**BigInt(places), abs=this.n<0n?-this.n:this.n;
    const rounded=(abs*scale*2n/this.d+1n)/2n;
    const whole=rounded/scale, frac=String(rounded%scale).padStart(places,"0").replace(/0+$/,"");
    return `${this.n<0n?"-":""}${whole}${frac?"."+frac:""}`;
  }
}
const F = (n,d=1n)=>new Fraction(n,d);
const zero=()=>F(0n), one=()=>F(1n);
const cloneMatrix = m => m.map(row=>row.slice());
const identity = n => Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?one():zero()));
const formatMatrix = m => m.map(row=>row.map(x=>x.toString()));
const matrixRank = m => {
  let a=cloneMatrix(m), r=0, cols=a[0]?.length||0;
  for(let c=0;c<cols && r<a.length;c++){
    let p=r; while(p<a.length && a[p][c].isZero())p++;
    if(p===a.length)continue;
    [a[p],a[r]]=[a[r],a[p]];
    const pivot=a[r][c];
    for(let i=r+1;i<a.length;i++) if(!a[i][c].isZero()){
      const factor=a[i][c].div(pivot);
      for(let j=c;j<cols;j++)a[i][j]=a[i][j].sub(factor.mul(a[r][j]));
    }
    r++;
  }
  return r;
};
const rowSwap=(m,a,b)=>{[m[a],m[b]]=[m[b],m[a]];};
const rowScale=(m,r,k)=>{m[r]=m[r].map(x=>x.mul(k));};
const rowAdd=(m,target,source,k)=>{m[target]=m[target].map((x,j)=>x.add(m[source][j].mul(k)));};
const recordStep=(steps,title,description,matrix,note="")=>steps.push({title,description,matrix:cloneMatrix(matrix),note});

function determinant(matrix) {
  const n=matrix.length, a=cloneMatrix(matrix), steps=[];
  let det=one(), swaps=0;
  recordStep(steps,"Matriks awal","Mulai dengan matriks A.",a);
  for(let col=0;col<n;col++){
    let pivot=col;
    while(pivot<n && a[pivot][col].isZero())pivot++;
    if(pivot===n){
      recordStep(steps,"Pivot tidak ditemukan",`Seluruh elemen pada kolom ${col+1} dari baris ${col+1} ke bawah bernilai nol. Determinan = 0.`,a);
      return {value:zero(),steps};
    }
    if(pivot!==col){
      rowSwap(a,pivot,col); swaps++; det=det.neg();
      recordStep(steps,"Pertukaran baris",`Tukar R${col+1} ↔ R${pivot+1}. Pertukaran dua baris mengubah tanda determinan.`,a,`Tanda determinan dikalikan −1 (jumlah pertukaran: ${swaps}).`);
    }
    const pv=a[col][col];
    det=det.mul(pv);
    recordStep(steps,"Ambil elemen pivot",`Pivot pada posisi (${col+1}, ${col+1}) adalah ${pv}. Nilai pivot dikalikan ke determinan.`,a,`Determinan sementara = ${det}.`);
    for(let r=col+1;r<n;r++){
      if(a[r][col].isZero())continue;
      const factor=a[r][col].div(pv);
      rowAdd(a,r,col,factor.neg());
      recordStep(steps,"Eliminasi baris",`(${factor.neg()})R${col+1} + R${r+1} → R${r+1}. Operasi penambahan kelipatan baris tidak mengubah determinan.`,a);
    }
  }
  recordStep(steps,"Matriks segitiga atas","Matriks sudah berbentuk segitiga atas. Determinan adalah hasil kali elemen diagonal, dikoreksi dengan tanda pertukaran baris.",a,`det(A) = ${det}.`);
  return {value:det,steps,upper:a};
}

function inverse(matrix) {
  const n=matrix.length, a=matrix.map((row,i)=>row.concat(identity(n)[i])), steps=[];
  recordStep(steps,"Matriks augmented awal","Bentuk matriks augmented [A | I].",a);
  for(let col=0;col<n;col++){
    let pivot=col;
    while(pivot<n && a[pivot][col].isZero())pivot++;
    if(pivot===n)return {value:null,steps,error:"Matriks singular (determinan = 0), sehingga invers tidak ada."};
    if(pivot!==col){
      rowSwap(a,pivot,col);
      recordStep(steps,"Pertukaran baris",`R${col+1} ↔ R${pivot+1}. Pertukarkan baris agar elemen pivot tidak nol.`,a);
    }
    const pv=a[col][col];
    if(pv.toString()!=="1"){
      const factor=one().div(pv);
      rowScale(a,col,factor);
      recordStep(steps,"Penskalaan baris",`(${factor})R${col+1} → R${col+1}. Buat elemen pivot menjadi 1.`,a);
    }
    for(let r=0;r<n;r++){
      if(r===col || a[r][col].isZero())continue;
      const factor=a[r][col].neg();
      rowAdd(a,r,col,factor);
      recordStep(steps,"Eliminasi kolom pivot",`(${factor})R${col+1} + R${r+1} → R${r+1}. Buat elemen lain pada kolom pivot menjadi 0.`,a);
    }
  }
  const inv=a.map(row=>row.slice(n));
  recordStep(steps,"Matriks invers diperoleh","Bagian kiri sudah menjadi matriks identitas, sehingga bagian kanan adalah A⁻¹.",a);
  return {value:inv,steps};
}

function solveSystem(A,b) {
  const rows=A.length, cols=A[0].length, aug=A.map((row,i)=>row.concat([b[i]])), steps=[];
  recordStep(steps,"Matriks augmented awal","Bentuk [A | b] dari sistem persamaan linier.",aug);
  let pivotRow=0; const pivotCols=[];
  for(let col=0;col<cols && pivotRow<rows;col++){
    let pivot=pivotRow;
    while(pivot<rows && aug[pivot][col].isZero())pivot++;
    if(pivot===rows)continue;
    if(pivot!==pivotRow){
      rowSwap(aug,pivot,pivotRow);
      recordStep(steps,"Pertukaran baris",`R${pivotRow+1} ↔ R${pivot+1}. Pindahkan baris dengan pivot tidak nol ke posisi aktif.`,aug);
    }
    const pv=aug[pivotRow][col];
    if(pv.toString()!=="1"){
      const factor=one().div(pv); rowScale(aug,pivotRow,factor);
      recordStep(steps,"Penskalaan baris",`(${factor})R${pivotRow+1} → R${pivotRow+1}. Ubah pivot menjadi 1.`,aug);
    }
    for(let r=0;r<rows;r++){
      if(r===pivotRow || aug[r][col].isZero())continue;
      const factor=aug[r][col].neg(); rowAdd(aug,r,pivotRow,factor);
      recordStep(steps,"Eliminasi Gauss-Jordan",`(${factor})R${pivotRow+1} + R${r+1} → R${r+1}. Nolkan elemen lain pada kolom pivot.`,aug);
    }
    pivotCols.push(col); pivotRow++;
  }
  recordStep(steps,"Bentuk eselon baris tereduksi","Semua pivot bernilai 1 dan merupakan satu-satunya elemen tak nol pada kolomnya.",aug);
  const inconsistent=aug.some(row=>row.slice(0,cols).every(x=>x.isZero()) && !row[cols].isZero());
  const rankA=matrixRank(A), rankAug=matrixRank(A.map((row,i)=>row.concat([b[i]])));
  if(inconsistent)return {type:"none",steps,rref:aug,rankA,rankAug,cols};
  if(rankA===cols){
    const solution=Array.from({length:cols},()=>zero());
    pivotCols.forEach((c,r)=>solution[c]=aug[r][cols]);
    return {type:"unique",solution,steps,rref:aug,rankA,rankAug,cols};
  }
  const freeCols=Array.from({length:cols},(_,i)=>i).filter(c=>!pivotCols.includes(c));
  const expressions=freeCols.map(c=>({col:c}));
  const parameters=freeCols.map((c,i)=>`t${i+1}`);
  const forms=Array.from({length:cols},(_,c)=>{
    const row=pivotCols.indexOf(c);
    if(row===-1)return parameters[freeCols.indexOf(c)];
    let parts=[aug[row][cols].toString()];
    freeCols.forEach((fc,i)=>{const coef=aug[row][fc].neg();if(!coef.isZero())parts.push(`${coef.n<0n?"−":"+"} ${coef.n<0n?coef.neg().toString():coef.toString()}·${parameters[i]}`);});
    return parts.join(" ").replace(/^0 /,"");
  });
  return {type:"infinite",steps,rref:aug,rankA,rankAug,cols,freeCols,forms,parameters};
}

const $=id=>document.getElementById(id);
const state={tool:"determinant",stepsOpen:true};
let toastTimer;
function showToast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400);}
function setPage(page){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.dataset.page===page));
  document.querySelectorAll("[data-page-link]").forEach(a=>a.classList.toggle("active",a.dataset.pageLink===page));
  if(page==="calculator")renderTool(state.tool);
  window.scrollTo({top:0,behavior:"smooth"});
}
function setTool(tool){
  state.tool=tool;setPage("calculator");renderTool(tool);
  $("sidebar").classList.remove("mobile-visible");
}
function renderTool(tool){
  const configs={
    determinant:{title:"Determinant",italic:"calculator",desc:"Calculate the determinant using Gaussian elimination.",rows:3,cols:3,kicker:"MATRIX TOOL / 01",heading:"Your matrix",b:false},
    inverse:{title:"Matrix",italic:"inverse",desc:"Find A⁻¹ through elementary row operations on [A | I].",rows:3,cols:3,kicker:"MATRIX TOOL / 02",heading:"Your matrix",b:false},
    system:{title:"Linear",italic:"system solver",desc:"Solve Ax = b using Gauss–Jordan elimination and RREF.",rows:3,cols:3,kicker:"MATRIX TOOL / 03",heading:"Coefficient matrix A",b:true}
  };
  const c=configs[tool];$("toolTitle").innerHTML=`${c.title} <em>${c.italic}</em>`;$("toolDescription").textContent=c.desc;$("toolKicker").textContent=c.kicker;$("inputHeading").textContent=c.heading;
  document.querySelectorAll("[data-tool]").forEach(el=>el.classList.toggle("active",el.dataset.tool===tool));
  $("matrixBLabelRow").classList.toggle("hidden",!c.b);$("matrixBInput").classList.toggle("hidden",!c.b);
  if(!$("rowsSelect").options.length)populateDimensions();
  $("rowsSelect").value=String(c.rows);$("colsSelect").value=String(c.cols);buildInputs(c.rows,c.cols);
  clearResult();
}
function populateDimensions(){
  for(let i=1;i<=6;i++){const a=document.createElement("option"),b=document.createElement("option");a.value=b.value=i;a.textContent=b.textContent=i;$("rowsSelect").append(a);$("colsSelect").append(b);}
}
function buildInputs(rows,cols,valuesA=null,valuesB=null){
  const create=(container,r,c,values)=>{
    container.innerHTML="";
    for(let i=0;i<r;i++){
      const row=document.createElement("div");row.className="matrix-row";row.style.gridTemplateColumns=`repeat(${c},54px)`;
      for(let j=0;j<c;j++){
        const input=document.createElement("input");input.className="matrix-cell";input.type="text";input.inputMode="decimal";input.autocomplete="off";input.setAttribute("aria-label",`Baris ${i+1}, kolom ${j+1}`);input.placeholder="0";input.value=values?.[i]?.[j]??"";
        row.append(input);
      }container.append(row);
    }
  };
  create($("matrixAInput"),rows,cols,valuesA);
  if(state.tool==="system")create($("matrixBInput"),rows,1,valuesB);
}
function readInputs(){
  const parseGrid=container=>Array.from(container.querySelectorAll("input")).map(i=>{i.classList.remove("invalid");try{return Fraction.parse(i.value);}catch(e){i.classList.add("invalid");throw e;}});
  const rows=+$("rowsSelect").value,cols=+$("colsSelect").value;
  const flat=parseGrid($("matrixAInput")),A=Array.from({length:rows},(_,i)=>flat.slice(i*cols,(i+1)*cols));
  let b=null;
  if(state.tool==="system"){const fb=parseGrid($("matrixBInput"));b=Array.from({length:rows},(_,i)=>fb[i]);}
  return {A,b,rows,cols};
}
function clearResult(){
  $("emptyResult").classList.remove("hidden");$("resultContent").classList.add("hidden");$("stepsPanel").classList.add("hidden");$("resultStatus").textContent="AWAITING INPUT";$("inputError").textContent="";
}
function renderMatrix(matrix,cls="result-matrix"){
  const outer=document.createElement("div");outer.className=cls;
  matrix.forEach(row=>{const r=document.createElement("div");r.className=cls==="result-matrix"?"result-matrix-row":"step-matrix-row";row.forEach(v=>{const s=document.createElement("span");s.textContent=v instanceof Fraction?v.toString():String(v);r.append(s);});outer.append(r);});
  return outer;
}
function matrixToHtml(matrix){
  return `<div class="result-matrix">${matrix.map(row=>`<div class="result-matrix-row">${row.map(x=>`<span>${escapeHtml(x.toString())}</span>`).join("")}</div>`).join("")}</div>`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showAnswer(label,value,caption,detail=""){
  $("emptyResult").classList.add("hidden");$("resultContent").classList.remove("hidden");$("resultStatus").textContent="CALCULATION COMPLETE";$("answerLabel").textContent=label;$("answerValue").textContent=value;$("answerCaption").textContent=caption;$("resultDetail").innerHTML=detail;
}
function renderSteps(steps){
  $("stepsPanel").classList.remove("hidden");$("stepsContent").innerHTML="";
  steps.forEach((s,i)=>{
    const item=document.createElement("article");item.className="step-item";
    const top=document.createElement("div");top.className="step-top";
    const num=document.createElement("span");num.className="step-number";num.textContent=String(i+1).padStart(2,"0");
    const titleWrap=document.createElement("div");const title=document.createElement("div");title.className="step-title";title.textContent=s.title;
    const desc=document.createElement("p");desc.className="step-description";desc.textContent=s.description;
    titleWrap.append(title,desc);top.append(num,titleWrap);item.append(top);
    if(s.note){const note=document.createElement("div");note.className="step-note";note.textContent=s.note;item.append(note);}
    const mats=document.createElement("div");mats.className="step-matrices";
    const block=document.createElement("div");block.className="step-matrix-block";const label=document.createElement("div");label.className="step-matrix-title";label.textContent="CURRENT MATRIX";
    const matrix=document.createElement("div");matrix.className="step-matrix";
    s.matrix.forEach(row=>{const rr=document.createElement("div");rr.className="step-matrix-row";row.forEach(v=>{const sp=document.createElement("span");sp.textContent=v.toString();rr.append(sp);});matrix.append(rr);});
    block.append(label,matrix);mats.append(block);item.append(mats);$("stepsContent").append(item);
  });
}
function calculate(){
  try{
    $("inputError").textContent="";
    const {A,b,rows,cols}=readInputs();
    if(state.tool!=="system" && rows!==cols)throw new Error("Operasi ini hanya dapat dilakukan pada matriks persegi. Samakan jumlah baris dan kolom.");
    if(state.tool==="determinant"){
      const out=determinant(A);showAnswer("DETERMINANT · det(A)",out.value.toString(),`Nilai desimal: ${out.value.toDecimal()} · Matriks ${rows} × ${cols}`,"<p>Metode: eliminasi Gauss. Determinan diperoleh dari hasil kali elemen diagonal matriks segitiga atas, dengan memperhitungkan pertukaran baris.</p>");
      renderSteps(out.steps);
    }else if(state.tool==="inverse"){
      const out=inverse(A);
      if(!out.value){showAnswer("MATRIX INVERSE","Tidak ada",out.error,"<p>Karena matriks tidak memiliki invers, transformasi [A | I] menjadi [I | A⁻¹] tidak dapat diselesaikan.</p>");}
      else showAnswer("INVERSE MATRIX · A⁻¹", "A⁻¹", "Matriks invers berhasil ditemukan.",`<h4>Hasil matriks invers</h4>${matrixToHtml(out.value)}`);
      renderSteps(out.steps);
    }else{
      const out=solveSystem(A,b);
      const detail=`<p>rank(A) = ${out.rankA} · rank([A | b]) = ${out.rankAug}</p><h4>Reduced row echelon form (RREF)</h4>${matrixToHtml(out.rref)}`;
      if(out.type==="none")showAnswer("SOLUTION TYPE","No solution","Sistem tidak konsisten karena terdapat baris [0 0 … 0 | c] dengan c ≠ 0.",detail);
      else if(out.type==="unique"){
        const vars=out.solution.map((v,i)=>`x${i+1} = ${v.toString()}`).join(" · ");
        showAnswer("SOLUTION TYPE","Unique solution",vars,detail+`<h4>Nilai variabel</h4><p>${out.solution.map((v,i)=>`x${i+1} = ${v.toString()} (≈ ${v.toDecimal()})`).join("<br>")}</p>`);
      }else{
        showAnswer("SOLUTION TYPE","Infinitely many",`Sistem memiliki ${out.cols-out.rankA} variabel bebas.`,detail+`<h4>Bentuk solusi parametrik</h4><p>${out.forms.map((f,i)=>`x${i+1} = ${escapeHtml(f)}`).join("<br>")}</p><p>Parameter: ${out.parameters.join(", ")}</p>`);
      }
      renderSteps(out.steps);
    }
    $("stepsPanel").scrollIntoView({behavior:"smooth",block:"nearest"});
  }catch(err){$("inputError").textContent=err.message;showToast("Periksa kembali input matriks.");}
}
function useExample(){
  const examples={
    determinant:{a:[["2","1","0"],["-1","3","4"],["5","2","1"]]},
    inverse:{a:[["2","1","0"],["1","2","1"],["0","1","2"]]},
    system:{a:[["2","1","-1"],["-3","-1","2"],["-2","1","2"]],b:[["8"],["-11"],["-3"]]}
  };
  const ex=examples[state.tool];$("rowsSelect").value=String(ex.a.length);$("colsSelect").value=String(ex.a[0].length);buildInputs(ex.a.length,ex.a[0].length,ex.a,ex.b);clearResult();showToast("Contoh matriks berhasil dimuat.");
}
function resetMatrix(){buildInputs(+$("rowsSelect").value,+$("colsSelect").value);clearResult();}
$("heroStart").addEventListener("click",()=>setTool("determinant"));
$("exploreTools").addEventListener("click",()=>setTool("determinant"));
$("aboutStart").addEventListener("click",()=>setTool("determinant"));
$("backHome").addEventListener("click",()=>setPage("home"));
document.querySelectorAll("[data-page-link]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();setPage(a.dataset.pageLink);}));
$("brandHome").addEventListener("click",e=>{e.preventDefault();setPage("home");history.replaceState(null,"",location.pathname+location.search+"#home");});
document.querySelectorAll("[data-tool]").forEach(el=>el.addEventListener("click",()=>setTool(el.dataset.tool)));
$("rowsSelect").addEventListener("change",()=>{buildInputs(+$("rowsSelect").value,+$("colsSelect").value);clearResult();});
$("colsSelect").addEventListener("change",()=>{buildInputs(+$("rowsSelect").value,+$("colsSelect").value);clearResult();});
$("resetMatrix").addEventListener("click",resetMatrix);
$("loadExample").addEventListener("click",useExample);
$("calculateBtn").addEventListener("click",calculate);
$("collapseSidebar").addEventListener("click",()=>{$("sidebar").classList.toggle("collapsed");document.querySelector(".workspace-layout").classList.toggle("sidebar-collapsed");});
$("openSidebar").addEventListener("click",()=>$("sidebar").classList.toggle("mobile-visible"));
$("toggleSteps").addEventListener("click",()=>{state.stepsOpen=!state.stepsOpen;$("stepsContent").classList.toggle("hidden",!state.stepsOpen);$("toggleSteps").textContent=state.stepsOpen?"Collapse steps ↑":"Expand steps ↓";});
populateDimensions();renderTool("determinant");
