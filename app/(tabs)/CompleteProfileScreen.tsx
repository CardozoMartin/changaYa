import { useCompleteUserProfile } from '@/hooks/useAuth';
import { useAuthSessionStore } from '@/store/authSessionStore';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// ─── Habilidades extraídas del skillMap ────────────────────────────────────
const SKILL_CATEGORIES: { category: string; emoji: string; skills: string[] }[] = [
  {
    category: 'Construcción',
    emoji: '🧱',
    skills: [
      'Albañilería',
      'Pintura',
      'Plomería',
      'Electricidad',
      'Gasista',
      'Techista',
      'Yesería',
      'Demolición',
      'Vidriería',
    ],
  },
  {
    category: 'Limpieza y Hogar',
    emoji: '🧹',
    skills: ['Limpieza', 'Empleada Doméstica', 'Jardinería', 'Lavandería'],
  },
  {
    category: 'Oficios',
    emoji: '🪚',
    skills: [
      'Carpintería',
      'Herrería',
      'Cerrajería',
      'Tapicería',
      'Instalaciones',
      'Reparaciones',
      'Mantenimiento',
    ],
  },
  {
    category: 'Transporte',
    emoji: '🚗',
    skills: ['Fletes y Mudanzas', 'Chofer', 'Depósito / Guardamuebles'],
  },
  {
    category: 'Tecnología',
    emoji: '💻',
    skills: ['Programación', 'Técnico PC / Redes', 'Diseño Gráfico', 'Edición de Video'],
  },
  {
    category: 'Profesionales',
    emoji: '👔',
    skills: ['Contador / AFIP', 'Abogado', 'Arquitecto', 'Administración'],
  },
  {
    category: 'Educación',
    emoji: '🎓',
    skills: ['Clases Particulares', 'Apoyo Escolar', 'Idiomas', 'Música'],
  },
  {
    category: 'Gastronomía',
    emoji: '🍳',
    skills: ['Cocinero / Chef', 'Mozo / Moza', 'Bartender', 'Catering'],
  },
  {
    category: 'Eventos y Arte',
    emoji: '🎉',
    skills: ['Animación Infantil', 'Fotografía', 'DJ', 'Decoración', 'Personal Trainer'],
  },
  {
    category: 'Belleza',
    emoji: '💆',
    skills: ['Peluquería', 'Manicura / Pedicura', 'Maquillaje', 'Masajes'],
  },
  {
    category: 'Cuidados y Salud',
    emoji: '🏥',
    skills: ['Cuidador/a de Adultos', 'Enfermería', 'Niñera', 'Paseador de Perros'],
  },
  {
    category: 'Comercio',
    emoji: '🛒',
    skills: ['Vendedor', 'Repositor', 'Cajero', 'Seguridad / Guardia'],
  },
  {
    category: 'Automotor',
    emoji: '🔧',
    skills: ['Mecánica', 'Gomería', 'Chapa y Pintura'],
  },
];

const ALL_SKILLS = SKILL_CATEGORIES.flatMap((c) => c.skills);

// ─── Tipos ────────────────────────────────────────────────────────────────
interface CompleteProfileForm {
  description: string;
  hability: string[];
  photoBuffer?: string | null;
  address: string;
  phone: string;
  phoneCountryCode: string;
}

