import { createContext } from "react";
import type { TrainingStore } from "./store";
export const Store = createContext<TrainingStore | null>(null);
