import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { OSM_TILE_URL } from '@/config';

export interface MapMarker {
  lat: number;
  lng: number;
  label: string;
  /** 1-based position shown inside the pin (optional). */
  order?: number;
  kind: 'start' | 'end' | 'stop';
}

function buildHtml(markers: MapMarker[], route: [number, number][]): string {
  const markersJson = JSON.stringify(markers);
  const routeJson = JSON.stringify(route);
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>html,body,#map{height:100%;margin:0;padding:0;background:#e8e8e8}</style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    var markers = ${markersJson};
    var route = ${routeJson};
    var map = L.map('map', { zoomControl: true });
    L.tileLayer('${OSM_TILE_URL}', { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(map);
    var pts = [];
    markers.forEach(function (m) {
      var color = m.kind === 'start' ? '#30A46C' : (m.kind === 'end' ? '#E5484D' : '#208AEF');
      var label = (m.order != null ? m.order : '');
      var html = '<div style="background:' + color + ';color:#fff;border-radius:50%;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-weight:700;border:2px solid #fff;box-shadow:0 0 4px rgba(0,0,0,.4)">' + label + '</div>';
      var icon = L.divIcon({ html: html, className: '', iconSize: [28, 28], iconAnchor: [14, 14] });
      L.marker([m.lat, m.lng], { icon: icon }).addTo(map).bindPopup(m.label);
      pts.push([m.lat, m.lng]);
    });
    if (route && route.length) {
      L.polyline(route, { color: '#208AEF', weight: 4, opacity: 0.85 }).addTo(map);
    }
    if (pts.length === 1) {
      map.setView(pts[0], 15);
    } else if (pts.length > 1) {
      map.fitBounds(L.latLngBounds(pts).pad(0.2));
    } else {
      map.setView([3.139, 101.6869], 11);
    }
  </script>
</body>
</html>`;
}

export function MapView({ markers, route }: { markers: MapMarker[]; route: [number, number][] }) {
  const html = React.useMemo(() => buildHtml(markers, route), [markers, route]);
  return (
    <View style={styles.container}>
      <WebView
        key={html.length + ':' + markers.length + ':' + route.length}
        originWhitelist={['*']}
        source={{ html }}
        style={styles.web}
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  web: { flex: 1, backgroundColor: 'transparent' },
});
