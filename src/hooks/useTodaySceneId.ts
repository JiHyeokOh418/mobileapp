import type { HomeSceneId } from '@/constants/homeScene';
import { scoreToWeather } from '@/constants/mypage';
import { useTodayMood } from '@/hooks/useRecord';

/** 오늘 마음 기록 → 하늘 장면 날씨 (기록이 없으면 새벽 하늘 none). 홈·기록 탭·마이페이지와 같은 장면 */
export function useTodaySceneId(): HomeSceneId {
  const todayMood = useTodayMood().data;
  return todayMood ? scoreToWeather(todayMood.moodScore).id : 'none';
}
