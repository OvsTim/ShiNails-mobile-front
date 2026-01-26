import Svg, {Path} from 'react-native-svg';

const ProfileActive = props => {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <Path
        d="M10 10a3.75 3.75 0 100-7.5 3.75 3.75 0 000 7.5z"
        fill="#697B48"
      />
      <Path
        d="M2.5 16.667c1.946-2.065 4.59-3.334 7.5-3.334s5.553 1.27 7.5 3.334M13.75 6.25a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
        stroke="#697B48"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default ProfileActive;
