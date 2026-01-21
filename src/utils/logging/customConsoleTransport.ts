import {transportFunctionType} from 'react-native-logs';

const availableColors = {
  black: 30,
  blue: 34,
  blueBright: 94,
  cyan: 36,
  cyanBright: 96,
  default: null,
  green: 32,
  greenBright: 92,
  grey: 90,
  magenta: 35,
  magentaBright: 95,
  red: 31,
  redBright: 91,
  white: 37,
  whiteBright: 97,
  yellow: 33,
  yellowBright: 93,
} as const;

const resetColors = '\x1b[0m';

type Color = keyof typeof availableColors;
type ConsoleMethod = 'log' | 'warn' | 'error' | 'info' | (string & {});
type LogLevel = string;

export type CustomConsoleTransportOptions = {
  colors?: Record<string, Color>;
  extensionColors?: Record<string, Color>;
  consoleFunc?: (msg: string) => void;
  mapLevels?: Record<LogLevel, ConsoleMethod>;
};

const customConsoleTransport: transportFunctionType<
  CustomConsoleTransportOptions
> = props => {
  if (!props) {
    return false;
  }

  let msg = props.msg;
  let color;

  if (
    props.options?.colors &&
    props.options.colors[props.level.text] &&
    availableColors[props.options.colors[props.level.text]]
  ) {
    color = `\x1b[${availableColors[props.options.colors[props.level.text]]}m`;
    msg = `${color}${msg}${resetColors}`;
  }

  if (props.extension && props.options?.extensionColors) {
    let extensionColor = '\x1b[7m';

    const extColor = props.options.extensionColors[props.extension];
    if (extColor && availableColors[extColor]) {
      extensionColor = `\x1b[${availableColors[extColor] + 10}m`;
    }

    let extStart = color ? resetColors + extensionColor : extensionColor;
    let extEnd = color ? resetColors + color : resetColors;
    msg = msg.replace(
      props.extension,
      `${extStart} ${props.extension} ${extEnd}`,
    );
  }

  let logMethod = 'log';

  if (props.options?.mapLevels && props.options.mapLevels[props.level.text]) {
    logMethod = props.options.mapLevels[props.level.text];
  } else {
    logMethod = props.level.text;
  }

  if (props.options?.consoleFunc) {
    props.options.consoleFunc(msg.trim());
  } else {
    if ((console as any)[logMethod]) {
      (console as any)[logMethod](msg.trim());
    } else {
      console.log(msg.trim());
    }
  }

  return true;
};

export {customConsoleTransport};
