import React from 'react';
import { Text, StyleSheet } from 'react-native';
import colors from '../../constants/colors';

interface Props {
  text: string;
}

const Label: React.FC<Props> = ({ text }) => (
  <Text style={styles.label}>{text}</Text>
);

const styles = StyleSheet.create({
  label: {
    color: colors.white,
    fontSize: 24,
    textAlign: 'center',
    marginVertical: 20,
  },
});

export default Label;
