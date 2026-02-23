import ProfileError from '@/components/Errors/ProfileError';
import NotificationBell from '@/components/Notifications/NotificationBell';
import ProfileSkeleton from '@/components/Skeleton/ProfileSkeleton';
import { useAuthSessionStore } from '@/store/authSessionStore';
import { Ionicons } from '@expo/vector-icons';
import { createClient } from '@supabase/supabase-js';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
} from 'react-native';
import { useGetProfileData } from '../../hooks/useAuth';

const supabaseUrl = 'https://mjuflmbpbpsltvbjuqzj.supabase.co';
const supabaseAnonKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1qdWZsbWJwYnBzbHR2Ymp1cXpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU1NzQ5MzYsImV4cCI6MjA4MTE1MDkzNn0.4be5UDBeAS1PULHBqxnudo9-i3zOi4Ft5JDVICIhqpg';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
};

const StarRow = ({ rating, size = 14 }: { rating: number; size?: number }) => (
  <View style={{ flexDirection: 'row', gap: 2 }}>
    {[1, 2, 3, 4, 5].map((s) => (
      <Text
        key={s}
        style={{ fontSize: size, color: s <= Math.round(rating) ? '#FFC107' : '#D1D5DB' }}
      >
        ★
      </Text>
    ))}
  </View>
);

