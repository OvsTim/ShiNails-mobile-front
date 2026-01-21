import Svg, {G, Path, Defs, ClipPath} from 'react-native-svg';

const NotificationIcon = props => {
  return (
    <Svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <G clipPath="url(#clip0_87_15393)">
        <G clipPath="url(#clip1_87_15393)">
          <Path
            d="M11.044 2.334A2.336 2.336 0 0113.377 0a2.336 2.336 0 012.333 2.334 2.336 2.336 0 01-2.333 2.333 2.336 2.336 0 01-2.333-2.333zm3.24 4.438a1 1 0 10-1.947.457l.669 2.842a.969.969 0 01-.168.867.992.992 0 01-.805.396H3.388a1.01 1.01 0 01-.79-.375.97.97 0 01-.208-.795l1.322-4.912c.428-1.914 2.106-3.25 4.082-3.25.246 0 .495.022.74.066A1 1 0 108.885.099 6.19 6.19 0 007.794.002C4.876 0 2.395 1.98 1.772 4.772L.45 9.684c-.2.894.015 1.816.591 2.53a3.001 3.001 0 002.347 1.12h.933A3.493 3.493 0 007.711 16a3.493 3.493 0 003.389-2.666h.933c.948 0 1.82-.43 2.395-1.181.576-.753.76-1.709.514-2.58l-.658-2.8v-.001z"
            fill="#697B48"
          />
        </G>
      </G>
      <Defs>
        <ClipPath id="clip0_87_15393">
          <Path fill="#fff" d="M0 0H16V16H0z" />
        </ClipPath>
        <ClipPath id="clip1_87_15393">
          <Path fill="#fff" transform="translate(-.046)" d="M0 0H16V16H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default NotificationIcon;
