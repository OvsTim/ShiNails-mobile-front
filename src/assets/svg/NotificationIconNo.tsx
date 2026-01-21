import Svg, {G, Path, Defs, ClipPath} from 'react-native-svg';

const NotificationIconNo = props => {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <G clipPath="url(#clip0_87_15389)">
        <Path
          d="M14.989 8.807L13.82 4.611a6.296 6.296 0 00-12.21.323L.71 8.993a3.667 3.667 0 003.578 4.462h.267a3.523 3.523 0 006.77 0h.128a3.667 3.667 0 003.534-4.648h.003zm-2.206 1.99a1.653 1.653 0 01-1.327.658H4.287a1.666 1.666 0 01-1.626-2.028l.902-4.067a4.295 4.295 0 018.334-.217l1.165 4.196a1.652 1.652 0 01-.28 1.457z"
          fill="#697B48"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_87_15389">
          <Path fill="#fff" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default NotificationIconNo;
