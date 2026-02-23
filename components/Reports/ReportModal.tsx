import { ReportCategory } from '@/app/types/IReportData.types';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { useCreateReport } from '@/hooks/useReports';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface ReportModalProps {
  visible: boolean;
  onClose: () => void;
  reportedUserId: string;
  reportedUserName?: string;
  workId?: string;
  workTitle?: string;
}

interface CategoryOption {
  value: ReportCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
}

const REPORT_CATEGORIES: CategoryOption[] = [
  {
    value: 'no_show',
    label: 'No se presentó',
    icon: 'person-remove-outline',
    description: 'El usuario no apareció en el trabajo acordado',
  },
  {
    value: 'unprofessional',
    label: 'Comportamiento no profesional',
    icon: 'warning-outline',
    description: 'Conducta inapropiada o poco profesional',
  },
  {
    value: 'unsafe_work',
    label: 'Trabajo inseguro',
    icon: 'shield-outline',
    description: 'Condiciones peligrosas o inseguras',
  },
  {
    value: 'harassment',
    label: 'Acoso o abuso',
    icon: 'alert-circle-outline',
    description: 'Acoso, abuso verbal o físico',
  },
  {
    value: 'fraud',
    label: 'Fraude o estafa',
    icon: 'ban-outline',
    description: 'Intento de fraude o estafa',
  },
  {
    value: 'poor_quality',
    label: 'Mala calidad',
    icon: 'thumbs-down-outline',
    description: 'Trabajo de baja calidad o incompleto',
  },
  {
    value: 'payment_issue',
    label: 'Problema de pago',
    icon: 'card-outline',
    description: 'Problemas relacionados con el pago',
  },
  {
    value: 'other',
    label: 'Otro',
    icon: 'ellipsis-horizontal-outline',
    description: 'Otro motivo no listado',
  },
];

