import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Image, type ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { answerQuiz, createQuizContext, getQuiz, getRoundResult, stopQuizContext, type CreateQuizContextRequest, type GetQuizResponse } from '@gitanimals/api';
import { quizQueries, userQueries } from '@gitanimals/react-query';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { Canvas, LinearGradient, Path, Rect, vec } from '@shopify/react-native-skia';
import { useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fillPoint, quizTimer, quizLocale } from '../src/game/quiz';
import { ShopBackground } from '../src/shop/ShopArt';
import { Button } from '../src/ui/Button';
import { Dialog } from '../src/ui/Dialog';
import { sans } from '../src/ui/sans';
import { showSnackbar } from '../src/ui/Snackbar';

type Category = CreateQuizContextRequest['category'];
type Answer = 'YES' | 'NO';
type Outcome = { result: 'SUCCESS' | 'FAIL' | 'DONE'; prize: number };

const CATEGORIES: { label: string; value: Category }[] = [
  { label: 'Frontend', value: 'FRONTEND' },
  { label: 'Backend', value: 'BACKEND' },
];
const LEVEL_KEY = { EASY: 'quiz.easy', MEDIUM: 'quiz.medium', DIFFICULT: 'quiz.difficult' } as const;
// 피그마 943:32724 bottom 높이에서 홈 인디케이터 34 를 뺀 값
const BOTTOM_HEIGHT = 194;
// 피그마 943:32985·32988 의 O·X 글자
const MARK = {
  YES: 'M41.8606 18.48H44.1406V41.4H41.8606V43.84H39.6606V45.96H37.6206V47.92H22.4206V45.96H20.3806V43.84H18.1806V41.4H15.9006V18.48H18.1806V16.04H20.3806V13.88H22.4206V11.96H37.6206V13.88H39.6606V16.04H41.8606V18.48ZM27.2206 22.4H25.1406V37.48H27.2206V39.64H32.8206V37.48H34.9006V22.4H32.8206V20.2H27.2206V22.4Z',
  NO: 'M38.4739 30.84H40.3539V33.28H42.2739V35.8H44.2739V38.44H46.2339V46.08H44.2739V47.92H38.3539V46.08H36.3939V43.24H34.5539V40.52H32.5939V37.92H30.3939V40.52H28.4339V43.24H26.5939V46.08H24.6339V47.92H18.7139V46.08H16.7539V38.44H18.7139V35.8H20.7139V33.28H22.6339V30.84H24.4739V29H22.6339V26.56H20.7139V24.04H18.7139V21.44H16.7539V13.8H18.7139V11.96H24.6339V13.8H26.5939V16.6H28.4339V19.32H30.3939V21.96H32.5939V19.32H34.5539V16.6H36.3939V13.8H38.3539V11.96H44.2739V13.8H46.2339V21.44H44.2739V24.04H42.2739V26.56H40.3539V29H38.4739V30.84Z',
};

