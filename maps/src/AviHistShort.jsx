// Bassel's long History of Aviation (2026-11-16, "Go for both"): chapters in 16:9. AviHistory<N>.jsx are written by Fable
// (claude-fable-5-1) from ~/fable-avh<N>/BRIEF.md; this wrapper adds the voice-synced captions along the bottom. Prop `chapter`.
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {FONT_CSS} from './fonts';
import {Captions} from './FactShort';
import {AviHistory1} from './AviHistory1';
import {AviHistory2} from './AviHistory2';
import {AviHistory3} from './AviHistory3';
import {DcHistory1} from './DcHistory1';
import {DcHistory2} from './DcHistory2';
import {DcHistory3} from './DcHistory3';
import {DcHistory4} from './DcHistory4';
import {DcFilm} from './DcFilm';

const CHAPTERS = {1: AviHistory1, 2: AviHistory2, 3: AviHistory3, dc1: DcHistory1, dc2: DcHistory2, dc3: DcHistory3, dc4: DcHistory4, dcfilm: DcFilm};

export const AviHistShort = ({chapter = 1, lines = [], words = [], seconds = 360, parts = []}) => {
  const {fps} = useVideoConfig();
  const Ch = CHAPTERS[chapter] || AviHistory1;
  return (
    <AbsoluteFill style={{background: '#0B1B33'}}>
      <style>{FONT_CSS}</style>
      <Ch lines={lines} words={words} seconds={seconds} parts={parts} />
      <Captions words={words} fps={fps} top={935} size={46} />
    </AbsoluteFill>
  );
};
