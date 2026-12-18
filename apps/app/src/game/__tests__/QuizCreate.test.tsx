import { Alert } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createQuiz } from '@gitanimals/api';
import QuizCreate from '../../../app/quiz-create';
import i18n from '../../i18n';
import { Snackbar } from '../../ui/Snackbar';

const mockBack = jest.fn();
const mockInvalidate = jest.fn();
jest.mock('@gitanimals/api', () => ({ createQuiz: jest.fn() }));
jest.mock('@gitanimals/react-query', () => ({ userQueries: { userKey: () => ['user'] } }));
jest.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: mockInvalidate }) }));
jest.mock('expo-router', () => ({ useRouter: () => ({ back: mockBack }) }));
jest.mock('expo-blur', () => ({ BlurView: () => null }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('../../ui/BottomBar', () => ({ BOTTOM_BAR_HEIGHT: 160, BottomBar: ({ children }: { children: unknown }) => children }));

const mockCreate = createQuiz as jest.Mock;

async function submit() {
  await render(
    <>
      <QuizCreate />
      <Snackbar bottom={0} />
    </>,
  );
  await fireEvent.changeText(screen.getByPlaceholderText(i18n.t('quiz.quiz-contents-description')), ' 1+1=3 ');
  await fireEvent.press(screen.getByText('X'));
  await fireEvent.press(screen.getByText(i18n.t('quiz.create-quiz-button')));
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => jest.useRealTimers());

test('등록되면 고른 값으로 보내고 돌아가며 스낵바를 3초 보여 준다', async () => {
  mockCreate.mockResolvedValue({ result: 'SUCCESS', point: 5000, message: '등록됨' });
  await submit();
  expect(mockCreate).toHaveBeenCalledWith(
    expect.objectContaining({ level: 'EASY', category: 'FRONTEND', problem: '1+1=3', expectedAnswer: 'NO' }),
  );
  expect(mockBack).toHaveBeenCalledTimes(1);
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: ['user'] });
  expect(screen.getByText('등록됨')).toBeTruthy();
  await act(async () => jest.advanceTimersByTime(3000));
  expect(screen.queryByText('등록됨')).toBeNull();
});

test('서버가 거절하면 메시지를 알리고 화면에 남는다', async () => {
  mockCreate.mockResolvedValue({ result: 'FAIL', point: 0, message: '거절됨' });
  await submit();
  expect(Alert.alert).toHaveBeenCalledWith('거절됨');
  expect(mockBack).not.toHaveBeenCalled();
});
