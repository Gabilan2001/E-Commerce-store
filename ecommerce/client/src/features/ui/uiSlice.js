import { createSlice } from '@reduxjs/toolkit';

const loadDarkMode = () => {
  const saved = localStorage.getItem('darkMode');
  return saved === 'true';
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    darkMode: loadDarkMode(),
    sidebarOpen: false,
    searchQuery: '',
  },
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
      if (state.darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
  },
});

export const { toggleDarkMode, setSidebarOpen, setSearchQuery } = uiSlice.actions;
export default uiSlice.reducer;
