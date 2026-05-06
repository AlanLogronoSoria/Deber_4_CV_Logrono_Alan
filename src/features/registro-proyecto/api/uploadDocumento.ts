// src/features/registro-proyecto/api/uploadDocumento.ts
import { supabase } from '@shared/api/supabase';
import { decode } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system';

/**
 * Sube un documento desde `uri` al bucket 'documentos'.
 * Intenta `fetch(uri).arrayBuffer()` primero y si falla cae a FileSystem(base64).
 */
export async function uploadDocumento(uri: string, name?: string): Promise<string> {
  try {
    const ext = name?.split('.').pop() || 'pdf';
    const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    // 1) Intentar fetch -> arrayBuffer
    try {
      const res = await fetch(uri);
      const arrayBuffer = await (res as any).arrayBuffer();
      const uint8 = new Uint8Array(arrayBuffer);
      const { error } = await supabase.storage.from('documentos').upload(fileName, uint8 as any, {
        contentType: 'application/pdf',
      });
      if (error) throw error;
    } catch (fetchErr) {
      // 2) Fallback a FileSystem -> base64
      const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
      const arrayBuffer = decode(base64);
      const uint8 = new Uint8Array(arrayBuffer);
      const { error } = await supabase.storage.from('documentos').upload(fileName, uint8 as any, {
        contentType: 'application/pdf',
      });
      if (error) throw error;
    }

    const { data } = supabase.storage.from('documentos').getPublicUrl(fileName);
    return data.publicUrl;
  } catch (err: any) {
    console.error('[uploadDocumento Error]', err?.message ?? err);
    throw new Error(err?.message ?? 'Error al procesar el PDF');
  }
}