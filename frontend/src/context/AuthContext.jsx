import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  auth,
  createUserWithEmailAndPassword,
  googleProvider,
  hasFirebaseConfig,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from "../firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(hasFirebaseConfig);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return undefined;
    }

    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      hasFirebaseConfig,
      getToken: () => user?.getIdToken() ?? null,
      login: (email, password) => signInWithEmailAndPassword(auth, email, password),
      register: async (displayName, email, password) => {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(credential.user, { displayName });
        return credential;
      },
      loginWithGoogle: () => signInWithPopup(auth, googleProvider),
      logout: () => signOut(auth)
    }),
    [loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }
  return context;
}
