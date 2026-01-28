import * as React from "react";
import Svg, { SvgProps, Rect, Path, Circle } from "react-native-svg";
const Sun = (props: SvgProps) => (
  <Svg
    width={20}
    height={20}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M9.99984 1.66602V3.33268M9.99984 16.666V18.3327M3.33317 9.99935H1.6665M5.2616 5.26111L4.08309 4.0826M14.7381 5.26111L15.9166 4.0826M5.2616 14.741L4.08309 15.9195M14.7381 14.741L15.9166 15.9195M18.3332 9.99935H16.6665M14.1665 9.99935C14.1665 12.3005 12.301 14.166 9.99984 14.166C7.69865 14.166 5.83317 12.3005 5.83317 9.99935C5.83317 7.69816 7.69865 5.83268 9.99984 5.83268C12.301 5.83268 14.1665 7.69816 14.1665 9.99935Z"
      stroke="#697B48"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
export default Sun;
