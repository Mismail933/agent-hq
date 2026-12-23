import React from 'react';
import {Composition, getInputProps, registerRoot} from 'remotion';
import {StarshipShort} from './StarshipShort';
const p = getInputProps();
registerRoot(() => <Composition id="Starship" component={StarshipShort} durationInFrames={Math.round((p.seconds || 10) * 30)} fps={30} width={1080} height={1920} defaultProps={p} />);
