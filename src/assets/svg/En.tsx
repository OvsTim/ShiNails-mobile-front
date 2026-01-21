import Svg, {G, Rect, Path, Mask, Defs, ClipPath} from 'react-native-svg';

const En = props => {
  return (
    <Svg
      width={32}
      height={32}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <G clipPath="url(#clip0_87_15441)">
        <Rect width={32} height={32} rx={16} fill="#fff" />
        <G clipPath="url(#clip1_87_15441)">
          <Path d="M42.286 0v32h-52.572V0h52.572z" fill="#012169" />
          <Path
            d="M42.286 0l-52.572 32L42.287 0zm-52.572 0l52.572 32-52.572-32z"
            fill="#000"
          />
          <Path
            d="M42.286 0l-52.572 32m0-32l52.572 32"
            stroke="#fff"
            strokeWidth={7.04}
          />
          <Mask
            id="a"
            style={{
              maskType: 'luminance',
            }}
            maskUnits="userSpaceOnUse"
            x={-11}
            y={0}
            width={54}
            height={32}>
            <Path
              d="M16 16h-26.285v16l26.286-16zm0 0v16h26.287L16 16zm0 0h26.287V0L16 16zm0 0V0h-26.285l26.286 16z"
              fill="#fff"
            />
          </Mask>
          <G mask="url(#a)">
            <Path
              d="M42.286 0l-52.571 32L42.286 0zm-52.571 0l52.571 32-52.571-32z"
              fill="#000"
            />
            <Path
              d="M42.286 0l-52.571 32m0-32l52.571 32"
              stroke="#C8102E"
              strokeWidth={4.69334}
            />
          </G>
          <Path
            d="M43.336 11.733H20.205v-12.8h-8.412v12.8h-23.131v8.534h23.131v12.8h8.412v-12.8h23.131v-8.534z"
            fill="#C8102E"
            stroke="#fff"
            strokeWidth={2.34667}
          />
        </G>
      </G>
      <Defs>
        <ClipPath id="clip0_87_15441">
          <Rect width={32} height={32} rx={16} fill="#fff" />
        </ClipPath>
        <ClipPath id="clip1_87_15441">
          <Path
            fill="#fff"
            transform="matrix(-1 0 0 1 42.285 0)"
            d="M0 0H52.5714V32H0z"
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default En;
