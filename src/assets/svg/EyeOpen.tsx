import Svg, {Path, SvgProps} from 'react-native-svg';

export const EyeOpen = (props: SvgProps) => {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M19.85 9.318C19.12 7.718 16.25 2.5 10 2.5S.88 7.718.15 9.318a1.64 1.64 0 000 1.366C.88 12.283 3.75 17.5 10 17.5s9.12-5.217 9.85-6.818a1.64 1.64 0 000-1.364zM10 15a5 5 0 110-9.999A5 5 0 0110 15z"
        fill="#fff"
      />
      <Path
        d="M10 13.333a3.333 3.333 0 100-6.666 3.333 3.333 0 000 6.666z"
        fill="#fff"
      />
    </Svg>
  );
};
