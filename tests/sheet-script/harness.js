// Runs Code.gs against a strict stand-in for the Google services it calls.
// Anything the script calls that is not defined here throws, so the set of Google methods used is exactly this list.
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const FORMAT = ['setFontWeight','setBackground','setNumberFormat','setFontSize','setFontColor','setHorizontalAlignment'];
function Sheet(name){ this.name=name; this.data=[]; this.maxRows=1000; this.maxCols=26; this.validations=[]; this.charts=[]; this.checkboxes=[]; }
Sheet.prototype = {
  cell(r,c){ return (this.data[r]||[])[c]; },
  put(r,c,v){ if (typeof v==='string' && v[0]==="'") v=v.slice(1); (this.data[r]=this.data[r]||[])[c]=v; },
  getLastRow(){ let m=0; this.data.forEach((row,r)=>{ if(row && row.some(v=>v!==''&&v!==undefined&&v!==null)) m=r; }); return m; },
  getLastColumn(){ let m=0; this.data.forEach(row=>row&&row.forEach((v,c)=>{ if(v!==''&&v!==undefined&&v!==null) m=Math.max(m,c); })); return m; },
  getMaxRows(){ return this.maxRows; }, getMaxColumns(){ return this.maxCols; },
  insertColumnsAfter(after,n){ if(after!==this.maxCols) throw new Error('mock: only at the end'); this.maxCols+=n; },
  getRange(r,c,nr=1,nc=1){
    if(![r,c,nr,nc].every(Number.isInteger)||r<1||c<1||nr<1||nc<1) throw new Error('bad range '+[r,c,nr,nc]);
    if(r+nr-1>this.maxRows||c+nc-1>this.maxCols) throw new Error('The coordinates of the range are outside the dimensions of the sheet: '+[r,c,nr,nc]);
    const sh=this, R={
      getValues(){ return Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>sh.cell(r+i,c+j)??'')); },
      setValues(v){ if(v.length!==nr||v.some(x=>x.length!==nc)) throw new Error('setValues size mismatch'); v.forEach((row,i)=>row.forEach((x,j)=>sh.put(r+i,c+j,x))); return R; },
      setDataValidation(v){ sh.validations.push({r,c,nr,nc,v}); return R; },
      insertCheckboxes(){ for(let i=0;i<nr;i++)for(let j=0;j<nc;j++){ if(sh.cell(r+i,c+j)===undefined||sh.cell(r+i,c+j)==='') sh.put(r+i,c+j,false); sh.checkboxes.push([r+i,c+j]); } return R; },
    };
    FORMAT.forEach(m=>R[m]=()=>R);
    return R;
  },
  // like the real sheet: appended text that looks like a number becomes one ("0812345678" loses its zero) unless it starts with an apostrophe
  appendRow(v){ const r=this.getLastRow()+1; if(v.length>this.maxCols) this.maxCols=v.length; v.forEach((x,j)=>this.put(r,j+1,(typeof x==='string' && /^\s*-?\d+(\.\d+)?\s*$/.test(x)) ? Number(x) : x)); },
  setFrozenRows(){}, setFrozenColumns(){}, setColumnWidth(){},
  clear(){ this.data=[]; }, getCharts(){ return this.charts; }, removeChart(c){ this.charts=this.charts.filter(x=>x!==c); },
  newChart(){ const b={o:{}, setChartType(t){ if(!t) throw new Error('chart type'); b.o.type=t; return b; }, addRange(x){ b.o.range=x; return b; }, setOption(k,v){ return b; }, setPosition(){ return b; }, build(){ return b.o; } }; return b; },
  insertChart(c){ this.charts.push(c); },
};
const ss={ sheets:[], getSheetByName(n){ return this.sheets.find(s=>s.name===n)||null; }, insertSheet(n,i){ const s=new Sheet(n); this.sheets.splice(i??this.sheets.length,0,s); return s; } };
const mail=[], files=[];
const G={
  SpreadsheetApp:{ getActiveSpreadsheet:()=>ss, getUi(){ throw new Error('Cannot call SpreadsheetApp.getUi() from this context.'); },
    newDataValidation(){ const b={ requireValueInList(l,d){ b.list=l; return b; }, setAllowInvalid(){ return b; }, build(){ return b; } }; return b; } },
  LockService:{ getScriptLock:()=>({ waitLock(){}, releaseLock(){} }) },
  ContentService:{ MimeType:{JSON:'json'}, createTextOutput(t){ return { text:t, setMimeType(){ return this; } }; } },
  DriveApp:{ folders:{}, getFoldersByName(n){ const f=this.folders[n]; let used=false; return { hasNext:()=>!!f&&!used, next(){ used=true; return f; } }; },
    createFolder(n){ const mk=(name)=>({ name, createFolder(x){ return mk(name+'/'+x); }, createFile(b){ files.push(name+'/'+b.name); }, getUrl(){ return 'https://drive.example/'+encodeURIComponent(name); } }); return this.folders[n]=mk(n); } },
  Utilities:{ base64Decode:s=>Buffer.from(s,'base64'), newBlob:(bytes,type,name)=>({bytes,type,name}) },
  MailApp:{ sendEmail(to,subject,body){ mail.push({to,subject}); } },
  Charts:{ ChartType:{ BAR:'BAR', PIE:'PIE' } },
};
const api = new Function(...Object.keys(G), src + '\nreturn { setup, doPost, onOpen, rebuildDashboard, doGet };')(...Object.values(G));

