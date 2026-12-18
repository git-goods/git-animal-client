import { Alert } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { answerQuiz, createQuizContext, getQuiz, getRoundResult, stopQuizContext } from '@gitanimals/api';
import QuizSolve from '../../../app/quiz-solve';
import i18n from '../../i18n';
import { Snackbar } from '../../ui/Snackbar';

const mockBack = jest.fn();
let mockParams: Record<string, string> = {};
jest.mock('@gitanimals/api', () => ({ answerQuiz: jest.fn(), createQuizContext: jest.fn(), getQuiz: jest.fn(), getRoundResult: jest.fn(), stopQuizContext: jest.fn() }));
jest.mock('@gitanimals/react-query', () => ({ userQueries: { userKey: () => ['user'] }, quizQueries: { getQuizToday: () => ['quiz', 'today'] } }));
const mockReset = jest.fn();
jest.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: jest.fn(), resetQueries: mockReset }) }));
jest.mock('expo-router', () => ({ Stack: { Screen: () => null }, useRouter: () => ({ back: mockBack }), useLocalSearchParams: () => mockParams }));
jest.mock('expo-blur', () => ({ BlurView: () => null }));
jest.mock('@shopify/react-native-skia', () => ({ Canvas: () => null, LinearGradient: () => null, Path: () => null, Rect: () => null, vec: () => ({}) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('../../shop/ShopArt', () => ({ ShopBackground: () => null }));

const api = { answer: answerQuiz as jest.Mock, create: createQuizContext as jest.Mock, quiz: getQuiz as jest.Mock, result: getRoundResult as jest.Mock, stop: stopQuizContext as jest.Mock };
const T = (key: string) => i18n.t(key as never) as string;
const quiz = (current: number) => ({
  round: { total: 5, current, timeoutAt: new Date(Date.now() + 10_000).toISOString().slice(0, 19).replace('T', ' ') },
  level: 'EASY',
  category: 'FRONTEND',
  problem: `문제 ${current}`,
  prize: 0,
  status: 'SOLVING',
});

const open = async () => {
  await render(
    <>
      <QuizSolve />
      <Snackbar bottom={0} />
    </>,
  );
};
const begin = async () => {
  await open();
  await fireEvent.press(screen.getByText('Backend'));
  await fireEvent.press(screen.getByText(T('quiz.start')));
};
const pressO = () => fireEvent.press(screen.getByLabelText('O'));

beforeEach(() => {
  jest.resetAllMocks();
  jest.useFakeTimers();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockParams = {};
  api.create.mockResolvedValue({ contextId: '7' });
  api.quiz.mockImplementation(async () => quiz(1));
  api.answer.mockResolvedValue('');
  api.result.mockResolvedValue({ result: 'NOT_STARTED', prize: 0 });
  api.stop.mockResolvedValue(undefined);
});
afterEach(() => jest.useRealTimers());

test('고른 분야로 시작하고, 정답이면 다음 문제로 간다', async () => {
  await begin();
  expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ category: 'BACKEND' }));
  expect(screen.getByText('Quiz 1/5')).toBeTruthy();
  api.result.mockResolvedValue({ result: 'SUCCESS', prize: 2000 });
  await pressO();
  expect(api.answer).toHaveBeenCalledWith(expect.objectContaining({ contextId: '7', answer: 'YES' }));
  api.quiz.mockImplementation(async () => quiz(2));
  await fireEvent.press(screen.getByText(T('quiz.correct-dialog.challenge-button')));
  expect(screen.getByText('Quiz 2/5')).toBeTruthy();
  expect(screen.queryByText(T('quiz.correct-dialog.title'))).toBeNull();
});

test('중단은 서버가 DONE 일 때만 받았다고 알리고 나간다', async () => {
  await begin();
  api.result.mockResolvedValue({ result: 'SUCCESS', prize: 2000 });
  await pressO();
  api.stop.mockRejectedValue(new Error('network'));
  await fireEvent.press(screen.getByText(/2000P/));
  expect(Alert.alert).toHaveBeenCalled();
  expect(screen.queryByText(/2000P/)).toBeNull();
  expect(mockBack).toHaveBeenCalledTimes(1);
});

test('중단에 성공하면 스낵바로 알린다', async () => {
  await begin();
  api.result.mockResolvedValue({ result: 'SUCCESS', prize: 2000 });
  await pressO();
  api.result.mockResolvedValue({ result: 'DONE', prize: 2000 });
  await fireEvent.press(screen.getByText(/2000P/));
  expect(screen.getByText(/2000P/)).toBeTruthy();
  expect(Alert.alert).not.toHaveBeenCalled();
  expect(mockBack).toHaveBeenCalledTimes(1);
});

test('답 응답을 잃어도 결과 조회로 판정하고, 마지막 문제면 완주를 보여 준다', async () => {
  await begin();
  api.answer.mockRejectedValue(new Error('network'));
  api.result.mockResolvedValue({ result: 'DONE', prize: 32000 });
  await pressO();
  expect(screen.getByText(T('quiz.complete-dialog.title'))).toBeTruthy();
});

test('시간이 끝나면 틀린 것으로 보고 답을 더 받지 않는다', async () => {
  await begin();
  api.result.mockResolvedValue({ result: 'SOLVING', prize: 0 });
  await act(async () => jest.advanceTimersByTime(11_000));
  expect(screen.getByText(T('quiz.fail-dialog.title'))).toBeTruthy();
  expect(api.answer).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText(T('quiz.fail-dialog.close-button')));
  expect(mockReset).toHaveBeenCalledWith({ queryKey: ['quiz', 'today'] });
  expect(mockBack).toHaveBeenCalledTimes(1);
});

test('첫 문제를 못 열면 새 판을 또 만들지 않고 다시 연다', async () => {
  api.quiz.mockRejectedValueOnce(new Error('network'));
  await begin();
  expect(Alert.alert).toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Frontend'));
  expect(screen.getAllByRole('radio').map((r) => r.props.accessibilityState)).toEqual([
    { selected: false, disabled: true },
    { selected: true, disabled: true },
  ]);
  await fireEvent.press(screen.getByText(T('quiz.start')));
  expect(api.create).toHaveBeenCalledTimes(1);
  expect(screen.getByText('Quiz 1/5')).toBeTruthy();
});

test('첫 문제가 서버에서는 열렸으면 나간다', async () => {
  api.quiz.mockRejectedValueOnce(new Error('network'));
  api.result.mockResolvedValue({ result: 'SOLVING', prize: 0 });
  await begin();
  expect(Alert.alert).toHaveBeenCalled();
  expect(mockBack).toHaveBeenCalledTimes(1);
});

test('중단 요청이 성공하면 결과 조회가 실패해도 받았다고 알린다', async () => {
  await begin();
  api.result.mockResolvedValue({ result: 'SUCCESS', prize: 2000 });
  await pressO();
  api.result.mockRejectedValue(new Error('network'));
  await fireEvent.press(screen.getByText(/2000P/));
  expect(Alert.alert).not.toHaveBeenCalled();
  expect(mockBack).toHaveBeenCalledTimes(1);
});

test('맞힌 뒤 나갔던 판은 정답 화면부터 이어 간다', async () => {
  mockParams = { contextId: '7', prize: '4000' };
  await open();
  expect(screen.getByText(/4000P/)).toBeTruthy();
  expect(api.create).not.toHaveBeenCalled();
});
