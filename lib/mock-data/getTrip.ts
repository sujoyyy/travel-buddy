import { SAMPLE_TRIPS } from "./trips";
import { Trip } from "../types";

export function getTripById(id: string): Trip | undefined {
  return SAMPLE_TRIPS.find((t) => t.id === id);
}
