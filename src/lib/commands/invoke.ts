import { invoke, type InvokeArgs } from "@tauri-apps/api/core";
import type { CommandResult } from "@/types/command";

/** Calls a Rust command and turns a rejection into `{ success: false, error }`. */
export async function call<T>(command: string, args?: InvokeArgs): Promise<CommandResult<T>> {
  try {
    const data = await invoke<T>(command, args);
    return { success: true, data };
  } catch (error) {
    return { success: false, error: typeof error === "string" ? error : String(error) };
  }
}
