import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface WorkEdit {
  _id: string;
  title: string;
  description: string;
  location: string;
  salary: number;
  requirements: string[];
  imageWork?: string[];
}

interface WorkEditState {
  workToEdit: WorkEdit | null;
  setWorkToEdit: (work: WorkEdit) => void;
  clearWorkToEdit: () => void;
}

export const useWorkEditStore = create<WorkEditState>()(
  persist(
    (set) => ({
      workToEdit: null,
      setWorkToEdit: (work: WorkEdit) => {
        console.log("💼 Trabajo guardado para editar:", work);
        set({ workToEdit: work });
      },
      clearWorkToEdit: () => {
        console.log("🗑️ Trabajo a editar limpiado");
        set({ workToEdit: null });
      },
    }),
    {
      name: "work-edit-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
