/* Stable identifiers restrict cancellation to this app's reading reminders. */
(function (scope) {
  'use strict';
  const reminderId = (day, repeat) => 1000 + day*10 + repeat;
  const owns = id => Number.isInteger(id) && (id===900 ||
    id>=1000 && id<=1133 && (id-1000)%10<=3);
  async function replace(plugin, list, permission) {
    const pending=await plugin.getPending();
    const owned=(pending.notifications||[]).filter(x=>owns(x.id));
    if (owned.length) await plugin.cancel({notifications:owned.map(({id})=>({id}))});
    if(permission === 'granted' && list.length) await plugin.schedule({notifications:list});
  }
  function riskTime({now,permission,enabled,protectedDay,streakDays}) {
    if(permission!=='granted'||!enabled||protectedDay||!(streakDays>0))return null;
    const at=new Date(now);at.setHours(20,30,0,0);
    return at>now?at:null;
  }
  const api={reminderId,owns,replace,riskTime};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else scope.localReminders=api;
})(typeof window==='undefined'?null:window);
