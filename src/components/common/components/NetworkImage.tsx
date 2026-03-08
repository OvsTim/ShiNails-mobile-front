import type {FC} from 'react';
import React, {forwardRef} from 'react';
import type {ImageStyle, StyleProp} from 'react-native';
import FastImage from '@d11/react-native-fast-image';

export type NetworkImageSource = {uri: string; headers?: Record<string, string>};

type ResizeMode = 'contain' | 'cover' | 'stretch' | 'center';

const RESIZE_MODE_MAP = {
  contain: FastImage.resizeMode.contain,
  cover: FastImage.resizeMode.cover,
  stretch: FastImage.resizeMode.stretch,
  center: FastImage.resizeMode.center,
} as const satisfies Record<ResizeMode, (typeof FastImage.resizeMode)[keyof typeof FastImage.resizeMode]>;

export type NetworkImageProps = {
  source: NetworkImageSource;
  style?: StyleProp<ImageStyle>;
  resizeMode?: ResizeMode;
};

export const NetworkImage = forwardRef<unknown, NetworkImageProps>(
  function NetworkImage({source, style, resizeMode = 'cover'}) {
    const fastImageResizeMode =
      RESIZE_MODE_MAP[resizeMode] ?? FastImage.resizeMode.cover;
    return (
      <FastImage
        style={style as any}
        source={{
          uri: source.uri,
          headers: source.headers,
          priority: FastImage.priority.normal,
        }}
        resizeMode={fastImageResizeMode}
      />
    );
  },
) as FC<NetworkImageProps>;
