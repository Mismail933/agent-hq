import React from 'react';
import {Composition, getInputProps, registerRoot} from 'remotion';
import {NuclearP1} from './NuclearP1';
const p = getInputProps();
registerRoot(() => <Composition id="NuclearP1" component={NuclearP1} durationInFrames={Math.round((p.seconds || 10) * 30)} fps={30} width={1920} height={1080} defaultProps={p} />);