const ReportModal: React.FC<ReportModalProps> = ({
  visible,
  onClose,
  reportedUserId,
  reportedUserName = 'este usuario',
  workId,
  workTitle,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | null>(null);
  const [reason, setReason] = useState('');
  const [step, setStep] = useState<1 | 2>(1); // 1: seleccionar categoría, 2: escribir razón

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const { mutate: createReport, isPending } = useCreateReport();
  const { showAlert } = useCustomAlert();

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      // Reset state cuando se cierra
      setSelectedCategory(null);
      setReason('');
      setStep(1);
    }
  }, [visible, scaleAnim, fadeAnim]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const handleCategorySelect = (category: ReportCategory) => {
    setSelectedCategory(category);
    setStep(2);
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else {
      handleClose();
    }
  };

  const handleSubmit = () => {
    if (!selectedCategory) {
      showAlert({
        type: 'warning',
        title: 'Categoría requerida',
        message: 'Por favor selecciona una categoría de reporte',
      });
      return;
    }

    if (!reason.trim()) {
      showAlert({
        type: 'warning',
        title: 'Razón requerida',
        message: 'Por favor describe el motivo del reporte',
      });
      return;
    }

    if (reason.trim().length < 10) {
      showAlert({
        type: 'warning',
        title: 'Razón muy corta',
        message: 'Por favor proporciona más detalles (mínimo 10 caracteres)',
      });
      return;
    }

    createReport(
      {
        reportedUserId,
        workId,
        category: selectedCategory,
        reason: reason.trim(),
      },
      {
        onSuccess: () => {
          showAlert({
            type: 'success',
            title: '¡Reporte enviado!',
            message: 'Tu reporte ha sido enviado exitosamente. Lo revisaremos pronto.',
          });
          handleClose();
        },
        onError: (error: any) => {
          console.log('❌ Error completo:', error);
          console.log('❌ Error response data:', error?.response?.data);
          console.log('❌ Error response status:', error?.response?.status);

          const errorMessage =
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.message ||
            'No se pudo enviar el reporte';

          showAlert({
            type: 'error',
            title: 'Error al reportar',
            message: errorMessage,
          });
        },
      }
    );
  };

  const selectedCategoryInfo = REPORT_CATEGORIES.find((cat) => cat.value === selectedCategory);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalOverlay}
      >
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={handleClose}>
          <Animated.View
            style={[
              styles.modalContainer,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <TouchableOpacity activeOpacity={1}>
              {/* Header */}
              <View style={styles.modalHeader}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                  <Ionicons name="arrow-back" size={24} color="#1E3A8A" />
                </TouchableOpacity>
                <Text style={styles.modalTitle}>
                  {step === 1 ? 'Reportar Usuario' : 'Describe el problema'}
                </Text>
                <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color="#6B7280" />
                </TouchableOpacity>
              </View>

              {/* Info del reporte */}
              <View style={styles.reportInfo}>
                <Text style={styles.reportInfoText}>
                  Reportando a: <Text style={styles.reportInfoBold}>{reportedUserName}</Text>
                </Text>
                {workTitle && (
                  <Text style={styles.reportInfoText}>
                    Trabajo: <Text style={styles.reportInfoBold}>{workTitle}</Text>
                  </Text>
                )}
              </View>

              {/* Content */}
              {step === 1 ? (
                <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                  <Text style={styles.sectionTitle}>Selecciona la categoría del problema:</Text>
                  {REPORT_CATEGORIES.map((category) => (
                    <TouchableOpacity
                      key={category.value}
                      style={[
                        styles.categoryItem,
                        selectedCategory === category.value && styles.categoryItemSelected,
                      ]}
                      onPress={() => handleCategorySelect(category.value)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.categoryIcon}>
                        <Ionicons name={category.icon} size={24} color="#1E3A8A" />
                      </View>
                      <View style={styles.categoryContent}>
                        <Text style={styles.categoryLabel}>{category.label}</Text>
                        <Text style={styles.categoryDescription}>{category.description}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              ) : (
                <View style={styles.modalContent}>
                  {selectedCategoryInfo && (
                    <View style={styles.selectedCategoryBadge}>
                      <Ionicons name={selectedCategoryInfo.icon} size={20} color="#1E3A8A" />
                      <Text style={styles.selectedCategoryText}>{selectedCategoryInfo.label}</Text>
                    </View>
                  )}

                  <Text style={styles.sectionTitle}>Describe con detalle lo ocurrido:</Text>
                  <TextInput
                    style={styles.textArea}
                    placeholder="Escribe aquí el motivo de tu reporte..."
                    placeholderTextColor="#9CA3AF"
                    multiline
                    numberOfLines={6}
                    maxLength={1000}
                    value={reason}
                    onChangeText={setReason}
                    textAlignVertical="top"
                  />
                  <Text style={styles.charCount}>{reason.length}/1000 caracteres</Text>

                  <View style={styles.warningBox}>
                    <Ionicons name="information-circle-outline" size={20} color="#F59E0B" />
                    <Text style={styles.warningText}>
                      Los reportes falsos pueden resultar en la suspensión de tu cuenta.
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[styles.submitButton, isPending && styles.submitButtonDisabled]}
                    onPress={handleSubmit}
                    disabled={isPending}
                    activeOpacity={0.7}
                  >
                    {isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Ionicons name="flag" size={20} color="#FFFFFF" />
                        <Text style={styles.submitButtonText}>Enviar Reporte</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 4,
  },
  closeButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
    textAlign: 'center',
  },
  reportInfo: {
    padding: 16,
    backgroundColor: '#F3F4F6',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  reportInfoText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  reportInfoBold: {
    fontWeight: '600',
    color: '#1F2937',
  },
  modalContent: {
    padding: 20,
    maxHeight: 500,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryItemSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1E3A8A',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryContent: {
    flex: 1,
  },
  categoryLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  categoryDescription: {
    fontSize: 13,
    color: '#6B7280',
  },
  selectedCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  selectedCategoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E3A8A',
    marginLeft: 8,
  },
  textArea: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#1F2937',
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  charCount: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
    marginTop: 8,
    marginBottom: 16,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  warningText: {
    fontSize: 13,
    color: '#92400E',
    marginLeft: 8,
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default ReportModal;
