import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Eyes } from './ui';

/** Brand tab icons, drawn with plain views (no SVG dependency): chunky 2.5px strokes, rounded ends. */
export function TabIcon({ name, color, on }: { name: string; color: string; on: boolean }) {
  if (name === 'pools') {
    // a stack of coins: what you put on the call
    return (
      <View style={{ width: 26, height: 24, justifyContent: 'center', alignItems: 'center' }}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ width: 20, height: 8, borderRadius: 4, borderWidth: 2.5, borderColor: color, backgroundColor: on && i === 0 ? color : 'transparent', marginTop: i ? -1.5 : 0, marginLeft: i === 1 ? 5 : 0 }} />
        ))}
      </View>
    );
  }
  if (name === 'feed') {
    // a phone with a play button: the clips
    return (
      <View style={{ width: 26, height: 24, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 18, height: 24, borderRadius: 5, borderWidth: 2.5, borderColor: color, backgroundColor: on ? color : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 0, height: 0, marginLeft: 2, borderTopWidth: 5, borderBottomWidth: 5, borderLeftWidth: 8, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: on ? '#0095B6' : color }} />
        </View>
      </View>
    );
  }
  if (name === 'me') {
    // the side-eye mark: that's you
    return <View style={{ height: 24, justifyContent: 'center' }}><Eyes size={28} glance={on} /></View>;
  }
  return <Ionicons name="people" size={24} color={color} />;
}
