import Svg, {G, Path, Defs, ClipPath} from 'react-native-svg';

const Location = props => {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <G
        clipPath="url(#clip0_87_15411)"
        stroke="#697B48"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round">
        <Path d="M8 8.667a2 2 0 100-4 2 2 0 000 4z" />
        <Path d="M8 14.667c2.667-2.667 5.333-5.055 5.333-8a5.333 5.333 0 10-10.666 0c0 2.945 2.666 5.333 5.333 8z" />
      </G>
      <Defs>
        <ClipPath id="clip0_87_15411">
          <Path fill="#fff" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Location;
