import ReportModal from '@/components/Reports/ReportModal';
import { useWorkDetails } from '@/hooks/useWork';
import { useAuthSessionStore } from '@/store/authSessionStore';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type ApplicationStatus = 'pending' | 'accepted' | 'rejected' | 'completed';

interface ApplicationData {
  application: {
    id: string;
    status: ApplicationStatus;
    createdAt: string;
  };
  employer: {
    id: string;
    fullName: string;
    email: string;
    imageProfile: string;
    ratingStats?: any;
    // Campos directos del response
    employerRating?: number;
    employerRatingCount?: number;
  };
  work: {
    id: string;
    title: string;
    description: string;
    location: string;
    status: string;
    imageWork?: string[] | any[];
  };
}

const ApplicationDetailsScreen = () => {
  const { applicationData } = useLocalSearchParams<{ applicationData?: string }>();
  const [showReportModal, setShowReportModal] = useState(false);
  const { user } = useAuthSessionStore();

  let data: ApplicationData | null = null;
  try {
    if (applicationData) data = JSON.parse(applicationData);
  } catch (error) {
    console.log('Error parsing application data', error);
  }

  const { data: workDetails } = useWorkDetails(data?.work?.id || '');

  if (!data) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1142d4" />
          <Text style={styles.loadingText}>Cargando detalles...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  // ── Estrellas con color amarillo, puntaje y cantidad ──────────────────────
  const renderStars = (rating: number = 0, count: number = 0) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating - fullStars >= 0.5;
    const displayRating = rating % 1 === 0 ? `${rating}.0` : rating.toFixed(1);

    return (
      <View style={styles.employerRatingContainer}>
        {/* Fila de estrellas */}
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => {
            let color = '#D1D5DB';
            if (star <= fullStars) color = '#FFC107';
            else if (star === fullStars + 1 && hasHalf) color = '#FFDB70';
            return (
              <Text key={star} style={[styles.starIcon, { color }]}>
                ★
              </Text>
            );
          })}
        </View>
        {/* Puntaje + cantidad */}
        <View style={styles.ratingTextRow}>
          <Text style={styles.ratingScore}>{displayRating}</Text>
          <Text style={styles.ratingCountText}>
            ({count} {count === 1 ? 'calificación' : 'calificaciones'})
          </Text>
        </View>
      </View>
    );
  };

  const getStatusConfig = (status: ApplicationStatus) => {
    switch (status) {
      case 'pending':
        return {
          label: 'PENDIENTE',
          bgColor: '#FEF3C7',
          textColor: '#92400E',
          description: 'Tu postulación está siendo revisada',
        };
      case 'accepted':
        return {
          label: 'ACEPTADA',
          bgColor: '#D1FAE5',
          textColor: '#065F46',
          description: '¡Felicidades! Tu postulación fue aceptada',
        };
      case 'rejected':
        return {
          label: 'RECHAZADA',
          bgColor: '#FEE2E2',
          textColor: '#991B1B',
          description: 'Tu postulación fue rechazada',
        };
      case 'completed':
        return {
          label: 'FINALIZADA',
          bgColor: '#E5E7EB',
          textColor: '#374151',
          description: 'El trabajo fue completado',
        };
    }
  };

  const canReport = () => {
    if (!user || !data || !workDetails) return false;
    const currentUserId = user.id;
    const employerId =
      typeof workDetails.employerId === 'object'
        ? workDetails.employerId?._id || workDetails.employerId?.id
        : workDetails.employerId;
    const selectedWorkerId =
      typeof workDetails.selectedWorkerId === 'object'
        ? workDetails.selectedWorkerId?._id || workDetails.selectedWorkerId?.id
        : workDetails.selectedWorkerId;
    return selectedWorkerId && (currentUserId === employerId || currentUserId === selectedWorkerId);
  };

  const statusConfig = getStatusConfig(data.application.status);

  // ratingStats tiene forma { asEmployer: { average, count }, asWorker: { average, count } }
  const employerRating =
    data.employer.ratingStats?.asEmployer?.average ??
    data.employer.ratingStats?.average ??
    data.employer.employerRating ??
    0;
  const employerRatingCount =
    data.employer.ratingStats?.asEmployer?.count ??
    data.employer.ratingStats?.count ??
    data.employer.employerRatingCount ??
    0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalles de Postulación</Text>
        {canReport() ? (
          <TouchableOpacity style={styles.navBtn} onPress={() => setShowReportModal(true)}>
            <Ionicons name="flag-outline" size={24} color="#DC2626" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Imagen del trabajo */}
        <View style={styles.imageSection}>
          {(() => {
            const workImage = Array.isArray(data.work.imageWork)
              ? data.work.imageWork[0]
              : data.work.imageWork;
            return workImage ? (
              <Image source={{ uri: workImage }} style={styles.workImage} resizeMode="cover" />
            ) : (
              <View style={[styles.workImage, styles.placeholderImage]}>
                <Text style={styles.placeholderText}>Sin imagen</Text>
              </View>
            );
          })()}
          <View style={[styles.statusBadgeOverlay, { backgroundColor: statusConfig.bgColor }]}>
            <Text style={[styles.statusTextOverlay, { color: statusConfig.textColor }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>

        {/* Contenido */}
        <View style={styles.mainContent}>
          <Text style={styles.workTitle}>{data.work.title}</Text>

          <View style={styles.statusDescriptionBox}>
            <Text style={[styles.statusDescription, { color: statusConfig.textColor }]}>
              {statusConfig.description}
            </Text>
          </View>

          {/* Info del trabajo */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Información del Trabajo</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>📍 Ubicación</Text>
              <Text style={styles.infoValue}>{data.work.location}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>📝 Descripción</Text>
              <Text style={styles.infoValue}>{data.work.description}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>📅 Postulado el</Text>
              <Text style={styles.infoValue}>{formatDate(data.application.createdAt)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>🔄 Estado del trabajo</Text>
              <Text style={styles.infoValue}>
                {data.work.status === 'open' ? 'Abierto' : 'Cerrado'}
              </Text>
            </View>
          </View>

          {/* Perfil del empleador */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Quién Publicó el Trabajo</Text>
            <View style={styles.employerCard}>
              <Image source={{ uri: data.employer.imageProfile }} style={styles.employerAvatar} />
              <View style={styles.employerInfo}>
                <Text style={styles.employerName}>{data.employer.fullName}</Text>
                <Text style={styles.employerEmail}>{data.employer.email}</Text>
                {renderStars(employerRating, employerRatingCount)}
              </View>
            </View>
          </View>

          {/* Botones */}
          <View style={styles.actionButtonsContainer}>
            {data.application.status === 'accepted' && (
              <>
                <TouchableOpacity style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Contactar Empleador</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Ver Chat</Text>
                </TouchableOpacity>
              </>
            )}
            {data.application.status === 'pending' && (
              <>
                <TouchableOpacity style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Contactar Empleador</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.dangerButton}>
                  <Text style={styles.dangerButtonText}>Cancelar Postulación</Text>
                </TouchableOpacity>
              </>
            )}
            {data.application.status === 'completed' && (
              <>
                <TouchableOpacity style={styles.primaryButton}>
                  <Text style={styles.primaryButtonText}>Ver Reseña</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.secondaryButton}>
                  <Text style={styles.secondaryButtonText}>Ver Perfil del Empleador</Text>
                </TouchableOpacity>
              </>
            )}
            {data.application.status === 'rejected' && (
              <TouchableOpacity style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Explorar Otros Trabajos</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={{ height: 40 }} />
        </View>
      </ScrollView>

      <ReportModal
        visible={showReportModal}
        onClose={() => setShowReportModal(false)}
        reportedUserId={data.employer.id}
        reportedUserName={data.employer.fullName}
        workId={data.work.id}
        workTitle={data.work.title}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F7' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  backText: { fontSize: 24, color: '#1142d4' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0D111B' },
  navBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  scrollView: { flex: 1 },
  imageSection: { width: '100%', height: 250, position: 'relative' },
  workImage: { width: '100%', height: '100%', backgroundColor: '#E5E7EB' },
  placeholderImage: { justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 16, color: '#9CA3AF' },
  statusBadgeOverlay: {
    position: 'absolute',
    top: 16,
    right: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  statusTextOverlay: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  mainContent: { padding: 16 },
  workTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0D111B',
    marginBottom: 16,
    lineHeight: 30,
  },
  statusDescriptionBox: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  statusDescription: { fontSize: 14, fontWeight: '500' },
  sectionContainer: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0D111B', marginBottom: 12 },
  infoRow: { marginBottom: 16 },
  infoLabel: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 4 },
  infoValue: { fontSize: 14, color: '#6B7280', lineHeight: 20 },
  employerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  employerAvatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#E5E7EB' },
  employerInfo: { flex: 1 },
  employerName: { fontSize: 16, fontWeight: '700', color: '#0D111B', marginBottom: 4 },
  employerEmail: { fontSize: 13, color: '#6B7280', marginBottom: 4 },

  // ── Rating ──
  employerRatingContainer: { marginTop: 6 },
  starsRow: { flexDirection: 'row', gap: 3, marginBottom: 4 },
  starIcon: { fontSize: 18 },
  ratingTextRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingScore: { fontSize: 13, fontWeight: '700', color: '#1a2332' },
  ratingCountText: { fontSize: 12, color: '#6B7280' },

  // Buttons
  actionButtonsContainer: { gap: 12 },
  primaryButton: {
    backgroundColor: '#1142d4',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryButtonText: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1142d4',
  },
  secondaryButtonText: { fontSize: 15, fontWeight: '600', color: '#1142d4' },
  dangerButton: {
    backgroundColor: '#D32F2F',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  dangerButtonText: { fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  loadingText: { fontSize: 16, color: '#6B7280', fontWeight: '500' },
});

export default ApplicationDetailsScreen;
