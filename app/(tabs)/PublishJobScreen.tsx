import { useCreateWork, useUpdateWork } from '@/hooks/useWork';
import { useWorkEditStore } from '@/store/workEditStore';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { IWorkData } from '../types/IWorkData.types';

// ─── Habilidades / Requisitos ─────────────────────────────────────────────────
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

  useEffect(() => {
    if (visible) setLocal(selected);
  }, [visible]);

  const toggle = (skill: string) =>
    setLocal((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));

  const filtered = SKILL_CATEGORIES.map((cat) => ({
    ...cat,
    skills: cat.skills.filter((s) => s.toLowerCase().includes(search.toLowerCase())),
  })).filter((cat) => cat.skills.length > 0);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F5F5' }}>
        {/* Header */}
        <View style={ms.header}>
          <TouchableOpacity onPress={onClose} style={ms.cancelBtn}>
            <Text style={ms.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          <Text style={ms.title}>Seleccionar Requisitos</Text>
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

        {/* Search */}
        <View style={ms.searchWrap}>
          <Text style={ms.searchIcon}>🔍</Text>
          <TextInput
            style={ms.searchInput}
            placeholder="Buscar habilidad o requisito..."
            placeholderTextColor="#8A8A8A"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={{ color: '#8A8A8A', fontSize: 18 }}>✕</Text>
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
          {filtered.map((cat) => (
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
                      {active && <Text style={ms.check}>✓ </Text>}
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

const NAVY = '#1E3A5F';
const BLUE = '#1142d4';

const ms = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    backgroundColor: '#fff',
  },
  cancelBtn: { minWidth: 70 },
  cancelText: { color: '#5A6C7D', fontSize: 15 },
  title: { fontSize: 16, fontWeight: '700', color: '#2D3748' },
  doneBtn: { minWidth: 70, alignItems: 'flex-end' },
  doneText: { color: NAVY, fontSize: 15, fontWeight: '700' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#2D3748', paddingVertical: 12 },
  selectedRow: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: NAVY,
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
    borderColor: '#E8E8E8',
  },
  skillChipActive: { backgroundColor: '#e8eef6', borderColor: NAVY },
  check: { color: NAVY, fontWeight: '700', fontSize: 13 },
  skillChipText: { fontSize: 13, color: '#5A6C7D', fontWeight: '500' },
  skillChipTextActive: { color: NAVY, fontWeight: '600' },
});

// ─── Screen ───────────────────────────────────────────────────────────────────
const PublishJobScreen = () => {
  const router = useRouter();
  const { workToEdit, clearWorkToEdit } = useWorkEditStore();
  const isEditMode = !!workToEdit;
  const [skillModalOpen, setSkillModalOpen] = useState(false);

  const {
    control,
    handleSubmit: onSubmitRHF,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<IWorkData>({
    defaultValues: {
      title: '',
      description: '',
      location: '',
      salary: 0,
      requirements: [],
      imageWork: [],
    },
    mode: 'onChange',
  });

  const { mutate: createWork, isPending: isCreatingWork } = useCreateWork();
  const { mutate: updateWork, isPending: isUpdatingWork } = useUpdateWork();
  const isPending = isCreatingWork || isUpdatingWork;

  const requirements = watch('requirements') ?? [];
  const imageWork = watch('imageWork') ?? [];

  useEffect(() => {
    if (workToEdit) {
      setValue('title', workToEdit.title);
      setValue('description', workToEdit.description);
      setValue('location', workToEdit.location);
      setValue('salary', workToEdit.salary);
      setValue('requirements', workToEdit.requirements || []);
      setValue('imageWork', workToEdit.imageWork || []);
    }
  }, [workToEdit, setValue]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos permiso para acceder a tus fotos');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      const newImages = result.assets.map((a) => a.uri);
      setValue('imageWork', [...imageWork, ...newImages]);
    }
  };

  const handleSubmit = onSubmitRHF(async (data: IWorkData) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('location', data.location);
    formData.append('salary', String(data.salary));
    data.requirements.forEach((req: string, i: number) => {
      formData.append(`requirements[${i}]`, req);
    });
    if (Array.isArray(data.imageWork) && data.imageWork.length > 0) {
      for (const [i, uri] of data.imageWork.entries()) {
        formData.append('imageWork', {
          uri,
          type: 'image/jpeg',
          name: `work-${Date.now()}-${i}.jpg`,
        } as any);
      }
    }

    if (isEditMode && workToEdit) {
      updateWork(
        { workId: workToEdit._id, workData: formData },
        {
          onSuccess: () => {
            Alert.alert('Éxito', 'Trabajo actualizado con éxito');
            reset();
            clearWorkToEdit();
            router.back();
          },
          onError: (e: any) => {
            Alert.alert('Error', e.response?.data?.error || e.message || 'Error al actualizar');
          },
        }
      );
    } else {
      createWork(formData, {
        onSuccess: () => {
          Alert.alert('Éxito', 'Chamba publicada con éxito');
          reset();
          clearWorkToEdit();
          router.back();
        },
        onError: (e: any) => {
          Alert.alert('Error', e.response?.data?.error || e.message || 'Error al publicar');
        },
      });
    }
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={NAVY} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <View style={styles.backArrow}>
            <View style={styles.arrowLine} />
            <View style={styles.arrowTop} />
            <View style={styles.arrowBottom} />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isEditMode ? 'Editar Chamba' : 'Publicar nueva Chamba'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* ── Detalles ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detalles de la Chamba</Text>

          {/* Título */}
          <View style={styles.inputContainer}>
            <View style={styles.labelContainer}>
              <View style={styles.iconBrush}>
                <View style={styles.brushHandle} />
                <View style={styles.brushHead} />
              </View>
              <Text style={styles.label}>Título del trabajo</Text>
            </View>
            <Controller
              control={control}
              name="title"
              rules={{
                required: 'El título es requerido',
                pattern: {
                  value: /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s]+$/i,
                  message: 'Solo letras y números',
                },
                minLength: { value: 3, message: 'Mínimo 3 caracteres' },
                maxLength: { value: 100, message: 'Máximo 100 caracteres' },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Ej: Diseñador gráfico para redes sociales"
                  placeholderTextColor="#8A8A8A"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.title && <Text style={styles.fieldError}>{errors.title.message}</Text>}
          </View>

          {/* Descripción */}
          <View style={styles.inputContainer}>
            <View style={styles.labelContainer}>
              <View style={styles.iconDocument}>
                <View style={styles.documentSheet} />
                <View style={styles.documentLine1} />
                <View style={styles.documentLine2} />
              </View>
              <Text style={styles.label}>Descripción detallada</Text>
            </View>
            <Controller
              control={control}
              name="description"
              rules={{
                required: 'La descripción es requerida',
                minLength: { value: 10, message: 'Mínimo 10 caracteres' },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe las tareas a realizar, los requisitos y cualquier otro detalle importante."
                  placeholderTextColor="#8A8A8A"
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.description && (
              <Text style={styles.fieldError}>{errors.description.message}</Text>
            )}
          </View>

          {/* ── Requisitos con modal ── */}
          <View style={styles.inputContainer}>
            <View style={styles.labelContainer}>
              <View style={styles.iconDocument}>
                <View style={styles.documentSheet} />
                <View style={styles.documentLine1} />
                <View style={styles.documentLine2} />
              </View>
              <Text style={styles.label}>Requisitos</Text>
            </View>

            {/* Chips de requisitos seleccionados */}
            {requirements.length > 0 && (
              <View style={styles.chipContainer}>
                {requirements.map((req, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.chip}
                    onPress={() =>
                      setValue(
                        'requirements',
                        requirements.filter((_, idx) => idx !== i)
                      )
                    }
                  >
                    <Text style={styles.chipText}>{req}</Text>
                    <View style={styles.chipCloseWrap}>
                      <Text style={styles.chipRemove}>×</Text>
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
                {requirements.length === 0
                  ? 'Seleccionar requisitos...'
                  : 'Agregar / editar requisitos'}
              </Text>
              <Text style={styles.selectorChevron}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Imágenes */}
          <View style={styles.inputContainer}>
            <View style={styles.labelContainer}>
              <View style={styles.iconDocument}>
                <View style={styles.documentSheet} />
                <View style={styles.documentLine1} />
                <View style={styles.documentLine2} />
              </View>
              <Text style={styles.label}>Imágenes (opcional)</Text>
            </View>
            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
              <Text style={styles.imageButtonText}>+ Agregar imagen</Text>
            </TouchableOpacity>
            {imageWork.length > 0 && (
              <View style={styles.imagePreviewContainer}>
                {imageWork.map((img, i) => (
                  <View key={i} style={styles.imagePreview}>
                    <Image source={{ uri: img }} style={styles.imagePreviewImg} />
                    <View style={styles.imagePreviewInfo}>
                      <Text style={styles.imagePreviewText}>Imagen {i + 1}</Text>
                      <TouchableOpacity
                        onPress={() =>
                          setValue(
                            'imageWork',
                            imageWork.filter((_, idx) => idx !== i)
                          )
                        }
                        style={styles.removeImageButton}
                      >
                        <Text style={styles.removeImageText}>×</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* ── Logística ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Logística</Text>

          {/* Ubicación */}
          <View style={styles.inputContainer}>
            <View style={styles.labelContainer}>
              <View style={styles.iconLocation}>
                <View style={styles.locationPin} />
                <View style={styles.locationDot} />
              </View>
              <Text style={styles.label}>Ubicación</Text>
            </View>
            <Controller
              control={control}
              name="location"
              rules={{ required: 'La ubicación es requerida' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.inputWithIcon}>
                  <View style={styles.searchIconSmall}>
                    <View style={styles.searchCircleSmall} />
                    <View style={styles.searchHandleSmall} />
                  </View>
                  <TextInput
                    style={styles.inputWithIconText}
                    placeholder="Ej: Av. Siempreviva 742"
                    placeholderTextColor="#8A8A8A"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                </View>
              )}
            />
            {errors.location && <Text style={styles.fieldError}>{errors.location.message}</Text>}
          </View>

          {/* Presupuesto */}
          <View style={styles.inputContainer}>
            <View style={styles.labelContainer}>
              <View style={styles.iconMoney}>
                <View style={styles.moneyBag} />
                <Text style={styles.moneySymbol}>$</Text>
              </View>
              <Text style={styles.label}>Presupuesto</Text>
            </View>
            <Controller
              control={control}
              name="salary"
              rules={{ required: 'El presupuesto es requerido' }}
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.inputWithIcon}>
                  <Text style={styles.currencySymbol}>$</Text>
                  <TextInput
                    style={styles.inputWithIconText}
                    placeholder="0.00"
                    placeholderTextColor="#8A8A8A"
                    keyboardType="decimal-pad"
                    onBlur={onBlur}
                    onChangeText={(t) => onChange(parseFloat(t) || 0)}
                    value={value !== undefined && value !== null ? String(value) : ''}
                  />
                </View>
              )}
            />
            {errors.salary?.message && (
              <Text style={styles.fieldError}>{errors.salary.message}</Text>
            )}
          </View>
        </View>

        {/* ── Publicar ── */}
        <TouchableOpacity
          onPress={handleSubmit}
          style={styles.publishButton}
          activeOpacity={0.8}
          disabled={isPending}
        >
          <Text style={styles.publishButtonText}>
            {isPending
              ? isEditMode
                ? 'Actualizando...'
                : 'Publicando...'
              : isEditMode
                ? 'Actualizar Chamba'
                : 'Publicar Chamba'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Modal de requisitos/habilidades */}
      <SkillSelectorModal
        visible={skillModalOpen}
        selected={requirements}
        onClose={() => setSkillModalOpen(false)}
        onConfirm={(selected) => setValue('requirements', selected)}
      />
    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },

  // Header
  header: {
    backgroundColor: NAVY,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backButton: { padding: 8, marginRight: 12 },
  backArrow: { width: 24, height: 24, position: 'relative', justifyContent: 'center' },
  arrowLine: { width: 18, height: 2, backgroundColor: '#fff', position: 'absolute', left: 3 },
  arrowTop: {
    width: 10,
    height: 2,
    backgroundColor: '#fff',
    position: 'absolute',
    left: 0,
    top: 8,
    transform: [{ rotate: '45deg' }],
  },
  arrowBottom: {
    width: 10,
    height: 2,
    backgroundColor: '#fff',
    position: 'absolute',
    left: 0,
    bottom: 8,
    transform: [{ rotate: '-45deg' }],
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#fff', flex: 1 },

  // Content
  content: { paddingHorizontal: 16, paddingBottom: 20 },
  section: { marginTop: 20, marginBottom: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: '#2D3748', marginBottom: 16 },
  inputContainer: { marginBottom: 20 },
  labelContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  label: { fontSize: 14, fontWeight: '500', color: '#5A6C7D', marginLeft: 8 },
  fieldError: { color: 'red', marginTop: 4, fontSize: 12 },

  // Inputs
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#2D3748',
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  textArea: { minHeight: 120, paddingTop: 14 },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  inputWithIconText: { flex: 1, fontSize: 15, color: '#2D3748', marginLeft: 8 },
  currencySymbol: { fontSize: 15, fontWeight: '600', color: '#5A6C7D', marginRight: 4 },

  // Chips
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: NAVY,
    borderRadius: 20,
    paddingVertical: 7,
    paddingLeft: 14,
    paddingRight: 8,
    gap: 6,
  },
  chipText: { color: '#fff', fontSize: 13, fontWeight: '500' },
  chipCloseWrap: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRemove: { color: '#fff', fontSize: 16, fontWeight: 'bold', lineHeight: 18 },

  // Selector button
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E8E8E8',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  selectorIcon: { fontSize: 18 },
  selectorText: { flex: 1, fontSize: 15, color: '#8A8A8A' },
  selectorChevron: { fontSize: 24, color: '#8A8A8A', marginTop: -2 },

  // Images
  imageButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: NAVY,
    paddingVertical: 16,
    alignItems: 'center',
  },
  imageButtonText: { color: NAVY, fontSize: 15, fontWeight: '600' },
  imagePreviewContainer: { marginTop: 12, gap: 8 },
  imagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  imagePreviewImg: { width: 60, height: 60, borderRadius: 6, marginRight: 12 },
  imagePreviewInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  imagePreviewText: { color: '#2D3748', fontSize: 14 },
  removeImageButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeImageText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },

  // Publish button
  publishButton: {
    backgroundColor: BLUE,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  publishButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  // Icon shapes (sin cambios)
  iconBrush: { width: 18, height: 18, position: 'relative' },
  brushHandle: {
    width: 2,
    height: 10,
    backgroundColor: '#5A6C7D',
    position: 'absolute',
    left: 8,
    top: 0,
  },
  brushHead: {
    width: 12,
    height: 8,
    backgroundColor: '#5A6C7D',
    borderRadius: 2,
    position: 'absolute',
    left: 3,
    bottom: 0,
  },
  iconDocument: { width: 16, height: 18, position: 'relative' },
  documentSheet: { width: 16, height: 18, borderWidth: 2, borderColor: '#5A6C7D', borderRadius: 2 },
  documentLine1: {
    width: 8,
    height: 1,
    backgroundColor: '#5A6C7D',
    position: 'absolute',
    left: 4,
    top: 6,
  },
  documentLine2: {
    width: 8,
    height: 1,
    backgroundColor: '#5A6C7D',
    position: 'absolute',
    left: 4,
    top: 10,
  },
  iconLocation: { width: 16, height: 18, position: 'relative' },
  locationPin: {
    width: 14,
    height: 14,
    borderWidth: 2,
    borderColor: '#5A6C7D',
    borderRadius: 7,
    borderBottomRightRadius: 0,
    transform: [{ rotate: '45deg' }],
    position: 'absolute',
    left: 1,
    top: 0,
  },
  locationDot: {
    width: 4,
    height: 4,
    backgroundColor: '#5A6C7D',
    borderRadius: 2,
    position: 'absolute',
    left: 6,
    top: 4,
  },
  searchIconSmall: { width: 18, height: 18, position: 'relative' },
  searchCircleSmall: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#8A8A8A',
    position: 'absolute',
    top: 1,
    left: 1,
  },
  searchHandleSmall: {
    width: 6,
    height: 2,
    backgroundColor: '#8A8A8A',
    transform: [{ rotate: '45deg' }],
    position: 'absolute',
    bottom: 1,
    right: 1,
  },
  iconMoney: {
    width: 18,
    height: 18,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moneyBag: {
    width: 14,
    height: 14,
    borderWidth: 2,
    borderColor: '#5A6C7D',
    borderRadius: 7,
    position: 'absolute',
  },
  moneySymbol: { fontSize: 10, fontWeight: 'bold', color: '#5A6C7D' },
});

export default PublishJobScreen;
