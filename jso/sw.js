/* JSO Career Jumpstart service worker. Scope: /critters-on-call/jso/ . HTML network-first, static assets cache-first. Bump VERSION when files change. */
var VERSION="jso-v1",SHELL=VERSION+"-shell";
var URLS=["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","assets/logo-wordmark-gold-tight.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(SHELL).then(function(c){return c.addAll(URLS)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf("jso-")===0&&x!==SHELL}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);if(u.origin!==location.origin||u.pathname.indexOf("/critters-on-call/jso/")!==0)return;
 if(r.mode==="navigate"){e.respondWith(fetch(r).then(function(res){var c=res.clone();caches.open(SHELL).then(function(h){h.put("./",c)});return res}).catch(function(){return caches.match("./")}));return}
 e.respondWith(caches.match(r).then(function(hit){return hit||fetch(r).then(function(res){if(res&&res.ok){var c=res.clone();caches.open(SHELL).then(function(h){h.put(r,c)})}return res})}))});
