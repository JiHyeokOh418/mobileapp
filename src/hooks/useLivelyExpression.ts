import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { getPointJumpSource, POINT_JUMP_DURATION_MS } from '@/components/character/characterAnim';
import {
  BLEND_DURATION_MS,
  BLEND_EXPRESSION_IDS,
  BLEND_INTERVAL_MAX_MS,
  BLEND_INTERVAL_MIN_MS,
  getBaseExpression,
  REACTIONS,
  type ReactionKind,
  type ReactionStep,
} from '@/components/character/characterExpression';
import type { LivelyCharacterParams } from '@/components/character/characterProfile';
import useCharacterReactionStore from '@/stores/useCharacterReactionStore';

interface LivelyExpressionOptions {
  /** 보유 포인트. 넘기면 화면에 돌아왔을 때 늘어 있으면 한 번 뛴다 */
  points?: number | null;
  /** true 면 돌봄 뒤 이 화면에 처음 보일 때 기뻐한다 (한 화면에서만 켠다) */
  celebrateCare?: boolean;
}

/**
 * 캐릭터를 살아 있어 보이게 하는 표정 변화 (규칙은 characterExpression.ts).
 * - 상태·밤 표정, 가만히 있을 때 가끔 다른 표정, 돌봄 반응, 터치·포인트 점프
 * - 터치하면 뛰는 그림이 있으면 점프만 한다 (그림 안에 표정 연기가 있어 표정 반응을 겹치면 끝에 표정이 여러 번 바뀐다).
 *   뛰는 그림이 없거나(벚꽃이 아닌 3·4단계) 동작 줄이기 설정이면 표정만 바뀐다
 * - 동작 줄이기 설정이면 가끔 섞기와 점프는 하지 않는다
 * 반환: expressionId·jumping 은 CharacterFigure 에 넘기고, touch() 는 캐릭터를 눌렀을 때 부른다
 */
export function useLivelyExpression(
  { level, flowerId, expressionId, hunger, dirtiness }: LivelyCharacterParams,
  { points, celebrateCare = false }: LivelyExpressionOptions = {},
) {
  const reduceMotion = useReducedMotion();
  const base = getBaseExpression({ moodExpressionId: expressionId, hunger, dirtiness, hour: new Date().getHours() });
  const [reactionId, setReactionId] = useState<number | null>(null);
  const [jumping, setJumping] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const jumpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  useEffect(
    () => () => {
      clearTimers();
      if (jumpTimer.current) clearTimeout(jumpTimer.current);
    },
    [clearTimers],
  );

  /** 표정을 순서대로 잠깐씩 보여 주고 기본 표정으로 돌아간다 (진행 중인 반응은 끊고 새로 시작) */
  const playSteps = useCallback(
    (steps: readonly ReactionStep[]) => {
      clearTimers();
      let at = 0;
      for (const [id, duration] of steps) {
        timers.current.push(setTimeout(() => setReactionId(id), at));
        at += duration;
      }
      timers.current.push(setTimeout(() => setReactionId(null), at));
    },
    [clearTimers],
  );

  const react = useCallback((kind: ReactionKind) => playSteps(REACTIONS[kind]), [playSteps]);

  const canJump = !reduceMotion && getPointJumpSource({ level, flowerId }) !== null;

  /** point_jump 한 번 재생. 뛰는 중이면 그대로 둔다 */
  const jump = useCallback(() => {
    if (!canJump || jumping) return;
    clearTimers();
    setReactionId(null);
    setJumping(true);
    jumpTimer.current = setTimeout(() => setJumping(false), POINT_JUMP_DURATION_MS);
  }, [canJump, jumping, clearTimers]);

  /** 캐릭터를 누름: 뛰는 그림이 있으면 점프만, 없으면 표정 반응. 뛰는 중에 다시 누르면 무시한다 */
  const touch = useCallback(() => {
    if (jumping) return;
    if (canJump) jump();
    else react('touch');
  }, [jumping, canJump, jump, react]);

  // 가만히 있을 때 가끔 다른 표정 (반응·점프 중이 아닐 때만 다음 차례를 잡는다)
  useEffect(() => {
    if (!base.canBlend || reduceMotion || reactionId !== null || jumping) return;
    const delay = BLEND_INTERVAL_MIN_MS + Math.random() * (BLEND_INTERVAL_MAX_MS - BLEND_INTERVAL_MIN_MS);
    const blendId = BLEND_EXPRESSION_IDS[Math.floor(Math.random() * BLEND_EXPRESSION_IDS.length)];
    const timer = setTimeout(() => playSteps([[blendId, BLEND_DURATION_MS]]), delay);
    return () => clearTimeout(timer);
  }, [base.canBlend, reduceMotion, reactionId, jumping, playSteps]);

  // 돌봄 뒤 처음 보일 때 기뻐한다
  const caredPending = useCharacterReactionStore((state) => state.caredPending);
  const consumeCared = useCharacterReactionStore((state) => state.consumeCared);
  useFocusEffect(
    useCallback(() => {
      if (!celebrateCare || !caredPending) return;
      consumeCared();
      react('cared');
    }, [celebrateCare, caredPending, consumeCared, react]),
  );

  // 화면에 보일 때 포인트가 지난번보다 늘어 있으면 한 번 뛴다 (처음 불러온 값은 기준으로만 쓴다)
  const seenPoints = useRef<number | null>(null);
  useFocusEffect(
    useCallback(() => {
      if (points === undefined || points === null) return;
      const before = seenPoints.current;
      seenPoints.current = points;
      if (before !== null && points > before) jump();
    }, [points, jump]),
  );

  return { expressionId: reactionId ?? base.expressionId, jumping, touch };
}
