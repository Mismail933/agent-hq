import React from 'react';
import {Composition, getInputProps, registerRoot} from 'remotion';
import {NuclearP2} from './NuclearP2';
const p = getInputProps();
registerRoot(() => <Composition id="NuclearP2" component={NuclearP2} durationInFrames={Math.round((p.seconds || 10) * 30)} fps={30} width={1920} height={1080} defaultProps={p} />);