const ProfileScreen = () => {
  const [refreshing, setRefreshing] = useState(false);
  const { data: profileData, isLoading, error, refetch } = useGetProfileData();
  const dataUser = profileData?.data ?? null;
  const { clearAuth } = useAuthSessionStore();

  const ratingAsWorker = dataUser?.ratingStats?.asWorker?.average ?? 0;
  const countAsWorker = dataUser?.ratingStats?.asWorker?.count ?? 0;
  const ratingAsEmployer = dataUser?.ratingStats?.asEmployer?.average ?? 0;
  const countAsEmployer = dataUser?.ratingStats?.asEmployer?.count ?? 0;

  const displayRating = countAsWorker > 0 ? ratingAsWorker : ratingAsEmployer;
  const displayCount = countAsWorker > 0 ? countAsWorker : countAsEmployer;
  const displayRatingLabel = countAsWorker > 0 ? 'como trabajador' : 'como empleador';

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (_) {}
    clearAuth();
    router.replace('/auth/LoginScreen');
  };

  if (isLoading) return <ProfileSkeleton />;
  if (error) return <ProfileError />;

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#1142d4']}
          tintColor="#1142d4"
        />
      }
    >
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi Perfil</Text>
        <View style={styles.headerActions}>
          <NotificationBell iconColor="#fff" iconSize={24} />
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/EditarPerfil',
                params: { user: JSON.stringify(dataUser) },
              })
            }
          >
            <Ionicons name="create-outline" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Avatar + nombre + ubicación + habilidades ── */}
      <View style={styles.profileSection}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            {dataUser?.imageProfile ? (
              <Image
                source={{ uri: dataUser.imageProfile }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="person" size={80} color="#D4A574" />
            )}
          </View>
          <TouchableOpacity style={styles.editButton}>
            <Ionicons name="camera" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <Text style={styles.userName}>{dataUser?.fullName ?? '—'}</Text>

        {dataUser?.address ? (
          <View style={styles.locationContainer}>
            <Ionicons name="location" size={16} color="#64B5F6" />
            <Text style={styles.locationText}>{dataUser.address}</Text>
          </View>
        ) : null}

        {Array.isArray(dataUser?.hability) && dataUser.hability.length > 0 && (
          <View style={styles.habilitiesRow}>
            {dataUser.hability.map((h: string) => (
              <View key={h} style={styles.habilityChip}>
                <Text style={styles.habilityChipText}>{h}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* ── Stats ── */}
      <View style={styles.statsContainer}>
        {/* Calificación */}
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <Ionicons name="star" size={24} color="#1E3A8A" />
          </View>
          <Text style={styles.statNumber}>
            {displayRating % 1 === 0 ? `${displayRating}.0` : displayRating.toFixed(1)}
          </Text>
          <StarRow rating={displayRating} size={13} />
          <Text style={styles.statLabel}>
            {displayCount > 0
              ? `${displayCount} reseña${displayCount > 1 ? 's' : ''}`
              : 'Sin reseñas'}
          </Text>
          {displayCount > 0 && <Text style={styles.statSublabel}>{displayRatingLabel}</Text>}
        </View>

        {/* Changas publicadas */}
        <View style={styles.statCard}>
          <View style={[styles.statIconContainer, { backgroundColor: '#DBEAFE' }]}>
            <Ionicons name="briefcase" size={24} color="#1E3A8A" />
          </View>
          <Text style={styles.statNumber}>{dataUser?.totalWorks ?? 0}</Text>
          <Text style={styles.statLabel}>Changas{'\n'}Publicadas</Text>
        </View>
      </View>

      {/* ── Sobre mí ── */}
      {dataUser?.description ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SOBRE MÍ</Text>
          <View style={styles.card}>
            <Text style={styles.aboutText}>{dataUser.description}</Text>
          </View>
        </View>
      ) : null}

      {/* ── Comentarios ── */}
      {Array.isArray(dataUser?.comments) && dataUser.comments.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>COMENTARIOS ({dataUser.comments.length})</Text>

          {dataUser.comments.map((c: any, i: number) => (
            <View key={i} style={styles.commentCard}>
              <View style={styles.commentHeader}>
                {c.reviewerImage ? (
                  <Image source={{ uri: c.reviewerImage }} style={styles.reviewerAvatar} />
                ) : (
                  <View style={[styles.reviewerAvatar, styles.reviewerAvatarFallback]}>
                    <Ionicons name="person" size={20} color="#9CA3AF" />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewerName}>{c.reviewerName}</Text>
                  <View style={styles.commentMeta}>
                    <StarRow rating={c.score ?? 0} size={13} />
                    <View
                      style={[
                        styles.typeBadge,
                        c.type === 'employer' ? styles.typeBadgeEmployer : styles.typeBadgeWorker,
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeBadgeText,
                          { color: c.type === 'employer' ? '#1E3A8A' : '#065F46' },
                        ]}
                      >
                        {c.type === 'employer' ? 'Como empleador' : 'Como trabajador'}
                      </Text>
                    </View>
                  </View>
                </View>
                <Text style={styles.commentDate}>{formatDate(c.createdAt)}</Text>
              </View>

              {c.comment ? <Text style={styles.commentText}>"{c.comment}"</Text> : null}
            </View>
          ))}
        </View>
      )}

      {/* ── Cerrar sesión ── */}
      <TouchableOpacity style={styles.btnSalir} activeOpacity={0.8} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.btnSalirText}>Cerrar Sesión</Text>
      </TouchableOpacity>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },

  // Header
  header: {
    backgroundColor: '#1E3A8A',
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  settingsButton: { padding: 8 },

  // Avatar / profile
  profileSection: { alignItems: 'center', marginTop: -50, marginBottom: 20 },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#E8D4B8',
    borderWidth: 6,
    borderColor: '#FCD34D',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%', borderRadius: 70 },
  editButton: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: '#3B82F6',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  userName: { fontSize: 26, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  locationContainer: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 },
  locationText: { fontSize: 15, color: '#64B5F6' },

  // Habilidades chips
  habilitiesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 20,
    marginTop: 4,
  },
  habilityChip: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  habilityChipText: { fontSize: 12, fontWeight: '600', color: '#1E3A8A' },

  // Stats
  statsContainer: { flexDirection: 'row', paddingHorizontal: 20, gap: 16, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: { fontSize: 30, fontWeight: 'bold', color: '#1E3A8A' },
  statLabel: { fontSize: 13, color: '#9CA3AF', textAlign: 'center' },
  statSublabel: { fontSize: 11, color: '#CBD5E1', textAlign: 'center' },

  // Generic section
  section: { paddingHorizontal: 20, marginBottom: 24 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    marginBottom: 12,
    letterSpacing: 0.8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  aboutText: { fontSize: 15, color: '#6B7280', fontStyle: 'italic', lineHeight: 22 },

  // Comments
  commentCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  commentHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  reviewerAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#E5E7EB' },
  reviewerAvatarFallback: { justifyContent: 'center', alignItems: 'center' },
  reviewerName: { fontSize: 14, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  commentMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  typeBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  typeBadgeEmployer: { backgroundColor: '#DBEAFE' },
  typeBadgeWorker: { backgroundColor: '#D1FAE5' },
  typeBadgeText: { fontSize: 11, fontWeight: '600' },
  commentDate: { fontSize: 11, color: '#9CA3AF' },
  commentText: { fontSize: 14, color: '#4B5563', lineHeight: 20, fontStyle: 'italic' },

  // Logout
  btnSalir: {
    backgroundColor: '#EF4444',
    marginHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  btnSalirText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

export default ProfileScreen;
