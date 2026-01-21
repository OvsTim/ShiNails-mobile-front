import Svg, {G, Rect, Path, Defs, ClipPath} from 'react-native-svg';

const Ar = props => {
  return (
    <Svg
      width={32}
      height={32}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <G clipPath="url(#clip0_87_15450)">
        <Rect width={32} height={32} rx={16} fill="#fff" />
        <G clipPath="url(#clip1_87_15450)">
          <Rect width={32} height={32} rx={16} fill="#fff" />
          <G clipPath="url(#clip2_87_15450)">
            <Path d="M58.182 0h-64v32h64V0z" fill="#00843D" />
            <Path d="M58.182 10.667h-64V32h64V10.667z" fill="#fff" />
            <Path d="M58.182 21.333h-64V32h64V21.333z" fill="#000" />
            <Path d="M10.182 0h-16v32h16V0z" fill="#C8102E" />
          </G>
        </G>
      </G>
      <Defs>
        <ClipPath id="clip0_87_15450">
          <Rect width={32} height={32} rx={16} fill="#fff" />
        </ClipPath>
        <ClipPath id="clip1_87_15450">
          <Rect width={32} height={32} rx={16} fill="#fff" />
        </ClipPath>
        <ClipPath id="clip2_87_15450">
          <Path fill="#fff" transform="translate(-5.818)" d="M0 0H64V32H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Ar;
