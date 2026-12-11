import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

export const MyVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 60], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#111',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <h1 style={{color: 'white', fontSize: 120, opacity}}>Namaste!</h1>
    </AbsoluteFill>
  );
};
