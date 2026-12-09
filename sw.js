/* 오늘부적 서비스워커 — 설치형 앱(PWA)·오프라인 실행용. 개인정보 저장 없음 */
var VER = "boknyang-v3";
var CORE = [
  "./", "./index.html", "./manifest.json",
  "./assets/web/mascot.webp", "./assets/web/mascot_sm.webp",
  "./assets/web/card_wealth.webp", "./assets/web/card_love.webp", "./assets/web/card_luck.webp",
  "./assets/icons/icon-192.png", "./assets/icons/icon-512.png"
];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(VER).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== VER; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url = new URL(req.url);
  if(url.origin !== location.origin) return;           // 외부(크티·마플샵 등)는 건드리지 않음
  if(req.mode === "navigate"){                          // 화면: 네트워크 우선, 끊기면 저장본
    e.respondWith(fetch(req).then(function(r){
      var copy = r.clone(); caches.open(VER).then(function(c){ c.put("./index.html", copy); }); return r;
    }).catch(function(){ return caches.match("./index.html"); }));
    return;
  }
  e.respondWith(caches.match(req).then(function(hit){      // 이미지 등: 저장본 먼저, 뒤에서 갱신
    var net = fetch(req).then(function(r){
      if(r && r.ok){ var copy = r.clone(); caches.open(VER).then(function(c){ c.put(req, copy); }); }
      return r;
    }).catch(function(){ return hit; });
    return hit || net;
  }));
});
