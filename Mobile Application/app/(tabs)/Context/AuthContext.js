import { createContext, useEffect, useState } from "react";
import * as SecureStore from "expo-secure-store";

export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(undefined); // important

 //const [userInfo, setUserInfo] = useState(null);
  useEffect(() => {
    (async () => {
      const u = await SecureStore.getItemAsync("userData");
      setUser(u ? JSON.parse(u) : null);
    })();
  }, []);

  const login = async (data) => {
    await SecureStore.setItemAsync("userData", JSON.stringify(data));
    setUser(data);
  };
  console.log("user info", user?.userName);
//console.log("test printing",user.userName);
//   const logout = async () => {
//     await SecureStore.deleteItemAsync("userData");
//     setUser(null);
//   };
const logout = async () => {
  console.log("Logout triggered");
  await SecureStore.deleteItemAsync("userData");
  setUser(null);
  console.log("User set to null");
};

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
