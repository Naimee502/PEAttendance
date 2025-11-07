import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  isLoggedIn: boolean;
  user: null | any; 
  profile: null | any; 
}

const initialState: AuthState = {
  isLoggedIn: false,
  user: null,
  profile: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<any>) {
      state.isLoggedIn = true;
      state.user = action.payload;
    },
    clearUser(state) {
      state.isLoggedIn = false;
      state.user = null;
      state.profile = null; // clear too
    },
    setUserProfile(state, action: PayloadAction<any>) {
      state.profile = action.payload;
    },
  },
});

export const { setUser, clearUser, setUserProfile } = authSlice.actions;

export default authSlice.reducer;
