const xml=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc(a){let c=0xffffffff;for(let b of a)c=crcTable[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0}
function zip(files){
 let enc=new TextEncoder(),parts=[],central=[],offset=0,size=0;
 const buf=n=>new Uint8Array(n),u=(a,i,v,n=4)=>{let d=new DataView(a.buffer);n===2?d.setUint16(i,v,true):d.setUint32(i,v,true)};
 for(let [name,text] of Object.entries(files)){
  let n=enc.encode(name),b=enc.encode(text),c=crc(b),h=buf(30);u(h,0,0x04034b50);u(h,4,20,2);u(h,14,c);u(h,18,b.length);u(h,22,b.length);u(h,26,n.length,2);
  parts.push(h,n,b);let ch=buf(46);u(ch,0,0x02014b50);u(ch,4,20,2);u(ch,6,20,2);u(ch,16,c);u(ch,20,b.length);u(ch,24,b.length);u(ch,28,n.length,2);u(ch,42,offset);central.push(ch,n);size+=46+n.length;offset+=30+n.length+b.length;
 }
 let end=buf(22),count=Object.keys(files).length;u(end,0,0x06054b50);u(end,8,count,2);u(end,10,count,2);u(end,12,size);u(end,16,offset);
 return new Blob([...parts,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
export function workbook(rows){
 let data=rows.length?[Object.keys(rows[0]),...rows.map(r=>Object.values(r))]:[['Sem registros']];
 let cells=data.map(row=>'<row>'+row.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>').join('')+'</row>').join('');
 return zip({
  '[Content_Types].xml':'<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
  '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  'xl/workbook.xml':'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Relatório" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml':'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+cells+'</sheetData></worksheet>'
 });
}
export function csv(rows){
 if(!rows.length)return '';
 let safe=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 return '\ufeff'+[Object.keys(rows[0]),...rows.map(r=>Object.values(r))].map(r=>r.map(safe).join(';')).join('\r\n');
}
