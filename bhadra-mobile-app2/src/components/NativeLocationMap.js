import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const HYDERABAD = { latitude: 17.385, longitude: 78.4867 };

export default function NativeLocationMap({
  latitude,
  longitude,
  onChange,
  draggable = false,
  fixedLabel = false,
  compact = false,
}) {
  const map = useRef(null);
  const hasLocation =
    Number.isFinite(Number(latitude)) && latitude !== null && latitude !== '' &&
    Number.isFinite(Number(longitude)) && longitude !== null && longitude !== '';
  const coordinate = hasLocation
    ? { latitude: Number(latitude), longitude: Number(longitude) }
    : HYDERABAD;
  const latitudeDelta = fixedLabel ? 0.42 : 0.008;
  const longitudeDelta = fixedLabel ? 0.42 : 0.008;

  useEffect(() => {
    if (!hasLocation || !map.current) return;
    map.current.animateToRegion({
      ...coordinate,
      latitudeDelta,
      longitudeDelta,
    }, 350);
  }, [hasLocation, coordinate.latitude, coordinate.longitude, latitudeDelta, longitudeDelta]);

  return (
    <View style={{ height: compact ? 220 : 320, overflow: 'hidden', borderRadius: 14 }}>
      <MapView
        ref={map}
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={{ ...coordinate, latitudeDelta, longitudeDelta }}
        scrollEnabled
        zoomEnabled
        rotateEnabled={false}
        pitchEnabled={false}
        loadingEnabled
        onPress={(event) => {
          if (!draggable) return;
          const point = event.nativeEvent.coordinate;
          onChange?.(point.latitude, point.longitude);
        }}
      >
        {hasLocation && (
          <Marker
            coordinate={coordinate}
            draggable={draggable}
            pinColor={fixedLabel ? '#0D3D2A' : '#dc2626'}
            title={fixedLabel ? 'Apna Disposables · Bhadra Cottage Industries' : 'Exact delivery point'}
            onDragEnd={(event) => {
              const point = event.nativeEvent.coordinate;
              onChange?.(point.latitude, point.longitude);
            }}
          />
        )}
      </MapView>
    </View>
  );
}
