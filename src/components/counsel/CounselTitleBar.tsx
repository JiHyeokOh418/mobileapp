import TitleBar from '@/components/layout/TitleBar';

interface CounselTitleBarProps {
  title: string;
  onPressBack?: () => void;
  onPressNew?: () => void;
}

/** AI 상담 타이틀 줄: 공통 TitleBar + 오른쪽 "새 상담 시작" 버튼 */
export default function CounselTitleBar({ title, onPressBack, onPressNew }: CounselTitleBarProps) {
  return (
    <TitleBar
      title={title}
      onPressBack={onPressBack}
      rightAction={{ icon: 'add', accessibilityLabel: '새 상담 시작', onPress: onPressNew }}
    />
  );
}
