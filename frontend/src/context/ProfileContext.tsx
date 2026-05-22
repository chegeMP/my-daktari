import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import { api } from "../lib/api";
import { getSupabase } from "../lib/supabase";
import type { Profile } from "../types";

interface ProfileContextValue {
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<Profile>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { accessToken } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshProfile = useCallback(async () => {
    if (!accessToken) {
      setProfile(null);
      return;
    }
    setLoading(true);
    try {
      const p = await api.getProfile(accessToken);
      setProfile(p);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const updateProfile = useCallback(
    async (data: Partial<Profile>) => {
      if (!accessToken) throw new Error("Not signed in");
      const updated = await api.updateProfile(accessToken, data);
      setProfile(updated);
      if (data.display_name !== undefined) {
        try {
          await getSupabase().auth.updateUser({
            data: { display_name: data.display_name },
          });
        } catch {
          /* profile saved; auth metadata sync is best-effort */
        }
      }
      return updated;
    },
    [accessToken],
  );

  const value = useMemo(
    () => ({ profile, loading, refreshProfile, updateProfile }),
    [profile, loading, refreshProfile, updateProfile],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}

/** Display name from profile DB, then auth metadata, then email prefix. */
export function useDisplayName(): string {
  const ctx = useContext(ProfileContext);
  const { user } = useAuth();

  const fromProfile = ctx?.profile?.display_name?.trim();
  if (fromProfile) return fromProfile;

  // Avoid flashing email prefix while profile is still loading
  if (ctx?.loading) {
    const fromMeta = (user?.user_metadata?.display_name as string | undefined)?.trim();
    if (fromMeta) return fromMeta;
    return "…";
  }

  return (
    (user?.user_metadata?.display_name as string | undefined)?.trim() ||
    user?.email?.split("@")[0] ||
    "there"
  );
}
