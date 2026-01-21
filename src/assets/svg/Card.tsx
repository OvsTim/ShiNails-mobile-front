import Svg, {G, Path, Defs, ClipPath} from 'react-native-svg';

const Card = props => {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <G clipPath="url(#clip0_87_15415)" fill="#697B48">
        <Path d="M4.333 10.667a1 1 0 100-2 1 1 0 000 2z" />
        <Path d="M12.333 2H3.667A3.67 3.67 0 000 5.667v4.666A3.67 3.67 0 003.667 14h8.666A3.67 3.67 0 0016 10.333V5.667A3.67 3.67 0 0012.333 2zM3.667 4h8.666a1.667 1.667 0 011.633 1.333H2.034A1.667 1.667 0 013.667 4zm8.666 8H3.667A1.667 1.667 0 012 10.333v-3h12v3A1.666 1.666 0 0112.333 12z" />
      </G>
      <Defs>
        <ClipPath id="clip0_87_15415">
          <Path fill="#fff" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Card;
