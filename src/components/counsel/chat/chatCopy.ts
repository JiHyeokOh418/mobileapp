/** AI 상담 채팅 화면 고정 문구 */

/**
 * 첫 인사 예비 문구.
 * - 평소 첫 인사는 서버(POST /opening)가 만들어 저장한다. 이 문구는 그 요청이 네트워크 오류로 실패했을 때만 화면에 보인다.
 * - 서버에 저장되지 않으므로 AI는 이 문구를 모른다.
 */
export const CHAT_GREETING = '안녕하세요!\n오늘 하루는 어땠어요?';

/** AI 답변을 기다리는 동안 돌아가며 보여줄 문구 */
export const THINKING_PHRASES = [
  '마음이가 말을 고르는 중…',
  '고개를 끄덕이며 생각하는 중…',
  '따뜻한 말을 찾는 중…',
  '책장에서 좋은 말을 꺼내는 중…',
  '이야기를 곰곰이 되새기는 중…',
  '차 한 잔 우리는 중…',
  '마음 사전을 펼쳐 보는 중…',
  '조용히 귀 기울이는 중…',
] as const;

export const CHAT_LOADING_TEXT = '마음이를 부르는 중…';
export const CHAT_LOAD_ERROR_TEXT = '마음이를 불러오지 못했어요.\n잠시 후 다시 시도해 주세요.';
export const CHAT_ENDED_PLACEHOLDER = '오늘 상담이 끝났어요';
export const CHAT_INPUT_PLACEHOLDER = '마음이에게 말해보세요';

export const LEAVE_CONFIRM = {
  title: '상담을 마칠까요?',
  message: '지금 나가면 오늘 상담이 종료돼요.',
  cancel: '계속 대화하기',
  confirm: '나가기',
} as const;
