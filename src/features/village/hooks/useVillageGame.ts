"use client";

import { useCallback, useEffect, useReducer, useState } from "react";
import { gameReducer } from "../domain/reducer";
import { createInitialState } from "../domain/initialState";
import { clearSavedGame, loadGameState, saveGameState } from "../domain/persistence";
import { CHAPTERS } from "../time/chapters";
import { useChapterClock } from "../time/useChapterClock";
import { checkPuzzleSolution, PUZZLE_DEFINITIONS } from "../content/puzzles";
import type { GameAction, ItemId, LandmarkId, PuzzleId, View } from "../domain/types";
import { getTrollTapReaction, getWrongItemReply } from "../content/dialogue.common";

export function useVillageGame() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const clock = useChapterClock();

  useEffect(() => {
    setStateFromStorage();
    function setStateFromStorage() {
      const restored = loadGameState();
      const location = new URL(window.location.href);
      if (location.searchParams.get("reset") === "1") {
        location.searchParams.delete("reset");
        window.history.replaceState(null, "", `${location.pathname}${location.search}${location.hash}`);
      }
      dispatch({ type: "SET_VIEW", view: restored.currentView });
      for (const itemId of restored.inventory) dispatch({ type: "COLLECT_ITEM", itemId });
      for (const [puzzleId, solved] of Object.entries(restored.solvedPuzzles)) {
        if (solved) dispatch({ type: "SOLVE_ROOM_PUZZLE", puzzleId: puzzleId as PuzzleId });
      }
      for (const [landmarkId, count] of Object.entries(restored.trollTapCounts)) {
        for (let tap = 0; tap < count; tap++) {
          dispatch({ type: "INCREMENT_TROLL_TAPS", landmarkId: landmarkId as LandmarkId });
        }
      }
      if (restored.selectedItem) dispatch({ type: "SELECT_ITEM", itemId: restored.selectedItem });
      if (restored.giftAnswer) dispatch({ type: "SET_GIFT_ANSWER", answer: restored.giftAnswer });
      if (restored.modal) dispatch({ type: "OPEN_MODAL", modal: restored.modal });
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready) saveGameState(state);
  }, [ready, state]);

  useEffect(() => {
    if (!message) return;
    const timeout = window.setTimeout(() => setMessage(null), 3600);
    return () => window.clearTimeout(timeout);
  }, [message]);

  const showMessage = useCallback((text: string) => setMessage(text), []);
  const enterView = useCallback((view: View) => {
    dispatch({ type: "SET_VIEW", view });
  }, []);
  const tapLandmark = useCallback((landmarkId: LandmarkId) => {
    const nextCount = state.trollTapCounts[landmarkId] + 1;
    dispatch({ type: "INCREMENT_TROLL_TAPS", landmarkId });
    showMessage(getTrollTapReaction(landmarkId, nextCount));
  }, [showMessage, state.trollTapCounts]);
  const solvePuzzle = useCallback((puzzleId: PuzzleId, answer: string | ItemId) => {
    const puzzle = PUZZLE_DEFINITIONS[puzzleId];
    const requiredItems = puzzle.requiresItems ?? [];
    if (requiredItems.some((item) => state.selectedItem !== item)) {
      if (state.selectedItem) {
        const attempt = state.trollTapCounts[puzzle.landmark] + 1;
        dispatch({ type: "INCREMENT_TROLL_TAPS", landmarkId: puzzle.landmark });
        showMessage(getWrongItemReply(state.selectedItem, attempt));
      } else {
        showMessage("Халааснаасаа зөв зүйл сонгоод энд хэрэглэ.");
      }
      return false;
    }
    if (puzzle.requiresPuzzles?.some((required) => !state.solvedPuzzles[required])) {
      showMessage("Өөр өрөөнд нэг сэжүүр дутуу байна. Тэндхийн тэмдгийг эхлээд ол.");
      return false;
    }
    if (!checkPuzzleSolution(puzzleId, answer, state)) {
      if (state.selectedItem) {
        const attempt = state.trollTapCounts[puzzle.landmark] + 1;
        dispatch({ type: "INCREMENT_TROLL_TAPS", landmarkId: puzzle.landmark });
        showMessage(getWrongItemReply(state.selectedItem, attempt));
      } else {
        showMessage("Энэ хоёр таарахгүй байна. Юмсыг дахин нэг сайн хар даа.");
      }
      return false;
    }
    dispatch({ type: "SOLVE_ROOM_PUZZLE", puzzleId });
    if (requiredItems.length) dispatch({ type: "SELECT_ITEM", itemId: null });
    const reward = PUZZLE_DEFINITIONS[puzzleId].reward;
    if (reward) dispatch({ type: "COLLECT_ITEM", itemId: reward });
    showMessage("Боллоо. Энэ удаа эд зүйлс хамтарч ажиллалаа.");
    return true;
  }, [showMessage, state]);
  const answerGift = useCallback((answer: "yes" | "later") => {
    dispatch({ type: "SET_GIFT_ANSWER", answer });
  }, []);
  const reset = useCallback(() => {
    clearSavedGame();
    window.location.search = "?reset=1";
  }, []);

  return {
    state, dispatch: dispatch as (action: GameAction) => void, ready, message, showMessage,
    clock, enterView, tapLandmark, solvePuzzle, answerGift, reset,
    currentChapter: clock.activeChapter,
    nextChapter: CHAPTERS.find((chapter) => !clock.unlockedChapters.includes(chapter.id)) ?? null,
  };
}
