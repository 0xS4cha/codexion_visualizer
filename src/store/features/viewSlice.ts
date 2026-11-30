import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type VisualizerTab = 'timeline' | 'table' | 'analysis' | 'compare';

export const PLAYBACK_SPEEDS = [0.1, 0.25, 0.5, 1, 2, 5, 10];

export interface ViewState {
  activeTab: VisualizerTab;
  cursor: number;
  playing: boolean;
  speed: number;
  focusSeq: number;
  focusCoderId: number | null;
  /** Left input column folded away so the timeline can use the full width (desktop only). */
  inputsCollapsed: boolean;
  /** Timeline actions the user switched off from the legend. */
  hiddenActions: string[];
}

const COLLAPSE_KEY = 'codexion.inputsCollapsed';

function readCollapsed(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

const initialState: ViewState = {
  activeTab: 'timeline',
  cursor: 0,
  playing: false,
  speed: 1,
  focusSeq: 0,
  focusCoderId: null,
  inputsCollapsed: readCollapsed(),
  hiddenActions: [],
};

export const viewSlice = createSlice({
  name: 'view',
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<VisualizerTab>) => {
      state.activeTab = action.payload;
    },
    setCursor: (state, action: PayloadAction<number>) => {
      state.cursor = action.payload;
    },
    setPlaying: (state, action: PayloadAction<boolean>) => {
      state.playing = action.payload;
    },
    setSpeed: (state, action: PayloadAction<number>) => {
      state.speed = action.payload;
    },
    focusAt: (state, action: PayloadAction<{ time: number; tab?: VisualizerTab; coderId?: number }>) => {
      state.cursor = action.payload.time;
      state.focusCoderId = action.payload.coderId ?? null;
      state.playing = false;
      if (action.payload.tab) state.activeTab = action.payload.tab;
      state.focusSeq += 1;
    },
    setInputsCollapsed: (state, action: PayloadAction<boolean>) => {
      state.inputsCollapsed = action.payload;
      try {
        localStorage.setItem(COLLAPSE_KEY, action.payload ? '1' : '0');
      } catch {
        /* private mode: keep the in-memory value */
      }
    },
    toggleAction: (state, action: PayloadAction<string>) => {
      const i = state.hiddenActions.indexOf(action.payload);
      if (i === -1) state.hiddenActions.push(action.payload);
      else state.hiddenActions.splice(i, 1);
    },
    soloAction: (state, action: PayloadAction<{ action: string; all: string[] }>) => {
      const others = action.payload.all.filter((a) => a !== action.payload.action);
      const alreadySolo = others.every((a) => state.hiddenActions.includes(a)) && !state.hiddenActions.includes(action.payload.action);
      state.hiddenActions = alreadySolo ? [] : others;
    },
    showAllActions: (state) => {
      state.hiddenActions = [];
    },
  },
});

export const { setActiveTab, setCursor, setPlaying, setSpeed, focusAt, setInputsCollapsed, toggleAction, soloAction, showAllActions } = viewSlice.actions;

export default viewSlice.reducer;
