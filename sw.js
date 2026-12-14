const NOTIF_META_CACHE = "hub-notif-meta";
const NOTIF_META_KEY = "./__notif_config.json";

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== NOTIF_META_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  try {
    const reqUrl = new URL(event.request.url);
    if (reqUrl.origin !== self.location.origin) return;
  } catch {
    return;
  }
  event.respondWith(
    fetch(event.request, { cache: "no-store" }).catch(() => fetch(event.request))
  );
});

async function saveNotifConfig(cfg) {
  try {
    const cache = await caches.open(NOTIF_META_CACHE);
    await cache.put(NOTIF_META_KEY, new Response(JSON.stringify(cfg || {}), {
      headers: { "Content-Type": "application/json" }
    }));
  } catch {}
}

async function loadNotifConfig() {
  try {
    const cache = await caches.open(NOTIF_META_CACHE);
    const res = await cache.match(NOTIF_META_KEY);
    if (!res) return null;
    return await res.json();
  } catch {
    return null;
  }
}

self.addEventListener("message", event => {
  const data = event.data || {};
  if (data.type === "SYNC_NOTIF_CONFIG" && data.config) {
    event.waitUntil(saveNotifConfig(data.config));
  } else if (data.type === "SHOW_TEACHER_NOTIF" && data.title) {
    event.waitUntil(
      self.registration.showNotification(data.title, {
        body: data.body || "You have a new comment from your teacher.",
        icon: data.icon || "./n5-app-icon.png",
        badge: data.icon || "./n5-app-icon.png",
        tag: data.tag || "teacher-comment",
        renotify: true,
        data: { url: data.url || "./index.html?openComments=1", msgId: data.msgId || "" }
      }).catch(() => {})
    );
  }
});

self.addEventListener("periodicsync", event => {
  if (event.tag !== "check-teacher-messages") return;
  event.waitUntil((async () => {
    const cfg = await loadNotifConfig();
    if (!cfg || !cfg.cloudBase || !cfg.pupilKey) return;
    try {
      const res = await fetch(`${cfg.cloudBase}/trackingRecords/${cfg.pupilKey}.json`, { cache: "no-store" });
      if (!res.ok) return;
      const rec = await res.json();
      const rawMsgs = rec && rec.teacherMessages;
      const list = Array.isArray(rawMsgs) ? rawMsgs : (rawMsgs && typeof rawMsgs === "object" ? Object.values(rawMsgs) : []);
      const readSet = new Set(Array.isArray(cfg.readIds) ? cfg.readIds : []);
      const notifiedSet = new Set(Array.isArray(cfg.notifiedIds) ? cfg.notifiedIds : []);
      const unread = list.filter(m => m && m.id && String(m.text || "").trim() && !readSet.has(m.id));
      try {
        if (self.navigator && typeof self.navigator.setAppBadge === "function") {
          if (unread.length > 0) await self.navigator.setAppBadge(unread.length);
          else if (typeof self.navigator.clearAppBadge === "function") await self.navigator.clearAppBadge();
        }
      } catch {}
      const fresh = unread.filter(m => !notifiedSet.has(m.id));
      if (fresh.length) {
        fresh.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        const newest = fresh[0];
        const body = fresh.length > 1
          ? `${newest.from || "Your Teacher"}: ${String(newest.text || "").slice(0, 120)} (+${fresh.length - 1} more)`
          : `${newest.from || "Your Teacher"}: ${String(newest.text || "").slice(0, 150)}`;
        await self.registration.showNotification(
          cfg.appTitle ? `💬 New Teacher Comment — ${cfg.appTitle}` : "💬 New Teacher Comment",
          {
            body,
            icon: cfg.iconUrl || "./n5-app-icon.png",
            badge: cfg.iconUrl || "./n5-app-icon.png",
            tag: `teacher-msg-${newest.id}`,
            renotify: true,
            data: { url: "./index.html?openComments=1", msgId: newest.id }
          }
        );
        fresh.forEach(m => notifiedSet.add(m.id));
        cfg.notifiedIds = Array.from(notifiedSet).slice(-200);
        await saveNotifConfig(cfg);
      }
    } catch {}
  })());
});

self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch {
    try { payload = { body: event.data ? event.data.text() : "" }; } catch {}
  }
  event.waitUntil(
    self.registration.showNotification(payload.title || "💬 New Teacher Comment — N5 Business", {
      body: payload.body || "Open the hub to read your teacher's comment.",
      icon: payload.icon || "./n5-app-icon.png",
      badge: payload.icon || "./n5-app-icon.png",
      tag: payload.tag || "teacher-comment-push",
      renotify: true,
      data: { url: payload.url || "./index.html?openComments=1", msgId: payload.msgId || "" }
    })
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./index.html?openComments=1";
  const msgId = (event.notification.data && event.notification.data.msgId) || "";
  event.waitUntil((async () => {
    const allClients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of allClients) {
      if (client.url && client.url.startsWith(self.location.origin)) {
        try {
          await client.focus();
          client.postMessage({ type: "OPEN_TEACHER_COMMENTS", msgId });
          return;
        } catch {}
      }
    }
    if (self.clients.openWindow) {
      await self.clients.openWindow(targetUrl);
    }
  })());
});
