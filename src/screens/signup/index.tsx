import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import database from '@react-native-firebase/database';

import strings from '../../constants/strings';
import TextInput from '../../components/textinput';
import Button from '../../components/button';
import { showToast } from '../../components/toast';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/authnavigation';
import { useNavigation } from '@react-navigation/native';

// @ts-ignore
import Ionicons from 'react-native-vector-icons/Ionicons';
// @ts-ignore
import AntDesign from 'react-native-vector-icons/AntDesign';
import Label from '../../components/label';
import DeviceInfo from 'react-native-device-info';

type SignUpScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'SignUp'
>;

const signUpValidationSchema = Yup.object().shape({
  orgCode: Yup.string().required('Organization code is required'),
  employeeCode: Yup.string().required('Employee code is required'),
  fullName: Yup.string().required('Full name is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Confirm password is required'),
});

const SignUp = () => {
  const navigation = useNavigation<SignUpScreenNavigationProp>();

  const handleSignUp = async (values: {
    orgCode: string;
    employeeCode: string;
    fullName: string;
    password: string;
    confirmPassword: string;
  }) => {
    try {
      console.log('➡️ handleSignUp: STARTED with values:', values);

      const orgPath = `attendance/${values.orgCode}`;
      console.log('📌 Firebase path:', orgPath);

      const snapshot = await database().ref(orgPath).once('value');

      console.log('📌 Firebase snapshot.exists():', snapshot.exists());
      console.log('📌 Firebase snapshot.val():', snapshot.val());

      if (!snapshot.exists()) {
        showToast('error', 'Invalid Organization Code');
        console.log('❌ Org code not found in Firebase');
        return;
      }

      const orgConfig = snapshot.val();
      const { host, api_key_name, api_key_value } = orgConfig;

      console.log('📌 Fetched orgConfig:', orgConfig);

      if (!host || !api_key_name || !api_key_value) {
        showToast('error', 'Invalid Organization Config');
        console.log('❌ Missing host / api_key_name / api_key_value');
        return;
      }

      await AsyncStorage.setItem('host_', host);
      await AsyncStorage.setItem('host_header_key', api_key_name);
      await AsyncStorage.setItem('host_header_value', api_key_value);

      const deviceID = await DeviceInfo.getUniqueId();

      // ✅ Use encodeURIComponent for full name!
      const registerUrl = `${host}Register.aspx?Empcode=${values.employeeCode}&Name=${encodeURIComponent(
        values.fullName
      )}&Deviceid=${deviceID}&Password=${values.password}`;

      console.log('📌 Register URL:', registerUrl);

      // ✅ Check final headers
      const headers = {
        'Content-Type': 'application/json',
        [api_key_name]: api_key_value,
      };
      console.log('📌 Final Headers:', headers);

      const response = await axios.get(registerUrl, {
        headers,
      });

      console.log('✅ REGISTER RESPONSE:', JSON.stringify(response.data, null, 2));

      const { Result } = response.data;

      if (Result === 'congratulations your registration is successful.') {
        showToast('success', Result);
        navigation.navigate('Login');
      } else {
        Alert.alert(
          'Sign Up Failed',
          Result || 'An unexpected error occurred.',
          [
            { text: 'OK' }
          ],
          { cancelable: true }
        );
      }
    } catch (error: any) {
      console.log('🔥 SIGNUP ERROR:', JSON.stringify(error, null, 2));

      Alert.alert(
        'Sign Up Failed',
        error.message || 'An unexpected error occurred.',
        [
          { text: 'OK' }
        ],
        { cancelable: true }
      );

      //showToast('error', error.message || 'Something went wrong');
    }
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled">
          {/* ✅ Back button + Title */}
          <View style={styles.titleRow}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}>
              <AntDesign name="arrowleft" size={20} color="#000" />
            </TouchableOpacity>
            <Text style={styles.title}>{strings.signUp}</Text>
          </View>

          {/* ✅ Logo */}
          <View style={styles.logoContainer}>
            <Image
              source={require('../../assets/images/report.jpeg')}
              style={styles.logo}
              resizeMode="cover"
            />
          </View>

          <Label text={strings.appName} />

          <Formik
            initialValues={{
              orgCode: '',
              employeeCode: '',
              fullName: '',
              password: '',
              confirmPassword: '',
            }}
            validationSchema={signUpValidationSchema}
            onSubmit={handleSignUp}>
            {({
              handleChange,
              handleSubmit,
              values,
              errors,
              touched,
            }) => (
              <>
                <TextInput
                  placeholder={strings.orgCode}
                  value={values.orgCode}
                  onChangeText={handleChange('orgCode')}
                  error={touched.orgCode ? errors.orgCode : undefined}
                  leftIcon={
                    <Ionicons
                      name="business-outline"
                      size={20}
                      color="#fff"
                    />
                  }
                  inputStyle={styles.input}
                  textColor="#fff"
                  placeholderColor="#ccc"
                />
                <TextInput
                  placeholder={strings.employeeCode}
                  value={values.employeeCode}
                  onChangeText={handleChange('employeeCode')}
                  error={touched.employeeCode ? errors.employeeCode : undefined}
                  leftIcon={
                    <Ionicons name="mail-outline" size={20} color="#fff" />
                  }
                  inputStyle={styles.input}
                  textColor="#fff"
                  placeholderColor="#ccc"
                />
                <TextInput
                  placeholder={strings.fullName}
                  value={values.fullName}
                  onChangeText={handleChange('fullName')}
                  error={touched.fullName ? errors.fullName : undefined}
                  leftIcon={
                    <Ionicons name="person-outline" size={20} color="#fff" />
                  }
                  inputStyle={styles.input}
                  textColor="#fff"
                  placeholderColor="#ccc"
                />
                <TextInput
                  placeholder={strings.password}
                  value={values.password}
                  onChangeText={handleChange('password')}
                  secureTextEntry
                  error={touched.password ? errors.password : undefined}
                  leftIcon={
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color="#fff"
                    />
                  }
                  inputStyle={styles.input}
                  textColor="#fff"
                  placeholderColor="#ccc"
                />
                <TextInput
                  placeholder={strings.confirmPassword}
                  value={values.confirmPassword}
                  onChangeText={handleChange('confirmPassword')}
                  secureTextEntry
                  error={
                    touched.confirmPassword ? errors.confirmPassword : undefined
                  }
                  leftIcon={
                    <Ionicons
                      name="lock-closed-outline"
                      size={20}
                      color="#fff"
                    />
                  }
                  inputStyle={styles.input}
                  textColor="#fff"
                  placeholderColor="#ccc"
                />
                <Button
                  title={strings.signup}
                  onPress={handleSubmit}
                  backgroundColor="#FFC107"
                  textColor="#000"
                  style={styles.button}
                />

                <TouchableOpacity
                  onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.link}>
                    Already have an account? Sign In
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#003366',
  },
  keyboardContainer: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    padding: 20,
    marginTop: 40,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 8,
    marginRight: 10,
  },
  title: {
    fontSize: 22,
    color: '#FFC107',
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 10,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
  },
  input: {
    backgroundColor: '#0f2a45',
    borderRadius: 20,
    paddingLeft: 40,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    marginTop: 20,
  },
  link: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 15,
    textDecorationLine: 'underline',
  },
});

export default SignUp;
