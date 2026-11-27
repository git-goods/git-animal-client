import { Image, Pressable, ScrollView, Text, View, type ImageSourcePropType } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShopBackground } from '../../src/shop/ShopArt';
import { sans } from '../../src/ui/sans';
import { Snackbar } from '../../src/ui/Snackbar';
import { TAB_BAR_HEIGHT } from '../../src/ui/TabBar';

// 각 게임 카드의 보상 포인트. 설명 문구와 배지에 같이 쓴다
const POINT = { createQuiz: 5000, solveQuiz: 32000, matchingCard: 1000 } as const;

// 웹에서 가져온 문구는 i18next 보간 대신 [point] 자리표시를 쓴다
const fillPoint = (text: string, point: number) => text.replace('[point]', String(point));

// 피그마 943:29011 Game. 하늘·도시 배경은 상점과 같다
export default function Game() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // 퀴즈를 만들고 돌아오면 서버 메시지를 스낵바로 보여 준다
  const { notice } = useLocalSearchParams<{ notice?: string }>();

  return (
    <View className="flex-1">
      <ShopBackground />
      <ScrollView
        contentContainerStyle={{
          gap: 48,
          paddingHorizontal: 16,
          paddingTop: insets.top + 40,
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 40,
        }}
      >
        <View style={{ gap: 8 }}>
          <Text style={[sans(40, 1.2, true), { color: colors.white, textAlign: 'center' }]}>{t('tabs.game')}</Text>
          <Text style={[sans(18, 1.5), { color: colors['white-alpha']['90'], textAlign: 'center' }]}>
            {t('game.description')}
          </Text>
        </View>

        {/* ponytail: 퀴즈 풀기·짝맞추기는 아직 누를 곳이 없다. 화면이 붙을 때 onPress 를 단다 */}
        <View style={{ gap: 8 }}>
          <GameMenuCard
            icon={require('../../assets/game/create-quiz.png')}
            title={t('quiz.create-quiz-card-title')}
            description={fillPoint(t('quiz.create-quiz-card-description'), POINT.createQuiz)}
            badge={`${POINT.createQuiz}P`}
            onPress={() => router.push('/quiz-create')}
          />
          <GameMenuCard
            icon={require('../../assets/game/solve-quiz.png')}
            title={t('quiz.solve-quiz-card-title.not-started')}
            description={fillPoint(t('quiz.solve-quiz-card-description.not-started'), POINT.solveQuiz)}
            badge={fillPoint(t('quiz.solve-quiz-card-point.not-started'), POINT.solveQuiz)}
          />
          <GameMenuCard
            icon={require('../../assets/game/matching-card.png')}
            title={t('game.matching-card-title')}
            description={t('game.matching-card-description')}
            badge={`${POINT.matchingCard}P`}
          />
        </View>
      </ScrollView>
      <Snackbar message={notice} bottom={TAB_BAR_HEIGHT + insets.bottom + 16} />
    </View>
  );
}

function GameMenuCard({
  icon,
  title,
  description,
  badge,
  onPress,
}: {
  icon: ImageSourcePropType;
  title: string;
  description: string;
  badge: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={!onPress}
      onPress={onPress}
      className="flex-row items-center"
      style={{ gap: 12, paddingHorizontal: 24, paddingVertical: 20, borderRadius: 10, backgroundColor: colors['white-alpha']['25'] }}
    >
      <Image source={icon} style={{ width: 80, height: 80 }} />
      <View className="flex-1" style={{ gap: 4 }}>
        <Text style={[sans(18, 1.2, true), { color: colors.white }]}>{title}</Text>
        <Text style={[sans(14, 1.5), { color: colors['white-alpha']['50'] }]}>{description}</Text>
      </View>
      <View
        className="absolute"
        style={{ top: 8, right: 8, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: colors['black-alpha']['25'] }}
      >
        {/* 피그마 943:29796 brand-color-glacier. ui-tailwind 토큰에 없다 */}
        <Text style={[sans(10, 1.5), { color: '#96c0d6' }]}>{badge}</Text>
      </View>
    </Pressable>
  );
}
