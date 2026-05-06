import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

type Props = {
	children: React.ReactNode;
	onPress?: () => void;
	disabled?: boolean;
	style?: ViewStyle | ViewStyle[];
};

export default function Button({ children, onPress, disabled = false, style }: Props) {
	const scale = useSharedValue(1);
	const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: withSpring(scale.value) }] }));

	return (
		<Pressable
			onPress={onPress}
			onPressIn={() => (scale.value = 0.95)}
			onPressOut={() => (scale.value = 1)}
			disabled={disabled}
		>
			<Animated.View style={[styles.button, aStyle, disabled && styles.disabled, style] as any}>
				<Text style={styles.text}>{children}</Text>
			</Animated.View>
		</Pressable>
	);
}

export { Button };

const styles = StyleSheet.create({
	button: {
		backgroundColor: '#1A3A5C',
		paddingVertical: 12,
		paddingHorizontal: 16,
		borderRadius: 10,
		alignItems: 'center',
	},
	text: { color: '#fff', fontSize: 16, fontWeight: '700' },
	disabled: { opacity: 0.6 },
});