const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR4nGP8z8Dwn4GBgYGJAQoAHxcCAk+Uzr4AAAAASUVORK5CYII=';
const base={ 'Contact person':'A','LINE ID':'','Email':'','Social':'','Preferred contact':'LINE','Based in':'Ao Nang','About':'x','Products':'y','Price range (THB)':'Under 100','Appliances':'','Notes':'','Packaging':'Paper or cardboard','Sustainable practices':'z','Promise':'Agreed to all five','Green deposit (THB)':500 };
const V=(name,cat,size,days,staff,elec,cook,types,diet,demo,claim,phone,email)=>{ const fee=size==='2 × 2 m'?1200:2000, off=claim?fee*0.1:0;
  return Object.assign({},base,{ 'Business name':name,'Category':cat,'Stall size':size,'Days':days,'Staff':staff,'Electricity':elec,'Cooking':cook,'Product types':types,'Dietary':diet,'Demo or workshop':demo,'2025 green vendor (claimed)':claim?'Yes':'','Stall fee (THB)':fee,'Green discount (THB)':off||'','Fee after discount (THB)':fee-off,'Phone / WhatsApp':phone||'0812345678','Email':email||'' }); };
const ALL='Fri 26, Sat 27, Sun 28';
const vendors=[
 [V('Baan Coconut','Food','4 × 3 m',ALL,'3','Yes, for appliances','Gas','Locally sourced, Handmade','Halal, Vegan','',true,null,'a@example.com'), 'Approved', {fee:true,dep:true}],
 [V("Lek's Garden",'Plants and farm produce','2 × 2 m','Sat 27, Sun 28','2','No','','Locally sourced, Organic','','',false), 'Approved', {fee:true,dep:true,ret:true}],
 [V('Rustiya','Clothing and textiles','4 × 3 m',ALL,'4','Only for lights and phone charging','','Handmade','','Eco print demo',false), 'Approved', {}],
 [V('Smiley Scoop','Desserts and bakes','2 × 2 m','Fri 26, Sat 27','2','Yes, for appliances','No cooking','Handmade','Vegan','',true), 'New', {}],
 [V('Anumn','Arts and crafts','4 × 3 m','Sat 27','1','No','','Handmade, Upcycled','','Jewellery workshop',false), 'Waitlist', {}],
 [V('Dao Khao Soi','Food','4 × 3 m',ALL,'4','Only for lights and phone charging','Charcoal','Locally sourced','Halal','',false), 'Declined', {dep:true}],
 [V('Bliss','Wellness and body care','2 × 2 m','Fri 26, Sun 28','1','No','','Organic, Handmade','','',false,'+66 81 234 5678'), 'Approved', {fee:true,dep:true}],
 [V('=Cafe','Drinks','2 × 2 m','Sat 27','2','Yes, for appliances','Electric','Organic','','',false), 'New', {}],
];
const post=(o)=>JSON.parse(api.doPost({postData:{contents:JSON.stringify(o)}}).text);
const out={ steps:[] };
api.setup(); api.setup();                                   // twice: must be repeatable
out.steps.push(['tabs after setup', ss.sheets.map(s=>s.name).join(', ')]);
out.steps.push(['spam trap', JSON.stringify(post({ref:'X',row:vendors[0][0],website:'http://spam'}))]);
out.steps.push(['missing phone', JSON.stringify(post({ref:'X',row:Object.assign({},vendors[0][0],{'Phone / WhatsApp':''})}))]);
const refs=vendors.map((v,i)=>post({ref:'KRW27-TEMP',lang:i%2?'th':'en',row:v[0],photos:i===0?[{name:'logo',data:png},{name:'a.jpg',data:png}]:[]}).ref);
out.steps.push(['references', refs.join(' ')]);
const app=ss.getSheetByName('Applications'), dash=ss.getSheetByName('Dashboard');
const H=app.data[1].slice(1), at=n=>H.indexOf(n)+1;
vendors.forEach((v,i)=>{ const r=i+2; app.put(r,at('Status'),v[1]); if(v[2].fee) app.put(r,at('Fee paid'),true); if(v[2].dep) app.put(r,at('Deposit paid'),true); if(v[2].ret) app.put(r,at('Deposit returned'),true); });
// delete a row then post again: reference must not repeat
api.rebuildDashboard();
out.steps.push(['an unknown new form column', JSON.stringify(post({row:Object.assign({},vendors[7][0],{'Business name':'Late Tea','Brand new question':'hello'})}))]);
app.put(10,at('Status'),'Declined');
out.steps.push(['headers', H.length+' → '+app.data[1].slice(1).length+' columns; last: '+app.data[1][app.data[1].length-1]]);
out.steps.push(['files saved', files.join(' | ')]); out.steps.push(['emails', JSON.stringify(mail)]);
out.steps.push(['row 2 phone / row 8 phone / row 9 name', [app.cell(2,at('Phone / WhatsApp')),app.cell(8,at('Phone / WhatsApp')),app.cell(9,at('Business name'))].map(x=>typeof x+':'+x).join('  ')]);
out.steps.push(['charts', dash.charts.length]);
const dump=s=>Array.from({length:s.getLastRow()},(_,i)=>Array.from({length:s.getLastColumn()},(_,j)=>{ const v=s.cell(i+1,j+1); return v instanceof Date?{date:v.toISOString()}:(v??''); }));
out.applications=dump(app); out.dashboard=dump(dash);
// what the dashboard should say, worked out straight from the test vendors (plus the late one, declined)
const rows=vendors.map(v=>({r:v[0],s:v[1],t:v[2]})).concat([{r:Object.assign({},vendors[7][0]),s:'Declined',t:{}}]);
const A=rows.filter(x=>x.s==='Approved'), both=f=>[f(rows),f(A)], n=p=>both(l=>l.filter(p).length), sm=(k,p=()=>true)=>both(l=>l.filter(p).reduce((a,x)=>a+Number(x.r[k]||0),0));
const E={ 'Received':n(()=>true), 'New, waiting for your review':[rows.filter(x=>x.s==='New').length,''], 'Waitlist':[1,''], 'Declined':[2,''],
 '2 × 2 m':n(x=>x.r['Stall size']==='2 × 2 m'), '4 × 3 m':n(x=>x.r['Stall size']==='4 × 3 m'),
 'Food':n(x=>x.r.Category==='Food'), 'Drinks':n(x=>x.r.Category==='Drinks'), 'Desserts and bakes':n(x=>x.r.Category==='Desserts and bakes'), 'Wellness and body care':n(x=>x.r.Category==='Wellness and body care'), 'Arts and crafts':n(x=>x.r.Category==='Arts and crafts'), 'Clothing and textiles':n(x=>x.r.Category==='Clothing and textiles'), 'Plants and farm produce':n(x=>x.r.Category==='Plants and farm produce'), 'Something else':n(x=>false),
 'Friday 26':n(x=>x.r.Days.includes('Fri')), 'Saturday 27':n(x=>x.r.Days.includes('Sat')), 'Sunday 28':n(x=>x.r.Days.includes('Sun')),
 'Stall fees due':sm('Fee after discount (THB)'), 'Stall fees paid':sm('Fee after discount (THB)',x=>x.t.fee),
 'Green deposits you are holding':sm('Green deposit (THB)',x=>x.t.dep&&!x.t.ret), 'Vendors claiming the 2025 green badge':n(x=>x.r['2025 green vendor (claimed)']==='Yes'), 'Value of those discounts':sm('Green discount (THB)'),
 'People working the stalls':sm('Staff'), 'Need power for appliances':n(x=>x.r.Electricity.startsWith('Yes')), 'Lights and phone charging only':n(x=>x.r.Electricity.startsWith('Only')),
 'Cooking with gas':n(x=>x.r.Cooking==='Gas'), 'Cooking with charcoal':n(x=>x.r.Cooking==='Charcoal'), 'Cooking with electricity':n(x=>x.r.Cooking==='Electric'), 'Offering a demo or workshop':n(x=>!!x.r['Demo or workshop']),
 'Locally sourced':n(x=>x.r['Product types'].includes('Locally')), 'Organic':n(x=>x.r['Product types'].includes('Organic')), 'Handmade':n(x=>x.r['Product types'].includes('Handmade')), 'Upcycled':n(x=>x.r['Product types'].includes('Upcycled')),
 'Food stalls with halal options':n(x=>x.r.Dietary.includes('Halal')), 'Food stalls with vegan options':n(x=>x.r.Dietary.includes('Vegan')) };
E['Stall fees still to collect']=[E['Stall fees due'][0]-E['Stall fees paid'][0],E['Stall fees due'][1]-E['Stall fees paid'][1]];
out.expected=E;
// kept out of the repository folder so it cannot be committed by accident; calc.py reads it from the same place
const outFile = require('path').join(process.env.SHEET_CHECK_DIR || require('os').tmpdir(), 'eco-market-sheet-check.json');
fs.writeFileSync(outFile, JSON.stringify(out));
out.steps.forEach(s=>console.log(s[0]+': '+s[1]));
console.log('full result saved to ' + outFile);