// 피그마 943:32669 → 32717 → 32747·32912·32812
export default function QuizSolve() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ contextId?: string; prize?: string }>();
  const locale = quizLocale(i18n.language);

  const contextId = useRef(params.contextId ?? '');
  const [category, setCategory] = useState<Category>('FRONTEND');
  const [fixed, setFixed] = useState(!!params.contextId);
  const [quiz, setQuiz] = useState<{ data: GetQuizResponse; deadline: number; startedAt: number } | null>(null);
  const [picked, setPicked] = useState<Answer | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(params.prize ? { result: 'SUCCESS', prize: Number(params.prize) } : null);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);

  const started = quiz !== null || !!params.prize;
  const blockBack = started || busy;

  // 문제를 연 뒤 나가면 그날 기회를 잃으므로 뒤로가기를 막는다
  useEffect(() => {
    if (!blockBack) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [blockBack]);

  const run = async (fn: () => Promise<void>) => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    try {
      await fn();
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };

  const request = () => ({ contextId: contextId.current, locale }) as const;
  const alertFailed = () => Alert.alert(t('common.load_failed'));

  const leave = () => {
    // 예전 상태로 카드가 다시 눌리지 않게 버린다
    void queryClient.resetQueries({ queryKey: quizQueries.getQuizToday() });
    setOutcome(null);
    router.back();
  };

  // getQuiz 는 부르는 순간 다음 문제의 제한 시간이 시작되고 다시 부르면 거절돼, React Query 로 재조회하지 않는다
  const openQuiz = async () => {
    const data = await getQuiz(request());
    setPicked(null);
    setOutcome(null);
    setQuiz({ data, ...quizTimer(data.round.timeoutAt) });
  };

  const start = () =>
    run(async () => {
      try {
        if (!contextId.current) {
          contextId.current = (await createQuizContext({ category, locale })).contextId;
          setFixed(true);
        }
        await openQuiz();
      } catch {
        alertFailed();
        // 응답만 잃고 문제는 열렸으면 다시 열 수 없다
        const last = contextId.current ? await getRoundResult(request()).catch(() => null) : null;
        if (last && last.result !== 'NOT_STARTED') leave();
      }
    });

  const submit = (answer: Answer) =>
    run(async () => {
      setPicked(answer);
      // 응답만 잃었을 수 있어 성패는 결과 조회로 판단한다
      await answerQuiz({ ...request(), answer }).catch(() => {});
      try {
        const { result, prize } = await getRoundResult(request());
        if (result !== 'SUCCESS' && result !== 'FAIL' && result !== 'DONE') throw new Error(result);
        setOutcome({ result, prize });
      } catch {
        setPicked(null);
        alertFailed();
      }
    });

  const timeout = () =>
    run(async () => {
      const last = await getRoundResult(request()).catch(() => null);
      const passed = last?.result === 'SUCCESS' || last?.result === 'DONE';
      setOutcome(passed ? { result: last.result as Outcome['result'], prize: last.prize } : { result: 'FAIL', prize: 0 });
    });

  const next = () =>
    run(async () => {
      try {
        await openQuiz();
      } catch {
        // 홈에서 이어 풀 수 있는 판인지 다시 조회한다
        alertFailed();
        leave();
      }
    });

  const finish = (prize: number) => {
    void queryClient.invalidateQueries({ queryKey: userQueries.userKey() });
    showSnackbar(fillPoint(t('quiz.quiz-finished'), prize));
    leave();
  };

  const stop = (prize: number) =>
    run(async () => {
      const stopped = await stopQuizContext(request()).then(
        () => true,
        () => false,
      );
      const last = stopped ? null : await getRoundResult(request()).catch(() => null);
      if (stopped || last?.result === 'DONE') return finish(prize);
      alertFailed();
      leave();
    });

  return (
    <View className="flex-1" style={{ backgroundColor: colors.gray['050'] }}>
      <Stack.Screen options={{ gestureEnabled: !blockBack }} />
      {started ? <ShopBackground skyline={false} /> : null}
      {quiz ? (
        <Problem quiz={quiz.data}>
          <TimerBar startedAt={quiz.startedAt} deadline={quiz.deadline} paused={busy || outcome !== null} onTimeout={timeout} />
          <View className="flex-row" style={{ gap: 8, padding: 16 }}>
            {(['YES', 'NO'] as const).map((value) => (
              <AnswerButton key={value} value={value} on={picked === value} disabled={busy || outcome !== null} onPress={() => void submit(value)} />
            ))}
          </View>
        </Problem>
      ) : null}
      {/* 서버가 판을 만들 때 분야를 고정하고 알려 주지 않아, 이어 푸는 판은 분야를 모른다 */}
      {started ? null : <CategoryStep value={params.contextId ? null : category} onChange={setCategory} locked={busy || fixed} busy={busy} onStart={() => void start()} />}

      <Dialog visible={outcome !== null} gap={16}>
        {outcome?.result === 'SUCCESS' ? (
          <>
            <Result title={t('quiz.correct-dialog.title')} description={t('quiz.correct-dialog.description')} image={require('../assets/game/quiz-correct.png')} />
            <View style={{ gap: 8 }}>
              <FullButton label={t('quiz.correct-dialog.challenge-button')} disabled={busy} onPress={() => void next()} />
              <FullButton secondary label={fillPoint(t('quiz.correct-dialog.stop-button'), outcome.prize)} disabled={busy} onPress={() => void stop(outcome.prize)} />
            </View>
          </>
        ) : null}
        {outcome?.result === 'FAIL' ? (
          <>
            <Result title={t('quiz.fail-dialog.title')} description={t('quiz.fail-dialog.description')} image={require('../assets/game/quiz-fail.png')} />
            <FullButton secondary label={t('quiz.fail-dialog.close-button')} onPress={leave} />
          </>
        ) : null}
        {outcome?.result === 'DONE' ? (
          <>
            <Result
              title={t('quiz.complete-dialog.title')}
              description={fillPoint(t('quiz.complete-dialog.description'), outcome.prize)}
              image={require('../assets/game/quiz-complete.png')}
              size={{ width: 204, height: 184 }}
            />
            <FullButton secondary label={t('quiz.complete-dialog.close-button')} onPress={() => finish(outcome.prize)} />
          </>
        ) : null}
      </Dialog>
    </View>
  );
}

