import Svg, {G, Path, Defs, ClipPath} from 'react-native-svg';

const Time = props => {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <G clipPath="url(#clip0_87_15413)">
        <Path
          d="M15.133 7.667L13.8 9l-1.333-1.333m1.496 1a6 6 0 10-1.297 3.105M8 4.667V8l2 1.333"
          stroke="#697B48"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_87_15413">
          <Path fill="#fff" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Time;
