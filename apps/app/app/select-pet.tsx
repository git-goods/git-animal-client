import { useCallback, useMemo, useState } from 'react';
import { useWindowDimensions, FlatList, Image, Text, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { userQueries } from '@gitanimals/react-query';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { homePetsKey, homePetsOptions, saveHomePets } from '../src/home/homePetSelection';
import { PetStage } from '../src/home/PetStage';
import { HOME_PET_MAX, pickHomePets } from '../src/home/pickHomePets';
import { toggleSelection } from '../src/home/toggleSelection';
import { AppBar } from '../src/ui/AppBar';
import { BottomDim } from '../src/ui/BottomDim';
import { CanaryButton } from '../src/ui/CanaryButton';
import { PetCell } from '../src/ui/PetCell';
import { sans } from '../src/ui/sans';

const PREVIEW_HEIGHT = 220;
const GAP = 4;
const BG = colors.gray['050'];

export default function SelectPet() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const user = useQuery(userQueries.userOptions());
  const username = user.data?.username ?? '';
  const personas = useQuery({ ...userQueries.allPersonasOptions(username), enabled: !!username });
  const stored = useQuery(homePetsOptions(username));

  const all = useMemo(
    () => [...(personas.data?.personas ?? [])].sort((a, b) => Number(b.level) - Number(a.level)),
    [personas.data],
  );
  const initial = useMemo(() => pickHomePets(all, stored.data ?? null).map((p) => p.id), [all, stored.data]);
  const [picked, setPicked] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const current = picked ?? initial;
  const selected = useMemo(() => new Set(current), [current]);
  const preview = useMemo(() => all.filter((p) => selected.has(p.id)), [all, selected]);
  const toggle = useCallback(
    (id: string) => setPicked((prev) => toggleSelection(prev ?? initial, id, HOME_PET_MAX)),
    [initial],
  );
  const changed = picked !== null && (picked.length !== initial.length || picked.some((id) => !initial.includes(id)));

  const save = async () => {
    setSaving(true);
    try {
      await saveHomePets(username, current);
      queryClient.setQueryData(homePetsKey(username), current);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const { width } = useWindowDimensions();
  const cell = (width - 32 - GAP * 3) / 4;

  return (
    <View className="flex-1" style={{ backgroundColor: BG, paddingTop: insets.top }}>
      <AppBar title={t('selectPet.title')} />
      <FlatList
        data={all}
        keyExtractor={(p) => p.id}
        numColumns={4}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 160, gap: GAP }}
        ListHeaderComponent={
          <View style={{ gap: 24, marginBottom: 12 - GAP }}>
            <View style={{ gap: 12 }}>
              <Text style={[sans(15, 1.5, true), { color: colors.white }]}>{t('selectPet.preview')}</Text>
              <View style={{ height: PREVIEW_HEIGHT, borderRadius: 8, overflow: 'hidden' }}>
                <Image source={require('../assets/home/preview-bg.png')} style={{ position: 'absolute', width: '100%', height: '100%' }} />
                <PetStage personas={preview} fieldTop={0} fieldBottom={1} />
              </View>
            </View>
            <View className="flex-row items-start justify-between">
              <Text style={[sans(15, 1.5), { color: colors['white-alpha']['50'] }]}>{t('selectPet.hint')}</Text>
              <Text style={sans(15, 1.5)}>
                <Text style={{ color: colors['white-alpha']['90'] }}>{current.length}</Text>
                <Text style={{ color: colors['white-alpha']['50'] }}>{`/${HOME_PET_MAX}`}</Text>
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <PetCell persona={item} size={cell} selected={selected.has(item.id)} onToggle={toggle} />
        )}
      />
      <BottomDim width={width} color={BG} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 8, paddingBottom: insets.bottom + 8 }}>
        <CanaryButton label={t('selectPet.save')} className="h-10 px-4" disabled={!changed || saving} onPress={() => void save()} />
      </View>
    </View>
  );
}