function CategoryStep({ value, onChange, locked, busy, onStart }: { value: Category | null; onChange: (v: Category) => void; locked: boolean; busy: boolean; onStart: () => void }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View className="flex-1 justify-center" style={{ gap: 60, paddingHorizontal: 16 }}>
        <View style={{ gap: 8 }}>
          <Text style={[sans(40, 1.2, true), { color: colors.white, textAlign: 'center' }]}>{t('quiz.category')}</Text>
          <Text style={[sans(18, 1.5), { color: colors['white-alpha']['90'], textAlign: 'center' }]}>{t('quiz.category-description')}</Text>
        </View>
        <View className="flex-row" style={{ gap: 8 }}>
          {CATEGORIES.map((c) => {
            const on = c.value === value;
            return (
              <Pressable
                key={c.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: on, disabled: locked }}
                disabled={locked}
                onPress={() => onChange(c.value)}
                className="flex-1 items-center justify-center"
                style={{
                  height: 214,
                  gap: 12,
                  borderRadius: 10,
                  backgroundColor: on ? colors['white-alpha']['25'] : colors['white-alpha']['10'],
                  borderWidth: on ? 1 : 0,
                  borderColor: colors['white-alpha']['50'],
                }}
              >
                <Image
                  source={on ? require('../assets/game/quiz-cursor-on.png') : require('../assets/game/quiz-cursor-off.png')}
                  style={{ width: 60, height: 60 }}
                />
                <Text style={[sans(18, 1.2, true), { color: on ? colors.white : colors['white-alpha']['25'] }]}>{c.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
        <Button size="floating" label={t('quiz.start')} disabled={busy} onPress={onStart} />
      </View>
    </View>
  );
}

function Problem({ quiz, children }: { quiz: GetQuizResponse; children: React.ReactNode }) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const bottom = BOTTOM_HEIGHT + insets.bottom;
  return (
    <>
      <View className="flex-1" style={{ paddingTop: insets.top + 40, paddingHorizontal: 16 }}>
        <Text style={[sans(40, 1.2, true), { color: colors.white }]}>{`Quiz ${quiz.round.current}/${quiz.round.total}`}</Text>
        <View className="self-start" style={{ marginTop: 24, marginBottom: 12, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: colors['white-alpha']['10'] }}>
          <Text style={[sans(12, 1.5), { color: colors['white-alpha']['50'] }]}>{`${t(LEVEL_KEY[quiz.level])} ${t('quiz.level')}`}</Text>
        </View>
        <ScrollView key={quiz.round.current} contentContainerStyle={{ paddingBottom: bottom }}>
          <Text style={[sans(16, 1.5), { color: colors['white-alpha']['75'] }]}>{quiz.problem}</Text>
        </ScrollView>
      </View>
      <View className="absolute inset-x-0 bottom-0 justify-end" style={{ height: bottom, paddingBottom: insets.bottom }}>
        {/* 피그마 943:32725 dim */}
        <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={width} height={bottom}>
            <LinearGradient start={vec(0, 0)} end={vec(0, bottom)} colors={['rgba(0, 116, 187, 0)', '#0074bb']} positions={[0, 0.13596]} />
          </Rect>
        </Canvas>
        <Text style={[sans(15, 1.5, true), { color: colors.white, textAlign: 'center', marginBottom: 12 }]}>{t('quiz.timer-mention')}</Text>
        {children}
      </View>
    </>
  );
}

function TimerBar({ startedAt, deadline, paused, onTimeout }: { startedAt: number; deadline: number; paused: boolean; onTimeout: () => void }) {
  const [now, setNow] = useState(startedAt);
  const fire = useRef(onTimeout);
  useEffect(() => {
    fire.current = onTimeout;
  });

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= deadline) {
        clearInterval(timer);
        fire.current();
      }
    }, 100);
    return () => clearInterval(timer);
  }, [paused, deadline]);

  const ratio = Math.min(Math.max((now - startedAt) / (deadline - startedAt), 0), 1);
  return (
    <View style={{ height: 4, marginHorizontal: 16, marginBottom: 8, borderRadius: 6, overflow: 'hidden', backgroundColor: colors['white-alpha']['25'] }}>
      <View style={{ height: 4, width: `${ratio * 100}%`, borderRadius: 6, backgroundColor: colors['white-alpha']['75'] }} />
    </View>
  );
}

