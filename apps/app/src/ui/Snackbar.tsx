import { useEffect, useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { sans } from './sans';

const SHOW_MS = 3000;

let current: { message: string } | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

// 어느 화면에서든 부르면, 지금 떠 있는 <Snackbar /> 가 3초 보여 준다
export function showSnackbar(message: string) {
  current = { message };
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// 피그마 snackbar(943:30637): 흐린 흰 면 위 짧은 안내
export function Snackbar({ bottom }: { bottom: number }) {
  const shown = useSyncExternalStore(subscribe, () => current);

  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => {
      if (current === shown) {
        current = null;
        emit();
      }
    }, SHOW_MS);
    return () => clearTimeout(timer);
  }, [shown]);

  if (!shown) return null;
  return (
    <View pointerEvents="none" className="absolute inset-x-0 items-center" style={{ bottom }}>
      <View
        accessibilityRole="alert"
        style={{
          borderRadius: 6,
          overflow: 'hidden',
          paddingHorizontal: 20,
          paddingVertical: 12,
          backgroundColor: colors['white-alpha']['75'],
          boxShadow: 'inset 0px 5px 50px 4px rgba(78, 90, 122, 0.3)',
        }}
      >
        <BlurView intensity={20} className="absolute inset-0" />
        <Text style={[sans(14, 1.5), { color: colors.gray['050'] }]}>{shown.message}</Text>
      </View>
    </View>
  );
}
