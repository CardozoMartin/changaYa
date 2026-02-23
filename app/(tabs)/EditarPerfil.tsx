import { useUpdateUserData } from '@/hooks/useAuth';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { useAuthSessionStore } from '@/store/authSessionStore';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import {
  Image,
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

// ─── Habilidades ──────────────────────────────────────────────────────────────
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

// ─── Skill Selector Modal ─────────────────────────────────────────────────────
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

  // Sync with parent when modal opens
  React.useEffect(() => {
    if (visible) setLocal(selected);
  }, [visible]);

  const toggle = (skill: string) => {
    setLocal((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  };

  const filteredCategories = SKILL_CATEGORIES.map((cat) => ({
    ...cat,
    skills: cat.skills.filter((s) => s.toLowerCase().includes(search.toLowerCase())),
  })).filter((cat) => cat.skills.length > 0);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f4f7f9' }}>
        {/* Header */}
        <View style={ms.header}>
          <TouchableOpacity onPress={onClose} style={ms.cancelBtn}>
            <Text style={ms.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={ms.title}>Seleccionar Habilidades</Text>
          <TouchableOpacity
            onPress={() => {
              onConfirm(local);
              onClose();
            }}
            style={ms.doneBtn}
          >
            <Text style={ms.doneText}>Listo ({local.length})</Text>
          </TouchableOpacity>
        </View>

        {/* Search bar */}
        <View style={ms.searchWrap}>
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

        {/* Selected chips row */}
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

        {/* Categories list */}
        <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
          {filteredCategories.map((cat) => (
            <View key={cat.category}>
              <View style={ms.catHeader}>
                <Text style={ms.catEmoji}>{cat.emoji}</Text>
                <Text style={ms.catTitle}>{cat.category}</Text>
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
                      {active && <Text style={ms.checkMark}>✓ </Text>}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  cancelBtn: { minWidth: 70 },
  cancelText: { color: '#6B7280', fontSize: 15 },
  title: { fontSize: 16, fontWeight: '700', color: '#1a2332' },
  doneBtn: { minWidth: 70, alignItems: 'flex-end' },
  doneText: { color: TEAL, fontSize: 15, fontWeight: '700' },
  searchWrap: {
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
  searchInput: { flex: 1, fontSize: 15, color: '#1a2332', paddingVertical: 12 },
  selectedRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: TEAL,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  selectedChipText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
  },
  catEmoji: { fontSize: 18, marginRight: 8 },
  catTitle: { fontSize: 14, fontWeight: '700', color: '#374151' },
  skillGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, gap: 8 },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d6e4e8',
  },
  skillChipActive: { backgroundColor: '#e8f4f6', borderColor: TEAL },
  checkMark: { color: TEAL, fontWeight: '700', fontSize: 13 },
  skillChipText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  skillChipTextActive: { color: TEAL, fontWeight: '600' },
});

// ─── Floating Label Input ─────────────────────────────────────────────────────
interface FloatingInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  icon?: React.ReactNode;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
}

const FloatingInput: React.FC<FloatingInputProps> = ({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  icon,
  autoCapitalize = 'sentences',
}) => {
  const [focused, setFocused] = useState(false);
  const active = focused || value.length > 0;

  return (
    <View style={[styles.inputWrapper, focused && styles.inputWrapperFocused]}>
      <Text style={[styles.floatingLabel, active && styles.floatingLabelActive]}>{label}</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.textInput}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          selectionColor={TEAL}
        />
        {icon && <View style={styles.inputIcon}>{icon}</View>}
      </View>
    </View>
  );
};

// ─── Screen ───────────────────────────────────────────────────────────────────
const EditarPerfil: React.FC = () => {
  const params = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showAlert } = useCustomAlert();
  const [userData, setUserData] = useState<any>(null);
  const isLoadedRef = React.useRef(false);
  const [skillModalOpen, setSkillModalOpen] = useState(false);

  const { mutate: updateUserData } = useUpdateUserData({
    onUpdateSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['profileData'] });
      await queryClient.invalidateQueries({ queryKey: ['fullProfile'] });
      router.push('/(tabs)/ProfileScreen');
    },
  });

  React.useEffect(() => {
    if (isLoadedRef.current) return;
    if (params.user) {
      try {
        const userString = params.user as string;
        if (typeof userString === 'string' && userString !== '[object Object]') {
          const parsedUser = JSON.parse(userString);
          setUserData(parsedUser);
          isLoadedRef.current = true;
        }
      } catch (error) {
        console.log('❌ Error al parsear usuario:', error);
      }
    }
  }, []);

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [skills, setSkills] = useState<string[]>([]);

  React.useEffect(() => {
    if (userData && isLoadedRef.current) {
      const nameParts = userData.fullName?.split(' ') || [];
      setNombre(nameParts[0] || '');
      setApellido(nameParts.slice(1).join(' ') || '');
      setTelefono(userData.phone || '');
      setEmail(userData.email || '');
      setDireccion(userData.address || '');
      setDescripcion(userData.description || '');
      setImageUrl(userData.imageProfile || '');
      if (Array.isArray(userData.hability)) {
        setSkills(userData.hability);
      }
    }
  }, [userData]);

  const handleSave = () => {
    const user = useAuthSessionStore.getState().user;
    if (!user?.id) {
      showAlert({
        type: 'error',
        title: 'Error',
        message: 'No se encontró el ID del usuario',
        primaryButtonText: 'OK',
      });
      return;
    }
    const fullName = `${nombre} ${apellido}`.trim();
    if (!fullName) {
      showAlert({
        type: 'warning',
        title: 'Advertencia',
        message: 'El nombre completo está vacío',
        primaryButtonText: 'OK',
      });
      return;
    }
    if (!email) {
      showAlert({
        type: 'warning',
        title: 'Advertencia',
        message: 'El email está vacío',
        primaryButtonText: 'OK',
      });
      return;
    }
    const formattedData = {
      fullName: fullName || undefined,
      phone: telefono || undefined,
      email: email || undefined,
      address: direccion || undefined,
      description: descripcion || undefined,
      hability: skills.length > 0 ? skills : undefined,
      imageProfile: imageUrl || undefined,
    };
    showAlert({
      type: 'info',
      title: '¿Actualizar Perfil?',
      message: 'Estás a punto de actualizar tus datos personales. ¿Deseas continuar?',
      primaryButtonText: 'Actualizar',
      secondaryButtonText: 'Cancelar',
      onPrimaryPress: () => {
        updateUserData({ data: formattedData, id: user.id });
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7f9" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.backArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Perfil</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Avatar ── */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={{ fontSize: 40 }}>👤</Text>
              </View>
            )}
            <TouchableOpacity style={styles.cameraBtn} activeOpacity={0.85}>
              <Text style={styles.cameraIcon}>📷</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity>
            <Text style={styles.changePhotoText}>Cambiar foto de perfil</Text>
          </TouchableOpacity>
        </View>

        {/* ── Personal Info ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>INFORMACIÓN PERSONAL</Text>

          <View style={styles.row}>
            <View style={styles.halfCol}>
              <FloatingInput label="Nombre" value={nombre} onChangeText={setNombre} />
            </View>
            <View style={styles.halfColRight}>
              <FloatingInput label="Apellido" value={apellido} onChangeText={setApellido} />
            </View>
          </View>

          <FloatingInput
            label="Teléfono"
            value={telefono}
            onChangeText={setTelefono}
            keyboardType="phone-pad"
          />
          <FloatingInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <FloatingInput
            label="Dirección"
            value={direccion}
            onChangeText={setDireccion}
            icon={<Text style={styles.pinIcon}>📍</Text>}
          />
          <FloatingInput label="Descripción" value={descripcion} onChangeText={setDescripcion} />
          <FloatingInput
            label="Contraseña"
            value={contraseña}
            onChangeText={setContraseña}
            autoCapitalize="none"
          />
        </View>

        {/* ── Habilidades ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>MIS HABILIDADES</Text>

          {/* Chips de habilidades seleccionadas */}
          {skills.length > 0 && (
            <View style={styles.chipsContainer}>
              {skills.map((skill) => (
                <TouchableOpacity
                  key={skill}
                  style={styles.chip}
                  onPress={() => setSkills((prev) => prev.filter((s) => s !== skill))}
                >
                  <Text style={styles.chipText}>{skill}</Text>
                  <View style={styles.chipClose}>
                    <Text style={styles.chipCloseText}>×</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Botón abrir selector */}
          <TouchableOpacity
            style={styles.selectorButton}
            onPress={() => setSkillModalOpen(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.selectorIcon}>⚙️</Text>
            <Text style={styles.selectorText}>
              {skills.length === 0 ? 'Seleccionar habilidades...' : 'Agregar / editar habilidades'}
            </Text>
            <Text style={styles.selectorChevron}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />

        {/* ── Guardar ── */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.88}>
          <Text style={styles.saveBtnText}>Guardar Cambios</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Modal de habilidades */}
      <SkillSelectorModal
        visible={skillModalOpen}
        selected={skills}
        onClose={() => setSkillModalOpen(false)}
        onConfirm={(newSkills) => setSkills(newSkills)}
      />
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const TEAL = '#1a7a8a';
const BORDER = '#d6e4e8';
const TEXT_PRIMARY = '#1a2332';
const TEXT_SECONDARY = '#8fa3ad';
const BG = '#f4f7f9';

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: BG,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backArrow: { fontSize: 32, color: TEXT_PRIMARY, lineHeight: 36, marginTop: -4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: TEXT_PRIMARY, letterSpacing: 0.2 },
  headerPlaceholder: { width: 36 },

  // Scroll
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },

  // Avatar
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 24,
    backgroundColor: '#eaf2f5',
    borderRadius: 20,
    marginBottom: 24,
  },
  avatarContainer: { position: 'relative', marginBottom: 12 },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: '#fff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
      },
      android: { elevation: 6 },
    }),
  },
  avatarFallback: { backgroundColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center' },
  cameraBtn: {
    position: 'absolute',
    bottom: 2,
    right: -2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: TEAL,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#fff',
    ...Platform.select({
      ios: {
        shadowColor: TEAL,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
      },
      android: { elevation: 4 },
    }),
  },
  cameraIcon: { fontSize: 16 },
  changePhotoText: { color: TEAL, fontSize: 14, fontWeight: '600', letterSpacing: 0.1 },

  // Section
  section: { marginBottom: 24, gap: 12 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: TEXT_SECONDARY,
    letterSpacing: 1.1,
    marginBottom: 4,
  },

  // Row layout
  row: { flexDirection: 'row', gap: 12 },
  halfCol: { flex: 1 },
  halfColRight: { flex: 1 },

  // Floating Input
  inputWrapper: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 10,
    minHeight: 64,
    justifyContent: 'flex-end',
    ...Platform.select({
      ios: {
        shadowColor: '#b0c8d0',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
      },
      android: { elevation: 1 },
    }),
  },
  inputWrapperFocused: {
    borderColor: TEAL,
    ...Platform.select({
      ios: { shadowColor: TEAL, shadowOpacity: 0.2, shadowRadius: 6 },
      android: { elevation: 3 },
    }),
  },
  floatingLabel: { fontSize: 14, color: TEXT_SECONDARY, marginBottom: 2, fontWeight: '400' },
  floatingLabelActive: { fontSize: 12, color: TEAL, fontWeight: '500' },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: TEXT_PRIMARY,
    fontWeight: '400',
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  inputIcon: { marginLeft: 8 },
  pinIcon: { fontSize: 18, opacity: 0.5 },

  // Skills chips
  chipsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 50,
    paddingVertical: 8,
    paddingLeft: 16,
    paddingRight: 10,
    gap: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#b0c8d0',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: { elevation: 1 },
    }),
  },
  chipText: { fontSize: 14, color: TEXT_PRIMARY, fontWeight: '400' },
  chipClose: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#e8f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipCloseText: { fontSize: 16, color: TEAL, lineHeight: 20, fontWeight: '600', marginTop: -1 },

  // Skill selector button (matches FloatingInput style)
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingVertical: 16,
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#b0c8d0',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
      },
      android: { elevation: 1 },
    }),
  },
  selectorIcon: { fontSize: 18 },
  selectorText: { flex: 1, fontSize: 15, color: TEXT_SECONDARY },
  selectorChevron: { fontSize: 24, color: TEXT_SECONDARY, marginTop: -2 },

  // Save button
  saveBtn: {
    backgroundColor: '#1142d4',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#1142d4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: { elevation: 4 },
    }),
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600', letterSpacing: 0.3 },
});

export default EditarPerfil;
