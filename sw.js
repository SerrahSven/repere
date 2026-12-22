/* Service worker de Repère : garde les fichiers de l'application pour l'ouvrir sans réseau.
 * Il ne stocke aucune donnée saisie (les relevés restent dans le stockage local du navigateur).
 *
 * L'adresse web peut héberger d'autres sites : il ne répond que pour le dossier de Repère et
 * n'efface que ses propres caches (ceux dont le nom commence par « repere- »). */
'use strict';

const CACHE = 'repere-fdaad46dc737';
const ROOT = '/repere/';
const FILES = ["/repere/_expo/static/js/web/%5Bid%5D-23a1b71b4559bda6eb562685b48a2c21.js","/repere/_expo/static/js/web/__common-5cd2e96a3c427490e34f6aaae8a1a689.js","/repere/_expo/static/js/web/__expo-metro-runtime-a75cbb0a3bb0b930e7b6db73a09a7b53.js","/repere/_expo/static/js/web/_layout-a9b7bf1e69cb44bd4d44086e80150f8b.js","/repere/_expo/static/js/web/_layout-ab4b9b630b3aae25f52a413c74d6cce5.js","/repere/_expo/static/js/web/check-in-f11a9117532835ea56faf69e37c5df49.js","/repere/_expo/static/js/web/confidentialite-cc01a3c41e4da1e5716e43a5397d43e2.js","/repere/_expo/static/js/web/courbes-91c2f2f2df1ac198c545aa884c0380fb.js","/repere/_expo/static/js/web/entry-70b255740fed7839482f90c332940079.js","/repere/_expo/static/js/web/exercices-91012b618d6d4d2b4f85eadcab9de0de.js","/repere/_expo/static/js/web/index-b344e3c94dec75871340a71e3819b0b8.js","/repere/_expo/static/js/web/onboarding-ee0f5a320b981f1689e19b6d6ca235c8.js","/repere/_expo/static/js/web/reglages-b5664ff6fe661166fd918b70d763fdaf.js","/repere/assets/node_modules/%40expo-google-fonts/material-symbols/400Regular/MaterialSymbols_400Regular.57df64aad91e951e770d006dcdcc701a.ttf","/repere/assets/node_modules/expo-router/assets/arrow_down.017bc6ba3fc25503e5eb5e53826d48a8.png","/repere/assets/node_modules/expo-router/assets/error.d1ea1496f9057eb392d5bbf3732a61b7.png","/repere/assets/node_modules/expo-router/assets/file.19eeb73b9593a38f8e9f418337fc7d10.png","/repere/assets/node_modules/expo-router/assets/forward.d8b800c443b8972542883e0b9de2bdc6.png","/repere/assets/node_modules/expo-router/assets/pkg.ab19f4cbc543357183a20571f68380a3.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55%402x.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55%403x.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55%404x.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7%402x.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7%403x.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7%404x.png","/repere/assets/node_modules/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png","/repere/assets/node_modules/expo-router/assets/sitemap.412dd9275b6b48ad28f5e3d81bb1f626.png","/repere/assets/node_modules/expo-router/assets/unmatched.20e71bdf79e3a97bf55fd9e164041578.png","/repere/confidentialite.html","/repere/favicon.ico","/repere/index.html","/repere/manifest.webmanifest","/repere/metadata.json","/repere/pwa/apple-touch-icon.png","/repere/pwa/icon-192.png","/repere/pwa/icon-512.png","/repere/pwa/maskable-512.png"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((name) => name.startsWith('repere-') && name !== CACHE).map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(ROOT)) return;

  // Une page : le réseau d'abord, pour recevoir les mises à jour ; la page gardée si l'on est hors ligne.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.open(CACHE).then((cache) => cache.match(`${ROOT}index.html`))),
    );
    return;
  }

  // Le reste : la copie gardée d'abord (les noms des fichiers construits changent avec leur contenu).
  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(request).then((kept) => kept || fetch(request))),
  );
});
