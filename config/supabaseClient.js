import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY } from '@env';


const AsyncStorageAdapter = {
  setItem: (key, value) => {
  
    return AsyncStorage.setItem(key, value);
  },
  getItem: (key) => {
  
    return AsyncStorage.getItem(key);
  },
  removeItem: (key) => {

    return AsyncStorage.removeItem(key);
  },
};


const supabase = createClient(
  EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      
      storageKey: 'supabase-auth-storage', 
    
      storage: AsyncStorageAdapter,
   
      autoRefreshToken: true,
     
      persistSession: true,
    
      detectSessionInUrl: false, 
    },
  
  }
);

export default supabase;