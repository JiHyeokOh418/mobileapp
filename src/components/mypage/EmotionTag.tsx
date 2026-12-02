import { Text } from 'react-native';

/** 회색 작은 알약 태그 (감정 '평온', 이날 한 돌봄 '건강 챙기기' 등) */
export default function EmotionTag({ label }: { label: string }) {
  return (
    <Text className="self-start overflow-hidden rounded-full border border-divider bg-tile-off px-[9px] py-0.5 font-noto text-12 text-ink-sub">
      {label}
    </Text>
  );
}
