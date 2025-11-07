import React, { useEffect } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor, RootState } from './redux/store';
import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';
import { setUser, clearUser, setUserProfile } from './redux/slices/auth';
import Toast from 'react-native-toast-message';
import AppNavigator from './navigation/appnavigation';
import AuthNavigator from './navigation/authnavigation';
import { StatusBar } from 'react-native';

const Main = () => {
  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn);

  return (
    <>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      {isLoggedIn ? <AppNavigator /> : <AuthNavigator />}
      <Toast />
    </>
  );
};

const App = () => (
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <Main />
    </PersistGate>
  </Provider>
);

export default App;
