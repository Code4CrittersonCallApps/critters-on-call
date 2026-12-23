/* JSO Career Prep v2 service worker. Scope: this folder only. Bump VERSION when files change. */
var VERSION="jso-v2-2026-12-23c", SHELL=VERSION+"-shell";
var URLS=["./","./index.html","app.css","app.js","data.js","questions.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png","assets/logo-wordmark-gold-tight.png","what-it-is/","one-pagers/"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(SHELL).then(function(c){return Promise.all(URLS.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf("jso-v2-")===0&&x!==SHELL}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);var base=new URL("./",self.location.href).pathname;if(u.origin!==location.origin||u.pathname.indexOf(base)!==0)return;
 if(r.mode==="navigate"){e.respondWith(fetch(r).then(function(res){var c=res.clone();caches.open(SHELL).then(function(h){h.put(u.pathname.indexOf("what-it-is")>=0?"./what-it-is/":"./",c)});return res}).catch(function(){return caches.match(u.pathname.indexOf("what-it-is")>=0?"./what-it-is/":"./").then(function(m){return m||caches.match("./index.html")})}));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(hit){return hit||fetch(r).then(function(res){if(res&&res.ok){var c=res.clone();caches.open(SHELL).then(function(h){h.put(r,c)})}return res})}));
});