function AnswerButton({ value, on, disabled, onPress }: { value: Answer; on: boolean; disabled: boolean; onPress: () => void }) {
  const [width, setWidth] = useState(0);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value === 'YES' ? 'O' : 'X'}
      accessibilityState={{ selected: on, disabled }}
      disabled={disabled}
      onPress={onPress}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      className="flex-1 overflow-hidden"
      style={{ height: 76, borderRadius: 10, backgroundColor: on ? undefined : colors['white-alpha']['25'] }}
    >
      {on ? (
        <Canvas pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Rect x={0} y={0} width={width} height={76}>
            {/* 피그마 943:32764, 167.5×76 에서 153.67deg */}
            <LinearGradient
              start={vec(width / 2 - 31.6, -25.8)}
              end={vec(width / 2 + 31.6, 101.8)}
              colors={['rgba(255, 253, 201, 0.8)', 'rgba(150, 230, 216, 0.8)', 'rgba(125, 171, 241, 0.8)']}
              positions={[0.02192, 0.49239, 0.98207]}
            />
          </Rect>
        </Canvas>
      ) : null}
      {/* 잰 폭으로 자리를 잡으면 첫 화면에서 글자가 왼쪽에 잘려 남을 때가 있다 */}
      <Canvas pointerEvents="none" style={{ width: 60, height: 76, alignSelf: 'center' }}>
        <Path path={MARK[value]} color={on ? colors.white : colors['white-alpha']['25']} transform={[{ translateY: 8 }]} />
      </Canvas>
      {on ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 10, borderWidth: 3, borderColor: colors['white-alpha']['75'] }]} /> : null}
    </Pressable>
  );
}

function Result({ title, description, image, size = { width: 160, height: 160 } }: { title: string; description: string; image: ImageSourcePropType; size?: { width: number; height: number } }) {
  return (
    <>
      <View style={{ gap: 12 }}>
        <Text style={[sans(24, 1.2, true), { color: colors['white-alpha']['90'], textAlign: 'center' }]}>{title}</Text>
        <Text style={[sans(16, 1.5), { color: colors['white-alpha']['75'], textAlign: 'center' }]}>{description}</Text>
      </View>
      <Image source={image} style={[size, { alignSelf: 'center' }]} />
    </>
  );
}

// Button 의 medium 은 글자 폭이라, 줄에 넣어 가로를 채운다
function FullButton({ secondary = false, ...props }: { label: string; onPress: () => void; disabled?: boolean; secondary?: boolean }) {
  return (
    <View className="flex-row">
      <Button variant={secondary ? 'secondary' : 'primary'} fill {...props} />
    </View>
  );
}
