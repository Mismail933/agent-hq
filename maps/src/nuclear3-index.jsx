import React from 'react';
import {Composition, getInputProps, registerRoot} from 'remotion';
import {NuclearP3} from './NuclearP3';
const p = getInputProps();
registerRoot(() => <Composition id="NuclearP3" component={NuclearP3} durationInFrames={Math.round((p.seconds || 10) * 30)} fps={30} width={1920} height={1080} defaultProps={p} />);
