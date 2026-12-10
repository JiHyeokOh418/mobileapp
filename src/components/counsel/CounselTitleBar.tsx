import TitleBar from '@/components/layout/TitleBar';

interface CounselTitleBarProps {
  title: string;
  onPressBack?: () => void;
  /** 넘기면 오른쪽에 "새 상담 시작"(+) 버튼을 보여 준다 */
  onPressNew?: () => void;
}

/** AI 상담 타이틀 줄: 공통 TitleBar + 선택적 오른쪽 "새 상담 시작" 버튼 */
export default function CounselTitleBar({ title, onPressBack, onPressNew }: CounselTitleBarProps) {
  return (
    <TitleBar
      title={title}
      onPressBack={onPressBack}
      rightAction={onPressNew ? { icon: 'add', accessibilityLabel: '새 상담 시작', onPress: onPressNew } : undefined}
    />
  );
}