// ─── Componente SkillSelector ─────────────────────────────────────────────
const SkillSelectorModal = ({
  visible,
  selected,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  selected: string[];
  onClose: () => void;
  onConfirm: (skills: string[]) => void;
}) => {
  const [local, setLocal] = useState<string[]>(selected);
  const [search, setSearch] = useState('');

  const toggle = (skill: string) => {
    setLocal((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  };

  const filteredCategories = SKILL_CATEGORIES.map((cat) => ({
    ...cat,
    skills: cat.skills.filter((s) => s.toLowerCase().includes(search.toLowerCase())),
  })).filter((cat) => cat.skills.length > 0);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F6F6F8' }}>
        {/* Header */}
        <View style={ms.modalHeader}>
          <TouchableOpacity onPress={onClose} style={ms.modalClose}>
            <Text style={ms.modalCloseText}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={ms.modalTitle}>Seleccionar Habilidades</Text>
          <TouchableOpacity
            onPress={() => {
              onConfirm(local);
              onClose();
            }}
            style={ms.modalDone}
          >
            <Text style={ms.modalDoneText}>Listo ({local.length})</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={ms.searchContainer}>
          <Text style={ms.searchIcon}>🔍</Text>
          <TextInput
            style={ms.searchInput}
            placeholder="Buscar habilidad..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ color: '#9CA3AF', fontSize: 18 }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Selected chips */}
        {local.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={ms.selectedRow}
          >
            {local.map((s) => (
              <TouchableOpacity key={s} onPress={() => toggle(s)} style={ms.selectedChip}>
                <Text style={ms.selectedChipText}>{s}</Text>
                <Text style={{ color: '#fff', marginLeft: 4, fontSize: 12 }}>✕</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* List */}
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          {filteredCategories.map((cat) => (
            <View key={cat.category}>
              <View style={ms.categoryHeader}>
                <Text style={ms.categoryEmoji}>{cat.emoji}</Text>
                <Text style={ms.categoryTitle}>{cat.category}</Text>
              </View>
              <View style={ms.skillGrid}>
                {cat.skills.map((skill) => {
                  const active = local.includes(skill);
                  return (
                    <TouchableOpacity
                      key={skill}
                      onPress={() => toggle(skill)}
                      style={[ms.skillChip, active && ms.skillChipActive]}
                    >
                      {active && <Text style={ms.checkIcon}>✓ </Text>}
                      <Text style={[ms.skillChipText, active && ms.skillChipTextActive]}>
                        {skill}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const ms = StyleSheet.create({
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  modalClose: { minWidth: 70 },
  modalCloseText: { color: '#6B7280', fontSize: 15 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0D111B' },
  modalDone: { minWidth: 70, alignItems: 'flex-end' },
  modalDoneText: { color: '#1142d4', fontSize: 15, fontWeight: '700' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#0D111B', paddingVertical: 12 },
  selectedRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1142d4',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  selectedChipText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
  },
  categoryEmoji: { fontSize: 18, marginRight: 8 },
  categoryTitle: { fontSize: 14, fontWeight: '700', color: '#374151' },
  skillGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 8,
  },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  skillChipActive: {
    backgroundColor: '#EEF2FF',
    borderColor: '#1142d4',
  },
  checkIcon: { color: '#1142d4', fontWeight: '700', fontSize: 13 },
  skillChipText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  skillChipTextActive: { color: '#1142d4', fontWeight: '600' },
});

// ─── Pantalla principal ────────────────────────────────────────────────────
const COUNTRY_CODES = [
  { code: '+54', flag: '🇦🇷', label: 'AR' },
  { code: '+598', flag: '🇺🇾', label: 'UY' },
  { code: '+56', flag: '🇨🇱', label: 'CL' },
  { code: '+55', flag: '🇧🇷', label: 'BR' },
  { code: '+591', flag: '🇧🇴', label: 'BO' },
  { code: '+595', flag: '🇵🇾', label: 'PY' },
  { code: '+1', flag: '🇺🇸', label: 'US' },
];

const CompleteProfileScreen = () => {
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const { mutate: completeUserProfile, isPending } = useCompleteUserProfile();
  const { user } = useAuthSessionStore();

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<CompleteProfileForm>({
    defaultValues: {
      description: '',
      hability: [],
      photoBuffer: null,
      address: '',
      phone: '',
      phoneCountryCode: '+54',
    },
  });

  const photoBuffer = watch('photoBuffer');
  const selectedSkills = watch('hability');
  const phoneCountryCode = watch('phoneCountryCode');
  const selectedCountry =
    COUNTRY_CODES.find((c) => c.code === phoneCountryCode) ?? COUNTRY_CODES[0];

  // Refs para medir posición de cada campo
  const addressFieldRef = useRef<View>(null);
  const phoneFieldRef = useRef<View>(null);

  const scrollToField = (ref: React.RefObject<View>) => {
    setTimeout(() => {
      ref.current?.measureLayout(
        scrollViewRef.current as any,
        (_x, y) => {
          scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
        },
        () => {
          // fallback: scroll to end
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }
      );
    }, 300);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos acceso a tu galería para subir una foto');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setValue('photoBuffer', result.assets[0].uri);
    }
  };

  const onSubmit = (data: CompleteProfileForm) => {
    const formData = new FormData();
    formData.append('description', data.description);
    formData.append('phone', `${data.phoneCountryCode} ${data.phone}`.trim());
    formData.append('address', data.address.trim());
    data.hability.forEach((skill) => formData.append('hability[]', skill));

    if (data.photoBuffer) {
      const uriParts = data.photoBuffer.split('.');
      let fileType = uriParts[uriParts.length - 1] || 'jpg';
      fileType = fileType.split('?')[0].toLowerCase();
      if (fileType === 'jpg') fileType = 'jpeg';
      formData.append('photoBuffer', {
        uri: data.photoBuffer,
        name: `photo.${fileType}`,
        type: `image/${fileType}`,
      } as any);
    }

    const userId = user?.id ?? '';
    completeUserProfile(
      { data: formData as any, id: userId },
      {
        onSuccess: (res: any) => {
          const token = useAuthSessionStore.getState().token;
          const currentUser = useAuthSessionStore.getState().user as any;
          const updatedUser = res?.user ?? res?.updatedUser ?? res?.data?.user ?? null;
          if (updatedUser) {
            useAuthSessionStore.getState().setAuth(token ?? '', updatedUser as any);
          } else if (res?.imageProfile && currentUser) {
            useAuthSessionStore
              .getState()
              .setAuth(token ?? '', { ...currentUser, imageProfile: res.imageProfile } as any);
          }
          router.push('/HomeScreen');
        },
        onError: (error: any) => {
          const message =
            error?.response?.data?.message ?? error?.message ?? 'No se pudo guardar el perfil.';
          Alert.alert('Error', message);
        },
      }
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backArrowText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Completar Perfil</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <View style={styles.progressDotInactive} />
        <View style={styles.progressDotInactive} />
        <View style={styles.progressDotActive} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 120 : 80}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Headline */}
          <Text style={styles.headline}>¡Hola! Cuéntanos sobre ti</Text>
          <Text style={styles.subheadline}>
            Una foto y una breve descripción ayudan a generar confianza en la comunidad.
          </Text>

          {/* ── Foto de perfil ── */}
          <Controller
            control={control}
            name="photoBuffer"
            rules={{ required: 'La foto de perfil es requerida' }}
            render={() => (
              <View style={styles.photoSection}>
                <TouchableOpacity onPress={pickImage} activeOpacity={0.85}>
                  <View style={[styles.avatarCircle, errors.photoBuffer && styles.avatarError]}>
                    {photoBuffer ? (
                      <Image source={{ uri: photoBuffer }} style={styles.avatarImage} />
                    ) : (
                      <Text style={styles.avatarPlaceholder}>👤</Text>
                    )}
                  </View>
                  <View style={styles.cameraBadge}>
                    <Text style={{ fontSize: 16 }}>📷</Text>
                  </View>
                </TouchableOpacity>
                <Text style={styles.uploadLabel}>Subir foto de perfil</Text>
                {errors.photoBuffer && (
                  <Text style={styles.errorText}>{errors.photoBuffer.message}</Text>
                )}
              </View>
            )}
          />

          {/* ── Sobre mí ── */}
          <View style={styles.fieldBlock}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Sobre mí</Text>
              <Text style={styles.hint}>Máx. 150 caracteres</Text>
            </View>
            <Controller
              control={control}
              name="description"
              rules={{
                required: 'La biografía es requerida',
                minLength: { value: 10, message: 'Mínimo 10 caracteres' },
                maxLength: { value: 150, message: 'Máximo 150 caracteres' },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <>
                  <TextInput
                    style={[styles.textArea, errors.description && styles.inputError]}
                    placeholder="Ej: Soy responsable y tengo 5 años de experiencia..."
                    placeholderTextColor="#9CA3AF"
                    multiline
                    numberOfLines={3}
                    maxLength={150}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                  <View style={styles.rowBetween}>
                    <Text style={styles.hint}>{value.length}/150</Text>
                    {errors.description && (
                      <Text style={styles.errorText}>{errors.description.message}</Text>
                    )}
                  </View>
                </>
              )}
            />
          </View>

          {/* ── Habilidades (selector modal) ── */}
          <View style={styles.fieldBlock}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Habilidades</Text>
              {selectedSkills.length > 0 && (
                <Text style={styles.hint}>{selectedSkills.length} seleccionadas</Text>
              )}
            </View>

            <Controller
              control={control}
              name="hability"
              rules={{
                validate: (v) => v.length > 0 || 'Seleccioná al menos una habilidad',
              }}
              render={({ field: { value, onChange } }) => (
                <>
                  {/* Chips seleccionados */}
                  {value.length > 0 && (
                    <View style={styles.chipsWrap}>
                      {value.map((skill) => (
                        <TouchableOpacity
                          key={skill}
                          style={styles.chipActive}
                          onPress={() => onChange(value.filter((s) => s !== skill))}
                        >
                          <Text style={styles.chipActiveText}>{skill}</Text>
                          <Text style={{ color: '#fff', marginLeft: 4, fontSize: 11 }}>✕</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* Botón abrir selector */}
                  <TouchableOpacity
                    style={[styles.selectorButton, errors.hability && styles.inputError]}
                    onPress={() => setSkillModalOpen(true)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.selectorIcon}>⚙️</Text>
                    <Text style={styles.selectorText}>
                      {value.length === 0
                        ? 'Seleccionar habilidades...'
                        : 'Agregar / editar habilidades'}
                    </Text>
                    <Text style={styles.selectorChevron}>›</Text>
                  </TouchableOpacity>

                  {errors.hability && (
                    <Text style={styles.errorText}>{errors.hability.message}</Text>
                  )}

                  <SkillSelectorModal
                    visible={skillModalOpen}
                    selected={value}
                    onClose={() => setSkillModalOpen(false)}
                    onConfirm={(skills) => onChange(skills)}
                  />
                </>
              )}
            />
          </View>

          {/* ── Teléfono ── */}
          <View ref={phoneFieldRef} style={styles.fieldBlock} collapsable={false}>
            <Text style={styles.label}>Teléfono</Text>
            <View style={styles.phoneRow}>
              {/* Country code picker */}
              <TouchableOpacity
                style={styles.countryCodeButton}
                onPress={() => setCountryPickerOpen(!countryPickerOpen)}
              >
                <Text style={styles.countryFlag}>{selectedCountry.flag}</Text>
                <Text style={styles.countryCode}>{selectedCountry.code}</Text>
                <Text style={{ color: '#9CA3AF', fontSize: 12 }}>▼</Text>
              </TouchableOpacity>

              <Controller
                control={control}
                name="phone"
                rules={{
                  required: 'El teléfono es requerido',
                  minLength: { value: 6, message: 'Número muy corto' },
                  maxLength: { value: 20, message: 'Número muy largo' },
                  pattern: { value: /^[0-9\s\-()]+$/, message: 'Solo números permitidos' },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={[styles.phoneInput, errors.phone && styles.inputError]}
                    placeholder="381 123-4567"
                    placeholderTextColor="#9CA3AF"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="phone-pad"
                    onFocus={() => scrollToField(phoneFieldRef)}
                  />
                )}
              />
            </View>

            {/* Country picker dropdown */}
            {countryPickerOpen && (
              <View style={styles.countryDropdown}>
                {COUNTRY_CODES.map((c) => (
                  <TouchableOpacity
                    key={c.code}
                    style={[
                      styles.countryOption,
                      phoneCountryCode === c.code && styles.countryOptionActive,
                    ]}
                    onPress={() => {
                      setValue('phoneCountryCode', c.code);
                      setCountryPickerOpen(false);
                    }}
                  >
                    <Text style={styles.countryFlag}>{c.flag}</Text>
                    <Text style={styles.countryOptionLabel}>{c.label}</Text>
                    <Text style={styles.countryOptionCode}>{c.code}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {errors.phone && <Text style={styles.errorText}>{errors.phone.message}</Text>}
          </View>

          {/* ── Dirección ── */}
          <View ref={addressFieldRef} style={styles.fieldBlock} collapsable={false}>
            <Text style={styles.label}>Dirección</Text>
            <Text style={styles.hint2}>Ingresá tu barrio, ciudad o zona de trabajo</Text>
            <Controller
              control={control}
              name="address"
              rules={{
                required: 'La dirección es requerida',
                minLength: { value: 5, message: 'Ingresá una dirección válida' },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.address && styles.inputError]}
                  placeholder="Ej: Villa Urquiza, Buenos Aires"
                  placeholderTextColor="#9CA3AF"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  returnKeyType="done"
                  onFocus={() => scrollToField(addressFieldRef)}
                />
              )}
            />
            {errors.address && <Text style={styles.errorText}>{errors.address.message}</Text>}
          </View>

          {/* ── Botones ── */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSubmit(onSubmit)}
              activeOpacity={0.85}
              disabled={isPending}
            >
              <Text style={styles.saveButtonText}>
                {isPending ? 'Guardando...' : 'Guardar Perfil'}
              </Text>
              <Text style={{ color: '#fff', fontSize: 20, marginLeft: 4 }}>→</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.skipButton} onPress={() => router.push('/HomeScreen')}>
              <Text style={styles.skipText}>Completar más tarde</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F6F8' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F6F6F8',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  backArrowText: { fontSize: 28, color: '#0D111B', marginTop: -2 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#0D111B' },

  // Progress
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  progressDotInactive: { width: 28, height: 5, borderRadius: 3, backgroundColor: '#CFD5E7' },
  progressDotActive: { width: 28, height: 5, borderRadius: 3, backgroundColor: '#1142d4' },

  // Scroll
  scrollContent: { paddingHorizontal: 20, paddingTop: 4 },

  // Headline
  headline: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0D111B',
    textAlign: 'center',
    marginBottom: 8,
  },
  subheadline: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },

  // Photo
  photoSection: { alignItems: 'center', marginBottom: 28 },
  avatarCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarError: { borderColor: '#EF4444' },
  avatarImage: { width: '100%', height: '100%' },
  avatarPlaceholder: { fontSize: 44, opacity: 0.4 },
  cameraBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1142d4',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#F6F6F8',
  },
  uploadLabel: { marginTop: 10, fontSize: 13, fontWeight: '600', color: '#1142d4' },

  // Fields
  fieldBlock: { marginBottom: 22 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: { fontSize: 14, fontWeight: '600', color: '#0D111B' },
  hint: { fontSize: 12, color: '#9CA3AF' },
  hint2: { fontSize: 12, color: '#9CA3AF', marginBottom: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },

  textArea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: '#0D111B',
    textAlignVertical: 'top',
    minHeight: 88,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#0D111B',
  },
  inputError: { borderColor: '#EF4444' },
  errorText: { fontSize: 12, color: '#EF4444', marginTop: 4 },

  // Chips
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chipActive: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1142d4',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActiveText: { color: '#fff', fontSize: 13, fontWeight: '500' },

  // Skill selector button
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 8,
  },
  selectorIcon: { fontSize: 16 },
  selectorText: { flex: 1, fontSize: 15, color: '#6B7280' },
  selectorChevron: { fontSize: 22, color: '#9CA3AF' },

  // Phone
  phoneRow: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minWidth: 90,
  },
  countryFlag: { fontSize: 18 },
  countryCode: { fontSize: 14, fontWeight: '600', color: '#0D111B' },
  phoneInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#0D111B',
  },
  countryDropdown: {
    marginTop: 6,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  countryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  countryOptionActive: { backgroundColor: '#EEF2FF' },
  countryOptionLabel: { fontSize: 14, fontWeight: '600', color: '#0D111B', flex: 1 },
  countryOptionCode: { fontSize: 14, color: '#6B7280' },

  // Footer
  footer: { marginTop: 8, gap: 12 },
  saveButton: {
    backgroundColor: '#1142d4',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1142d4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  saveButtonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  skipButton: { alignItems: 'center', paddingVertical: 8 },
  skipText: { fontSize: 14, color: '#9CA3AF', fontWeight: '500' },
});

export default CompleteProfileScreen;
