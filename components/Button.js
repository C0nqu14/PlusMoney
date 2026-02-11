import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';


const PRIMARY_COLOR = '#2D75E0'; 
const WHITE_COLOR = '#FFFFFF';
const SECONDARY_BG_COLOR = '#F3F4F6'; 
const DARK_TEXT_COLOR = '#111827';


const Button = ({ 
  title, 
  onPress, 
  disabled = false, 
  loading = false, 
  variant = 'primary', 
  customStyle = {} 
}) => {

  const buttonStyles = [
    styles.button,
    variant === 'primary' && styles.primary,
    variant === 'secondary' && styles.secondary,
    disabled && styles.disabled,
    customStyle, 
  ];

  const textStyles = [
    styles.text,
    variant === 'primary' && styles.primaryText,
    variant === 'secondary' && styles.secondaryText,
  ];

  const handlePress = loading || disabled ? null : onPress;

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={handlePress}
      activeOpacity={0.8}
      disabled={disabled || loading} 
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? WHITE_COLOR : DARK_TEXT_COLOR} />
      ) : (
        <Text style={textStyles}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {

    width: '100%', 
    borderRadius: 10, 
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15, 
    flexDirection: 'row',
    paddingVertical: 15, 
    paddingHorizontal: 16,
    minHeight: 55, 
  },
  primary: {
    backgroundColor: PRIMARY_COLOR, 
  },
  secondary: {
    backgroundColor: SECONDARY_BG_COLOR, 
    borderColor: PRIMARY_COLOR, 
    borderWidth: 1,
  },
  disabled: {
    opacity: 0.5, 
  },
  text: {
    fontSize: 16,
    fontWeight: '700', 
  },
  primaryText: {
    color: WHITE_COLOR,
  },
  secondaryText: {
    color: PRIMARY_COLOR, 
  },
});

export default Button;