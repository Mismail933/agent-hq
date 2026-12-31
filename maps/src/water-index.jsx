import React from 'react';
import {Composition, getInputProps, registerRoot} from 'remotion';
import {WaterShort} from './WaterShort';
const p = getInputProps();
registerRoot(() => <Composition id="WaterShort" component={WaterShort} durationInFrames={Math.round((p.seconds || 10) * 30)} fps={30} width={1080} height={1920} defaultProps={p} />);
