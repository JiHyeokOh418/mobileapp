/** 동의 항목 유틸 (회원가입 약관·동의 관리 화면 공용) */
import type { ConsentItemRequest, ConsentType } from '@/apis/auth.api';

/** 동의가 없을 때 서버 403 detail 의 앞부분 (필수 동의·기능별 선택 동의 공통) */
export const CONSENT_REQUIRED_PREFIX = 'CONSENT_REQUIRED';

/**
 * 동의가 없어서 실패한 요청인지 (ApiError 의 message 는 "[status] detail").
 * client.ts 를 import 하지 않고 판단해 ReactQueryProvider ↔ client.ts 순환을 피한다.
 */
export const isConsentRequiredError = (error: Error) => error.message.startsWith(`[403] ${CONSENT_REQUIRED_PREFIX}`);

/**
 * 한 항목을 바꿀 때 함께 바뀌어야 하는 항목까지 담아 돌려준다.
 * - AI 분석을 켜면 국외 이전도 켠다 (해외 AI API 로 보내야 분석할 수 있다)
 * - 국외 이전을 끄면 AI 분석도 끈다 (국외 이전 없이 AI 분석만 동의하면 서버 400)
 */
export function withLinkedConsents(consentType: ConsentType, agreed: boolean): ConsentItemRequest[] {
  const items: ConsentItemRequest[] = [{ consentType, agreed }];
  if (consentType === 'ai_analysis' && agreed) items.push({ consentType: 'overseas_transfer', agreed: true });
  if (consentType === 'overseas_transfer' && !agreed) items.push({ consentType: 'ai_analysis', agreed: false });
  return items;
}
