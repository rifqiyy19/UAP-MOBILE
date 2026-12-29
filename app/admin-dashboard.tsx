import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { supabase } from "../lib/supabase";

type Stats = {
  users: number;
  materials: number;
  completed: number;
  inProgress: number;
};

export default function AdminDashboard() {
  const router = useRouter();
  const { profile } = useAuth();

  const [stats, setStats] = useState<Stats>({
    users: 0,
    materials: 0,
    completed: 0,
    inProgress: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  const displayName = profile?.full_name?.trim() || "Admin";
  const initial = displayName.charAt(0).toUpperCase();

  async function loadStats() {
    try {
      const [profilesResult, materialsResult, tasksResult, progressResult] =
        await Promise.all([
          supabase.from("profiles").select("id").eq("role", "user"),

          supabase.from("materials").select("id"),

          supabase.from("onboarding_tasks").select("id").eq("is_active", true),

          supabase
            .from("user_progress")
            .select("user_id, task_id, is_completed"),
        ]);

      if (profilesResult.error) throw profilesResult.error;
      if (materialsResult.error) throw materialsResult.error;
      if (tasksResult.error) throw tasksResult.error;
      if (progressResult.error) throw progressResult.error;

      const users = profilesResult.data ?? [];
      const materials = materialsResult.data ?? [];
      const tasks = tasksResult.data ?? [];
      const progressRows = progressResult.data ?? [];

      let completed = 0;
      let inProgress = 0;

      users.forEach((user) => {
        const completedTasks = progressRows.filter(
          (row) =>
            row.user_id === user.id &&
            row.is_completed === true &&
            tasks.some((task) => task.id === row.task_id),
        ).length;

        const percentage = tasks.length
          ? Math.round((completedTasks / tasks.length) * 100)
          : 0;

        if (percentage === 100) {
          completed++;
        } else if (percentage > 0) {
          inProgress++;
        }
      });

      setStats({
        users: users.length,
        materials: materials.length,
        completed,
        inProgress,
      });
    } catch (error: any) {
      console.error("Gagal memuat ringkasan dashboard:", error.message);
    } finally {
      setLoadingStats(false);
    }
  }

  useEffect(() => {
    let active = true;

    const channelName = `admin-dashboard-realtime-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;

    const channel = supabase
      .channel(channelName)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => {
          if (active) void loadStats();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "materials" },
        () => {
          if (active) void loadStats();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "onboarding_tasks" },
        () => {
          if (active) void loadStats();
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_progress" },
        () => {
          if (active) void loadStats();
        },
      );

    void loadStats();

    channel.subscribe((status, err) => {
      console.log("[ADMIN REALTIME STATUS]:", status);

      if (err) {
        console.error("[ADMIN REALTIME ERROR]:", err);
      }
    });

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  const menus = [
    {
      icon: "US",
      title: "Manajemen Pengguna",
      description: "Kelola dan pantau akun pengguna.",
      route: "/users" as const,
      color: "#3978F6",
    },
    {
      icon: "MT",
      title: "Manajemen Materi",
      description: "Kelola materi dan panduan onboarding.",
      route: "/materials" as const,
      color: "#8B5CF6",
    },
    {
      icon: "PR",
      title: "Monitoring Progres",
      description: "Lihat perkembangan setiap pengguna.",
      route: "/progress" as const,
      color: "#10B981",
    },
    {
      icon: "AN",
      title: "Pengumuman",
      description: "Kirim informasi kepada pengguna.",
      route: "/announcements" as const,
      color: "#F59E0B",
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>ONBOARDING</Text>
            <Text style={styles.headerLabel}>ADMIN DASHBOARD</Text>
          </View>

          <Pressable
            style={styles.avatar}
            onPress={() => router.push("/profile")}
          >
            <Text style={styles.avatarText}>{initial}</Text>
          </Pressable>
        </View>

        <View style={styles.welcome}>
          <Text style={styles.greeting}>Selamat Datang, {displayName}!</Text>
          <Text style={styles.subtitle}>
            Kelola aktivitas onboarding dan pantau perkembangan pengguna melalui
            satu dashboard.
          </Text>
        </View>

        <View style={styles.banner}>
          <View style={styles.bannerIcon}>
            <Text style={styles.bannerSymbol}>?</Text>
          </View>
          <View style={styles.bannerContent}>
            <Text style={styles.bannerTitle}>Admin Control Center</Text>
            <Text style={styles.bannerText}>
              Pastikan setiap pengguna mendapatkan materi dan panduan onboarding
              yang dibutuhkan.
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Ringkasan Aktivitas</Text>
            <Text style={styles.sectionSubtitle}>
              Data terkini dari database
            </Text>
          </View>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.iconLabel}>USER</Text>
            {loadingStats ? (
              <ActivityIndicator color="#60A5FA" />
            ) : (
              <Text style={styles.number}>{stats.users}</Text>
            )}
            <Text style={styles.muted}>Total Pengguna</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.iconLabel, { color: "#A78BFA" }]}>MATERI</Text>
            {loadingStats ? (
              <ActivityIndicator color="#A78BFA" />
            ) : (
              <Text style={[styles.number, { color: "#A78BFA" }]}>
                {stats.materials}
              </Text>
            )}
            <Text style={styles.muted}>Total Materi</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.iconLabel, { color: "#34D399" }]}>
              SELESAI
            </Text>
            {loadingStats ? (
              <ActivityIndicator color="#34D399" />
            ) : (
              <Text style={[styles.number, { color: "#34D399" }]}>
                {stats.completed}
              </Text>
            )}
            <Text style={styles.muted}>Progres Selesai</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.iconLabel, { color: "#FBBF24" }]}>PROSES</Text>
            {loadingStats ? (
              <ActivityIndicator color="#FBBF24" />
            ) : (
              <Text style={[styles.number, { color: "#FBBF24" }]}>
                {stats.inProgress}
              </Text>
            )}
            <Text style={styles.muted}>Dalam Proses</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Menu Pengelolaan</Text>

        {menus.map((menu) => (
          <Pressable
            key={menu.title}
            style={({ pressed }) => [
              styles.menuCard,
              pressed && styles.menuPressed,
            ]}
            onPress={() => router.push(menu.route)}
          >
            <View
              style={[styles.menuIcon, { backgroundColor: menu.color + "25" }]}
            >
              <Text style={[styles.menuEmoji, { color: menu.color }]}>
                {menu.icon}
              </Text>
            </View>

            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>{menu.title}</Text>
              <Text style={styles.muted}>{menu.description}</Text>
            </View>

            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ))}

        <Text style={styles.footer}>YOUR EXPERIENCE. YOUR JOURNEY.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B1120" },
  content: { padding: 22, paddingBottom: 35 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },
  brand: {
    color: "#60A5FA",
    fontSize: 17,
    fontWeight: "900",
    letterSpacing: 2,
  },
  headerLabel: {
    color: "#64748B",
    fontSize: 10,
    marginTop: 5,
    letterSpacing: 1.5,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#FFFFFF", fontSize: 19, fontWeight: "900" },
  welcome: { marginBottom: 22 },
  greeting: { color: "#F8FAFC", fontSize: 23, fontWeight: "900" },
  subtitle: {
    color: "#94A3B8",
    fontSize: 13,
    marginTop: 7,
    lineHeight: 20,
  },
  banner: {
    backgroundColor: "#1E3A8A",
    borderRadius: 19,
    padding: 19,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 27,
  },
  bannerIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#3155A2",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  bannerSymbol: { color: "#FFFFFF", fontSize: 23, fontWeight: "900" },
  bannerContent: { flex: 1 },
  bannerTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },
  bannerText: {
    color: "#BFDBFE",
    fontSize: 12,
    marginTop: 5,
    lineHeight: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    color: "#F8FAFC",
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 14,
  },
  sectionSubtitle: {
    color: "#64748B",
    fontSize: 11,
    marginTop: -9,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#123C35",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#34D399",
    marginRight: 6,
  },
  liveText: {
    color: "#34D399",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 27,
  },
  statCard: {
    width: "48%",
    flexGrow: 1,
    minHeight: 112,
    backgroundColor: "#172338",
    borderRadius: 16,
    padding: 16,
    justifyContent: "center",
  },
  iconLabel: {
    color: "#60A5FA",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
  },
  number: {
    color: "#60A5FA",
    fontSize: 27,
    fontWeight: "900",
    marginTop: 9,
  },
  muted: { color: "#94A3B8", fontSize: 11, marginTop: 5 },
  menuCard: {
    backgroundColor: "#172338",
    borderRadius: 16,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 11,
  },
  menuPressed: { opacity: 0.7 },
  menuIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  menuEmoji: { fontSize: 14, fontWeight: "900", letterSpacing: 1 },
  menuContent: { flex: 1, marginLeft: 13 },
  menuTitle: { color: "#F8FAFC", fontSize: 14, fontWeight: "800" },
  arrow: { color: "#64748B", fontSize: 27, marginLeft: 8 },
  footer: {
    color: "#475569",
    fontSize: 9,
    letterSpacing: 2,
    textAlign: "center",
    marginTop: 25,
  },
});
