"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  hasExistingStoredTrips,
  isWebCryptoAvailable,
  localAuthAdapter,
  type DisableProtectionResult,
  type LocalAuthProfile,
  type PasswordMutationResult,
  type VerifyCredentialsResult,
} from "@/lib/localAuth";

export type AuthStatus =
  | "checking"
  | "onboarding"
  | "locked"
  | "unlocked"
  | "open";

interface AuthContextValue {
  status: AuthStatus;
  profile: LocalAuthProfile | null;
  hasExistingData: boolean;
  cryptoSupported: boolean;
  isProtected: boolean;
  setupAccount: (username: string, password: string) => Promise<void>;
  signIn: (
    username: string,
    password: string,
  ) => Promise<VerifyCredentialsResult>;
  lockNow: () => void;
  changePassword: (
    currentPassword: string,
    nextPassword: string,
  ) => Promise<PasswordMutationResult>;
  disableProtection: (
    currentPassword: string,
  ) => Promise<DisableProtectionResult>;
  skipInitialSetup: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Estado inicial determinista ("checking") para garantizar 0 errores de hidratación SSR/cliente
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [profile, setProfile] = useState<LocalAuthProfile | null>(null);
  const [hasExistingData, setHasExistingData] = useState(false);
  const [cryptoSupported, setCryptoSupported] = useState(true);

  useEffect(() => {
    setCryptoSupported(isWebCryptoAvailable());
    setHasExistingData(hasExistingStoredTrips());

    const record = localAuthAdapter.loadRecord();
    if (record.enabled && record.profile) {
      setProfile(record.profile);
      if (localAuthAdapter.isSessionUnlocked(record.profile)) {
        setStatus("unlocked");
      } else {
        setStatus("locked");
      }
      return;
    }

    setProfile(null);
    if (record.skippedInitialSetup) {
      setStatus("open");
    } else {
      setStatus("onboarding");
    }
  }, []);

  const setupAccount = useCallback(
    async (username: string, password: string) => {
      const created = await localAuthAdapter.createAccount(username, password);
      setProfile(created);
      setStatus("unlocked");
    },
    [],
  );

  const signIn = useCallback(
    async (
      username: string,
      password: string,
    ): Promise<VerifyCredentialsResult> => {
      const result = await localAuthAdapter.verifyCredentials(
        username,
        password,
      );
      if (result.ok) {
        setProfile(result.profile);
        setStatus("unlocked");
      }
      return result;
    },
    [],
  );

  const lockNow = useCallback(() => {
    localAuthAdapter.clearSession();
    setStatus((current) => (current === "unlocked" ? "locked" : current));
  }, []);

  const changePassword = useCallback(
    async (
      currentPassword: string,
      nextPassword: string,
    ): Promise<PasswordMutationResult> => {
      const result = await localAuthAdapter.changePassword(
        currentPassword,
        nextPassword,
      );
      if (result.ok) {
        setProfile(result.profile);
      }
      return result;
    },
    [],
  );

  const disableProtection = useCallback(
    async (currentPassword: string): Promise<DisableProtectionResult> => {
      const result = await localAuthAdapter.disableProtection(currentPassword);
      if (result.ok) {
        setProfile(null);
        setStatus("open");
      }
      return result;
    },
    [],
  );

  const skipInitialSetup = useCallback(() => {
    localAuthAdapter.skipInitialSetup();
    setProfile(null);
    setStatus("open");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      profile,
      hasExistingData,
      cryptoSupported,
      isProtected: status === "unlocked" || status === "locked",
      setupAccount,
      signIn,
      lockNow,
      changePassword,
      disableProtection,
      skipInitialSetup,
    }),
    [
      status,
      profile,
      hasExistingData,
      cryptoSupported,
      setupAccount,
      signIn,
      lockNow,
      changePassword,
      disableProtection,
      skipInitialSetup,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
}
