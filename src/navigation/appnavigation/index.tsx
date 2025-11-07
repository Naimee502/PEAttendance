import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from '../../screens/home';
import LocationMaster from '../../screens/locationmaster';
import AssignLocation from '../../screens/assignlocation';
import SearchLocation from '../../screens/searchlocation';
import AllLocation from '../../screens/alllocation';
import AllAssignLocation from '../../screens/allassignlocation';
import AttendancePunch from '../../screens/attendance';
import ViewAttendanceReport from '../../screens/report';

export type AppStackParamList = {
  Home: undefined;
  LocationMaster: undefined;
  AssignLocation: undefined;
  SearchLocation: undefined;
  AllLocation: undefined;
  AllAssignLocation: undefined;
  AttendancePunch: undefined;
  ViewAttendanceReport: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

const AppNavigator = () => (
  <NavigationContainer>
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="LocationMaster" component={LocationMaster} />
      <Stack.Screen name="AssignLocation" component={AssignLocation} />
      <Stack.Screen name="SearchLocation" component={SearchLocation} />
      <Stack.Screen name="AllLocation" component={AllLocation} />
      <Stack.Screen name="AllAssignLocation" component={AllAssignLocation} />
      <Stack.Screen name="AttendancePunch" component={AttendancePunch} />
      <Stack.Screen name="ViewAttendanceReport" component={ViewAttendanceReport} />
    </Stack.Navigator>
  </NavigationContainer>
);

export default AppNavigator;
