import Svg, {Rect, G, Path, Defs, ClipPath} from 'react-native-svg';

const Notifications = props => {
  return (
    <Svg
      width={40}
      height={40}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <Rect width={40} height={40} rx={20} fill="#fff" />
      <G clipPath="url(#clip0_87_15386)">
        <G clipPath="url(#clip1_87_15386)">
          <Path
            d="M23.044 14.334A2.336 2.336 0 0125.377 12a2.336 2.336 0 012.334 2.333 2.336 2.336 0 01-2.334 2.333 2.336 2.336 0 01-2.333-2.333zm3.24 4.438a1 1 0 10-1.947.457l.669 2.842a.969.969 0 01-.168.867.992.992 0 01-.806.396h-8.644a1.01 1.01 0 01-.79-.375.97.97 0 01-.208-.795l1.322-4.912c.428-1.913 2.107-3.25 4.082-3.25.247 0 .495.022.74.066a1 1 0 10.351-1.969 6.188 6.188 0 00-1.091-.097c-2.918-.002-5.399 1.978-6.022 4.77l-1.322 4.912c-.2.894.015 1.816.591 2.53a3.001 3.001 0 002.347 1.12h.933A3.493 3.493 0 0019.711 28a3.493 3.493 0 003.389-2.666h.933c.948 0 1.82-.43 2.395-1.181.576-.753.76-1.708.514-2.58l-.657-2.8-.001-.001z"
            fill="#697B48"
          />
        </G>
      </G>
      <Defs>
        <ClipPath id="clip0_87_15386">
          <Path fill="#fff" transform="translate(12 12)" d="M0 0H16V16H0z" />
        </ClipPath>
        <ClipPath id="clip1_87_15386">
          <Path
            fill="#fff"
            transform="translate(11.954 12)"
            d="M0 0H16V16H0z"
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default Notifications;
