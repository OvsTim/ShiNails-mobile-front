import Svg, {Path} from 'react-native-svg';

const Google = props => {
  return (
    <Svg
      width={40}
      height={40}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}>
      <Path
        d="M40 20C40 8.954 31.046 0 20 0S0 8.954 0 20s8.954 20 20 20 20-8.954 20-20z"
        fill="#fff"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M29.787 20.227c0-.709-.063-1.39-.181-2.045h-9.419v3.868h5.382a4.6 4.6 0 01-1.995 3.018v2.51h3.232c1.89-1.742 2.981-4.305 2.981-7.35z"
        fill="#4285F4"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.187 30c2.7 0 4.964-.895 6.618-2.423l-3.231-2.509c-.896.6-2.041.955-3.387.955-2.604 0-4.809-1.76-5.595-4.123H11.25v2.59A9.996 9.996 0 0020.187 30z"
        fill="#34A853"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.592 21.9c-.2-.6-.314-1.241-.314-1.9 0-.66.114-1.3.314-1.9v-2.591H11.25A9.996 9.996 0 0010.187 20c0 1.614.387 3.14 1.064 4.49l3.34-2.59z"
        fill="#FBBC05"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.187 13.977c1.468 0 2.787.505 3.823 1.496l2.868-2.868C25.146 10.99 22.883 10 20.188 10c-3.91 0-7.292 2.24-8.937 5.51l3.34 2.59c.787-2.364 2.992-4.123 5.596-4.123z"
        fill="#EA4335"
      />
    </Svg>
  );
};

export default Google;
