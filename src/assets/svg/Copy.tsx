import Svg, {Path, Rect} from 'react-native-svg';

const Copy = props => {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <Rect
        x="5.33"
        y="5.33"
        width="8"
        height="8"
        rx="1.33"
        stroke={props.stroke ?? '#697B48'}
        strokeWidth={1.33}
      />
      <Path
        d="M10.67 2H3.33A1.33 1.33 0 002 3.33v8"
        stroke={props.stroke ?? '#697B48'}
        strokeWidth={1.33}
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default Copy;
