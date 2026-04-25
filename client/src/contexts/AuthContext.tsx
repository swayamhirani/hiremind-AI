import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import axios from "axios";

/* ===============================
   USER TYPE
================================= */
interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  streak: number;
  totalInterviews: number;
  avgScore: number;
  createdAt: string;
}

/* ===============================
   CONTEXT TYPE
================================= */
interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<void>;

  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;

  logout: () => void;

  refreshUser: () => Promise<void>;
}

/* ===============================
   CONTEXT
================================= */
const AuthContext =
  createContext<AuthContextType | null>(
    null
  );

/* ===============================
   API URL
================================= */
const API =
  "http://localhost:8000/api/v1";

/* ===============================
   AXIOS DEFAULTS
================================= */
axios.defaults.headers.common[
  "Content-Type"
] = "application/json";

/* ===============================
   PROVIDER
================================= */
export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [token, setToken] =
    useState<string | null>(() =>
      localStorage.getItem(
        "hm_token"
      )
    );

  const [isLoading, setIsLoading] =
    useState(true);

  /* ===============================
     SET AUTH
  ================================= */
  const setAuth = (
    newToken: string,
    newUser: User
  ) => {
    localStorage.setItem(
      "hm_token",
      newToken
    );

    axios.defaults.headers.common[
      "Authorization"
    ] = `Bearer ${newToken}`;

    setToken(newToken);
    setUser(newUser);
  };

  /* ===============================
     CLEAR AUTH
  ================================= */
  const clearAuth = () => {
    localStorage.removeItem(
      "hm_token"
    );

    delete axios.defaults.headers.common[
      "Authorization"
    ];

    setToken(null);
    setUser(null);
  };

  /* ===============================
     REFRESH USER
  ================================= */
  const refreshUser =
    useCallback(async () => {
      const storedToken =
        localStorage.getItem(
          "hm_token"
        );

      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        axios.defaults.headers.common[
          "Authorization"
        ] = `Bearer ${storedToken}`;

        const { data } =
          await axios.get(
            `${API}/auth/me`
          );

        setUser(data);
        setToken(storedToken);
      } catch (error) {
        clearAuth();
      } finally {
        setIsLoading(false);
      }
    }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  /* ===============================
     LOGIN
  ================================= */
  const login = async (
    email: string,
    password: string
  ) => {
    try {
      const { data } =
        await axios.post(
          `${API}/auth/login`,
          {
            email,
            password,
          }
        );

      if (
        !data?.access_token ||
        !data?.user
      ) {
        throw new Error(
          "Invalid login response"
        );
      }

      setAuth(
        data.access_token,
        data.user
      );
    } catch (error: any) {
      throw error;
    }
  };

  /* ===============================
     REGISTER
  ================================= */
  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    try {
      const { data } =
        await axios.post(
          `${API}/auth/register`,
          {
            name,
            email,
            password,
          }
        );

      /* Case 1: token returned directly */
      if (
        data?.access_token &&
        data?.user
      ) {
        setAuth(
          data.access_token,
          data.user
        );
        return;
      }

      /* Case 2: only success message */
      await login(email, password);
    } catch (error: any) {
      throw error;
    }
  };

  /* ===============================
     LOGOUT
  ================================= */
  const logout = () => {
    clearAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated:
          !!user,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ===============================
   HOOK
================================= */
export const useAuth = () => {
  const ctx =
    useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return ctx;
};