import { ApiError } from '@/apis/client';
import type { MyProfile, MypageSummary, UserGender } from '@/apis/mypage.api';
import { getStageLabel } from '@/components/character/characterAssets';
import { DEFAULT_CHARACTER_NAME } from '@/components/character/characterProfile';
import type { MyPageUser } from '@/mocks/mypage';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 값이 없을 때 화면에 보여 줄 글자 */
export const EMPTY_VALUE = '-';

/** 닉네임이 아직 없을 때 프로필 카드에 부를 이름 */
const FALLBACK_NICKNAME = '마음친구';

/** 'YYYY-MM-DD' 또는 ISO 문자열 → Date (날짜만 쓸 때 기기 시간대 영향을 받지 않게 정오로 둔다) */
function toDate(value: string): Date {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date(value);
}

/** 오늘 날짜 YYYY-MM-DD (기기 시간 기준). 서버의 오늘(GET /mypage)을 아직 못 받았을 때 쓴다 */
export function localToday(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** '12월 4일 (금)' */
export function formatMonthDayWeekday(value: string): string {
  const date = toDate(value);
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAYS[date.getDay()]})`;
}

/** '12월 21일' */
export function formatMonthDay(value: string): string {
  const date = toDate(value);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

/** 'YYYY-MM-DD' → 'YYYY.MM.DD' */
export function toDotDate(value: string | null): string {
  return value ? value.replaceAll('-', '.') : '';
}

/** 'YYYY.MM.DD' → 'YYYY-MM-DD'. 형식이 틀리거나 없는 날짜면 null */
export function fromDotDate(value: string): string | null {
  const match = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  const date = toDate(iso);
  if (Number.isNaN(date.getTime()) || date.getMonth() + 1 !== Number(match[2])) return null;
  return iso;
}

export const GENDER_LABEL: Record<UserGender, string> = {
  female: '여성',
  male: '남성',
};

/**
 * 저장 실패 문구. 서버 검증 오류(422)는 detail 배열의 첫 msg 를 쓴다
 * (예: "Value error, 닉네임은 2~10자로 입력해 주세요." → "닉네임은 2~10자로 입력해 주세요.")
 */
export function toSaveErrorMessage(error: unknown): string {
  const fallback = '저장하지 못했어요. 잠시 후 다시 시도해 주세요.';
  if (!(error instanceof ApiError)) return fallback;
  if (error.status !== 422) return error.status >= 500 ? fallback : error.detail;

  try {
    const detail: unknown = JSON.parse(error.detail);
    const first = Array.isArray(detail) ? (detail[0] as { msg?: unknown } | undefined) : undefined;
    if (typeof first?.msg === 'string') return first.msg.replace(/^Value error, /, '');
  } catch {
    // detail 이 JSON 이 아니면 아래 기본 문구
  }
  return '입력한 값을 다시 확인해 주세요.';
}

/**
 * 프로필 카드(ProfileCard)용 값.
 * - 마이페이지 메인은 요약(GET /mypage), 내 정보는 내 정보(GET /mypage/profile)로 만든다.
 * - 단계 이름은 캐릭터 레벨(GET /myroom/character)에서 온다. 캐릭터가 없으면 1레벨로 본다.
 */
export function toProfileCardUser(
  source: { nickname: string | null; today: string; daysTogether: number },
  characterLevel: number | undefined,
  characterName: string | undefined,
  profile?: MyProfile,
): MyPageUser {
  const doctor = profile?.linkedDoctors[0];

  return {
    nickname: source.nickname ?? FALLBACK_NICKNAME,
    dateLabel: formatMonthDayWeekday(source.today),
    stageLabel: `${getStageLabel(characterLevel ?? 1)} ${characterName || DEFAULT_CHARACTER_NAME}`,
    daysTogether: source.daysTogether,
    name: profile?.name ?? EMPTY_VALUE,
    email: profile?.email ?? EMPTY_VALUE,
    birth: toDotDate(profile?.birthDate ?? null) || EMPTY_VALUE,
    joinedAt: toDotDate(profile?.joinedAt ?? null) || EMPTY_VALUE,
    clinic: {
      hospital: doctor?.hospitalName ?? EMPTY_VALUE,
      doctor: doctor ? `${doctor.name ?? doctor.nickname ?? '담당'} 선생님` : EMPTY_VALUE,
      nextVisit: doctor?.nextAppointmentAt ? formatMonthDay(doctor.nextAppointmentAt) : '미정',
    },
  };
}

/** 마이페이지 메인 프로필 카드 */
export function summaryToCardUser(summary: MypageSummary, characterLevel?: number, characterName?: string): MyPageUser {
  return toProfileCardUser(summary.profile, characterLevel, characterName);
}

/** 내 정보 화면 (프로필 카드 + 기본 정보 + 연결된 진료) */
export function profileToCardUser(profile: MyProfile, today: string, characterLevel?: number, characterName?: string): MyPageUser {
  return toProfileCardUser(
    { nickname: profile.nickname, today, daysTogether: profile.daysSinceJoin ?? 1 },
    characterLevel,
    characterName,
    profile,
  );
}
