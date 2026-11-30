import { useCallback, useRef, useState } from 'react';
import { Alert, AppState, Image, Platform, Pressable, ScrollView, Text, View, type ImageSourcePropType } from 'react-native';
import { quizQueries } from '@gitanimals/react-query';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { useQuery } from '@tanstack/react-query';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fillPoint, solveCardState } from '../../src/game/quiz';
import { ShopBackground } from '../../src/shop/ShopArt';
import { Button } from '../../src/ui/Button';
import { Dialog } from '../../src/ui/Dialog';
import { sans } from '../../src/ui/sans';
import { Snackbar } from '../../src/ui/Snackbar';
import { TAB_BAR_HEIGHT } from '../../src/ui/TabBar';

// 각 게임 카드의 보상 포인트. 설명 문구와 배지에 같이 쓴다
const POINT = { createQuiz: 5000, solveQuiz: 32000, matchingCard: 1000 } as const;

// 피그마 943:29011 Game. 하늘·도시 배경은 상점과 같다
export default function Game() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const today = useQuery(quizQueries.getQuizTodayOptions());
  const { refetch } = today;
  // 퀴즈를 풀고 돌아왔거나 날이 바뀌었을 수 있다
  useFocusEffect(
    useCallback(() => {
      void refetch();
      const sub = AppState.addEventListener('change', (state) => {
        if (state === 'active') void refetch();
      });
      return () => sub.remove();
    }, [refetch]),
  );

  const solve = solveCardState(today.data);
  const solvePoint = solve === 'done' ? (today.data?.prize ?? 0) : POINT.solveQuiz;
  const pressSolve = async () => {
    if (today.data) return setConfirming(true);
    if (today.isFetching) return;
    const { data } = await refetch();
    if (!data) Alert.alert(t('common.load_failed'));
    else if (solveCardState(data) === 'not-started') setConfirming(true);
  };
  const opening = useRef(false);
  const openSolve = () => {
    if (!opening.current) return;
    opening.current = false;
    const { contextId, result, prize } = today.data ?? {};
    // 정답을 맞힌 뒤 나간 판은 정답 화면부터 이어 간다
    router.push({ pathname: '/quiz-solve', params: contextId ? { contextId, ...(result === 'SUCCESS' && { prize: String(prize) }) } : {} });
  };
  const startSolve = () => {
    opening.current = true;
    setConfirming(false);
    // iOS 는 앞 Modal 이 닫히는 중에 다음 Modal 을 못 띄운다. onDismiss 는 iOS 에만 온다
    if (Platform.OS !== 'ios') openSolve();
  };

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

        {/* ponytail: 짝맞추기는 아직 누를 곳이 없다. 화면이 붙을 때 onPress 를 단다 */}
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
            title={t(`quiz.solve-quiz-card-title.${solve}`)}
            description={fillPoint(t(`quiz.solve-quiz-card-description.${solve}`), solvePoint)}
            badge={fillPoint(t(`quiz.solve-quiz-card-point.${solve}`), solvePoint)}
            dimmed={solve !== 'not-started'}
            onPress={solve === 'not-started' ? () => void pressSolve() : undefined}
          />
          <GameMenuCard
            icon={require('../../assets/game/matching-card.png')}
            title={t('game.matching-card-title')}
            description={t('game.matching-card-description')}
            badge={`${POINT.matchingCard}P`}
          />
        </View>
      </ScrollView>
      <Snackbar bottom={TAB_BAR_HEIGHT + insets.bottom + 16} />
      {/* 피그마 943:31661 */}
      <Dialog visible={confirming} gap={20} onRequestClose={() => setConfirming(false)} onDismiss={openSolve}>
        <Text style={[sans(20, 1.2), { color: colors['white-alpha']['90'] }]}>{t('quiz.solve-todays-quiz')}</Text>
        <View className="flex-row" style={{ gap: 8 }}>
          <Button variant="secondary" size="small" fill label={t('quiz.cancel')} onPress={() => setConfirming(false)} />
          <Button size="small" fill label={t('quiz.yes')} onPress={startSolve} />
        </View>
      </Dialog>
    </View>
  );
}

function GameMenuCard({
  icon,
  title,
  description,
  badge,
  dimmed = false,
  onPress,
}: {
  icon: ImageSourcePropType;
  title: string;
  description: string;
  badge: string;
  dimmed?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      className="flex-row items-center"
      style={{ gap: 12, paddingHorizontal: 24, paddingVertical: 20, borderRadius: 10, backgroundColor: colors['white-alpha']['25'] }}
    >
      <Image source={icon} style={{ width: 80, height: 80, opacity: dimmed ? 0.4 : 1 }} />
      <View className="flex-1" style={{ gap: 4, opacity: dimmed ? 0.4 : 1 }}>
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
