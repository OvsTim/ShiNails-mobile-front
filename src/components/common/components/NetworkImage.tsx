import type {FC} from 'react';
import {forwardRef} from 'react';
import type {ImageStyle, StyleProp} from 'react-native';
import FastImage from '@d11/react-native-fast-image';

/** Local image source for defaultSource (e.g. require('./image.png')). See FastImage docs. */
export type DefaultImageSource = number;

export type NetworkImageProps = {
  source: NetworkImageSource;
  style?: StyleProp<ImageStyle>;
  resizeMode?: ResizeMode;
  /** Use 'low' for list avatars to reduce memory pressure from simultaneous decodes. */
  priority?: Priority;
  /** Default/placeholder image (require()). See FastImage defaultSource. */
  defaultSource?: DefaultImageSource;
  /** If true, FastImage falls back to using React Native Image. See FastImage fallback. */
  fallback?: boolean;
};

type ResizeMode = 'contain' | 'cover' | 'stretch' | 'center';

const RESIZE_MODE_MAP = {
  center: FastImage.resizeMode.center,
  contain: FastImage.resizeMode.contain,
  cover: FastImage.resizeMode.cover,
  stretch: FastImage.resizeMode.stretch,
} as const satisfies Record<
  ResizeMode,
  (typeof FastImage.resizeMode)[keyof typeof FastImage.resizeMode]
>;

type Priority = 'low' | 'normal' | 'high';

const PRIORITY_MAP = {
  high: FastImage.priority.high,
  low: FastImage.priority.low,
  normal: FastImage.priority.normal,
} as const;

export type NetworkImageSource = {
  uri: string;
  headers?: Record<string, string>;
};

export const NetworkImage = forwardRef<unknown, NetworkImageProps>(
  function NetworkImage({
    source,
    style,
    resizeMode = 'cover',
    priority = 'normal',
    defaultSource,
    fallback = false,
  }) {
    const fastImageResizeMode =
      RESIZE_MODE_MAP[resizeMode] ?? FastImage.resizeMode.cover;
    const fastImagePriority =
      PRIORITY_MAP[priority] ?? FastImage.priority.normal;
    return (
      <FastImage
        style={style as any}
        source={{
          headers: source.headers,
          priority: fastImagePriority,
          uri: source.uri,
        }}
        resizeMode={fastImageResizeMode}
        defaultSource={defaultSource}
        fallback={fallback}
      />
    );
  },
) as FC<NetworkImageProps>;
