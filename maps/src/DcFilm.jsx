// DcFilm.jsx: "The Hidden Factories Behind AI" as ONE film (Bassel 2026-12-11: "work on the video as a whole and send it to me as a whole").
// The four chapters on one clock: each part runs in its own Sequence from `from` seconds with its own lines/words (local times, already
// shifted by XFADE for parts after the first); a part fades in over XFADE while the one before fades out (its last scene ends at `seconds` + 1).
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {DcHistory1} from './DcHistory1';
import {DcHistory2} from './DcHistory2';
import {DcHistory3} from './DcHistory3';
import {DcHistory4} from './DcHistory4';
import {XFADE} from './DcFix';
import {DcPollute} from './DcV4';

const CH = {dc1: DcHistory1, dc2: DcHistory2, dc3: DcHistory3, dc4: DcHistory4, dc34: DcPollute};
function FadeIn({on, children}) {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  return <AbsoluteFill style={{opacity: on ? Math.min(1, t / XFADE) : 1}}>{children}</AbsoluteFill>;
}
export const DcFilm = ({parts = []}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#060B14'}}>
      {parts.map((p, i) => {
        const C = CH[p.ch];
        const from = Math.round(p.from * fps), dur = Math.round(p.dur * fps);
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <FadeIn on={i > 0}><C lines={p.lines} words={p.words} seconds={p.seconds} /></FadeIn>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
