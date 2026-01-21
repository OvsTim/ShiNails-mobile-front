import Svg, {Rect, G, Path, Defs, ClipPath} from 'react-native-svg';

const NotificationsNo = props => {
  return (
    <Svg
      width={40}
      height={40}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <Rect width={40} height={40} rx={20} fill="#fff" />
      <G clipPath="url(#clip0_87_15384)">
        <Path
          d="M26.989 20.807l-1.168-4.196a6.295 6.295 0 00-12.21.323l-.902 4.059a3.667 3.667 0 003.578 4.462h.267a3.522 3.522 0 006.77 0h.128a3.667 3.667 0 003.533-4.648h.004zm-2.206 1.99a1.654 1.654 0 01-1.328.658h-7.168a1.666 1.666 0 01-1.626-2.028l.902-4.067a4.295 4.295 0 018.334-.217l1.165 4.196a1.652 1.652 0 01-.28 1.457z"
          fill="#697B48"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_87_15384">
          <Path fill="#fff" transform="translate(12 12)" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default NotificationsNo;
