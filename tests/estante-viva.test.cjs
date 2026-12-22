const test=require('node:test');
const assert=require('node:assert/strict');
const calendar=require('../www/reading-calendar.js');
const reminders=require('../www/local-reminders.js');

test('datas civis mantêm mês bissexto e cada posição da semana',()=>{
 const feb=calendar.monthGrid(2028,1);
 assert.equal(feb.filter(Boolean).length,29);
 assert.equal(feb.at(-1),'2028-02-29');
 assert.equal(calendar.dateKey(calendar.localDay('2028-03-01',-1)),'2028-02-29');
});
test('calendário separa futuro, leitura parcial, meta e folga',()=>{
 const today='2026-12-22',goal=x=>x==='2026-12-22',stats=x=>({n:x==='2026-12-20'?1:0});
 const status=x=>calendar.dayKind(x,today,stats,goal,{'2026-12-21':1});
 assert.deepEqual(['19','20','21','22','23'].map(d=>status('2026-12-'+d)),['empty','read','frozen','goal','future']);
});
test('só perde ofensiva depois de dia fechado; folga sustenta o risco',()=>{
 const had=new Set(['2026-12-20','2026-12-21']);
 assert.equal(calendar.sequencePhase('2026-12-22',d=>had.has(d)),'risk');
 assert.equal(calendar.sequencePhase('2026-12-23',d=>had.has(d)),'lost');
 assert.equal(calendar.sequencePhase('2026-12-24',d=>had.has(d)),'idle');
});
test('plugin preserva IDs não gerenciados e não agenda sem permissão',async()=>{
 const calls=[];
 const plugin={
   getPending:async()=>({notifications:[{id:900},{id:1000},{id:1133},{id:1004},{id:1199},{id:3848}]}),
   cancel:async arg=>calls.push(['cancel',arg.notifications.map(x=>x.id)]),
   schedule:async arg=>calls.push(['schedule',arg.notifications.map(x=>x.id)])
 };
 const list=[{id:reminders.reminderId(9,2)}];
 await reminders.replace(plugin,list,'denied');
 assert.deepEqual(calls,[['cancel',[900,1000,1133]]]);
 await reminders.replace(plugin,list,'granted');
 assert.deepEqual(calls.at(-1),['schedule',[1092]]);
});
test('falha de agendamento não é tratada como sucesso', async()=>{
 const plugin={getPending:async()=>({notifications:[]}),schedule:async()=>{throw Error('Falha do plugin')}};
 await assert.rejects(reminders.replace(plugin,[{id:1000}],'granted'),/Falha do plugin/);
});

test('o aviso de risco não depende do lembrete diário e respeita permissão e folga',()=>{
 const fixture={now:new Date(2026,11,22,17),permission:'granted',
    enabled:true,protectedDay:false,streakDays:7,dailyEnabled:false,dailyTime:'invalid'};
 const due=reminders.riskTime(fixture);
 assert.equal(due.getHours(),20);
 assert.equal(due.getMinutes(),30);
 assert.equal(reminders.riskTime({...fixture,permission:'denied'}),null);
 assert.equal(reminders.riskTime({...fixture,enabled:false}),null);
 assert.equal(reminders.riskTime({...fixture,protectedDay:true}),null);
 assert.equal(reminders.riskTime({...fixture,streakDays:0}),null);
 assert.equal(reminders.riskTime({...fixture,now:new Date(2026,11,22,21)}),null);
});
