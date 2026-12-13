'use strict';
// Deterministic sample dataset: seeded generator so results are reproducible.
function seeded(seed){var s=seed;return function(){s=(s*1103515245+12345)%2147483648;return s/2147483648}}
var SETTINGS={School:{baseDur:14,baseSoap:62,events:180},Clinic:{baseDur:26,baseSoap:94,events:95},Home:{baseDur:17,baseSoap:78,events:64},Office:{baseDur:19,baseSoap:84,events:88}};
var DATA=[];
(function build(){
 var rnd=seeded(20261212);
 Object.keys(SETTINGS).forEach(function(name){
  var cfg=SETTINGS[name];
  for(var week=1;week<=8;week++){
   var trend=(week-1)*0.55; // gentle improvement over time in the sample
   var duration=Math.max(6,Math.round((cfg.baseDur+trend+(rnd()*6-3))*10)/10);
   var soap=Math.min(99,Math.max(20,Math.round(cfg.baseSoap+trend*1.4+(rnd()*10-5))));
   var events=Math.round(cfg.events*(0.85+rnd()*0.35));
   var beforeMeal=Math.min(98,Math.max(15,Math.round(soap-12+rnd()*14)));
   DATA.push({setting:name,week:week,events:events,avgDuration:duration,soapPct:soap,beforeMealPct:beforeMeal});
  }
 });
})();
function $(id){return document.getElementById(id)}
function filtered(){
 var s=$('setting').value,from=Number($('weekFrom').value),to=Number($('weekTo').value);
 if(from>to)return null;
 return DATA.filter(function(r){return(!s||r.setting===s)&&r.week>=from&&r.week<=to});
}
function weighted(rows,key){var ev=rows.reduce(function(a,r){return a+r.events},0);return ev?rows.reduce(function(a,r){return a+r[key]*r.events},0)/ev:0}
function byWeek(rows){
 var out=[];
 for(var w=1;w<=8;w++){var wr=rows.filter(function(r){return r.week===w});if(wr.length)out.push({week:w,duration:weighted(wr,'avgDuration'),soap:weighted(wr,'soapPct'),events:wr.reduce(function(a,r){return a+r.events},0)})}
 return out;
}
function drawBar(canvas,series){
 var ctx=canvas.getContext('2d');if(!ctx)return;
 var W=canvas.width,H=canvas.height,pad=42;ctx.clearRect(0,0,W,H);
 var max=Math.max(30,Math.ceil(Math.max.apply(null,series.map(function(s){return s.duration}).concat([1]))/5)*5);
 ctx.strokeStyle='#b9cfd4';ctx.fillStyle='#5d7a82';ctx.font='12px Verdana';
 for(var g=0;g<=max;g+=10){var y=H-pad-(g/max)*(H-pad-18);ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(W-12,y);ctx.stroke();ctx.fillText(g+'s',8,y+4)}
 var y20=H-pad-(20/max)*(H-pad-18);ctx.strokeStyle='#c0392b';ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(pad,y20);ctx.lineTo(W-12,y20);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#c0392b';ctx.fillText('20s guideline',W-118,y20-6);
 var bw=(W-pad-24)/Math.max(series.length,1);
 series.forEach(function(s,i){
  var h=(s.duration/max)*(H-pad-18),x=pad+8+i*bw;
  ctx.fillStyle=s.duration>=20?'#14919b':'#e0a458';ctx.fillRect(x,H-pad-h,bw-16,h);
  ctx.fillStyle='#16323a';ctx.fillText(s.duration.toFixed(1),x+2,H-pad-h-6);
  ctx.fillStyle='#5d7a82';ctx.fillText('W'+s.week,x+4,H-pad+18);
 });
}
function drawLine(canvas,series){
 var ctx=canvas.getContext('2d');if(!ctx)return;
 var W=canvas.width,H=canvas.height,pad=42;ctx.clearRect(0,0,W,H);
 ctx.strokeStyle='#b9cfd4';ctx.fillStyle='#5d7a82';ctx.font='12px Verdana';
 [0,25,50,75,100].forEach(function(g){var y=H-pad-(g/100)*(H-pad-18);ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(W-12,y);ctx.stroke();ctx.fillText(g+'%',8,y+4)});
 if(!series.length)return;
 var step=(W-pad-40)/Math.max(series.length-1,1);
 ctx.strokeStyle='#0b5e6b';ctx.lineWidth=3;ctx.beginPath();
 series.forEach(function(s,i){var x=pad+14+i*step,y=H-pad-(s.soap/100)*(H-pad-18);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});
 ctx.stroke();ctx.lineWidth=1;
 series.forEach(function(s,i){var x=pad+14+i*step,y=H-pad-(s.soap/100)*(H-pad-18);
  ctx.fillStyle='#14919b';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#16323a';ctx.fillText(Math.round(s.soap)+'%',x-12,y-11);
  ctx.fillStyle='#5d7a82';ctx.fillText('W'+s.week,x-9,H-pad+18);});
}
function render(){
 var rows=filtered();
 if(rows===null){$('msg').textContent='Error: "From week" must not be after "To week".';return}
 $('msg').textContent='';
 if(!rows.length){$('stats').innerHTML='';$('insights').innerHTML='<li>No rows match these filters.</li>';$('tableWrap').innerHTML='<div class="empty">No sample rows match.</div>';drawBar($('barChart'),[]);drawLine($('lineChart'),[]);return}
 var events=rows.reduce(function(a,r){return a+r.events},0);
 var dur=weighted(rows,'avgDuration'),soap=weighted(rows,'soapPct'),meal=weighted(rows,'beforeMealPct');
 var compliant=rows.filter(function(r){return r.avgDuration>=20}).length;
 $('stats').innerHTML=[[events.toLocaleString('en-IN'),'Observed washes (sample)'],[dur.toFixed(1)+'s','Avg duration'],[soap.toFixed(1)+'%','Used soap'],[meal.toFixed(1)+'%','Before meals'],[compliant+' / '+rows.length,'Groups averaging at least 20s']]
  .map(function(s){return '<div class="stat"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>'}).join('');
 var series=byWeek(rows);drawBar($('barChart'),series);drawLine($('lineChart'),series);
 // insights computed from the filtered rows
 var bySetting={};rows.forEach(function(r){(bySetting[r.setting]=bySetting[r.setting]||[]).push(r)});
 var ranked=Object.keys(bySetting).map(function(name){return{name:name,dur:weighted(bySetting[name],'avgDuration'),soap:weighted(bySetting[name],'soapPct')}}).sort(function(a,b){return b.dur-a.dur});
 var first=series[0],last=series[series.length-1];
 var insights=[];
 if(ranked.length>1)insights.push('Longest average washes: '+ranked[0].name+' ('+ranked[0].dur.toFixed(1)+'s). Shortest: '+ranked[ranked.length-1].name+' ('+ranked[ranked.length-1].dur.toFixed(1)+'s).');
 if(series.length>1)insights.push('Trend: average duration moved from '+first.duration.toFixed(1)+'s in week '+first.week+' to '+last.duration.toFixed(1)+'s in week '+last.week+' ('+(last.duration>=first.duration?'+':'')+(last.duration-first.duration).toFixed(1)+'s).');
 insights.push(dur>=20?'Overall average meets the 20-second guideline reference.':'Overall average is '+(20-dur).toFixed(1)+'s below the 20-second guideline reference — the biggest improvement opportunity in this sample.');
 insights.push('Soap was used in '+soap.toFixed(1)+'% of observed washes; before-meal washing was '+meal.toFixed(1)+'%.');
 $('insights').innerHTML=insights.map(function(t){return '<li>'+t+'</li>'}).join('');
 $('tableWrap').innerHTML='<table><thead><tr><th>Week</th><th>Observed washes</th><th>Avg duration</th><th>Soap use</th></tr></thead><tbody>'+
  series.map(function(s){return '<tr><td>Week '+s.week+'</td><td>'+s.events.toLocaleString('en-IN')+'</td><td>'+s.duration.toFixed(1)+'s</td><td>'+s.soap.toFixed(1)+'%</td></tr>'}).join('')+'</tbody></table>';
}
$('csvBtn').addEventListener('click',function(){
 var rows=filtered();
 if(!rows||!rows.length){$('msg').textContent='Error: nothing to download for these filters.';return}
 var csv='setting,week,observed_washes,avg_duration_sec,soap_pct,before_meal_pct\n'+rows.map(function(r){return[r.setting,r.week,r.events,r.avgDuration,r.soapPct,r.beforeMealPct].join(',')}).join('\n');
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='handwashing-sample-filtered.csv';a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},500);
});
for(var w=1;w<=8;w++){$('weekFrom').innerHTML+='<option value="'+w+'">Week '+w+'</option>';$('weekTo').innerHTML+='<option value="'+w+'">Week '+w+'</option>'}
$('weekTo').value='8';
['setting','weekFrom','weekTo'].forEach(function(id){$(id).addEventListener('change',render)});
render();
