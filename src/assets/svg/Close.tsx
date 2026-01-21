import Svg, {G, Path, Defs, ClipPath} from 'react-native-svg';

const Close = props => {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <G clipPath="url(#clip0_87_15405)">
        <Path
          d="M11.3 4.7l-6.6 6.6m0-6.6l6.6 6.6"
          stroke="#697B48"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_87_15405">
          <Path fill="#fff" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Close;
