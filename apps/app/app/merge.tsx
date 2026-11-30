import { useMemo, useState } from 'react';
import { Alert, FlatList, Image, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userQueries } from '@gitanimals/react-query';
import { mergePersonaLevel, type Persona } from '@gitanimals/api';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { personaImageUrl } from '../src/home/pickHomePets';
import { mergedLevel, type MergeSort, sortPersonas } from '../src/mypage/mergeLevel';
import { AppBar } from '../src/ui/AppBar';
import { BottomDim } from '../src/ui/BottomDim';
import { CanaryButton } from '../src/ui/CanaryButton';
import { PetCell } from '../src/ui/PetCell';
import { PixelSprite } from '../src/ui/pixel';
import { fitScale } from '../src/ui/pixel/scale';
import { sans } from '../src/ui/sans';

const BG = colors.gray['050'];
const GAP = 4;
const SLOT = 80;

// 피그마 943:38178: 비면 어두운 칸에 물음표, 차면 밝은 칸에 펫
function Slot({ type, level }: { type?: string; level?: number | string }) {
  return (
    <View className="items-center" style={{ gap: 8 }}>
      <View
        className="items-center justify-center overflow-hidden"
        style={{
          width: SLOT,
          height: SLOT,
          borderRadius: 12,
          borderWidth: 1.5,
          backgroundColor: type ? colors['white-alpha']['25'] : colors['white-alpha']['10'],
          borderColor: type ? colors['white-alpha']['50'] : colors['white-alpha']['10'],
        }}
      >
        {type ? (
          <PixelSprite key={type} source={personaImageUrl(type)} maxWidth={68} maxHeight={68} scale={fitScale} />
        ) : (
          <Image source={require('../assets/ui/question.png')} style={{ width: 24, height: 37.6 }} />
        )}
      </View>
      <Text style={[sans(15, 1.5, true), { color: type ? colors.white : colors['white-alpha']['50'] }]}>{`Level ${level ?? '?'}`}</Text>
    </View>
  );
}

function Chip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="flex-row items-center"
      style={{ gap: 1, paddingLeft: 12, paddingRight: 8, paddingVertical: 6, borderRadius: 6, backgroundColor: colors['white-alpha']['5'] }}
    >
      <Text style={[sans(12, 1.5), { color: colors['white-alpha']['50'] }]}>{label}</Text>
      <Image source={require('../assets/ui/chevron-down.png')} style={{ width: 16, height: 16 }} />
    </Pressable>
  );
}

const Operator = ({ icon }: { icon: number }) => (
  <View style={{ height: SLOT, justifyContent: 'center' }}>
    <Image source={icon} style={{ width: 16, height: 16 }} />
  </View>
);

// 피그마 943:38166 / 943:38247 Merge Persona Level
export default function Merge() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useQuery(userQueries.userOptions());
  const username = user.data?.username ?? '';
  const personas = useQuery({ ...userQueries.allPersonasOptions(username), enabled: !!username });
  const [materialId, setMaterialId] = useState<string | null>(null);
  // ponytail: 피그마의 Price 칩은 펫에 가격이 없어 레벨·등급으로 바꿨다
  const [sort, setSort] = useState<MergeSort>({ by: 'level', asc: true });

  const all = useMemo(() => personas.data?.personas ?? [], [personas.data]);
  const target = all.find((p) => p.id === id);
  const material = all.find((p) => p.id === materialId);
  const list = useMemo(() => sortPersonas(all.filter((p) => p.id !== id), sort), [all, id, sort]);
  const cell = (width - 32 - GAP * 3) / 4;

  const merge = useMutation({
    mutationFn: (m: Persona) => mergePersonaLevel({ increasePersonaId: id, deletePersonaId: m.id }),
    onSuccess: () => {
      setMaterialId(null);
      void queryClient.invalidateQueries({ queryKey: userQueries.allKey() });
    },
    onError: () => Alert.alert(t('mypage.mergeFail')),
  });

  return (
    <View className="flex-1" style={{ backgroundColor: BG, paddingTop: insets.top }}>
      <AppBar title={t('mypage.mergeTitle')} />
      <FlatList
        data={list}
        keyExtractor={(p) => p.id}
        numColumns={4}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 160, gap: GAP }}
        ListHeaderComponent={
          <View style={{ gap: 40, marginBottom: 16 - GAP }}>
            <Text style={[sans(15, 1.5), { color: colors['white-alpha']['50'] }]}>{t('mypage.mergeHint')}</Text>
            <View className="flex-row justify-center" style={{ gap: 8 }}>
              <Slot type={target?.type} level={target?.level} />
              <Operator icon={require('../assets/ui/plus.png')} />
              <Slot type={material?.type} level={material?.level} />
              <Operator icon={require('../assets/ui/equal.png')} />
              <Slot
                type={target && material ? target.type : undefined}
                level={target && material ? mergedLevel(target.level, material.level) : undefined}
              />
            </View>
            <View className="flex-row" style={{ gap: 4 }}>
              <Chip
                label={t(`mypage.${sort.by}`)}
                onPress={() => setSort((s) => ({ ...s, by: s.by === 'level' ? 'grade' : 'level' }))}
              />
              <Chip label={t(sort.asc ? 'mypage.asc' : 'mypage.desc')} onPress={() => setSort((s) => ({ ...s, asc: !s.asc }))} />
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <PetCell
            persona={item}
            size={cell}
            selected={item.id === materialId}
            onToggle={(pid) => setMaterialId((cur) => (cur === pid ? null : pid))}
          />
        )}
      />
      <BottomDim width={width} color={BG} />
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 8, paddingBottom: insets.bottom + 8 }}>
        <CanaryButton
          label={t('mypage.mergeAction')}
          className="h-10 px-4"
          disabled={!target || !material || merge.isPending}
          onPress={() => material && merge.mutate(material)}
        />
      </View>
    </View>
  );
}
