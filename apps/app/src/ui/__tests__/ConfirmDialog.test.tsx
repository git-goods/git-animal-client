import { fireEvent, render, screen } from '@testing-library/react-native';
import { ConfirmDialog } from '../ConfirmDialog';

jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const onCancel = jest.fn();
const onConfirm = jest.fn();
const open = () => render(<ConfirmDialog visible message="지울까요?" confirmLabel="지우기" onCancel={onCancel} onConfirm={onConfirm} />);

beforeEach(() => jest.clearAllMocks());

test('상자 밖을 누르면 취소하고 상자 안을 누르면 그대로 둔다', async () => {
  await open();
  await fireEvent.press(screen.getByText('지울까요?'));
  expect(onCancel).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByTestId('dialog-backdrop', { includeHiddenElements: true }));
  expect(onCancel).toHaveBeenCalledTimes(1);
});

test('취소와 확인 버튼이 각각 한 번만 불린다', async () => {
  await open();
  await fireEvent.press(screen.getByText('common.cancel'));
  await fireEvent.press(screen.getByText('지우기'));
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onConfirm).toHaveBeenCalledTimes(1);
});
