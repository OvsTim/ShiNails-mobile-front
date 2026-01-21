import Svg, {Circle} from 'react-native-svg';

const RadioOn = props => {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <Circle cx={8} cy={8} r={7} stroke="#697B48" strokeWidth={2} />
      <Circle
        cx={8}
        cy={8}
        r={3}
        fill="#697B48"
        stroke="#697B48"
        strokeWidth={2}
      />
    </Svg>
  );
};

export default RadioOn;
