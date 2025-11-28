import React, { useState } from 'react';
import {
  TextInput as RNTextInput,
  StyleSheet,
  View,
  Text,
  KeyboardTypeOptions,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import colors from '../../constants/colors';

interface Props {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  error?: string;
  keyboardType?: KeyboardTypeOptions;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode; // ✅ NEW

  inputStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  wrapperStyle?: StyleProp<ViewStyle>;
  placeholderColor?: string;
  textColor?: string;
  borderColor?: string;

  multiline?: boolean;
  numberOfLines?: number;

  editable?: boolean;
}

const TextInput: React.FC<Props> = ({
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  error,
  keyboardType,
  leftIcon,
  rightIcon, // ✅ NEW

  inputStyle,
  containerStyle,
  wrapperStyle,
  placeholderColor = colors.white,
  textColor = colors.white,
  borderColor = colors.inputBorder,

  multiline = false,
  numberOfLines = 1,

  editable = true,
}) => {
  const [hidePassword, setHidePassword] = useState(secureTextEntry);

  const togglePasswordVisibility = () => {
    setHidePassword(!hidePassword);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={[styles.inputWrapper, wrapperStyle]}>
        {leftIcon && (
          <View
            style={[
              styles.leftIcon,
              multiline && { top: 10 }       
            ]}
          >
            {leftIcon}
          </View>
        )}

        <RNTextInput
          placeholder={placeholder}
          placeholderTextColor={placeholderColor}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          style={[
            styles.input,
            {
              color: textColor,
              borderColor: borderColor,
              paddingLeft: leftIcon ? 40 : 10,
              paddingRight: rightIcon || secureTextEntry ? 40 : 10, 
              textAlignVertical: multiline ? 'top' : 'center',
            },
            inputStyle,
          ]}
          secureTextEntry={hidePassword}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={numberOfLines}
        />

        {secureTextEntry && (
          <TouchableOpacity
            style={styles.eyeIcon}
            onPress={togglePasswordVisibility}
          >
            <Text style={{ color: textColor }}>
              {hidePassword ? '🙈' : '👁️'}
            </Text>
          </TouchableOpacity>
        )}

        {rightIcon && !secureTextEntry && ( // ✅ Show right icon if not secureTextEntry toggle
          <View style={styles.rightIcon}>{rightIcon}</View>
        )}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  leftIcon: {
    position: 'absolute',
    left: 10,
    zIndex: 1,
  },
  rightIcon: {
    position: 'absolute',
    right: 10,
    zIndex: 1,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    padding: 10,
    borderRadius: 5,
  },
  eyeIcon: {
    position: 'absolute',
    right: 10,
  },
  error: {
    color: colors.error,
    marginTop: 5,
    fontSize: 12,
  },
});

export default TextInput;
