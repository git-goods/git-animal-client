import { memo, type ReactElement } from 'react';
import { FlatList, Pressable, Text, useWindowDimensions, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';
import type { Persona } from '@gitanimals/api';
import { personaImageUrl } from '../home/pickHomePets';
import { PixelSprite } from './pixel';
import { fitScale } from './pixel/scale';
import { sans } from './sans';

const BORDER = 1.5;
const GAP = 4;
const PADDING = 16;

type CellProps = {
  persona: Persona;
  selected: boolean;
  size: number;
  role: 'radio' | 'checkbox';
  showLevel: boolean;
  onPress: (id: string) => void;
};

// 피그마 banner-pet-select: 고르면 밝은 면 + 테두리, 아니면 어두운 면. 펫 PNG 전체를 칸 크기에 맞춘다
const PetCell = memo(function PetCell({ persona, selected, size, role, showLevel, onPress }: CellProps) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={role === 'radio' ? { selected } : { checked: selected }}
      accessibilityLabel={persona.type}
      onPress={() => onPress(persona.id)}
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: selected ? colors['white-alpha']['25'] : colors['white-alpha']['10'],
        borderWidth: BORDER,
        borderColor: selected ? colors['white-alpha']['50'] : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <PixelSprite source={personaImageUrl(persona.type)} maxWidth={size} maxHeight={size} scale={fitScale} />
      {showLevel && (
        <View style={{ position: 'absolute', right: 3 - BORDER, bottom: 3 - BORDER, backgroundColor: colors['black-alpha']['25'], borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 }}>
          <Text style={[sans(10, 1.5), { color: colors['white-alpha']['75'] }]}>{`Lv.${persona.level}`}</Text>
        </View>
      )}
    </Pressable>
  );
});

type Props = {
  personas: Persona[];
  columns: number;
  isSelected: (id: string) => boolean;
  onPress: (id: string) => void;
  role?: CellProps['role'];
  showLevel?: boolean;
  header: ReactElement;
  /** 머리와 첫 줄 사이 */
  headerGap: number;
  paddingTop?: number;
  paddingBottom: number;
};

// 화면 폭을 columns 칸으로 나눠 빈 공간 없이 채우는 펫 목록
export function PetGrid({ personas, columns, isSelected, onPress, role = 'checkbox', showLevel = false, header, headerGap, paddingTop = 0, paddingBottom }: Props) {
  const { width } = useWindowDimensions();
  const size = (width - PADDING * 2 - GAP * (columns - 1)) / columns;

  return (
    <FlatList
      data={personas}
      keyExtractor={(p) => p.id}
      numColumns={columns}
      // 칸마다 Skia Canvas 라 기본값(21)이면 수백 개가 떠서 화면 전환이 2초 넘게 걸린다
      windowSize={3}
      columnWrapperStyle={{ gap: GAP }}
      contentContainerStyle={{ paddingHorizontal: PADDING, paddingTop, paddingBottom, gap: GAP }}
      ListHeaderComponent={header}
      ListHeaderComponentStyle={{ marginBottom: headerGap - GAP }}
      renderItem={({ item }) => (
        <PetCell persona={item} size={size} selected={isSelected(item.id)} role={role} showLevel={showLevel} onPress={onPress} />
      )}
    />
  );
}
