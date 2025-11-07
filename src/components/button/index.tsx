import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  StyleProp,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import colors from '../../constants/colors';

interface Props {
  title: string;
  onPress: () => void;
  backgroundColor?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  loading?: boolean;
}

const Button: React.FC<Props> = ({
  title,
  onPress,
  backgroundColor = colors.primary,
  textColor = colors.background,
  style,
  textStyle,
  disabled = false,
  loading = false,
}) => {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: isDisabled ? colors.error : backgroundColor },
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
    >
      <View style={styles.contentRow}>
        {loading && (
          <ActivityIndicator
            size="small"
            color={textColor}
            style={{ marginRight: 8 }}
          />
        )}
        <Text
          style={[
            styles.buttonText,
            { color: textColor },
            textStyle,
          ]}
        >
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginVertical: 10,
  },
  buttonText: {
    fontSize: 16,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default Button;
