importScripts('engine.js');
const badges={high:['!','#b91c1c'],caution:['?','#b45309'],low:['','#15803d']};
async function paint(tabId,r){const [text,color]=badges[r?.level||'low'];await chrome.action.setBadgeText({tabId,text});await chrome.action.setBadgeBackgroundColor({tabId,color});await chrome.action.setTitle({tabId,title:r?`ScamShield: ${r.level} indicators`:'ScamShield: not scanned'});}
chrome.webNavigation.onCommitted.addListener(d=>{if(d.frameId===0)paint(d.tabId,Shield.scan(d.url)).catch(()=>{});});
chrome.webNavigation.onHistoryStateUpdated.addListener(d=>{if(d.frameId===0)paint(d.tabId,Shield.scan(d.url)).catch(()=>{});});
chrome.runtime.onMessage.addListener((m,s)=>{if(m.type!=='risk'||!s.tab||s.frameId!==0||s.url!==s.tab.url||!['high','caution','low'].includes(m.level))return;paint(s.tab.id,{level:m.level}).catch(()=>{});if(m.notify&&m.level==='high')chrome.storage.local.get({notifications:true}).then(p=>{if(p.notifications)return chrome.notifications.create({type:'basic',iconUrl:'icon.png',title:'ScamShield — Potential risk',message:'Suspicious indicators on the current page. Verify the website before sharing information.'});}).catch(()=>{});});
