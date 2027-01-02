'use strict';
const notices={
 bell:['Doorbell pressed','Open the Door screen.','door'],
 person:['Person detected','A person was detected near the entrance.','door'],
 entry:['Possible entry','The camera suggests someone entered.','door'],
 exit:['Possible exit','The camera suggests someone left.','door'],
 passing:['Possible passer-by','The camera suggests someone walked past.','door'],
 unknown:['Direction unclear','The camera could not determine the direction.','door'],
 lift:['Lift needs attention','Check for a reported fault or missing lift updates.','lift'],
 power:['Higher electricity demand','Demand has stayed above the recent baseline.','energy'],
 pi:['Monitoring link delayed','No Pi report for 12 minutes. Check the relay.','systems'],
 camera:['Doorbell connection delayed','The camera may be offline. Check Systems.','systems'],
 brief:['Daily briefing ready','Open today?s building summary.','brief'],
 test:['Test notification','This device can receive Somerset alerts.','alerts']
};
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
 let d;try{d=e.data.json()}catch{return}
 if(!d||!Object.hasOwn(notices,d.k)||!Number.isSafeInteger(d.at)||!(d.exp>Date.now()))return;
 const [title,body,view]=notices[d.k];
 e.waitUntil(self.registration.showNotification(title,{body,tag:'somerset-'+d.k+'-'+d.at,timestamp:d.at,icon:'/somerset-app/icon-192.png?v=17',data:{view}}))
});
self.addEventListener('notificationclick',e=>{
 const view=e.notification.data?.view;e.notification.close();
 if(!['door','lift','energy','systems','brief','alerts'].includes(view))return;
 e.waitUntil((async()=>{
   const href=self.location.origin+'/projectexecutive.html?building=1';
   for(const page of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
     if(page.url.split('#')[0]!==href)continue;
     try{
       await page.focus();
       const port=new MessageChannel();
       const ok=new Promise(done=>{port.port1.onmessage=()=>done(true);setTimeout(()=>done(false),700)});
       page.postMessage({somersetView:view},[port.port2]);
       if(await ok)return;
     }catch{}
   }
   await self.clients.openWindow(href+'#alert-'+view)
 })())
});
