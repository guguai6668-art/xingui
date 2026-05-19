import React, { useMemo, useRef } from "react";
import { Animated, StyleSheet } from "react-native";
import {
  PanGestureHandler,
  PinchGestureHandler,
  RotationGestureHandler,
  State,
} from "react-native-gesture-handler";
import type { StickerData } from "../../types/diary";

type Props = {
  sticker: StickerData;
  onChange: (next: StickerData) => void;
};

export default function StickerItem({ sticker, onChange }: Props) {
  const panRef = useRef<any>(null);
  const pinchRef = useRef<any>(null);
  const rotateRef = useRef<any>(null);

  const panX = useRef(new Animated.Value(sticker.x)).current;
  const panY = useRef(new Animated.Value(sticker.y)).current;
  const scale = useRef(new Animated.Value(sticker.width / 96)).current;
  const rotate = useRef(new Animated.Value(sticker.rotation)).current;

  const 上次位移 = useRef({ x: sticker.x, y: sticker.y });
  const 上次缩放 = useRef(sticker.width / 96);
  const 上次旋转 = useRef(sticker.rotation);

  const 旋转插值 = useMemo(
    () =>
      rotate.interpolate({
        inputRange: [-Math.PI, Math.PI],
        outputRange: ["-3.1416rad", "3.1416rad"],
      }),
    [rotate]
  );

  const 结束并回写 = () => {
    const scaleValue = Math.max(0.4, Math.min(2.4, 上次缩放.current));
    const next: StickerData = {
      ...sticker,
      x: 上次位移.current.x,
      y: 上次位移.current.y,
      rotation: 上次旋转.current,
      width: 96 * scaleValue,
      height: 96 * scaleValue,
    };
    onChange(next);
  };

  return (
    <PanGestureHandler
      ref={panRef}
      simultaneousHandlers={[pinchRef, rotateRef]}
      onGestureEvent={(evt) => {
        const { translationX, translationY } = evt.nativeEvent;
        panX.setValue(上次位移.current.x + translationX);
        panY.setValue(上次位移.current.y + translationY);
      }}
      onHandlerStateChange={(evt) => {
        if (evt.nativeEvent.oldState === State.ACTIVE) {
          上次位移.current = {
            x: 上次位移.current.x + evt.nativeEvent.translationX,
            y: 上次位移.current.y + evt.nativeEvent.translationY,
          };
          panX.setValue(上次位移.current.x);
          panY.setValue(上次位移.current.y);
          结束并回写();
        }
      }}
    >
      <Animated.View style={[styles.wrap, { transform: [{ translateX: panX }, { translateY: panY }] }]}>
        <RotationGestureHandler
          ref={rotateRef}
          simultaneousHandlers={[panRef, pinchRef]}
          onGestureEvent={(evt) => {
            rotate.setValue(上次旋转.current + evt.nativeEvent.rotation);
          }}
          onHandlerStateChange={(evt) => {
            if (evt.nativeEvent.oldState === State.ACTIVE) {
              上次旋转.current += evt.nativeEvent.rotation;
              rotate.setValue(上次旋转.current);
              结束并回写();
            }
          }}
        >
          <Animated.View>
            <PinchGestureHandler
              ref={pinchRef}
              simultaneousHandlers={[panRef, rotateRef]}
              onGestureEvent={(evt) => {
                const nextScale = Math.max(0.4, Math.min(2.4, 上次缩放.current * evt.nativeEvent.scale));
                scale.setValue(nextScale);
              }}
              onHandlerStateChange={(evt) => {
                if (evt.nativeEvent.oldState === State.ACTIVE) {
                  上次缩放.current = Math.max(0.4, Math.min(2.4, 上次缩放.current * evt.nativeEvent.scale));
                  scale.setValue(上次缩放.current);
                  结束并回写();
                }
              }}
            >
              <Animated.Image
                source={{ uri: sticker.uri }}
                style={[
                  styles.image,
                  {
                    transform: [{ scale }, { rotate: 旋转插值 }],
                  },
                ]}
              />
            </PinchGestureHandler>
          </Animated.View>
        </RotationGestureHandler>
      </Animated.View>
    </PanGestureHandler>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  image: {
    width: 96,
    height: 96,
  },
});
