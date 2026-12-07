import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  ensureSeededStorage,
  getSessionUser,
  setSessionUser,
  loginUserPromise,
  registerUserPromise,
  toggleUserActivePromise,
} from "../services/feedbackService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    ensureSeededStorage();
    return getSessionUser();
  });
  const [users, setUsers] = useState(() => {
    ensureSeededStorage();
    try {
      return JSON.parse(localStorage.getItem("eduVoiceUsers") || "[]");
    } catch {
      return [];
    }
  });
  const [modalMode, setModalMode] = useState(null); // "login" | "register" | null
  const [redirectAfterLogin, setRedirectAfterLogin] = useState(null);
  const [prefillEmail, setPrefillEmail] = useState("");

  useEffect(() => {
    ensureSeededStorage();
  }, []);

  const syncUsers = useCallback((nextUsers) => {
    if (Array.isArray(nextUsers)) {
      setUsers(nextUsers);
    } else {
      try {
        setUsers(JSON.parse(localStorage.getItem("eduVoiceUsers") || "[]"));
      } catch {
        setUsers([]);
      }
    }
  }, []);

  const openLoginModal = useCallback((redirectPath = null, email = "") => {
    setRedirectAfterLogin(redirectPath);
    if (email) setPrefillEmail(email);
    setModalMode("login");
  }, []);

  const openRegisterModal = useCallback(() => {
    setModalMode("register");
  }, []);

  const closeAuthModal = useCallback(() => {
    setModalMode(null);
  }, []);

  const login = useCallback(async ({ email, password, department }) => {
    const user = await loginUserPromise({ email, password, department });
    setCurrentUser(user);
    syncUsers();
    setModalMode(null);
    return user;
  }, [syncUsers]);

  const register = useCallback(
    async (payload) => {
      const result = await registerUserPromise(payload);
      setUsers(result.users);
      setPrefillEmail(result.newUser.email);
      return result.newUser;
    },
    []
  );

  const logout = useCallback(() => {
    setSessionUser(null);
    setCurrentUser(null);
    setRedirectAfterLogin(null);
  }, []);

  const toggleUserActive = useCallback(async (userId) => {
    const updated = await toggleUserActivePromise(userId);
    setUsers(updated);
    return updated;
  }, []);

  const value = useMemo(
    () => ({
      currentUser,
      users,
      isAuthenticated: Boolean(currentUser),
      isAdmin: currentUser?.role === "admin",
      modalMode,
      redirectAfterLogin,
      prefillEmail,
      setPrefillEmail,
      setRedirectAfterLogin,
      openLoginModal,
      openRegisterModal,
      closeAuthModal,
      login,
      register,
      logout,
      syncUsers,
      toggleUserActive,
    }),
    [
      currentUser,
      users,
      modalMode,
      redirectAfterLogin,
      prefillEmail,
      openLoginModal,
      openRegisterModal,
      closeAuthModal,
      login,
      register,
      logout,
      syncUsers,
      toggleUserActive,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
